#!/usr/bin/env python3
"""Cambusa — la dispensa di casa per Home Assistant.

Due server HTTP nello stesso processo:
  * porta UI (ingress di Home Assistant): interfaccia web + API JSON per l'app;
  * porta MCP: connettore Model Context Protocol per Claude e per Assist,
    protetto da un token segreto nel percorso (/mcp/<token>) o in Authorization.

Solo libreria standard di Python: nessuna dipendenza da installare.
"""
import base64
import hmac
import json
import os
import re
import secrets
import sqlite3
import sys
import threading
import time
import unicodedata
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

VERSION = "0.5.2"
DATA_DIR = os.environ.get("CAMBUSA_DATA", "/data")
WWW_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "www")
UI_PORT = int(os.environ.get("CAMBUSA_UI_PORT", "8099"))
MCP_PORT = int(os.environ.get("CAMBUSA_MCP_PORT", "8765"))
SPESA_PORT = int(os.environ.get("CAMBUSA_SPESA_PORT", "8766"))
APP_PORT = int(os.environ.get("CAMBUSA_APP_PORT", "8767"))
SPESA_DIR = os.path.join(WWW_DIR, "spesa")
# In produzione l'interfaccia risponde solo al proxy ingress di Home Assistant.
INGRESS_IPS = {"172.30.32.2"}
DEV = os.environ.get("CAMBUSA_DEV") == "1"

COLLECTIONS = {"items", "routines", "shopping", "recipes", "receipts", "config"}
ID_RE = re.compile(r"^[A-Za-z0-9_.\-]{1,80}$")
MAX_DOC = 256 * 1024
MAX_BODY = 25 * 1024 * 1024
OPS = {"==", "!=", "<", "<=", ">", ">=", "in", "not-in", "array-contains"}


def log(*a):
    print(time.strftime("%Y-%m-%d %H:%M:%S"), *a, flush=True)


# --------------------------------------------------------------------------
# Opzioni dell'add-on
# --------------------------------------------------------------------------
def _secret(given, fname):
    """Restituisce il segreto indicato nelle opzioni o ne genera uno persistente in /data."""
    tok = (given or "").strip()
    if len(tok) >= 16:
        return tok
    p = os.path.join(DATA_DIR, fname)
    try:
        with open(p, encoding="utf-8") as f:
            tok = f.read().strip()
    except FileNotFoundError:
        tok = ""
    if len(tok) < 16:
        tok = secrets.token_urlsafe(18)
        with open(p, "w", encoding="utf-8") as f:
            f.write(tok)
    return tok


def load_options():
    opt = {}
    try:
        with open(os.path.join(DATA_DIR, "options.json"), encoding="utf-8") as f:
            opt = json.load(f) or {}
    except FileNotFoundError:
        pass
    except Exception as e:  # pragma: no cover
        log("Opzioni illeggibili:", e)
    for k in ("anthropic_api_key", "model", "model_fast", "mcp_token", "spesa_key", "cambusa_key"):
        env = os.environ.get("CAMBUSA_" + k.upper())
        if env:
            opt[k] = env
    tok = (opt.get("mcp_token") or "").strip()
    if len(tok) < 16:
        p = os.path.join(DATA_DIR, "mcp_token.txt")
        try:
            with open(p, encoding="utf-8") as f:
                tok = f.read().strip()
        except FileNotFoundError:
            tok = ""
        if len(tok) < 16:
            tok = secrets.token_urlsafe(24)
            with open(p, "w", encoding="utf-8") as f:
                f.write(tok)
    opt["mcp_token"] = tok
    opt["spesa_key"] = _secret(opt.get("spesa_key"), "spesa_key.txt")
    opt["cambusa_key"] = _secret(opt.get("cambusa_key"), "cambusa_key.txt")
    opt["model"] = (opt.get("model") or "claude-sonnet-5-5").strip()
    opt["model_fast"] = (opt.get("model_fast") or "claude-haiku-5-5").strip()
    return opt


# --------------------------------------------------------------------------
# Archivio documenti (stesso modello dell'artefatto: collezioni di JSON)
# --------------------------------------------------------------------------
class Conflict(Exception):
    pass


class BadRequest(Exception):
    pass


class Store:
    def __init__(self, path):
        self.lock = threading.RLock()
        self.c = sqlite3.connect(path, check_same_thread=False)
        with self.lock:
            self.c.execute("PRAGMA journal_mode=WAL")
            self.c.execute(
                "CREATE TABLE IF NOT EXISTS docs(col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL,"
                " version INTEGER NOT NULL, updated TEXT NOT NULL, PRIMARY KEY(col, id))"
            )
            self.c.execute("CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)")
            self.c.commit()

    @staticmethod
    def split(path):
        parts = [unquote(p) for p in str(path or "").strip("/").split("/")]
        if len(parts) != 2:
            raise BadRequest(f"Percorso non valido: {path!r} (atteso collezione/id)")
        col, did = parts
        if col not in COLLECTIONS:
            raise BadRequest(f"Collezione sconosciuta: {col}")
        if not ID_RE.match(did):
            raise BadRequest(f"Id non valido: {did!r}")
        return col, did

    def rev(self):
        with self.lock:
            r = self.c.execute("SELECT v FROM meta WHERE k='rev'").fetchone()
            return int(r[0]) if r else 0

    def count(self):
        with self.lock:
            return self.c.execute("SELECT COUNT(*) FROM docs").fetchone()[0]

    def _row(self, r):
        return {"id": r[0], "data": json.loads(r[1]), "version": r[2], "updatedAt": r[3]}

    def list(self, col):
        if col not in COLLECTIONS:
            raise BadRequest(f"Collezione sconosciuta: {col}")
        with self.lock:
            rows = self.c.execute(
                "SELECT id, data, version, updated FROM docs WHERE col=? ORDER BY id", (col,)
            ).fetchall()
        return [self._row(r) for r in rows]

    def get(self, col, did):
        with self.lock:
            r = self.c.execute(
                "SELECT id, data, version, updated FROM docs WHERE col=? AND id=?", (col, did)
            ).fetchone()
        return self._row(r) if r else None

    @staticmethod
    def _merge(base, patch):
        out = dict(base)
        for k, v in patch.items():
            if isinstance(v, dict) and v.get("__delete__") is True:
                out.pop(k, None)
            elif isinstance(v, dict) and isinstance(out.get(k), dict):
                out[k] = Store._merge(out[k], v)
            else:
                out[k] = v
        return out

    def write(self, ops):
        """Scrittura atomica: tutte le operazioni o nessuna."""
        if not isinstance(ops, list) or not ops:
            raise BadRequest("Nessuna operazione")
        if len(ops) > 200:
            raise BadRequest("Troppe operazioni in una volta (max 200)")
        now = datetime.now().astimezone().isoformat(timespec="seconds")
        results = []
        with self.lock:
            try:
                for op in ops:
                    kind = op.get("op")
                    col, did = self.split(op.get("path"))
                    cur = self.get(col, did)
                    if "ifVersion" in op and op["ifVersion"] is not None:
                        want = int(op["ifVersion"])
                        have = cur["version"] if cur else None
                        if have != want:
                            raise Conflict(f"{col}/{did}: versione attuale {have}, attesa {want}")
                    if kind == "delete":
                        self.c.execute("DELETE FROM docs WHERE col=? AND id=?", (col, did))
                        results.append({"path": f"{col}/{did}", "deleted": True})
                        continue
                    data = op.get("data")
                    if not isinstance(data, dict):
                        raise BadRequest(f"{col}/{did}: 'data' deve essere un oggetto")
                    if kind == "set":
                        new = data
                    elif kind in ("merge", "update"):
                        if kind == "update" and not cur:
                            raise BadRequest(f"{col}/{did}: il documento non esiste")
                        new = self._merge(cur["data"] if cur else {}, data)
                    else:
                        raise BadRequest(f"Operazione sconosciuta: {kind}")
                    raw = json.dumps(new, ensure_ascii=False, separators=(",", ":"))
                    if len(raw.encode()) > MAX_DOC:
                        raise BadRequest(f"{col}/{did}: documento troppo grande")
                    ver = (cur["version"] + 1) if cur else 1
                    self.c.execute(
                        "INSERT INTO docs(col,id,data,version,updated) VALUES(?,?,?,?,?)"
                        " ON CONFLICT(col,id) DO UPDATE SET data=excluded.data, version=excluded.version,"
                        " updated=excluded.updated",
                        (col, did, raw, ver, now),
                    )
                    results.append({"path": f"{col}/{did}", "version": ver})
                self.c.execute(
                    "INSERT INTO meta(k,v) VALUES('rev','1') ON CONFLICT(k) DO UPDATE SET v=CAST(v AS INTEGER)+1"
                )
                self.c.commit()
            except Exception:
                self.c.rollback()
                raise
        return results

    def export(self):
        return {c: self.list(c) for c in sorted(COLLECTIONS)}


# --------------------------------------------------------------------------
# Logica della dispensa (porta lato server di alcune funzioni dell'app)
# --------------------------------------------------------------------------
def today():
    return date.today()


def ymd(d):
    return d.isoformat()


def parse_day(s):
    try:
        return date.fromisoformat(str(s)[:10])
    except Exception:
        return None


def norm(s):
    s = unicodedata.normalize("NFD", str(s or "").lower())
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def new_id(prefix="c"):
    return prefix + format(int(time.time() * 1000), "x") + secrets.token_hex(2)


def is_home(it):
    if not isinstance(it, dict):
        return False
    if it.get("homemade") is True:
        return True
    t = norm(" ".join([str(it.get("brand") or ""), str(it.get("name") or "")]))
    return bool(re.search(r"\b(fatt[oaie]|preparat[oaie]|cucinat[oaie]) in casa\b|\bhome ?made\b|\bcasalingh", t))


def li_name(it):
    name = str(it.get("name") or "").strip()
    brand = str(it.get("brand") or "").strip()
    if brand and norm(brand) not in norm(name):
        return f"{name} {brand}".strip()
    return name


def deadline(it):
    """Data entro cui consumare: la più vicina fra scadenza e limite dopo l'apertura."""
    exp = parse_day(it.get("expiry"))
    best, why = exp, ("tmc" if it.get("dateType") == "tmc" else "scadenza") if exp else None
    if it.get("opened") and int(it.get("afterOpen") or 0) > 0:
        o = parse_day(it.get("openedAt"))
        if o:
            lim = o + timedelta(days=int(it.get("afterOpen")))
            if best is None or lim < best:
                best, why = lim, "aperto"
    return best, why


def compact(d):
    it = d["data"]
    dl, why = deadline(it)
    out = {
        "id": d["id"],
        "version": d["version"],
        "nome": it.get("name"),
        "marca": it.get("brand") or None,
        "formato": it.get("format") or None,
        "quantita": it.get("qty"),
        "porzione": it.get("portion"),
        "aperto": bool(it.get("opened")),
        "posizione": it.get("location"),
        "categoria": it.get("category"),
        "scadenza": it.get("expiry") or None,
        "tipo_data": it.get("dateType") or None,
        "stato": it.get("status") or "active",
    }
    if dl:
        out["consumare_entro"] = ymd(dl)
        out["giorni"] = (dl - today()).days
        out["motivo_data"] = why
    if it.get("notes"):
        out["note"] = it.get("notes")
    return out


class Pantry:
    def __init__(self, store):
        self.s = store

    def items(self, status="active"):
        out = []
        for d in self.s.list("items"):
            st = d["data"].get("status") or "active"
            if status in (None, "tutti") or st == status:
                out.append(d)
        return out

    def open_list(self):
        return [d for d in self.s.list("shopping") if not d["data"].get("done")]

    def in_list(self, it_or_name):
        if isinstance(it_or_name, dict):
            n, iid = norm(li_name(it_or_name)), it_or_name.get("id")
        else:
            n, iid = norm(it_or_name), None
        for d in self.open_list():
            v = d["data"]
            if (iid and v.get("itemId") == iid) or (n and norm(v.get("name")) == n):
                return True
        return False

    def add_to_list(self, it_or_name, src="manuale", note=""):
        if isinstance(it_or_name, dict) and is_home(it_or_name):
            return None
        name = (li_name(it_or_name) if isinstance(it_or_name, dict) else str(it_or_name)).strip()[:80]
        if not name or self.in_list(it_or_name):
            return None
        lid = new_id("l")
        o = {
            "id": lid,
            "name": name,
            "note": (note or (str(it_or_name.get("format") or "") if isinstance(it_or_name, dict) else ""))[:40],
            "itemId": it_or_name.get("id", "") if isinstance(it_or_name, dict) else "",
            "done": False,
            "src": src,
            "addedTs": int(time.time() * 1000),
            "doneTs": 0,
        }
        self.s.write([{"op": "set", "path": f"shopping/{lid}", "data": o}])
        return o

    def consume(self, item_id, f=1.0, discarded=False):
        d = self.s.get("items", item_id)
        if not d:
            raise BadRequest(f"Prodotto {item_id} non trovato")
        it = d["data"]
        if (it.get("status") or "active") != "active":
            raise BadRequest(f"{it.get('name')} non è attivo (stato: {it.get('status')})")
        f = max(0.0, float(f))
        t, now = ymd(today()), int(time.time() * 1000)
        left = float(it.get("portion") if it.get("portion") is not None else 1) if it.get("opened") else 1.0
        nl = round((left - f) * 4) / 4
        done_status = "discarded" if discarded else "consumed"
        qty = float(it.get("qty") or 1)
        ops, fin = [], False
        if qty > 1 and not it.get("opened"):
            rest = dict(it, qty=qty - 1 if qty % 1 else int(qty - 1))
            nid = new_id(str(it.get("id") or "x").split("-")[0][:8] + "-")
            if nl <= 0:
                one = dict(it, id=nid, qty=1, status=done_status, doneAt=t, doneTs=now)
            else:
                one = dict(it, id=nid, qty=1, opened=True, openedAt=t, portion=nl)
            ops = [
                {"op": "set", "path": f"items/{item_id}", "data": rest, "ifVersion": d["version"]},
                {"op": "set", "path": f"items/{nid}", "data": one},
            ]
        elif nl <= 0:
            fin = True
            ops = [{"op": "set", "path": f"items/{item_id}",
                    "data": dict(it, status=done_status, doneAt=t, doneTs=now), "ifVersion": d["version"]}]
        else:
            opened_at = it.get("openedAt") if it.get("opened") and parse_day(it.get("openedAt")) else t
            ops = [{"op": "set", "path": f"items/{item_id}",
                    "data": dict(it, opened=True, openedAt=opened_at, portion=nl), "ifVersion": d["version"]}]
        res = self.s.write(ops)
        added = None
        if fin:
            others = [x for x in self.items("active") if norm(x["data"].get("name")) == norm(it.get("name"))]
            if not others:
                added = self.add_to_list(it, "finito")
        return {"scritture": res, "finito": fin, "aggiunto_alla_spesa": added["name"] if added else None}

    # -- consumo a pezzi (bustine, capsule, vasetti, lavaggi) --
    RESTANO = re.compile(r"\bne\s+rest(?:ano|a|avano|ava)(\s+(?:circa\s+)?)(\d+)(\s+[a-zàèéìòù]+)?", re.I)
    PEZZI = (r"bustin[ae]|buste|filtri|capsul[ae]|cialde|vasett[io]|lavagg[io]|pezz[io]|pz|stick|uov[ao]|panini|"
             r"lattin[ae]|bottigli[ae]|fogli|biscotti|pucce|fette|merendin[ae]|porzioni|cubetti|rotoli|compresse|"
             r"pastiglie|tabs|sacchetti|limoni|pouch|brioche|piadine|hamburger")
    UNO = {"bustine": "bustina", "capsule": "capsula", "cialde": "cialda", "vasetti": "vasetto", "lavaggi": "lavaggio",
           "pezzi": "pezzo", "uova": "uovo", "lattine": "lattina", "bottiglie": "bottiglia", "fogli": "foglio",
           "biscotti": "biscotto", "limoni": "limone", "panini": "panino", "filtri": "filtro", "fette": "fetta",
           "merendine": "merendina", "porzioni": "porzione", "cubetti": "cubetto", "rotoli": "rotolo"}
    PIU = {v: k for k, v in UNO.items()}

    @classmethod
    def _restano_testo(cls, n, spazio=" ", parola=""):
        w = parola.strip()
        if w:
            w = " " + (cls.UNO if n == 1 else cls.PIU).get(w.lower(), w)
        return f"ne resta{'' if n == 1 else 'no'}{spazio}{n}{w}"

    def _contenuto(self, it):
        """Pezzi di una confezione intera, se il formato lo dice: "6 panini", "scatola da 50". Altrimenti None."""
        f = self.RESTANO.sub(" ", str(it.get("format") or ""))
        if re.match(r"limoni?\b", norm(it.get("name"))) and re.search(r"\d+\s*limoni", f, re.I):
            return max(1, round(self.pack_units(it, 1)))
        m = (re.search(r"\b(\d+)\s*(?:" + self.PEZZI + r")\b", f, re.I)
             or re.search(r"\b(?:scatola|confezione|pacco|astuccio)\s+da\s+(\d+)\b(?!\s*(?:g|gr|kg|ml|cl|l|cm|m)\b)(?!\s*x)", f, re.I))
        return int(m.group(1)) or None if m else None

    def _abitudine(self, it, item_id, attiva):
        """L'abitudine di questo prodotto. Se attiva vale anche per un'altra confezione uguale (es. la scorta in garage)."""
        altra = None
        for r in self.s.list("routines"):
            v = r["data"]
            try:
                on = not v.get("paused") and float(v.get("perDay") or 0) > 0
            except Exception:
                on = False
            if on != attiva:
                continue
            if v.get("itemId") == item_id:
                return r
            d = self.s.get("items", v.get("itemId")) if ID_RE.match(str(v.get("itemId") or "")) else None
            if not attiva or not d:
                continue
            lim = all(re.match(r"limoni?\b", norm(x.get("name"))) and x.get("category") == "frutta" for x in (it, d["data"]))
            if lim or (norm(d["data"].get("name")) == norm(it.get("name"))
                       and norm(d["data"].get("brand")) == norm(it.get("brand"))):
                altra = altra or r
        return altra

    def consume_pieces(self, item_id, n, discarded=False):
        d = self.s.get("items", item_id)
        if not d:
            raise BadRequest(f"Prodotto {item_id} non trovato")
        it, nome = d["data"], d["data"].get("name") or "Prodotto"
        if (it.get("status") or "active") != "active":
            raise BadRequest(f"{nome} non è attivo (stato: {it.get('status')})")
        if isinstance(n, bool) or float(n) != int(float(n)) or float(n) < 1:
            raise BadRequest("pezzi deve essere un numero intero, da 1 in su")
        n = int(float(n))
        num = lambda x: str(int(x)) if float(x) == int(x) else str(round(x, 1)).replace(".", ",")

        r = self._abitudine(it, item_id, True)
        if r:
            v = r["data"]
            c = self.s.get("items", v["itemId"])
            left = self.units_left(c["data"], v) if c and (c["data"].get("status") or "active") == "active" else 0
            u = v.get("unit") or "pezzi"
            return {"scalato": False, "gia_contato": True, "restano": round(left, 1), "unita": u,
                    "messaggio": f"{nome}: già contato dall'abitudine ({num(float(v['perDay']))} al giorno). "
                                 f"Restano {num(left)} {u}."}

        f, q = str(it.get("format") or ""), max(1, int(float(it.get("qty") or 1)))
        m, tot, pausa = self.RESTANO.search(f), self._contenuto(it), self._abitudine(it, item_id, False)
        intera = not it.get("opened") and float(it.get("portion") if it.get("portion") is not None else 1) >= 1
        if m:
            c = int(m.group(2))
        elif pausa:
            pp = max(1.0, float(pausa["data"].get("perPack") or 1))
            c = int(round(self.units_left(it, pausa["data"]) - (q - 1) * pp))
        elif tot and intera:
            c = tot
        else:
            return {"scalato": False, "da_chiedere": True, "id": item_id, "version": d["version"], "formato": f or None,
                    "messaggio": f"{nome}: non so quanti pezzi restano, va chiesto. Chiedi quanti ne restano adesso e poi "
                                 "scrivilo con cambusa_scrivi (merge su items/<id>, campo format): "
                                 f"\"{f + ' ' if f else ''}(ne restano N)\"."}
        t, now, left = ymd(today()), int(time.time() * 1000), max(0, c - n)
        ops, fin, added = [], left == 0, None
        pulito = re.sub(r"\s*[(,]?\s*" + self.RESTANO.pattern + r"\s*\)?", "", f, flags=re.I).strip(" ,")
        if fin:
            uno = dict(it, qty=1, status="discarded" if discarded else "consumed", doneAt=t, doneTs=now)
            if q > 1:
                nid = new_id(str(it.get("id") or "x").split("-")[0][:8] + "-")
                ops = [{"op": "set", "path": f"items/{item_id}", "ifVersion": d["version"],
                        "data": dict(it, qty=q - 1, opened=False, openedAt="", portion=1, format=pulito)},
                       {"op": "set", "path": f"items/{nid}", "data": dict(uno, id=nid)}]
            else:
                ops = [{"op": "set", "path": f"items/{item_id}", "data": uno, "ifVersion": d["version"]}]
        else:
            if m:
                nf = f[:m.start()] + self._restano_testo(left, m.group(1), m.group(3) or "") + f[m.end():]
            else:
                nf = (f"{f} ({self._restano_testo(left)})" if f else self._restano_testo(left))
            p = float(it.get("portion") if it.get("portion") is not None else 1)
            p = min(1, max(0.25, round(left / tot * 4) / 4)) if tot else min(p, 0.25) if left <= 3 else p
            aperto = dict(it, format=nf, opened=True, portion=p,
                          openedAt=it.get("openedAt") if it.get("opened") and parse_day(it.get("openedAt")) else t)
            if q > 1 and intera and not m:  # più confezioni chiuse: ne apre una sola
                nid = new_id(str(it.get("id") or "x").split("-")[0][:8] + "-")
                ops = [{"op": "set", "path": f"items/{item_id}", "data": dict(it, qty=q - 1), "ifVersion": d["version"]},
                       {"op": "set", "path": f"items/{nid}", "data": dict(aperto, id=nid, qty=1)}]
            else:
                ops = [{"op": "set", "path": f"items/{item_id}", "data": aperto, "ifVersion": d["version"]}]
        if pausa:
            v = pausa["data"]
            ops.append({"op": "set", "path": f"routines/{pausa['id']}", "ifVersion": pausa["version"],
                        "data": dict(v, unitsLeft=max(0, left + (q - 1) * float(v.get("perPack") or 1)))})
        res = self.s.write(ops)
        if fin and q == 1 and not [x for x in self.items("active") if norm(x["data"].get("name")) == norm(it.get("name"))]:
            added = self.add_to_list(it, "finito")
        msg = f"{nome}: " + ("finito" if fin and q == 1 else f"finita una confezione, ne resta{'' if q == 2 else 'no'} {q - 1}"
                             if fin else self._restano_testo(left, parola=(m.group(3) if m else "") or "")
                             + (f", più {q - 1} confezion{'e chiusa' if q == 2 else 'i chiuse'}" if q > 1 else ""))
        if n > c:
            msg += f" (ne risultavano solo {c})"
        return {"scalato": True, "restano": left, "finito": fin and q == 1, "messaggio": msg + ".", "scritture": res,
                "aggiunto_alla_spesa": added["name"] if added else None}

    # -- abitudini giornaliere (tè, detersivi…): prima girava nel browser --
    @staticmethod
    def sync_item(it, r, left):
        pp = max(1.0, float(r.get("perPack") or 1))
        if left <= 0:
            return dict(it, status="consumed", doneAt=ymd(today()), doneTs=int(time.time() * 1000))
        import math
        packs = math.ceil(left / pp - 1e-9)
        frac = (left - (packs - 1) * pp) / pp
        opened = frac < 0.999
        return dict(
            it,
            status="active",
            qty=packs,
            opened=opened,
            openedAt=(it.get("openedAt") or ymd(today())) if opened else "",
            portion=min(1, max(0.25, round(frac * 4) / 4)) if opened else 1,
        )

    SOTTO = ("garage", "cantina")

    @staticmethod
    def _amount(it):
        q = float(it.get("qty") or 1)
        p = it.get("portion")
        return q - 1 + (float(p if p is not None else 1) if it.get("opened") else 1.0)

    @staticmethod
    def pack_units(it, per_pack):
        """Quante unità contiene una confezione: bottiglie di una cassa, limoni di una rete, bustine di una scatola."""
        n, f, q = norm(it.get("name")), str(it.get("format") or ""), max(1.0, float(it.get("qty") or 1))
        if re.match(r"acqua\b", n):
            m = re.search(r"(\d+)\s*x\s*[\d.,]+\s*(?:ml|cl|l)\b", f, re.I)
            return float(m.group(1)) if m else 1.0
        if re.match(r"limoni?\b", n):
            m = re.search(r"ne rest\w+\s+(\d+)", f, re.I) or re.search(r"(\d+)\s*limoni", f, re.I)
            return max(1.0, float(m.group(1))) / q if m else max(1.0, float(per_pack or 1))
        m = re.search(r"\bda\s+(\d+)\b(?!\s*(?:g|kg|ml|cl|l)\b)", f, re.I)
        return float(m.group(1)) if m else max(1.0, float(per_pack or 1))

    def units_left(self, it, v):
        """Unità rimaste. Se qualcuno ha corretto a mano il prodotto, vale il prodotto."""
        pp, left = max(1.0, float(v.get("perPack") or 1)), float(v.get("unitsLeft") or 0)
        if left <= 0 or abs(self._amount(self.sync_item(it, v, left)) - self._amount(it)) > 0.01:
            return self._amount(it) * pp
        return left

    def next_pack(self, old, skip):
        """La prossima confezione uguale già in casa (garage e cantina no: vanno prima portate su)."""
        if not old:
            return None
        n, b = norm(old.get("name")), norm(old.get("brand"))
        lim = bool(re.match(r"limoni?\b", n))
        c = [d for d in self.items("active") if d["id"] not in skip and d["data"].get("location") not in self.SOTTO
             and ((norm(d["data"].get("name")) == n and norm(d["data"].get("brand")) == b)
                  or (lim and re.match(r"limoni?\b", norm(d["data"].get("name"))) and d["data"].get("category") == "frutta"))]
        c.sort(key=lambda d: (not d["data"].get("opened"), d["data"].get("expiry") or "9999", d["id"]))
        return c[0] if c else None

    @staticmethod
    def with_count(it, left):
        """Aggiorna il numero scritto nel formato, se c'è: "ne restano 5 limoni"."""
        f, k = str(it.get("format") or ""), str(int(-(-left // 1)))
        g = Pantry.RESTANO.sub(lambda m: Pantry._restano_testo(int(k), m.group(1), m.group(3) or ""), f)
        if g == f and re.match(r"limoni?\b", norm(it.get("name"))):
            g = re.sub(r"\d+(\s*limoni)", lambda m: k + m.group(1), f, flags=re.I)
        return dict(it, format=g) if g != f else it

    def apply_routines(self):
        day = today()
        n = 0
        for r in self.s.list("routines"):
            v = r["data"]
            try:
                per = float(v.get("perDay") or 0)
            except Exception:
                continue
            if v.get("paused") or per <= 0:
                continue
            last = parse_day(v.get("lastDate"))
            if not last:
                continue
            dd = max(0, (day - last).days)
            iid = str(v.get("itemId") or "")
            cur = self.s.get("items", iid) if ID_RE.match(iid) else None
            vivo = bool(cur) and (cur["data"].get("status") or "active") == "active"
            if dd <= 0 and vivo:
                continue
            need, skip, ops, old = per * dd, {iid}, [], (cur["data"] if cur else {"name": v.get("name"), "brand": v.get("brand")})
            left = self.units_left(cur["data"], v) - need if vivo else -need
            nv = dict(v)
            while True:
                if vivo:
                    it = self.sync_item(cur["data"], nv, max(0.0, round(left * 100) / 100))
                    if left > 0:
                        it = self.with_count(it, left)
                    ops.append({"op": "set", "path": f"items/{cur['id']}", "data": it, "ifVersion": cur["version"]})
                if left > 0:
                    break
                nx = self.next_pack(old, skip)
                if not nx:
                    break
                pp = self.pack_units(nx["data"], v.get("perPack"))
                cur, vivo, old = nx, True, nx["data"]
                skip.add(nx["id"])
                nv = dict(nv, itemId=nx["id"], perPack=int(pp) if pp == int(pp) else pp, name=nx["data"].get("name") or v.get("name"))
                left += self._amount(nx["data"]) * pp
            nv.update(unitsLeft=max(0.0, round(left * 100) / 100), lastDate=ymd(day))
            if nv == v:
                continue
            ops.insert(0, {"op": "set", "path": f"routines/{r['id']}", "data": nv, "ifVersion": r["version"]})
            try:
                self.s.write(ops)
                n += 1
            except Conflict:
                pass
        if n:
            log(f"Abitudini applicate: {n}")
        return n

    def summary(self):
        act = [compact(d) for d in self.items("active")]
        expired = [x for x in act if x.get("giorni") is not None and x["giorni"] < 0 and x.get("motivo_data") != "tmc"]
        tmc_past = [x for x in act if x.get("giorni") is not None and x["giorni"] < 0 and x.get("motivo_data") == "tmc"]
        soon = [x for x in act if x.get("giorni") is not None and 0 <= x["giorni"] <= 3]
        opened = [x for x in act if x["aperto"]]
        lst = [d["data"].get("name") for d in self.open_list()]
        key = lambda x: x.get("giorni", 999)
        return {
            "oggi": ymd(today()),
            "prodotti_attivi": len(act),
            "scaduti": sorted(expired, key=key),
            "oltre_tmc_da_verificare": sorted(tmc_past, key=key),
            "entro_3_giorni": sorted(soon, key=key),
            "aperti": sorted(opened, key=key),
            "lista_spesa": lst,
        }


# --------------------------------------------------------------------------
# Claude via API (per foto e scontrini dall'app)
# --------------------------------------------------------------------------
class AIError(Exception):
    pass


def ask_claude(opt, prompt, images=None, tier="default", max_tokens=32000):
    key = (opt.get("anthropic_api_key") or "").strip()
    if not key:
        raise AIError("Chiave API di Claude non impostata: aggiungila nella configurazione di Cambusa in Home Assistant.")
    model = opt["model_fast"] if tier == "fast" else opt["model"]
    content = []
    for img in images or []:
        m = re.match(r"^data:(image/[a-z0-9.+-]+);base64,(.+)$", str(img), re.S)
        if not m:
            continue
        content.append({"type": "image", "source": {"type": "base64", "media_type": m.group(1), "data": m.group(2)}})
    content.append({"type": "text", "text": str(prompt)})
    body = {
        "model": model,
        "max_tokens": max_tokens,
        "system": "Rispondi esclusivamente con JSON valido, senza testo prima o dopo e senza blocchi di codice.",
        "messages": [{"role": "user", "content": content}],
        # I modelli recenti ragionano prima di rispondere e il ragionamento conta in max_tokens:
        # limite ampio e ragionamento breve, così la risposta non viene tagliata e costa poco.
        "output_config": {"effort": "medium" if images else "low"},
    }
    out = None
    while out is None:
        req = urllib.request.Request(
            "https://api.anthropic.com/v1/messages",
            data=json.dumps(body).encode(),
            headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                out = json.load(r)
        except urllib.error.HTTPError as e:
            detail = ""
            try:
                detail = json.load(e).get("error", {}).get("message", "")
            except Exception:
                pass
            low = detail.lower()
            if e.code == 400 and "output_config" in body and ("effort" in low or "output_config" in low):
                body.pop("output_config")  # modello che non prevede l'impostazione
                continue
            if e.code == 400 and "max_tokens" in low and body["max_tokens"] > 8000:
                body["max_tokens"] = 8000  # modello con un limite più basso
                continue
            log(f"Claude errore {e.code}: {detail}")
            if "credit balance" in low:
                raise AIError("Credito API di Claude esaurito: ricaricalo su platform.claude.com, alla voce Billing.")
            if e.code == 401:
                raise AIError("Chiave API di Claude non valida: controllala nella configurazione di Cambusa.")
            if e.code == 404:
                raise AIError(f"Il modello {model} non è disponibile: controllalo nella configurazione di Cambusa.")
            if e.code in (429, 529):
                raise AIError("Claude è occupato o hai raggiunto un limite: riprova tra un minuto.")
            raise AIError(f"Claude ha risposto con errore {e.code}: {detail}".strip(": "))
        except Exception as e:
            log("Claude non raggiungibile:", repr(e))
            raise AIError(f"Non riesco a raggiungere Claude: {e}")
    if out.get("stop_reason") == "max_tokens":
        log("Risposta di Claude tagliata per lunghezza")
        raise AIError("La risposta di Claude era troppo lunga ed è stata tagliata: riprova.")
    if out.get("stop_reason") == "refusal":
        raise AIError("Claude non ha voluto rispondere a questa richiesta.")
    return "".join(b.get("text", "") for b in out.get("content", []) if b.get("type") == "text")


def parse_json_text(t):
    t = str(t or "").strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    try:
        return json.loads(t)
    except Exception:
        pass
    for o, c in (("{", "}"), ("[", "]")):
        i, j = t.find(o), t.rfind(c)
        if i != -1 and j > i:
            try:
                return json.loads(t[i: j + 1])
            except Exception:
                continue
    raise AIError("La risposta di Claude non era JSON valido")


# --------------------------------------------------------------------------
# Connettore MCP
# --------------------------------------------------------------------------
MCP_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
MCP_INSTRUCTIONS = (
    "Cambusa è la dispensa di casa (frigo, freezer, dispensa dolce, dispensa salato, pasta e riso, farine e torte, acqua latte e bevande, garage, cantinetta di casa, cantinetta in cantina) con scadenze, "
    "lista della spesa, abitudini giornaliere e scontrini. Per le domande veloci usa cambusa_riepilogo "
    "e cambusa_cerca; per segnare finito o sprecato usa cambusa_consuma (pezzi per bustine, capsule, vasetti, lavaggi; quantita per la confezione o una sua parte); per la lista usa cambusa_lista_spesa; "
    "per modifiche dettagliate leggi il documento e scrivi con cambusa_scrivi passando ifVersion. "
    "Il cibo fatto in casa non va mai messo nella lista della spesa. Rispondi in italiano."
)


def tool(name, desc, props=None, required=None):
    return {
        "name": name,
        "description": desc,
        "inputSchema": {"type": "object", "properties": props or {}, "required": required or [],
                        "additionalProperties": False},
    }


TOOLS = [
    tool("cambusa_riepilogo",
         "Situazione della dispensa: scaduti, in scadenza entro 3 giorni, prodotti aperti, lista della spesa."),
    tool("cambusa_cerca",
         "Cerca prodotti per testo (nome, marca, formato, note) e filtri. Restituisce id, versione, quantità, "
         "porzione rimasta, posizione e scadenza.",
         {
             "testo": {"type": "string", "description": "Parole da cercare, es. 'latte' o 'polpa mutti'"},
             "posizione": {"type": "string", "enum": ["frigo", "freezer", "dolce", "salato", "pasta", "farine", "bevande", "garage", "cantinetta", "cantina"],
                           "description": "cantinetta = Cantinetta casa; cantina = Cantinetta cantina (giù in cantina); pasta = Pasta e riso; farine = Farine e torte; bevande = Acqua, latte, bevande in cucina, sotto il forno"},
             "categoria": {"type": "string"},
             "stato": {"type": "string", "enum": ["active", "consumed", "discarded", "tutti"],
                       "description": "Predefinito: active"},
             "limite": {"type": "integer", "minimum": 1, "maximum": 500},
         }),
    tool("cambusa_consuma",
         "Segna un prodotto come finito (mangiato, bevuto, usato) o sprecato, del tutto o in parte. "
         "SPRECATO vale solo per cibo non consumato: scaduto, andato a male, avanzato e gettato. Se la persona dice di aver "
         "buttato la bottiglia, la lattina, il vasetto o la confezione vuota, il prodotto è FINITO, non sprecato. Usa UNO solo tra 'pezzi' e 'quantita'. "
         "PEZZI: quando la persona dice un numero di unità contenute nella confezione, come bustine, capsule, vasetti, "
         "lavaggi, uova, biscotti (\"ho usato due bustine di tè\" = pezzi 2). Non convertirlo mai in frazione. "
         "QUANTITA: quando parla della confezione intera o di una sua parte (\"ho finito la pasta\" = 1, \"metà "
         "passata\" = 0.5, \"un quarto\" = 0.25). Con 'pezzi' leggi 'messaggio' nella risposta e riferiscilo: "
         "gia_contato = il prodotto ha un consumo abituale che scala da solo, è tutto a posto, non fare altro e non "
         "aggiungere note; da_chiedere = non si sa quanti ne restano, chiedilo alla persona; altrimenti dice quanti "
         "ne restano. Se il prodotto ha più confezioni chiuse, ne apre una sola. Quando un prodotto finisce lo "
         "aggiunge alla lista della spesa (tranne il fatto in casa).",
         {
             "id": {"type": "string"},
             "quantita": {"type": "number", "minimum": 0.25, "maximum": 1,
                          "description": "Frazione di UNA confezione. Predefinito 1 (intera). Non usarla con pezzi"},
             "pezzi": {"type": "integer", "minimum": 1,
                       "description": "Numero di unità usate o sprecate: bustine, capsule, vasetti, lavaggi, uova…"},
             "sprecato": {"type": "boolean",
                          "description": "true solo se il cibo non è stato consumato: scaduto, andato a male o gettato"},
         }, ["id"]),
    tool("cambusa_lista_spesa",
         "Legge o modifica la lista della spesa.",
         {
             "azione": {"type": "string", "enum": ["leggi", "aggiungi", "spunta", "togli"]},
             "nome": {"type": "string", "description": "Per aggiungi, oppure per trovare la voce da spuntare/togliere"},
             "nota": {"type": "string"},
             "id": {"type": "string", "description": "Id della voce (alternativo a nome)"},
         }, ["azione"]),
    tool("cambusa_leggi",
         "Legge un documento completo con la sua versione. percorso = collezione/id, es. items/d1213-08, "
         "routines/rt-lipton-yellow, config/fields.",
         {"percorso": {"type": "string"}}, ["percorso"]),
    tool("cambusa_elenca",
         "Elenca i documenti di una collezione (items, routines, shopping, recipes, receipts, config) con filtri "
         "opzionali sui campi di primo livello.",
         {
             "collezione": {"type": "string", "enum": sorted(COLLECTIONS)},
             "filtri": {"type": "array", "items": {"type": "object", "properties": {
                 "campo": {"type": "string"}, "op": {"type": "string", "enum": sorted(OPS)}, "valore": {}},
                 "required": ["campo", "op", "valore"]}},
             "limite": {"type": "integer", "minimum": 1, "maximum": 1000},
         }, ["collezione"]),
    tool("cambusa_scrivi",
         "Scrive in modo atomico (tutte o nessuna). op: set (sostituisce), merge (unisce i campi, crea se manca), "
         "update (unisce, il documento deve esistere), delete. Passa ifVersion per i documenti esistenti, "
         "letta con cambusa_leggi/cambusa_elenca/cambusa_cerca. Per togliere un campo in merge: {\"campo\": {\"__delete__\": true}}.",
         {"operazioni": {"type": "array", "minItems": 1, "maxItems": 200, "items": {"type": "object", "properties": {
             "op": {"type": "string", "enum": ["set", "merge", "update", "delete"]},
             "percorso": {"type": "string"},
             "dati": {"type": "object"},
             "ifVersion": {"type": "integer"}}, "required": ["op", "percorso"]}}},
         ["operazioni"]),
]


def match_filter(v, op, val):
    try:
        if op == "==":
            return v == val
        if op == "!=":
            return v != val
        if op == "in":
            return v in (val or [])
        if op == "not-in":
            return v not in (val or [])
        if op == "array-contains":
            return isinstance(v, list) and val in v
        if v is None:
            return False
        return {"<": v < val, "<=": v <= val, ">": v > val, ">=": v >= val}[op]
    except Exception:
        return False


class MCP:
    def __init__(self, store, pantry):
        self.s, self.p = store, pantry

    def call(self, name, a):
        a = a or {}
        if name == "cambusa_riepilogo":
            return self.p.summary()
        if name == "cambusa_cerca":
            words = norm(a.get("testo")).split()
            out = []
            for d in self.p.items(a.get("stato") or "active"):
                v = d["data"]
                if a.get("posizione") and v.get("location") != a["posizione"]:
                    continue
                if a.get("categoria") and norm(v.get("category")) != norm(a["categoria"]):
                    continue
                hay = " " + norm(" ".join(str(v.get(k) or "") for k in ("name", "brand", "format", "notes", "category"))) + " "
                if words and not all((" " + w) in hay for w in words):
                    continue
                out.append(compact(d))
            out.sort(key=lambda x: (x.get("giorni") is None, x.get("giorni") or 0))
            return {"trovati": len(out), "prodotti": out[: int(a.get("limite") or 100)]}
        if name == "cambusa_consuma":
            if a.get("pezzi") is not None:
                return self.p.consume_pieces(a["id"], a["pezzi"], bool(a.get("sprecato") or a.get("buttato")))
            return self.p.consume(a["id"], a.get("quantita", 1), bool(a.get("sprecato") or a.get("buttato")))
        if name == "cambusa_lista_spesa":
            act = a.get("azione")
            if act == "leggi":
                return {"lista": [dict(id=d["id"], **{k: d["data"].get(k) for k in ("name", "note", "src")})
                                  for d in self.p.open_list()]}
            if act == "aggiungi":
                if not a.get("nome"):
                    raise BadRequest("Serve il nome")
                o = self.p.add_to_list(a["nome"], "assistente", a.get("nota") or "")
                return {"aggiunto": bool(o), "voce": o, "nota": None if o else "Già presente in lista"}
            target = None
            for d in self.p.open_list():
                if (a.get("id") and d["id"] == a["id"]) or (a.get("nome") and norm(a["nome"]) in norm(d["data"].get("name"))):
                    target = d
                    break
            if not target:
                raise BadRequest("Voce non trovata nella lista")
            if act == "spunta":
                self.s.write([{"op": "set", "path": f"shopping/{target['id']}", "ifVersion": target["version"],
                               "data": dict(target["data"], done=True, doneTs=int(time.time() * 1000))}])
                return {"spuntato": target["data"].get("name")}
            if act == "togli":
                self.s.write([{"op": "delete", "path": f"shopping/{target['id']}"}])
                return {"tolto": target["data"].get("name")}
            raise BadRequest("Azione sconosciuta")
        if name == "cambusa_leggi":
            col, did = self.s.split(a.get("percorso"))
            d = self.s.get(col, did)
            return d or {"esiste": False}
        if name == "cambusa_elenca":
            docs = self.s.list(a.get("collezione"))
            for f in a.get("filtri") or []:
                if f.get("op") not in OPS:
                    raise BadRequest(f"Operatore non valido: {f.get('op')}")
                docs = [d for d in docs if match_filter(d["data"].get(f.get("campo")), f["op"], f.get("valore"))]
            return {"totale": len(docs), "documenti": docs[: int(a.get("limite") or 200)]}
        if name == "cambusa_scrivi":
            ops = []
            for o in a.get("operazioni") or []:
                x = {"op": o.get("op"), "path": o.get("percorso")}
                if "dati" in o:
                    x["data"] = o["dati"]
                if o.get("ifVersion") is not None:
                    x["ifVersion"] = o["ifVersion"]
                ops.append(x)
            return {"risultati": self.s.write(ops)}
        raise BadRequest(f"Strumento sconosciuto: {name}")

    def handle(self, msg):
        if not isinstance(msg, dict):
            return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Richiesta non valida"}}
        mid, method, params = msg.get("id"), msg.get("method"), msg.get("params") or {}
        if mid is None:
            return None  # notifica
        try:
            if method == "initialize":
                want = params.get("protocolVersion")
                return self.ok(mid, {
                    "protocolVersion": want if want in MCP_PROTOCOLS else MCP_PROTOCOLS[1],
                    "capabilities": {"tools": {"listChanged": False}},
                    "serverInfo": {"name": "cambusa", "title": "Cambusa", "version": VERSION},
                    "instructions": MCP_INSTRUCTIONS,
                })
            if method == "ping":
                return self.ok(mid, {})
            if method == "tools/list":
                return self.ok(mid, {"tools": TOOLS})
            if method == "tools/call":
                try:
                    res = self.call(params.get("name"), params.get("arguments"))
                    txt = json.dumps(res, ensure_ascii=False, default=str)
                    return self.ok(mid, {"content": [{"type": "text", "text": txt}], "isError": False})
                except (BadRequest, Conflict, KeyError, ValueError, TypeError) as e:
                    return self.ok(mid, {"content": [{"type": "text", "text": f"Errore: {e}"}], "isError": True})
            if method in ("resources/list", "prompts/list"):
                return self.ok(mid, {method.split("/")[0]: []})
            return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": f"Metodo non supportato: {method}"}}
        except Exception as e:
            log("Errore MCP:", repr(e))
            return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32603, "message": str(e)}}

    @staticmethod
    def ok(mid, result):
        return {"jsonrpc": "2.0", "id": mid, "result": result}


# --------------------------------------------------------------------------
# HTTP
# --------------------------------------------------------------------------
# --------------------------------------------------------------------------
# App "Spesa": lista della spesa da telefono (stile Keep)
# --------------------------------------------------------------------------
REPARTI = [
    ("frutta", "Frutta e verdura"), ("latticini", "Latticini e uova"), ("carne", "Carne, pesce e salumi"),
    ("pane", "Pane, pasta e riso"), ("dispensa", "Dispensa"), ("surgelati", "Surgelati"),
    ("bevande", "Bevande, tè e caffè"), ("dolci", "Dolci e colazione"), ("casa", "Casa e igiene"),
    ("altro", "Altro"),
]
REPARTO_DA_CATEGORIA = {
    "frutta": "frutta", "verdura": "frutta", "latticini": "latticini", "uova": "latticini",
    "carne": "carne", "pesce": "carne", "salumi": "carne", "pane": "pane", "pasta e riso": "pane",
    "conserve": "dispensa", "condimenti": "dispensa", "surgelati": "surgelati", "bevande": "bevande",
    "dolci": "dolci", "detersivi e casa": "casa", "altro": "altro",
}
REPARTO_PAROLE = [
    ("dolci", r"panetton|pandoro|colomba|patatine dolci|\bgelatin|zucchero a velo|\bbudin|crostat|plumcake|crema pastic|wafer|cracker dolci"),
    ("dispensa", r"patatin|\bmais\b|piselli in|pan ?grattat|passata|pelati|polpa di pomodor|concentrato|\bsug(o|hi)\b|\bpesto\b"),
    ("casa", r"acchiappacolor|fazzolett|coton|\bsacch[ei]\b|cuki|fondotint|\bcrema (viso|mani|corpo)|collutor|cerott|carta forno|carta igienic|assorbent|rasoi|lametti|struccant|cotton|dischetti|\bpile\b|batteri[ae]|lampadin|candel[ae]|insetticid|ammoniac|napisan|detergent|balsamo|profum|detersiv|ammorbid|sapone|shampoo|dentifric|spazzolin|carta igien|scottex|rotolon|swiffer|guant|"
             r"sacchett|pannolin|salviet|spugn|candegg|anticalc|sgrassat|deodorant|bagnoschiuma|lavastovigl|pril|"
             r"pellicol|alluminio|tovagliol|piatti di carta|bicchieri"),
    ("surgelati", r"surgelat|gelat|bastoncin|sofficin|findus|ghiacciol|barattolin"),
    ("bevande", r"\bacqua\b|vino|birra|succo|coca|aranciat|tonica|\bte\b|\bthe\b|tisan|camomill|infus|caffe|"
                r"latte di|spremut|prosecco|spumant"),
    ("latticini", r"latte|yogurt|kefir|mozzarell|formagg|burro|ricott|panna|parmigian|grana|pecorin|stracchin|"
                  r"mascarpon|scamorz|provol|gorgonzol|uova|\buovo\b"),
    ("carne", r"\blardo\b|coppa|bistecc|arrosto|polpett|spiedin|\btrota\b|orat[ae]|branzin|vongol|cozze|calamar|polpo|alici|acciug|cotechin|zampon|pollo|tacchin|manzo|maiale|vitell|hamburger|salsicc|prosciutt|speck|salam|mortadell|bresaol|"
              r"guancial|pancett|wurstel|pesce|salmone|tonno fresco|merluzz|gamber|cotolett|macinat|fesa|petto"),
    ("pane", r"\bpan\b|focacc|\bpinsa|puccia|tarall|cous ?cous|\bfarro\b|\borzo\b|quinoa|polenta|pane|pasta|spaghett|penne|fusill|rigaton|maccheron|farfall|midollin|pastin|gnocch|tortell|"
             r"ravioli|lasagn|riso|piadin|crackers|grissin|fette biscottate|sfogli|spatzle|trofie|paccher"),
    ("frutta", r"\blime\b|ananas|melon|anguri|pesch[ea]\b|albicocc|prugn|ciliegi|avocado|mango|castagn|noci\b|asparag|carciof|radicch|\bverza|zenzero|menta\b|timo\b|mel[ae]\b|pere\b|banan|aranc|limon|mandarin|clementin|kiwi|uva\b|frag|lampon|mirtill|insalat|"
               r"lattug|pomodor|zucchin|carot|patat|cipoll|aglio|basilic|prezzemol|salvia|rosmarin|funghi|"
               r"champignon|spinaci|broccol|cavol|finocch|peperon|melanzan|sedan|porr|zucca|rucola|verdur|frutta"),
    ("dolci", r"frollin|cornflake|corn flakes|muesli|confettur|snack|barrett|biscott|cioccolat|nutella|merendin|torta|panetton|pandoro|marmellat|miele|brioche|cereali|"
              r"zucchero|caramell|dolc"),
    ("dispensa", r"origano|zafferan|curry|paprik|cannella|besciamell|salsa|aceto|olio|aceto|sale\b|farina|lievit|passata|polpa|pelati|legum|fagiol|ceci|lentic|tonno|"
                 r"sughi|sugo|pesto|maionese|ketchup|senape|spezie|pepe|dado|brodo|olive|capperi|conserv"),
]
REPARTO_NOME = dict(REPARTI)
REPARTO_ORDINE = {k: i for i, (k, _) in enumerate(REPARTI)}


def guess_reparto(name, category=None):
    if category and category in REPARTO_DA_CATEGORIA:
        return REPARTO_DA_CATEGORIA[category]
    n = norm(name)
    for rep, rx in REPARTO_PAROLE:
        if re.search(rx, n):
            return rep
    return "altro"


class Spesa:
    """Operazioni della lista della spesa usate dall'app Spesa."""

    KEEP_DONE_MS = 36 * 3600 * 1000  # gli spuntati restano visibili 36 ore

    def __init__(self, store, pantry):
        self.s, self.p = store, pantry

    def _cats(self):
        return {d["id"]: d["data"].get("category") for d in self.s.list("items")}

    def _view(self, d, cats):
        v = d["data"]
        cat = cats.get(v.get("itemId") or "")
        rep = v.get("reparto") if v.get("reparto") in REPARTO_NOME else guess_reparto(v.get("name"), cat)
        return {"id": d["id"], "version": d["version"], "name": v.get("name") or "", "note": v.get("note") or "",
                "done": bool(v.get("done")), "doneTs": int(v.get("doneTs") or 0), "addedTs": int(v.get("addedTs") or 0),
                "reparto": rep, "categoria": cat or ""}

    def list(self):
        now = int(time.time() * 1000)
        cats = self._cats()
        out = []
        for d in self.s.list("shopping"):
            v = d["data"]
            if v.get("done") and now - int(v.get("doneTs") or 0) > self.KEEP_DONE_MS:
                continue
            out.append(self._view(d, cats))
        out.sort(key=lambda x: (x["done"], REPARTO_ORDINE.get(x["reparto"], 99), norm(x["name"])))
        return {"rev": self.s.rev(), "items": out, "reparti": [{"id": k, "nome": n} for k, n in REPARTI]}

    def add(self, b):
        name = re.sub(r"\s+", " ", str(b.get("name") or "")).strip()[:80]
        if not name:
            raise BadRequest("Scrivi cosa comprare")
        cid = str(b.get("id") or "")
        if cid and not ID_RE.match(cid):
            raise BadRequest("Id non valido")
        if cid and self.s.get("shopping", cid):
            return {"ok": True, "id": cid, "dup": True}
        for d in self.p.open_list():
            if norm(d["data"].get("name")) == norm(name):
                return {"ok": True, "id": d["id"], "dup": True}
        lid = cid or new_id("l")
        o = {"id": lid, "name": name, "note": str(b.get("note") or "").strip()[:40], "itemId": "", "done": False,
             "doneTs": 0, "src": "spesa", "addedTs": int(b.get("ts") or time.time() * 1000)}
        if b.get("reparto") in REPARTO_NOME:
            o["reparto"] = b["reparto"]
        self.s.write([{"op": "set", "path": f"shopping/{lid}", "data": o}])
        return {"ok": True, "id": lid, "dup": False}

    def _need(self, b):
        lid = str(b.get("id") or "")
        if not ID_RE.match(lid):
            raise BadRequest("Id non valido")
        return lid, self.s.get("shopping", lid)

    def toggle(self, b):
        lid, d = self._need(b)
        if not d:
            return {"ok": True, "gone": True}
        done = bool(b.get("done"))
        self.s.write([{"op": "merge", "path": f"shopping/{lid}",
                       "data": {"done": done, "doneTs": int(b.get("ts") or time.time() * 1000) if done else 0}}])
        return {"ok": True}

    def edit(self, b):
        lid, d = self._need(b)
        if not d:
            return {"ok": True, "gone": True}
        patch = {}
        if "name" in b:
            n = re.sub(r"\s+", " ", str(b.get("name") or "")).strip()[:80]
            if not n:
                raise BadRequest("Il nome non può essere vuoto")
            patch["name"] = n
        if "note" in b:
            patch["note"] = str(b.get("note") or "").strip()[:40]
        if b.get("reparto") in REPARTO_NOME:
            patch["reparto"] = b["reparto"]
        if patch:
            self.s.write([{"op": "merge", "path": f"shopping/{lid}", "data": patch}])
        return {"ok": True}

    def delete(self, b):
        lid, d = self._need(b)
        if d:
            self.s.write([{"op": "delete", "path": f"shopping/{lid}"}])
        return {"ok": True}

    def clear(self, b=None):
        ops = [{"op": "delete", "path": f"shopping/{d['id']}"} for d in self.s.list("shopping") if d["data"].get("done")]
        if ops:
            self.s.write(ops)
        return {"ok": True, "tolti": len(ops)}

    def route(self, method, parts, body):
        """parts: percorso dopo /api/. Restituisce (codice, oggetto)."""
        if method == "GET" and parts == ["rev"]:
            return 200, {"rev": self.s.rev()}
        if method == "GET" and parts == ["list"]:
            return 200, self.list()
        if method == "POST" and len(parts) == 1 and parts[0] in ("add", "toggle", "edit", "delete", "clear"):
            return 200, getattr(self, parts[0])(body() or {})
        if method == "POST" and parts == ["batch"]:
            ops = (body() or {}).get("ops") or []
            if not isinstance(ops, list) or len(ops) > 200:
                raise BadRequest("Operazioni non valide")
            res = []
            for o in ops:
                k = o.get("op") if isinstance(o, dict) else None
                if k not in ("add", "toggle", "edit", "delete", "clear"):
                    res.append({"ok": False, "error": "operazione sconosciuta"})
                    continue
                try:
                    res.append(getattr(self, k)(o))
                except BadRequest as e:
                    res.append({"ok": False, "error": str(e)})
            return 200, {"results": res, "list": self.list()}
        return 404, {"error": "Percorso sconosciuto"}


MIME = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
        ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon",
        ".webmanifest": "application/manifest+json"}


class Base(BaseHTTPRequestHandler):
    server_version = "Cambusa/" + VERSION
    protocol_version = "HTTP/1.1"
    extra_static = {}

    def log_message(self, fmt, *args):
        if DEV:
            log(self.address_string(), fmt % args)

    def send_json(self, code, obj, extra=None):
        raw = json.dumps(obj, ensure_ascii=False, default=str).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def empty(self, code):
        self.send_response(code)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def static_from(self, root, rel):
        rel = rel or "index.html"
        base = os.path.realpath(root)
        p = os.path.realpath(os.path.join(base, rel))
        if not p.startswith(base + os.sep) or not os.path.isfile(p):
            return self.send_json(404, {"error": "Non trovato"})
        with open(p, "rb") as f:
            raw = f.read()
        pagina = p == os.path.join(os.path.realpath(WWW_DIR), "index.html")
        if pagina:
            # ogni versione ha indirizzi propri per script e stili: il telefono non riusa quelli vecchi
            raw = re.sub(r'(<script src="|<link rel="stylesheet" href=")([\w./-]+\.(?:js|css))"',
                         lambda m: m.group(1) + m.group(2) + "?v=" + VERSION + '"', raw.decode("utf-8"))
            raw = raw.replace("<head>", '<head>\n<script>window.CB_V="' + VERSION + '"</script>', 1).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", MIME.get(os.path.splitext(p)[1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store" if pagina else "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        for k, v in self.extra_static.items():
            self.send_header(k, v)
        if p.endswith("sw.js"):
            self.send_header("Service-Worker-Allowed", "./")
        self.end_headers()
        self.wfile.write(raw)

    def redirect(self, loc):
        self.send_response(301)
        self.send_header("Location", loc)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def spesa_api(self, method, parts):
        try:
            code, obj = self.server.app.spesa.route(method, parts, self.body_json)
            return self.send_json(code, obj)
        except BadRequest as e:
            return self.send_json(400, {"error": str(e)})
        except Exception as e:
            log("Errore Spesa:", repr(e))
            return self.send_json(500, {"error": "Errore interno"})

    def body_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise BadRequest("Richiesta troppo grande")
        raw = self.rfile.read(n) if n else b""
        if not raw:
            return {}
        try:
            return json.loads(raw)
        except Exception:
            raise BadRequest("JSON non valido")


class UIHandler(Base):
    def allowed(self):
        if DEV or self.client_address[0] in INGRESS_IPS:
            return True
        self.send_json(403, {"error": "Accesso consentito solo tramite Home Assistant"})
        return False

    def do_GET(self):
        if self.allowed():
            self.route("GET")

    def do_PUT(self):
        if self.allowed():
            self.route("PUT")

    def do_PATCH(self):
        if self.allowed():
            self.route("PATCH")

    def do_POST(self):
        if self.allowed():
            self.route("POST")

    def do_DELETE(self):
        if self.allowed():
            self.route("DELETE")

    def static(self, rel):
        return self.static_from(WWW_DIR, rel)

    def route(self, method):
        app = self.server.app
        path = urlparse(self.path).path
        if path == "/spesa":
            return self.redirect("spesa/")
        if path.startswith("/spesa/"):
            rest = path[len("/spesa/"):]
            if rest.startswith("api/"):
                return self.spesa_api(method, [unquote(p) for p in rest[4:].split("/") if p])
            if method != "GET":
                return self.send_json(405, {"error": "Metodo non consentito"})
            return self.static_from(SPESA_DIR, rest)
        try:
            if not path.startswith("/api/"):
                if method != "GET":
                    return self.send_json(405, {"error": "Metodo non consentito"})
                return self.static(path.lstrip("/"))
            parts = [unquote(p) for p in path[5:].split("/") if p]
            if method == "GET" and parts == ["rev"]:
                return self.send_json(200, {"rev": app.store.rev(), "v": VERSION})
            if method == "GET" and parts == ["status"]:
                return self.send_json(200, {
                    "version": VERSION, "docs": app.store.count(),
                    "ai": bool((app.opt.get("anthropic_api_key") or "").strip()), "model": app.opt["model"],
                })
            if method == "GET" and len(parts) == 2 and parts[0] == "col":
                return self.send_json(200, app.store.list(parts[1]))
            if len(parts) == 3 and parts[0] == "doc":
                col, did = app.store.split(parts[1] + "/" + parts[2])
                if method == "GET":
                    d = app.store.get(col, did)
                    return self.send_json(200, d if d else {"exists": False})
                if method in ("PUT", "PATCH"):
                    b = self.body_json()
                    op = {"op": "set" if method == "PUT" else "merge", "path": f"{col}/{did}", "data": b.get("data")}
                    if b.get("ifVersion") is not None:
                        op["ifVersion"] = b["ifVersion"]
                    return self.send_json(200, app.store.write([op])[0])
                if method == "DELETE":
                    return self.send_json(200, app.store.write([{"op": "delete", "path": f"{col}/{did}"}])[0])
            if method == "POST" and parts == ["write"]:
                return self.send_json(200, {"results": app.store.write(self.body_json().get("ops"))})
            if method == "POST" and parts == ["sample"]:
                b = self.body_json()
                text = ask_claude(app.opt, b.get("prompt") or "", b.get("images") or [], b.get("tier") or "default")
                return self.send_json(200, {"json": parse_json_text(text)})
            if method == "GET" and parts == ["export"]:
                fn = f"cambusa-backup-{ymd(today())}.json"
                return self.send_json(200, {"app": "cambusa", "version": VERSION, "exported": datetime.now().isoformat(),
                                            "collections": app.store.export()},
                                      {"Content-Disposition": f'attachment; filename="{fn}"'})
            if method == "POST" and parts == ["import"]:
                return self.send_json(200, app.import_data(self.body_json()))
            return self.send_json(404, {"error": "Percorso API sconosciuto"})
        except Conflict as e:
            return self.send_json(409, {"error": str(e)})
        except BadRequest as e:
            return self.send_json(400, {"error": str(e)})
        except AIError as e:
            return self.send_json(502, {"error": str(e)})
        except Exception as e:
            log("Errore API:", repr(e))
            return self.send_json(500, {"error": "Errore interno"})


class AppHandler(UIHandler):
    """Cambusa come app sul telefono: pagine libere (sono solo codice), dati protetti dalla chiave di Cambusa.

    Da fuori casa va pubblicata solo dietro un tunnel con login (es. Cloudflare Access); la chiave è una
    seconda protezione. Backup, ripristino e richieste a Claude restano disponibili solo da Home Assistant.
    """

    extra_static = {"X-Frame-Options": "DENY", "Content-Security-Policy": "frame-ancestors 'none'"}
    MAX_RICHIESTA = 1024 * 1024

    def allowed(self):
        path = urlparse(self.path).path
        if not path.startswith("/api/"):
            if path == "/health":
                self.send_json(200, {"ok": True, "version": VERSION})
                return False
            if path == "/spesa" or path.startswith("/spesa/") and path not in ("/spesa/icone.js", "/spesa/temi.js"):
                self.send_json(404, {"error": "Non trovato"})
                return False
            return True
        if int(self.headers.get("Content-Length") or 0) > self.MAX_RICHIESTA:
            self.close_connection = True
            self.send_json(413, {"error": "Richiesta troppo grande"})
            return False
        given = self.headers.get("X-Cambusa-Key") or ""
        if not given or not hmac.compare_digest(given.encode(), self.server.app.opt["cambusa_key"].encode()):
            self.close_connection = True
            time.sleep(0.5)
            self.send_json(401, {"error": "Chiave di Cambusa mancante o errata"})
            return False
        parts = [p for p in path[5:].split("/") if p]
        ok = parts in (["rev"], ["status"]) or len(parts) == 2 and parts[0] == "col" or len(parts) == 3 and parts[0] == "doc"
        if not ok:
            self.close_connection = True
            self.send_json(403, {"error": "Questa funzione è disponibile solo da Home Assistant"})
        return ok


class MCPHandler(Base):
    def authorized(self):
        tok = self.server.app.opt["mcp_token"]
        path = urlparse(self.path).path.rstrip("/")
        given = ""
        if path.startswith("/mcp/"):
            given = path[5:]
        elif path == "/mcp":
            h = self.headers.get("Authorization") or ""
            if h.lower().startswith("bearer "):
                given = h[7:].strip()
        else:
            self.send_json(404, {"error": "Non trovato"})
            return False
        if given and hmac.compare_digest(given.encode(), tok.encode()):
            return True
        time.sleep(0.5)
        self.send_json(401, {"error": "Token non valido"})
        return False

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/health":
            return self.send_json(200, {"ok": True, "version": VERSION})
        if self.authorized():
            self.send_json(405, {"error": "Usa POST"}, {"Allow": "POST"})

    def do_DELETE(self):
        if self.authorized():
            self.empty(405)

    def do_POST(self):
        if not self.authorized():
            return
        try:
            msg = self.body_json()
        except BadRequest as e:
            return self.send_json(400, {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": str(e)}})
        mcp = self.server.app.mcp
        if isinstance(msg, list):
            out = [r for r in (mcp.handle(m) for m in msg) if r is not None]
            return self.send_json(200, out) if out else self.empty(202)
        res = mcp.handle(msg)
        if res is None:
            return self.empty(202)
        extra = {}
        if isinstance(msg, dict) and msg.get("method") == "initialize":
            extra["Mcp-Session-Id"] = secrets.token_hex(16)
        self.send_json(200, res, extra)


class SpesaHandler(Base):
    """App Spesa per i telefoni: pagine libere, dati protetti dalla chiave della Spesa.

    Da fuori casa va pubblicata dietro un tunnel con login (es. Cloudflare Tunnel + Access);
    la chiave è una seconda protezione.
    """

    def key_ok(self):
        key = self.server.app.opt["spesa_key"]
        q = urlparse(self.path).query
        given = self.headers.get("X-Spesa-Key") or ""
        if not given and q:
            m = re.search(r"(?:^|&)k=([^&]+)", q)
            given = unquote(m.group(1)) if m else ""
        if given and hmac.compare_digest(given.encode(), key.encode()):
            return True
        time.sleep(0.5)
        self.send_json(401, {"error": "Chiave della Spesa mancante o errata"})
        return False

    def handle_any(self, method):
        path = urlparse(self.path).path
        if path == "/health":
            return self.send_json(200, {"ok": True, "version": VERSION})
        if path.startswith("/api/"):
            if not self.key_ok():
                return
            return self.spesa_api(method, [unquote(p) for p in path[5:].split("/") if p])
        if method != "GET":
            return self.send_json(405, {"error": "Metodo non consentito"})
        return self.static_from(SPESA_DIR, path.lstrip("/"))

    def do_GET(self):
        self.handle_any("GET")

    def do_POST(self):
        self.handle_any("POST")


class App:
    def __init__(self):
        os.makedirs(DATA_DIR, exist_ok=True)
        self.opt = load_options()
        self.store = Store(os.path.join(DATA_DIR, "cambusa.db"))
        self.pantry = Pantry(self.store)
        self.mcp = MCP(self.store, self.pantry)
        self.spesa = Spesa(self.store, self.pantry)

    def import_data(self, b):
        cols = b.get("collections") if isinstance(b, dict) else None
        if not isinstance(cols, dict):
            raise BadRequest("File di backup non riconosciuto")
        replace = bool(b.get("replace"))
        if self.store.count() and not replace:
            raise BadRequest("Il database non è vuoto: importazione annullata per non sovrascrivere i dati")
        ops = []
        if replace and self.store.count():
            # copia di sicurezza dei dati attuali prima di sostituirli
            safe = os.path.join(DATA_DIR, f"prima-del-ripristino-{datetime.now().strftime('%Y%m%d-%H%M%S')}.json")
            with open(safe, "w", encoding="utf-8") as f:
                json.dump({"app": "cambusa", "version": VERSION, "exported": datetime.now().isoformat(),
                           "collections": self.store.export()}, f, ensure_ascii=False)
            log(f"Copia di sicurezza salvata in {safe}")
        if replace:
            for c in COLLECTIONS:
                for d in self.store.list(c):
                    ops.append({"op": "delete", "path": f"{c}/{d['id']}"})
        n = 0
        for c, docs in cols.items():
            if c not in COLLECTIONS or not isinstance(docs, list):
                continue
            for d in docs:
                if isinstance(d, dict) and "data" in d and "id" in d:
                    ops.append({"op": "set", "path": f"{c}/{d['id']}", "data": d["data"]})
                    n += 1
        for i in range(0, len(ops), 200):
            self.store.write(ops[i: i + 200])
        log(f"Importati {n} documenti")
        return {"importati": n}

    def routine_loop(self):
        while True:
            try:
                self.pantry.apply_routines()
            except Exception as e:
                log("Errore abitudini:", repr(e))
            time.sleep(600)

    def serve(self, handler, port):
        srv = ThreadingHTTPServer(("0.0.0.0", port), handler)
        srv.daemon_threads = True
        srv.app = self
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        return srv

    def run(self):
        self.serve(UIHandler, UI_PORT)
        self.serve(MCPHandler, MCP_PORT)
        self.serve(SpesaHandler, SPESA_PORT)
        self.serve(AppHandler, APP_PORT)
        threading.Thread(target=self.routine_loop, daemon=True).start()
        log(f"Cambusa {VERSION} avviata. Documenti: {self.store.count()}. "
            f"Claude per foto e scontrini: {'attivo' if self.opt.get('anthropic_api_key') else 'non configurato'}.")
        log(f"Connettore MCP: http://<indirizzo-di-home-assistant>:{MCP_PORT}/mcp/{self.opt['mcp_token']}")
        log(f"App Spesa: http://<indirizzo-di-home-assistant>:{SPESA_PORT}/?k={self.opt['spesa_key']}")
        log(f"App Cambusa: http://<indirizzo-di-home-assistant>:{APP_PORT}/?k={self.opt['cambusa_key']}")
        while True:
            time.sleep(3600)


if __name__ == "__main__":
    try:
        App().run()
    except KeyboardInterrupt:
        sys.exit(0)
