// Riepilogo di casa: cosa scade, cosa portare su da garage e cantina, come stanno le scorte principali.
// Solo calcoli, nessun disegno: servirà anche per il riepilogo del mattino e della sera.
(() => {
'use strict';
const SOTTO = ['garage', 'cantina'], sotto = i => SOTTO.includes(i.location);
const VUOTE = new Set(['con', 'all', 'del', 'dei', 'della', 'alla', 'allo', 'alle', 'per', 'senza', 'the']);
const parole = i => CB.norm(String(i.name || '').replace(/\([^)]*\)/g, ' ')).split(' ').filter(w => w.length > 2 && !/^\d+$/.test(w) && !VUOTE.has(w));
// quanto si somigliano due prodotti: 0 se sono cose diverse, fino a 1 (più un po' se la marca è la stessa)
function simile(a, b) {
  const A = parole(a), B = parole(b); if (!A.length || !B.length || A[0] !== B[0]) return 0;
  const s = A.filter(w => B.includes(w)).length / Math.min(A.length, B.length);
  return s < .6 ? 0 : s + (CB.norm(a.brand) === CB.norm(b.brand) ? .1 : 0);
}
const resto = i => Math.max(0, (+i.qty || 1) - 1 + (i.opened ? +(i.portion ?? 1) : 1));
const abitudine = i => CB.routines.find(r => r.itemId === i.id);
// unità rimaste secondo il consumo abituale; se il prodotto è stato corretto a mano vale il prodotto (come fa il server)
function unita(i, r) {
  const pp = Math.max(1, +r.perPack || 1), u = +r.unitsLeft || 0, pz = Math.ceil(u / pp - 1e-9), fr = (u - (pz - 1) * pp) / pp;
  const atteso = u <= 0 ? -1 : pz - 1 + (fr < .999 ? Math.min(1, Math.max(.25, Math.round(fr * 4) / 4)) : 1);
  return Math.abs(atteso - resto(i)) > .01 ? resto(i) * pp : u;
}
const giorniDa = i => { const r = abitudine(i); return r && !r.paused && +r.perDay > 0 ? unita(i, r) / r.perDay : null };
// "cassa 6 x 1,5 l" vale 6 bottiglie
const cassa = i => { const m = /^acqua/.test(CB.norm(i.name)) && /(\d+)\s*x\s*([\d.,]+\s*(?:ml|cl|l))\b/i.exec(i.format || ''); return m ? {n: +m[1], formato: 'bottiglia ' + m[2]} : null };
const pezzi = i => (+i.qty || 1) * (cassa(i)?.n || 1);
const eAcqua = i => /^acqua\b/.test(CB.norm(i.name)) && !/\bbaby\b|tonica/.test(CB.norm(i.name)), eLatte = i => /^latte\b/.test(CB.norm(i.name)) && i.category === 'latticini';
const recente = (i, g) => i.status === 'consumed' && (i.doneTs || 0) > Date.now() - g * 864e5;

function scadenze() {
  const A = CB.active().map(i => [i, CB.level(i).n]).sort((a, b) => a[1] - b[1]);
  return {presto: A.filter(x => x[1] >= 0 && x[1] <= 3).map(x => x[0]), passati: A.filter(x => x[1] < 0 && CB.level(x[0]).l === 'x').map(x => x[0])};
}
const eTe = i => /lipton/.test(CB.norm(i.brand)) && /yellow label/.test(CB.norm(i.name)), eLimoni = i => /^limoni?\b/.test(CB.norm(i.name)) && i.category === 'frutta';
// quanti limoni: "ne restano 5 limoni" o "6 limoni" nel formato è già il totale; altrimenti conta le confezioni
const limoni = i => { const r = abitudine(i); if (r) return Math.ceil(unita(i, r)); const m = /ne rest\w+\s+(\d+)/i.exec(i.format || '') || /(\d+)\s*limoni/i.exec(i.format || ''); return m ? +m[1] : +i.qty || 1 };
function bustine(i) { const r = CB.routines.find(r => r.itemId === i.id), m = /da\s+(\d+)/.exec(i.format || ''), n = +(r && r.perPack) || (m ? +m[1] : 50); return Math.round(r ? unita(i, r) : resto(i) * n) }
// le scorte da tenere d'occhio: come si riconoscono, come si contano, sotto quanto sono in esaurimento
const TIPI = [
  {id: 'acqua', e: eAcqua, nome: i => /frizz|gassat/.test(CB.norm(i.name)) ? 'Acqua frizzante' : 'Acqua naturale', conta: pezzi, poco: 6, unita: 'bottiglie', fissa: true},
  {id: 'latte', e: eLatte, nome: i => 'Latte ' + (/zymil/i.test(i.name + i.brand) ? 'Zymil' : i.brand || '').trim(), conta: pezzi, poco: 2, unita: ''},
  {id: 'te', e: eTe, nome: () => 'Tè Lipton', conta: bustine, poco: 14, unita: 'bustine', fissa: true},
  {id: 'limoni', e: eLimoni, nome: () => 'Limoni', conta: limoni, poco: 2, unita: '', fissa: true}
];
function scorte() {
  const G = new Map();
  for (const i of CB.items) {
    const t = TIPI.find(t => t.e(i)); if (!t) continue; const k = t.nome(i), vivo = i.status !== 'consumed' && i.status !== 'discarded';
    if (!vivo && !(t.fissa && recente(i, 60))) continue; // quelle fisse restano in elenco anche a zero
    const g = G.get(k) || {nome: k, t, acqua: t.id === 'acqua', su: 0, giu: 0, qui: [], la: [], es: null, giorni: null}; G.set(k, g);
    if (!vivo) { g.es = g.es || i; continue }
    if (sotto(i)) { g.giu += t.conta(i); g.la.push(i) } else { g.su += t.conta(i); g.qui.push(i); const d = giorniDa(i); if (d !== null) g.giorni = (g.giorni || 0) + d }
  }
  return [...G.values()].map(g => {
    g.es = g.qui[0] || g.la[0] || g.es;
    g.porta = (g.acqua || g.t.id === 'latte') && g.giu > 0 && (g.giorni !== null ? g.giorni <= 3 : g.su <= (g.acqua ? 3 : 2)); g.compra = g.su + g.giu <= g.t.poco;
    const r = g.qui.map(i => CB.routines.find(r => r.itemId === i.id && +r.perDay > 0)).find(Boolean); g.durata = r ? Math.floor((g.su + g.giu) / r.perDay) : null;
    return g;
  }).sort((a, b) => TIPI.indexOf(a.t) - TIPI.indexOf(b.t) || a.nome.localeCompare(b.nome));
}
// consumi abituali che finiscono entro una settimana (quelli già tra le scorte no)
const abituali = () => CB.routines.filter(r => !r.paused && +r.perDay > 0).map(r => ({r, it: CB.active().find(i => i.id === r.itemId), giorni: Math.floor(r.unitsLeft / r.perDay)})).filter(x => x.it && !TIPI.some(t => t.e(x.it)) && x.giorni <= 7);

const CASA_DI = {'pasta e riso': 'pasta', conserve: 'salato', condimenti: 'salato', pane: 'salato', verdura: 'frigo', frutta: 'frigo', latticini: 'frigo', dolci: 'dolce', infusi: 'dolce', alcolici: 'cantinetta', bevande: 'bevande'};
function daPortare() {
  const A = CB.active(), qui = A.filter(i => !sotto(i)), finiti = CB.items.filter(i => recente(i, 21) && !sotto(i)), R = [];
  for (const g of scorte()) if (g.porta) { const it = g.la.slice().sort((a, b) => CB.level(a).n - CB.level(b).n)[0]; R.push({it, a: g.qui[0]?.location || 'bevande', perche: g.su ? `In cucina ${g.su === 1 ? 'ne resta 1' : 'ne restano ' + g.su}` : 'In cucina è finita', giu: g.giu, unita: g.acqua ? 'bottiglie' : '', vicino: g.qui[0]}) }
  const presi = new Map();
  for (const it of A.filter(i => sotto(i) && !eAcqua(i) && !eLatte(i))) {
    const H = qui.map(h => [h, simile(it, h)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), n = CB.level(it).n; let m = null, voto = 0;
    if (H.length) {
      const q = H.reduce((s, x) => s + resto(x[0]), 0), d = H.length === 1 ? giorniDa(H[0][0]) : null;
      if (d !== null ? d <= 4 : q <= .34) { m = {k: H[0][0].id, a: H[0][0].location, perche: d !== null ? `Su ${d < 1 ? 'finisce oggi' : 'dura ancora ' + Math.floor(d) + (Math.floor(d) === 1 ? ' giorno' : ' giorni')}` : 'Su ne resta poco', vicino: H[0][0]}; voto = H[0][1] }
    } else if (ICONE.tipo(it) !== 'alcolici') { // un vino bevuto non va rimpiazzato per forza
      const F = finiti.map(h => [h, simile(it, h)]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0];
      if (F) { m = {k: F[0].id, a: F[0].location, perche: 'Su è finito'}; voto = F[1] }
    }
    if (!m && n >= 0 && n <= 3) { m = {k: it.id, a: CASA_DI[ICONE.tipo(it)] || 'salato', perche: n === 0 ? 'Scade oggi' : n === 1 ? 'Scade domani' : `Scade tra ${n} giorni`}; voto = 1 }
    if (!m) continue; const v = presi.get(m.k); if (!v || v.voto < voto) presi.set(m.k, {...m, it, voto, giu: +it.qty || 1, unita: ''});
  }
  return [...R, ...presi.values()].map(x => x.a && !SOTTO.includes(x.a) ? x : {...x, a: 'salato'});
}
// sposta una confezione (o una cassa d'acqua) da sotto a sopra; restituisce come annullare
async function porta(x) {
  const g = CB.items.find(i => i.id === x.it.id); if (!g) return null;
  const c = cassa(g), n = c ? c.n : 1, back = {...g}, ult = (+g.qty || 1) <= 1, annulla = [];
  const h = CB.active().find(i => !sotto(i) && i.location === x.a && CB.norm(i.name) === CB.norm(g.name) && CB.norm(i.brand) === CB.norm(g.brand) && (i.expiry || '') === (g.expiry || '') && (!i.opened || giorniDa(i) !== null));
  if (h) {
    const hb = {...h}, r = CB.routines.find(r => r.itemId === h.id); await CB.put({...h, qty: (+h.qty || 1) + n}); annulla.push(() => CB.put(hb));
    if (r) { const rb = {...r}; await CB.db.doc('routines/' + r.id).set({...r, unitsLeft: (+r.unitsLeft || 0) + n * (+r.perPack || 1)}); annulla.push(() => CB.db.doc('routines/' + r.id).set(rb)) }
    if (ult) await CB.del(g.id);
  } else if (ult) await CB.put({...g, location: x.a, qty: n, ...(c ? {format: c.formato} : {})});
  else { const nu = {...g, id: CB.uid(), location: x.a, qty: n, opened: false, openedAt: '', portion: 1, ...(c ? {format: c.formato} : {})}; await CB.put(nu); annulla.push(() => CB.del(nu.id)) }
  if (!ult) await CB.put({...g, qty: +g.qty - 1});
  annulla.push(() => CB.put(back));
  return {testo: `${g.name}: ${c ? n + ' bottiglie portate' : 'portato'} su`, annulla: async () => { for (const f of annulla) await f() }};
}
// quante unità ha una confezione e come si chiamano, quando si imposta un consumo nuovo
function proposta(i) {
  const n = CB.norm(i.name), f = i.format || '', m = /\bda\s+(\d+)\b(?!\s*(?:g|kg|ml|cl|l)\b)/i.exec(f), l = /(\d+)\s*(bustine|filtri|capsule|lavaggi|pezzi|fogli|uova)/i.exec(f), q = +i.qty || 1;
  if (eAcqua(i)) return {perPack: cassa(i)?.n || 1, unit: 'bottiglie'};
  if (eLatte(i)) return {perPack: 1, unit: 'bottiglie'};
  if (eLimoni(i)) return {perPack: Math.max(1, Math.round(limoni(i) / q)), unit: 'pezzi'};
  if (l && !/ne rest/i.test(f)) return {perPack: +l[1], unit: /filtri/i.test(l[2]) ? 'bustine' : /fogli|uova/i.test(l[2]) ? 'pezzi' : l[2].toLowerCase()};
  if (m) return {perPack: +m[1], unit: ICONE.tipo(i) === 'infusi' ? 'bustine' : 'pezzi'};
  return {perPack: 1, unit: 'confezioni'};
}
const restano = (i, r) => Math.round((i ? unita(i, r) : +r.unitsLeft || 0) * 10) / 10;
window.RIEP = {proposta, restano, resto, scadenze, scorte, abituali, daPortare, porta};
})();
