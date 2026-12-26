// Casa: prospetto della cucina con i prodotti al loro posto e zoom di ogni spazio con gli oggetti in rilievo.
// Usa funzioni e dati di index.html esposti in window.CB (active, level, LN, openItem…) quando viene chiamato, non al caricamento.
(() => {
'use strict';
const K = '#1b1a18', DOOR = '#e7e6e3', RED = '#b83224', ORA = '#b84a00', W = '#ffffff', GR = '#8d8982';
const f1 = n => Math.round(n * 10) / 10;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const e_ = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const urg = it => { const L = CB.level(it); return L.l === 'x' ? 'x' : L.n >= 0 && L.n <= 3 ? 'u' : 'n' };
const di = z => CB.active().filter(i => i.location === z);

/* ================= prospetto ================= */
const R = (x, y, w, h, f = 'none', s = K, sw = 1.5, r = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const Ln = (x1, y1, x2, y2, s = K, sw = 1.5) => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${s}" stroke-width="${sw}" fill="none"/>`;
const T = (x, y, t, z = 13, f = K, a = 'middle', w = 600) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}">${t}</text>`;
const icona = (t, x, y, z, c, sw = 1.7) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${z / 24})" style="color:${c}">${ICONE.svg(t, 'g').replace(/^<svg[^>]*>/, `<g fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">`).replace('</svg>', '</g>')}</g>`;

// una icona per tipo con il totale; il colore è quello del prodotto più urgente
function fila(ps, x0, x1, yb, z = 22, c = K) {
  const g = {};
  for (const p of ps) (g[ICONE.tipo(p)] ||= []).push(urg(p));
  const L = Object.entries(g).sort((a, b) => b[1].length - a[1].length);
  let celle, tot, gap = 8;
  const misura = () => { celle = L.map(([t, u]) => { const n = u.length, st = u.includes('x') ? 'x' : u.includes('u') ? 'u' : 'n'; return {t, n, st, w: z + (st !== 'n' ? 3 : 0) + (n > 1 ? (n < 10 ? 12 : 20) : 0)} }); tot = celle.reduce((s, q) => s + q.w, 0) + gap * (celle.length - 1) };
  misura();
  while (tot > x1 - x0 && (gap > 3 || z > 15)) { if (gap > 3) gap--; else z--; misura() }
  while (tot > x1 - x0 && L.length > 1) { L.pop(); misura() }
  let x = x0 + (x1 - x0 - tot) / 2, o = ''; const y = yb - z - 4;
  for (const q of celle) {
    if (q.st !== 'n') { const col = q.st === 'x' ? RED : ORA; o += R(x, y - 2, z + 4, z + 4, col, col, 1, 5) + icona(q.t, x + 3, y + 1, z - 2, W, 2) }
    else o += icona(q.t, x, y, z, c);
    if (q.n > 1) o += T(x + z + 3 + (q.st !== 'n' ? 3 : 0), y + z - 5, q.n, 14, c, 'start');
    x += q.w + gap;
  }
  return o;
}
const FRESCHI = ['salumi', 'carne', 'pesce'], ORTO = ['frutta', 'verdura'];
// misure in centimetri: colonne da 60, nicchia da 30; ripiani di dispensa e bevande allineati
const ZONE = {
  frigo: [0, 52, 60, 122], freezer: [0, 174, 60, 64],
  farine: [150, 44, 60, 39], pasta: [150, 83, 60, 38], salato: [150, 121, 60, 30], dolce: [150, 151, 60, 31],
  cantinetta: [210, 44, 60, 39], bevande: [210, 190, 60, 48]
};
function cucina(k, full) {
  const sw = full ? 1.5 : 1.1, X = c => c * k;
  const r = (x, y, w, h, f = 'none', s = K) => R(x * k, y * k, w * k, h * k, f, s, sw), l = (x1, y1, x2, y2, s = K) => Ln(x1 * k, y1 * k, x2 * k, y2 * k, s, sw);
  let o = r(0, 0, 60, 238, W) + r(0, 0, 60, 50, DOOR) + r(2, 52, 56, 184, W) + r(4, 63, 52, 108, W);
  for (const y of [91, 113, 133]) o += l(4, y, 56, y);
  o += r(5.5, 135, 49, 16, W) + r(5.5, 153, 49, 17, W) + r(4, 176, 52, 57, W);
  for (const [y, h] of [[178, 8], [188, 21], [211, 21]]) o += r(5.5, y, 49, h, W);
  o += r(60, 0, 30, 238, K);
  for (const y of [44, 84, 123, 162, 199]) o += l(61.5, y, 88.5, y, GR);
  o += r(90, 0, 60, 238, DOOR) + `<path d="M${f1(X(143.5))} ${f1(X(8))}V${f1(X(230))}" stroke="${K}" stroke-width="${f1(3 * k)}" stroke-linecap="round"/>`;
  o += r(150, 0, 60, 238, W) + l(150, 44, 210, 44) + l(150, 83, 210, 83);
  for (const [y, h, vetro] of [[114, 9, 0], [137, 16, 0], [169, 16, 0], [195, 14, 1], [221, 16, 1]]) { o += r(152, y, 56, h, K); if (vetro) o += r(157, y + 2, 46, h * .36, W) }
  o += r(210, 0, 60, 114, W) + l(210, 44, 270, 44) + l(210, 83, 270, 83);
  o += r(210, 114, 60, 55, K) + l(211, 122, 269, 122, GR) + r(226, 128, 28, 34, '#3b3a37', GR) + r(210, 169, 60, 69, W) + l(210, 195, 270, 195);
  o += r(270, 0, 60, 114, DOOR) + r(270, 114, 60, 52, K);
  for (const y of [132, 148, 164]) o += l(272, y, 328, y, GR) + l(272, y - 4, 328, y - 4, '#c89b5e');
  o += r(270, 166, 60, 4, K) + r(270, 170, 60, 68, '#34322f') + l(270, 192, 330, 192, GR) + l(270, 215, 330, 215, GR);
  o += r(0, 238, 330, 8, K);
  const F = di('frigo'), Z = di('freezer'), ti = i => ICONE.tipo(i);
  if (full) {
    for (const [x, y, t, c] of [[30, 60, 'Frigorifero', K], [180, 120.6, 'Pasta e riso', W], [180, 147, 'Dispensa salato', W], [180, 179, 'Dispensa dolce', W], [180, 51.5, 'Farine e torte', K], [240, 51.5, 'Cantinetta casa', K], [240, 202.5, 'Acqua e bevande', K]]) o += T(X(x), X(y), t, k < 2 ? 12 : 13, c);
    const sh = (ps, x, yb, c) => ps.length ? fila(ps, X(x), X(x + (x === 6 ? 48 : 56)), yb * k - 1.5, 22, c) : '';
    const resto = F.filter(i => !FRESCHI.includes(ti(i)) && !ORTO.includes(ti(i)));
    o += sh(resto.filter(i => ti(i) === 'pasta e riso'), 6, 91) + sh(resto.filter(i => ti(i) === 'latticini'), 6, 113) + sh(resto.filter(i => !['pasta e riso', 'latticini'].includes(ti(i))), 6, 133);
    o += sh(F.filter(i => FRESCHI.includes(ti(i))), 6, 151.5) + sh(F.filter(i => ORTO.includes(ti(i))), 6, 170.5);
    o += sh(Z.filter(i => ti(i) !== 'surgelati'), 6, 209) + sh(Z.filter(i => ti(i) === 'surgelati'), 6, 232);
    o += sh(di('farine'), 152, 83) + sh(di('pasta'), 152, 114) + sh(di('salato'), 152, 137) + sh(di('dolce'), 152, 169) + sh(di('cantinetta'), 212, 83) + sh(di('bevande'), 212, 238);
  } else {
    // sul telefono: solo il numero di prodotti, colorato se c'è qualcosa di urgente
    const cen = {frigo: [30, 112], freezer: [30, 205], farine: [180, 65], pasta: [180, 100], salato: [180, 145], dolce: [180, 177], cantinetta: [240, 65], bevande: [240, 218]};
    for (const [z, [x, y]] of Object.entries(cen)) {
      const ps = di(z); if (!ps.length) continue;
      const u = ps.map(urg), st = u.includes('x') ? 'x' : u.includes('u') ? 'u' : 'n', scuro = z === 'salato' || z === 'dolce', t = String(ps.length), w = 14 + t.length * 8;
      const nu = u.filter(v => v !== 'n').length, cx = X(x) - (nu ? 13 : 0); // accanto al totale, quanti sono da consumare
      if (z === 'frigo' || z === 'freezer') o += R(X(x) - (nu ? 27 : w / 2), X(y) - 12, nu ? 54 : w, 24, W, 'none', 0, 12);
      o += T(cx, X(y) + 5, t, 15, scuro ? W : K);
      if (nu) o += `<circle cx="${f1(X(x) + 14)}" cy="${f1(X(y))}" r="11" fill="${st === 'x' ? RED : ORA}"/>` + T(X(x) + 14, X(y) + 5, nu, 14, W);
    }
  }
  return o;
}
function scaffale(w, h, n) {
  let o = '';
  for (const x of [.75, w - 8.75]) o += R(x, .75, 8, h - 1.5, 'var(--bg)', 'var(--ink)', 1.2);
  const ys = Array.from({length: n}, (_, i) => h * (i + 1) / n - (i === n - 1 ? 6 : 0));
  for (const y of ys) o += `<rect x="0" y="${f1(y - 4)}" width="${w}" height="4" fill="var(--ink)"/>`;
  return [o, ys.map(y => y - 5)];
}
function garage(w, h) {
  const G = di('garage'), [s, y] = scaffale(w, h, 4), pr = gruppi('garage', G), z = w > 250 ? 26 : 20;
  return s + pr.map(([, ps], i) => ps.length && y[i] ? fila(ps, 12, w - 12, y[i] + 2, z, 'var(--ink)') : '').join('');
}
function cantina(w, h) {
  const C = di('cantina').sort((a, b) => CB.level(a).n - CB.level(b).n), [s, y] = scaffale(w, h, 2), per = Math.max(1, Math.ceil(C.length / 2)), pas = Math.min(26, (w - 28) / per), bh = Math.min(h / 2 - 22, pas * 2.9);
  return s + C.map((p, i) => {
    const r = Math.floor(i / per), x = 14 + (i % per) * pas, yb = y[r], u = urg(p), c = u === 'x' ? RED : u === 'u' ? ORA : 'var(--ink)', b = bh * .3;
    return `<path d="M${f1(x)} ${f1(yb)}v${f1(-bh * .55)}c0 ${f1(-bh * .12)} ${f1(b * .32)} ${f1(-bh * .12)} ${f1(b * .32)} ${f1(-bh * .24)}v${f1(-bh * .21)}h${f1(b * .36)}v${f1(bh * .21)}c0 ${f1(bh * .12)} ${f1(b * .32)} ${f1(bh * .12)} ${f1(b * .32)} ${f1(bh * .24)}v${f1(bh * .55)}z" fill="${u === 'n' ? 'none' : c}" stroke="${c}" stroke-width="1.3" stroke-linejoin="round"/>`;
  }).join('');
}
const conta = z => { const p = di(z), u = p.map(urg), n = u.filter(x => x !== 'n').length; return `${CB.LN[z].n}, ${p.length} prodotti${n ? `, ${n} da consumare` : ''}` };
let host, ultimo = '';
function draw() {
  host = host || document.getElementById('casa'); if (!host || !host.clientWidth) return;
  const w = host.clientWidth, largo = w >= 820, kw = largo ? Math.min(620, w - 290) : w, k = (kw - 2) / 330, full = k > 1.75, kh = 246 * k;
  const rw = largo ? w - kw - 36 : (w - 16) / 2, gh = largo ? kh * .5 - 34 : 128, ch = gh;
  const hit = ([x, y, a, b], z) => `<button type="button" class="zona" data-zona="${z}" aria-label="${e_(conta(z))}" style="left:${f1(x * k)}px;top:${f1(y * k)}px;width:${f1(a * k)}px;height:${f1(b * k)}px"></button>`;
  const svg = (a, b, t) => `<svg width="${f1(a)}" height="${f1(b)}" viewBox="0 0 ${f1(a)} ${f1(b)}" aria-hidden="true">${t}</svg>`;
  const rk = (z, t) => `<div class="rk"><div class="rkh"><b>${CB.LN[z].n.replace('Dispensa garage', 'Garage').replace('Cantinetta cantina', 'Cantina')}</b><span>${di(z).length}</span></div><button type="button" class="rkb" data-zona="${z}" aria-label="${e_(conta(z))}">${svg(rw, z === 'garage' ? gh : ch, t)}</button></div>`;
  const h = `<div class="cuc" style="width:${f1(kw)}px;height:${f1(kh + 1)}px">${svg(kw, kh + 1, `<g transform="translate(1 1)">${cucina(k, full)}</g>`)}${Object.entries(ZONE).map(([z, q]) => hit(q, z)).join('')}</div><div class="rks">${rk('garage', garage(rw, gh))}${rk('cantina', cantina(rw, ch))}</div>`;
  if (h !== ultimo) { ultimo = h; host.classList.toggle('largo', largo); host.innerHTML = h }
  if (aperta) zoom();
}

/* ================= oggetti in rilievo ================= */
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="csC"><stop offset=".05" stop-color="#fff" stop-opacity="0"/><stop offset=".05" stop-color="#fff" stop-opacity=".42"/><stop offset=".11" stop-color="#fff" stop-opacity=".42"/><stop offset=".11" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient>
<linearGradient id="csF" x2=".25" y2="1"><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="csL" x2="0" y2="1"><stop offset=".66" stop-color="#000" stop-opacity="0"/><stop offset=".66" stop-color="#000" stop-opacity=".16"/></linearGradient>
<radialGradient id="csS" cx=".4" cy=".36" r=".62"><stop offset=".84" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".16"/></radialGradient>
<clipPath id="csV"><path d="M16 57.500h68l9 46.500h-86z"/></clipPath></defs></svg>`;
const PAL = ['#dc5030', '#2f9160', '#2f7cc0', '#eda01f', '#9458a0', '#2f9ea8', '#d4426e', '#76953a', '#b57238', '#5470c8'];
const MARCHE = {granarolo: '#2a9bd6', barilla: '#1f5fb8', rummo: '#b23345', garofalo: '#2f7058', mutti: '#d42a20', 'coca cola': '#c4161c', plasmon: '#2a7abf', 'parmalat zymil': '#2f86b5', flavia: '#4a9cc9', lipton: '#e0a91b', 'mulino bianco': '#d9a441', knorr: '#2e7d3c', findus: '#2f6fb0', pril: '#2b6cb8', coccolino: '#5a94cf'};
const colore = it => { const b = norm(it.brand); if (MARCHE[b]) return MARCHE[b]; let h = 7; for (const c of b || norm(it.name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PAL[h % PAL.length] };
// testo che si adatta al riquadro
function scritta(t, cx, cy, w, h, c = W, max = 13, peso = 700) {
  const p = String(t || '').trim().split(/\s+/).filter(Boolean); if (!p.length) return '';
  for (let z = max; z >= 5; z -= .5) {
    const m = w / (z * .59), R_ = []; let r = '';
    for (const x of p) { if (r && (r + ' ' + x).length > m) { R_.push(r); r = x } else r = r ? r + ' ' + x : x }
    R_.push(r);
    if ((Math.max(...R_.map(x => x.length)) <= m && R_.length * z * 1.1 <= h) || z === 5) {
      const n = Math.max(1, Math.floor(h / (z * 1.1))), V = R_.slice(0, n), y = cy - (V.length - 1) * z * .55 + z * .35;
      return V.map((x, i) => `<text x="${f1(cx)}" y="${f1(y + i * z * 1.1)}" font-size="${z}" font-weight="${peso}" fill="${c}" text-anchor="middle">${e_(x.length > m + 1 ? x.slice(0, Math.floor(m)) : x)}</text>`).join('');
    }
  }
}
const ombra = (w, y = 126, x = 50) => `<ellipse cx="${x + 3}" cy="${y}" rx="${f1(w * .62)}" ry="5" fill="#3a2a1c" opacity=".16"/>`;
const BORDO = 'stroke="#3b2a20" stroke-opacity=".6" stroke-width="1.200" stroke-linejoin="round"';
const p_ = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x} ${/^url/.test(f) ? BORDO : ''}/>`; // l'ombra porta anche il contorno
// scatola con fianco e coperchio in prospettiva
function scatola(w, h, c, t, o = {}) {
  const d = o.d || 13, u = d * .55, x = 50 - w / 2 - d / 2, y = 126 - h, q = `M${x} ${y}h${w}v${h}h${-w}z`;
  return ombra(w + d, 126, 50) + p_(`M${x + w} ${y}l${d} ${-u}v${h}l${-d} ${u}z`, c) + p_(`M${x + w} ${y}l${d} ${-u}v${h}l${-d} ${u}z`, '#000', 'opacity=".34"')
    + p_(`M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}z`, c) + p_(`M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}z`, '#fff', 'opacity=".34"')
    + p_(q, c) + (o.cibo ? `<rect x="${x}" y="${f1(y + h * .4)}" width="${w}" height="${f1(h * .6)}" fill="#fbf6ea"/>` + CIBI.figura(o.cibo, x + w / 2, y + h * .7, Math.min(w * .8, h * .52)) + scritta(t, x + w / 2, y + h * .2, w - 6, h * .34) : o.fascia !== false ? `<rect x="${x}" y="${f1(y + h * .2)}" width="${w}" height="${f1(h * .46)}" fill="#fff" opacity=".93"/>` + scritta(t, x + w / 2, y + h * .43, w - 6, h * .42, '#1b1a18') : scritta(t, x + w / 2, y + h / 2, w - 6, h - 8)) + p_(q, 'url(#csF)') + p_(`M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}M${x + w} ${y + h}l${d} ${-u}v${-h}`, 'none', BORDO);
}
// cilindro: lattina, barattolo, vasetto
function cilindro(w, h, c, t, o = {}) {
  const x = 50 - w / 2, y = 124 - h, e = w * .11, corpo = `M${x} ${y}v${h}a${w / 2} ${e} 0 0 0 ${w} 0v${-h}z`, m = o.metallo || '#c9c9c6';
  return ombra(w) + p_(corpo, o.vetro || m) + (o.vetro ? '' : '') + p_(`M${x} ${f1(y + h * (o.a || .08))}a${w / 2} ${e} 0 0 0 ${w} 0v${f1(h * (o.b || .84))}a${w / 2} ${e} 0 0 1 ${-w} 0z`, c)
    + scritta(t, 50, y + h * ((o.a || .08) + (o.b || .84) / 2) + e, w * .84, h * (o.b || .84) * .7, o.testo || W) + p_(corpo, 'url(#csC)')
    + (o.tappo ? p_(`M${x - 1} ${y - 9}v10a${w / 2 + 1} ${e} 0 0 0 ${w + 2} 0v-10z`, o.tappo) + p_(`M${x - 1} ${y - 9}v10a${w / 2 + 1} ${e} 0 0 0 ${w + 2} 0v-10z`, 'url(#csC)') + `<ellipse cx="50" cy="${y - 9}" rx="${w / 2 + 1}" ry="${e}" fill="${o.tappo}"/><ellipse cx="50" cy="${y - 9}" rx="${w / 2 + 1}" ry="${e}" fill="#fff" opacity=".3"/>`
      : `<ellipse cx="50" cy="${y}" rx="${w / 2}" ry="${e}" fill="#e3e3e0" stroke="#9a9a96" stroke-width=".8"/><ellipse cx="50" cy="${y}" rx="${w / 2 - 3}" ry="${e - 1.2}" fill="#bdbdb9"/>`);
}
const ritaglio = (x, y, w, h, c, t) => `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" overflow="hidden"><rect width="100%" height="100%" fill="${c}"/>${t}</svg>`;
function busta(w, h, c, t, o = {}) {
  const x = 50 - w / 2, y = 126 - h, d = `M${x + 3} ${y}h${w - 6}q-1 7 1 12q3 ${h * .4} 1 ${h - 16}q-1 4 -5 4h${-(w - 8)}q-5 0 -5 -4q-2 ${-h * .4} 2 ${-(h - 16)}q2 -5 1 -12z`;
  return ombra(w) + p_(d, c) + (o.cibo ? (o.vetro ? ritaglio(x + 6, y + h * .5, w - 12, h * .4, '#f7efdc', CIBI.sparsi(o.cibo, 4, 4, w - 14, h * .4 - 2, .42, 12)) : `<ellipse cx="50" cy="${f1(y + h * .69)}" rx="${f1(w * .4)}" ry="${f1(h * .23)}" fill="#fff" opacity=".9"/>` + CIBI.figura(o.cibo, 50, y + h * .69, Math.min(w * .62, h * .44))) : '') + (o.finestra ? `<ellipse cx="50" cy="${f1(y + h * .77)}" rx="${f1(w * .32)}" ry="${f1(h * .13)}" fill="${o.finestra}"/>` : '') + scritta(t, 50, y + h * (o.cibo ? .29 : o.finestra ? .4 : .5), w * .8, h * (o.cibo ? .3 : .42)) + p_(d, 'url(#csC)', 'opacity=".8"') + `<path d="M${x + 4} ${y + 7}h${w - 8}" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 2"/>`;
}
function pet(c, t, et, o = {}) { // bottiglia di plastica o vetro per acqua, bibite, olio
  const h = o.h || 108, b = o.w || 36, x = 50 - b / 2, y = 124 - h, n = 7;
  const d = `M${50 - n} ${y + 8}v8c0 10 ${-(b / 2 - n)} 12 ${-(b / 2 - n)} 26v${h - 44}q0 4 4 4h${b - 8}q4 0 4 -4v${-(h - 44)}c0 -14 ${-(b / 2 - n)} -16 ${-(b / 2 - n)} -26v-8z`;
  return ombra(b) + p_(d, c, o.op ? `opacity="${o.op}"` : '') + `<rect x="${x}" y="${y + 50}" width="${b}" height="${h - 74}" fill="${et}"/>` + scritta(t, 50, y + 50 + (h - 74) / 2, b * .9, h - 78, o.testo || W, 11) + p_(d, 'url(#csC)') + `<rect x="${50 - n - 1}" y="${y}" width="${2 * n + 2}" height="9" rx="1.5" fill="${o.tappo || et}"/><rect x="${50 - n - 1}" y="${y}" width="${2 * n + 2}" height="9" rx="1.5" fill="url(#csC)" ${BORDO}/>`;
}
// latte in bottiglia: plastica bianca, fascia e tappo del colore della marca
function latteBottiglia(c, t, nome) {
  const d = 'M41 34h18v7c0 7 11 9 11 22v55q0 6-6 6h-28q-6 0-6-6v-55c0-13 11-15 11-22z';
  return ombra(44) + p_(d, '#fbfcfd') + p_('M30 66h40v46h-40z', c) + p_('M30 92q10-7 20 0t20 0v20h-40z', '#fff', 'opacity=".9"') + scritta(t, 50, 78, 38, 18, W, 11) + scritta(nome, 50, 103.500, 36, 13, c, 7) + p_(d, 'url(#csC)', 'opacity=".62"') + `<rect x="39" y="23" width="22" height="12" rx="2" fill="${c}"/><rect x="39" y="23" width="22" height="12" rx="2" fill="url(#csC)" ${BORDO}/>`;
}
function vaschetta(k, t, c, o = {}) { // vassoio con pellicola trasparente: si vede il cibo
  const fette = o.fette, dentro = fette ? [0, 1, 2, 3].map(i => CIBI.g(18 + i * 17, 24 + (i % 2) * 3, 1.05, -72, CIBI.pezzo(k, i))).reverse().join('') : o.n ? Array.from({length: o.n}, (_, i) => CIBI.g(o.n === 1 ? 43 : 23 + i * 40, 24, o.n === 1 ? 1.35 : 1, 0, CIBI.pezzo(k, i))).join('') : CIBI.sparsi(k, 5, 5, 84, 44, o.s || .62, o.passo || 17);
  return ombra(84) + `<g clip-path="url(#csV)">${ritaglio(7, 58, 86, 46, o.fondo || '#f3f0e8', dentro)}</g>` + p_('M7 104h86l-5 19q-1 3-4 3h-68q-3 0-4-3z', '#dfdbd2') + p_('M7 104h86l-5 19q-1 3-4 3h-68q-3 0-4-3z', 'url(#csL)')
    + `<path d="M16 57.500h68l9 46.500h-86z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M16 57.500h68l9 46.500h-86z" fill="none" stroke="#bdb7aa" stroke-width=".6"/>` + p_('M24 60h9l-13 40h-9z', '#fff', 'opacity=".32"') + p_('M38 60h4l-9 40h-4z', '#fff', 'opacity=".22"')
    + `<rect x="24" y="107" width="52" height="15" rx="2" fill="${c}"/>` + scritta(t, 50, 114.500, 49, 14, o.testo || W, 9);
}
function contenitore(t, k) { // contenitore di vetro per il cibo di casa
  const s = k ? (/tortell|gnocc/.test(k) ? .62 : .72) : 0;
  return ombra(80) + ritaglio(13, 84, 74, 36, '#e6eff0', k ? CIBI.sparsi(k, 9, 13, 70, 30, s, 18) : `<rect y="8" width="74" height="30" fill="#cf8a4c"/><rect y="8" width="74" height="30" fill="url(#csL)" ${BORDO}/>`)
    + p_('M10 80h80l-3 42q0 4-4 4h-66q-4 0-4-4zM14 84l2.500 37h67l2.500-37z', '#c3d3d6', 'fill-rule="evenodd"') + p_('M10 80h80l-3 42q0 4-4 4h-66q-4 0-4-4z', 'url(#csF)') + p_('M17 86h5l3 34h-5z', '#fff', 'opacity=".5"')
    + p_('M15 62h70l8 12h-86z', '#3a7a56') + p_('M22 65h56l4 6h-64z', '#4c9068') + p_('M7 74h86v8q0 2-2 2h-82q-2 0-2-2z', '#1f5a3a') + p_('M7 74h86v8q0 2-2 2h-82q-2 0-2-2z', 'url(#csL)');
}
const ORTA = [[/carot/, '#e07a26'], [/zucchin|spinac|insalat|lattug|porro|cavol|broccol|finocch|sedano|rucola|valerian|cetriol|erb|prezzemol/, '#4f8a3a'], [/pomodor|fragol|peperon|cilieg|lampon/, '#c8352b'], [/patat/, '#c79a5b'], [/cipoll/, '#b98a4a'], [/aglio|fungh|cavolfior/, '#efe9dd'], [/banan|limon/, '#edc531'], [/aranc|mandar|clement|\bcachi\b|zucca/, '#ec8a1c'], [/kiwi/, '#7d6a3a'], [/per[ae]\b/, '#b7b84a'], [/uva|melanzan|prugn|mirtill/, '#5a3a6b'], [/mel[ae]\b/, '#c23b32']];
function cassetta(it) {
  const n = norm(it.name), c = (ORTA.find(a => a[0].test(n)) || [0, ICONE.tipo(it) === 'frutta' ? '#d9822b' : '#5c9444'])[1];
  const s = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#csS)" ${BORDO}/>`;
  return ombra(80, 125, 48) + p_('M12 86l10-14h70l-9 14z', '#8a6235') + s(33, 74) + s(58, 71) + s(77, 76, 11) + s(24, 84, 11) + s(46, 83) + s(69, 84, 12) + p_('M83 90l9-16v28l-9 20z', '#8f6636') + p_('M12 90h71v32h-71z', '#c79a62') + p_('M12 100h71M12 111h71', 'none', 'stroke="#8f6636" stroke-width="1.5"') + p_('M12 90h71v32h-71z', 'url(#csF)');
}
function uova(n) { // cartone aperto: tante uova quante ne restano, su due file
  const m = Math.max(1, Math.min(n || 6, 10)), per = m > 8 ? 5 : m > 6 ? 4 : 3, d = 72 / per, s = Math.min(1, d / 25), X = i => 14 + d * (i + .5);
  const fila = (y, k) => Array.from({length: per}, (_, i) => e_uovo(X(i) + (y < 90 ? 4 : 0), y, s, i < k)).join('');
  const e_uovo = (x, y, z, c) => `<ellipse cx="${f1(x)}" cy="${y + 6}" rx="${f1(d * .44)}" ry="6" fill="#7d7467"/>` + (c ? CIBI.g(x, y - 4, z, 0, CIBI.pezzo('uovo')) : '');
  const dav = Math.min(per, m), die = m - dav;
  return ombra(86) + p_('M16 66l6-34q0-3 3-3h54q3 0 3 3l4 34z', '#a39a8c') + p_('M22 62l5-28h50l4 28z', '#8d8476') + p_('M8 104l10-38h68l8 38z', '#9a9183') + fila(82, die) + fila(97, dav) + p_('M7 102' + Array.from({length: per}, () => `q${f1(43 / per)} 9 ${f1(86 / per)} 0`).join('') + 'l-4 21q0 3-4 3h-70q-4 0-4-3z', '#b8b0a2') + p_('M7 102' + Array.from({length: per}, () => `q${f1(43 / per)} 9 ${f1(86 / per)} 0`).join('') + 'l-4 21q0 3-4 3h-70q-4 0-4-3z', 'url(#csL)');
}
const bolle = (L, x = 0, y = 0) => L.map(([a, b, r]) => `<circle cx="${a + x}" cy="${b + y}" r="${r}" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width=".7"/>`).join('');
// acqua: naturale azzurra, frizzante verde con le bollicine; Flavia ha i colori e le bottiglie sue
const acqua = (n, marca) => norm(marca) === 'flavia' ? (/frizz|gassat/.test(n) ? {vetro: '#9fd3ee', c: '#1f86c9', t: 'Frizzante', b: 1} : {vetro: '#f3bccd', c: '#d9517f', t: 'Naturale', b: 0, q: 1}) : /frizz|gassat|effervesc/.test(n) ? {vetro: '#9fd8b4', c: '#1f8a4c', t: /legger|lievem/.test(n) ? 'Leggermente frizzante' : 'Frizzante', b: 1} : {vetro: '#a9d3ea', c: '#2f8fcb', t: 'Naturale', b: 0};
function sei(c, t, latt, a) { // confezione da sei
  // bottiglia quadrata: spalle dritte, faccia davanti e fianco in ombra
  const quad = (x, y) => `<g transform="translate(${x} ${y})"><path d="M7 0h7v7l6 6v53q0 2-2 2h-15q-2 0-2-2v-53l6-6z" fill="${c}" ${BORDO}/><path d="M14 7l6 6v53q0 2-2 2h-3.500v-54z" fill="#000" opacity=".2"/><path d="M7 7h7l1 7h-14z" fill="#fff" opacity=".35"/><path d="M3.500 17v46" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M1 24h13.500M1 30h13.500M14.500 14v54" stroke="#fff" stroke-width=".7" opacity=".55" fill="none"/><rect x="6" y="-4" width="9" height="6" rx="1" fill="${a && a.c}"/></g>`;
  const b = (x, y) => a && a.q ? quad(x, y) : latt ? `<g transform="translate(${x} ${y})"><rect width="20" height="40" rx="3" fill="${c}"/><rect width="20" height="40" rx="3" fill="url(#csC)" ${BORDO}/><ellipse cx="10" cy="1.500" rx="9" ry="2.500" fill="#dcdcd8"/></g>` : `<g transform="translate(${x} ${y})"><path d="M7 0h7v7c0 7 7 8 7 17v44h-21V24c0-9 7-10 7-17z" fill="${c}" opacity=".85"/><path d="M7 0h7v7c0 7 7 8 7 17v44h-21V24c0-9 7-10 7-17z" fill="url(#csC)" ${BORDO}/>${a && a.b ? bolle([[7, 22, 1.6], [13, 27, 1.2], [10, 14, 1.1], [15, 20, 1]]) : ''}<rect x="6" y="-4" width="9" height="6" rx="1" fill="${a ? a.c : '#fff'}"/></g>`;
  const y = latt ? 74 : 48, y2 = latt ? 84 : 56;
  return ombra(82, 125, 50) + [24, 46, 68].map(x => b(x, y)).join('') + [15, 37, 59].map(x => b(x, y2)).join('') + p_(`M12 ${latt ? 94 : 86}h71v${latt ? 26 : 30}h-71z`, W, 'opacity=".9"') + (a ? scritta(t, 47, 94, 66, 14, '#1b1a18', 11) + `<rect x="12" y="102" width="71" height="14" fill="${a.c}"/>` + scritta(a.t, 47, 109, 67, 13, W, 10) : scritta(t, 47, latt ? 107 : 101, 66, 26, '#1b1a18', 11)) + p_('M83 ' + (latt ? 94 : 86) + 'l8-8v' + (latt ? 26 : 30) + 'l-8 8z', '#cfccc4', 'opacity=".9"');
}
const flacone = (c, t) => { const d = 'M34 54q0-8 8-10v-8h16v8q12 3 12 16v56q0 6-6 6h-26q-6 0-6-6z'; return ombra(44) + p_(d, c) + p_('M60 60q4 0 4 5v18q0 4-4 4z', '#000', 'opacity=".28"') + `<rect x="34" y="78" width="32" height="34" rx="2" fill="#fff" opacity=".93"/>` + scritta(t, 50, 95, 30, 32, '#1b1a18', 9) + p_(d, 'url(#csC)') + `<rect x="41" y="24" width="18" height="14" rx="2" fill="#fff"/><rect x="41" y="24" width="18" height="14" rx="2" fill="url(#csC)" ${BORDO}/>` };
const spruzzo = (c, t) => { const d = 'M36 62q0-6 7-12v-8h14v8q7 6 7 12v56q0 5-5 5h-18q-5 0-5-5z'; return ombra(36) + p_(d, c) + `<rect x="36" y="74" width="28" height="36" fill="#fff" opacity=".93"/>` + scritta(t, 50, 92, 26, 34, '#1b1a18', 8.5) + p_(d, 'url(#csC)') + p_('M42 42v-10h-14v-9h30q8 0 8 10v9z', '#e9e7e2') + p_('M36 32l-6 14 4 1 8-12z', '#b83224') + p_('M42 42v-10h-14v-9h30q8 0 8 10v9z', 'url(#csF)') };
const rotoli = (t, s = {}) => { const r = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0v24a12 3.500 0 0 0 24 0v-24z" fill="#f7f5f0"/><path d="M0 0v24a12 3.500 0 0 0 24 0v-24z" fill="url(#csC)" ${BORDO}/><ellipse cx="12" rx="12" ry="3.500" fill="#fff" stroke="#cfcabf" stroke-width=".7"/><ellipse cx="12" rx="4" ry="1.300" fill="#a89f8f"/></g>`; return ombra(76) + [22, 47].map(x => r(x + 6, 62)).join('') + [16, 41, 66].map(x => r(x - 4, 94)).join('') + `<rect x="18" y="98" width="58" height="18" rx="2" fill="${s.c || '#2b5c8a'}"/>` + scritta(t, 47, 107, 54, 17, W, 9) };
const pouch = (c, t, k) => { const d = 'M30 58h40l6 58q0 8-8 8h-36q-8 0-8-8z'; return ombra(46) + p_(d, c) + (k ? `<circle cx="50" cy="104" r="15" fill="#fff" opacity=".92"/>` + CIBI.figura(k, 50, 104, 22) + scritta(t, 50, 76, 38, 20, W, 11) : scritta(t, 50, 92, 40, 40, W, 11)) + p_(d, 'url(#csC)', 'opacity=".75"') + `<rect x="44" y="46" width="12" height="13" fill="#eee"/><rect x="41" y="36" width="18" height="12" rx="3" fill="#fff"/><rect x="41" y="36" width="18" height="12" rx="3" fill="url(#csC)" ${BORDO}/>` };
const brick = (c, t, h = 86, k) => { const w = 40, y = 126 - h; return scatola(w, h, c, t, k ? {cibo: k} : {}) + p_(`M${50 - w / 2 - 6.5} ${y}l9 -13h${w - 5}l${9} 6z`, '#f3f1ec') + `<rect x="46" y="${y - 12}" width="11" height="7" rx="1.500" fill="#2b5c8a"/>` };
function pane(k, t, c) { // sacchetto trasparente chiuso con la clip
  const d = 'M8 78q0-8 8-8h62q8 0 8 8v40q0 8-8 8h-62q-8 0-8-8z';
  const L = k === 'fettaPane' ? [0, 1, 2, 3, 4, 5].map(i => CIBI.g(68 - i * 7, 98, 1.45, 0, CIBI.pezzo(k))).join('') : k === 'pagnotta' ? [[30, 88, .8], [63, 88, .8], [24, 110, .95], [47, 111, .95], [70, 110, .95]].map(([x, y, z]) => CIBI.g(x, y, z, 0, CIBI.pezzo(k))).join('') : [0, 1].map(i => CIBI.g(47, 112 - i * 17, 1.6, 0, CIBI.pezzo(k))).join('');
  return ombra(82) + L + p_(d, '#fff', 'opacity=".2" stroke="#fff" stroke-width="1.500"') + p_('M86 88l10-8q2 12 0 24l-10-8z', '#e9e2d4') + `<rect x="85" y="88" width="4" height="9" rx="1" fill="#2b5c8a"/>` + p_('M16 74h16l-10 48h-8z', '#fff', 'opacity=".28"') + `<rect x="16" y="106" width="62" height="17" rx="2" fill="${c}"/>` + scritta(t, 47, 114.500, 58, 16, W, 10);
}
const panettone = (glassa, c, t) => ombra(74) + p_('M18 74C6 50 26 30 50 30C74 30 94 50 82 74z', '#d98a36') + p_('M18 74C6 50 26 30 50 30C74 30 94 50 82 74z', 'url(#csS)') + (glassa ? p_('M20 58C18 42 34 31 50 31C66 31 82 42 80 58q-5 8-9 0q-5 9-11 1q-5 9-11 0q-5 8-10-1q-6 9-10 1q-5 6-9-1z', '#5a2f18') + [[34, 44], [46, 38], [60, 41], [70, 50], [40, 53], [54, 51]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="5" height="2.500" rx="1" fill="${['#fff', '#f6d27a'][i % 2]}" transform="rotate(${i * 50} ${x} ${y})"/>`).join('') : `<path d="M36 40Q50 50 64 40M50 32V56" stroke="#f0cd94" stroke-width="3" fill="none" stroke-linecap="round"/>` + [[32, 56], [44, 60], [60, 55], [70, 61], [28, 66]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.200" fill="${['#5a2f18', '#e9a33a'][i % 2]}"/>`).join('')) + p_('M16 72h68l-5 52q0 2-3 2h-52q-3 0-3-2z', '#cf9650') + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${23 + i * 9} 74L${25.5 + i * 8.2} 125" stroke="#7d5226" stroke-width="1"/>`).join('') + p_('M16 72h68l-5 52q0 2-3 2h-52q-3 0-3-2z', 'url(#csC)', 'opacity=".7"') + `<rect x="28" y="88" width="44" height="22" rx="2" fill="${c}"/>` + scritta(t, 50, 99, 41, 21, W, 11);
const formaggio = (t, c, vec) => ombra(84) + p_('M8 96L74 58q16 10 18 32v28l-84 8z', vec ? '#efe3bd' : '#f3cf62') + p_('M8 96L74 58q16 10 18 32z', vec ? '#fbf4da' : '#fae7a6') + p_('M74 58q16 10 18 32v28l-4 .5V91q-2-20-17-31z', vec ? '#a98a5a' : '#d79a2e') + (vec ? '<path d="M24 98l14 3M44 104l12-2M30 112l10-2M62 96l12 3" stroke="#8fa0a0" stroke-width="1.500" stroke-linecap="round" opacity=".7"/>' : '<circle cx="26" cy="104" r="4" fill="#d9aa36"/><circle cx="74" cy="98" r="3.500" fill="#d9aa36"/>') + p_('M8 96l84-6v28l-84 8z', 'url(#csF)') + `<rect x="24" y="106" width="50" height="15" rx="2" fill="${c}" transform="rotate(-4 50 113)"/><g transform="rotate(-4 50 113)">${scritta(t, 49, 113.500, 46, 14, W, 9)}</g>`;
const tubo = (c, t, k) => { const d = 'M32 34h36l-7 72h-22z'; return ombra(34) + p_(d, c) + `<rect x="38" y="66" width="24" height="24" rx="12" fill="#fff" opacity=".92"/>` + CIBI.figura(k, 50, 78, 17) + scritta(t, 50, 53, 27, 20, W, 10) + p_(d, 'url(#csC)') + p_('M31 27h38v8h-38z', c) + p_('M31 27h38v8h-38z', '#000', 'opacity=".25"') + `<rect x="40" y="106" width="20" height="19" rx="2" fill="#f7f4ee"/><rect x="40" y="106" width="20" height="19" rx="2" fill="url(#csC)" ${BORDO}/>` };
const vasetto = (c, t, k, n) => { const uno = (x, z) => `<g transform="translate(${x} ${f1(126 - 126 * z)}) scale(${z})">` + p_('M26 78h48l-6 45q-1 3-4 3h-28q-3 0-4-3z', '#fbf9f4') + p_('M26.700 84h46.600l-4.600 37h-37.400z', c) + (k ? `<circle cx="50" cy="109" r="11" fill="#fff"/>` + CIBI.figura(k, 50, 109, 17) : '') + scritta(t, 50, 91.500, 40, 12, W, 9) + p_('M26 78h48l-6 45q-1 3-4 3h-28q-3 0-4-3z', 'url(#csC)', 'opacity=".75"') + `<ellipse cx="50" cy="77" rx="26" ry="5.500" fill="#e9ecee"/><ellipse cx="50" cy="76.500" rx="24" ry="4.500" fill="${c}"/><ellipse cx="50" cy="76.500" rx="24" ry="4.500" fill="#fff" opacity=".35"/><path d="M73 77l8 3-6 2z" fill="#e9ecee"/></g>`; return ombra(n > 1 ? 80 : 50) + (n > 1 ? uno(-14, .92) + uno(24, .92) : uno(-10, 1.2)) };
const sacchettoVista = (k, c, t) => { const d = 'M16 60q34 8 68 0q-3 6 0 12q6 24 2 48q-1 6-7 6h-58q-6 0-7-6q-4-24 2-48q3-6 0-12z'; return ombra(76) + p_(d, '#e4eef2') + CIBI.g(35, 106, .82, 0, CIBI.pezzo(k)) + CIBI.g(65, 106, .82, 0, CIBI.pezzo(k)) + p_(d, '#cfe2ea', 'opacity=".35"') + `<rect x="24" y="72" width="52" height="19" rx="3" fill="${c}"/>` + scritta(t, 50, 81.500, 49, 18, W, 9) + p_(d, 'url(#csC)', 'opacity=".55"') };
const barattoloGelato = (k, c, t, i) => ombra(62) + p_('M20 64h60l-6 58q0 4-5 4h-38q-5 0-5-4z', c) + `<circle cx="50" cy="104" r="17" fill="#fff" opacity=".95"/>` + CIBI.g(50, 103, .72, 0, CIBI.pezzo('gelato', i)) + scritta(t, 50, 77, 50, 16, W, 11) + p_('M20 64h60l-6 58q0 4-5 4h-38q-5 0-5-4z', 'url(#csC)') + p_('M17 54h66v9q0 3-3 3h-60q-3 0-3-3z', '#fbf9f4') + p_('M17 54h66v9q0 3-3 3h-60q-3 0-3-3z', 'url(#csC)', 'opacity=".6"') + '<ellipse cx="50" cy="54" rx="33" ry="7" fill="#fff"/><ellipse cx="50" cy="54" rx="28" ry="5" fill="#ece8de"/>';
// quanti pezzi restano, se il formato lo dice: "ne restano 5", "ne resta 1", "8 uova"
const quanti = it => { const t = norm(it.format), m = /rest\w* (?:circa )?(\d+)/.exec(t) || /(?:^| )(\d+) (?:uova|limoni|mele|pere|pezzi|pz|zucchine|carote|banane|arance|kiwi|vasetti)/.exec(t); return m ? +m[1] : 0 };
const piatti = t => ombra(80, 124) + [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="50" cy="${118 - i * 4}" rx="38" ry="9" fill="${i % 2 ? '#fff' : '#ddd8cd'}" stroke="#bbb5a8" stroke-width=".7"/>`).join('') + `<ellipse cx="50" cy="98" rx="26" ry="5.500" fill="#efece4"/>` + scritta(t, 50, 78, 80, 20, 'var(--ink)', 10);

// bottiglie di vino, birra e liquori
function bottiglia(it) {
  const n = norm(it.name + ' ' + it.format + ' ' + it.brand), birra = /birra/.test(n), spum = !/grapp/.test(n) && /spumant|prosecco|franciacort|champagne|brut/.test(n), picc = /33 ?cl|0 33|picc|200 ml|mignon/.test(n), liq = !birra && !spum && /grapp|\bgin\b|\brum\b|amaro|mirto|vermouth|liquor|vodka|whisk|bitter|porto/.test(n);
  const V = {scuro: '#20261c', verde: '#2c4a2a', ambra: '#8a4a14', chiaro: '#d9d48c', bianco: '#dfe8e6', rosso: '#4a1420'};
  const vet = (liq ? (/\bgin\b|vodka/.test(n) ? V.bianco : /mirto|porto|vermouth/.test(n) ? V.rosso : /amaro|rum|bitter|grapp/.test(n) ? V.ambra : V.verde) : birra ? '#3a2214' : V.scuro);
  const cap = (spum ? ['#c9a13b', '#b9b9bd', '#d08a3a'][norm(it.name).length % 3] : birra ? '#c8b13a' : liq ? '#2a2622' : '#5a1a26');
  const H = picc ? 122 : 178, b = picc ? 38 : spum ? 58 : liq ? 54 : 52, c = b / 2, y = 200 - H, col = spum ? 9.5 : 8.5;
  const ys = y + H * (liq ? .27 : .29), yb = y + H * (liq ? .4 : .5);
  const d = `M${50 - col} ${f1(y + 6)}V${f1(ys)}C${50 - col} ${f1(ys + (yb - ys) * .5)} ${f1(50 - c)} ${f1(ys + (yb - ys) * .5)} ${f1(50 - c)} ${f1(yb)}V194q0 5 6 5h${f1(b - 12)}q6 0 6-5V${f1(yb)}C${f1(50 + c)} ${f1(ys + (yb - ys) * .5)} ${50 + col} ${f1(ys + (yb - ys) * .5)} ${50 + col} ${f1(ys)}V${f1(y + 6)}z`;
  const spazio = 198 - yb, eh = Math.min(56, spazio - 10), y0 = 190 - eh, x = 50 - c + 1;
  const et = `<rect x="${x}" y="${f1(y0)}" width="${b - 2}" height="${f1(eh)}" fill="#f4efe2"/><rect x="${x}" y="${f1(y0)}" width="${b - 2}" height="4" fill="${colore(it)}"/>` + scritta(it.brand || '', 50, y0 + eh * .3, b - 6, eh * .32, K, 10) + scritta(it.name, 50, y0 + eh * .7, b - 6, eh * .46, '#5b554c', 6.5, 500);
  const fh = spum ? ys - y + 6 : birra ? 9 : ys - y - 8, w2 = col + 1.5;
  return ombra(b, 199) + p_(d, vet) + et + p_(d, 'url(#csC)') + p_(`M${f1(50 - c + b * .14)} ${f1(yb + 3)}V190`, 'none', `stroke="#fff" stroke-opacity=".3" stroke-width="2.200" stroke-linecap="round"`)
    + (spum ? p_(`M${50 - w2} ${f1(y + 5)}q0-6 ${w2}-6t${w2} 6v18l-1.500 3v${f1(fh - 26)}h${f1(-2 * w2 + 3)}v${f1(-(fh - 26))}l-1.500-3z`, cap) + p_(`M${50 - w2} ${f1(y + 5)}q0-6 ${w2}-6t${w2} 6v18l-1.500 3v${f1(fh - 26)}h${f1(-2 * w2 + 3)}v${f1(-(fh - 26))}l-1.500-3z`, 'url(#csC)') : `<rect x="${50 - w2}" y="${f1(y)}" width="${2 * w2}" height="${f1(fh)}" rx="2" fill="${cap}"/><rect x="${50 - w2}" y="${f1(y)}" width="${2 * w2}" height="${f1(fh)}" rx="2" fill="url(#csC)" ${BORDO}/>`);
}
let PAC;
const mini = (t, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${t}</g>`;
const pacchi = () => PAC ||= CONFEZIONI({scritta, ritaglio, p_, ombra, f1, BORDO, CIBI, bordo: CIBI.bordo, vaschetta, panettone, quanti, mini, rotoli: (t, s) => rotoli(t, s)});
// fresco nella sua confezione: si vede il prodotto, davanti c'è la fascia o il cartellino della marca
const FRESCO = [[/zespri/, '#F0962A', '#C8202F', 'cesto'], [/bell ?orto/, '#7DB928', '#1F3A1F', 'cesto'], [/aromi di armando/, '#ffffff', '#2E8B4F', 'cartellino']];
function rete(c, tg, t, ct) { let o = ''; for (let i = 0; i < 9; i++) o += `<path d="M${8 + i * 10} 124Q${20 + i * 7} 84 50 60M${92 - i * 10} 124Q${80 - i * 7} 84 50 60" fill="none" stroke="${c}" stroke-width="1" opacity=".85"/>`; return o + `<path d="M46 60l-5-12h18l-5 12z" fill="${c}" ${BORDO}/><rect x="30" y="84" width="40" height="24" rx="2" fill="${tg}" ${BORDO}/>` + scritta(t, 50, 96, 37, 21, ct, 9) }
function oggetto(it) {
  const t = ICONE.tipo(it), n = norm(it.name), fm = norm(it.format), nf = n + ' ' + fm, c = colore(it), casa = CB.isHome(it), b = it.brand || it.name, k = CIBI.trova(n), q = quanti(it), freddo = it.location === 'frigo' || it.location === 'freezer';
  if (t === 'uova') return uova(q);
  const chi = norm(it.brand) + ' ' + n + ' ' + fm, sch = casa ? null : pacchi().trova(chi);
  if (!sch && /pouch|frutta frullata/.test(nf)) return pouch(c, casa ? it.name : b, k && k !== 'latte' ? k : t === 'frutta' ? 'mela' : k);
  if (casa) return contenitore(it.name, k);
  if ((t === 'frutta' || t === 'verdura') && !sch && k) {
    const fr = FRESCO.find(a => a[0].test(chi)), base = ombra(84) + CIBI.mucchio(k, q, n);
    if (/siracusa/.test(chi)) return base + rete('#e0b81c', '#6B2A5E', 'Siracusa IGP', '#F2D34A');
    if (/bologna/.test(chi)) return base + rete('#e0a030', '#F3E6CF', 'Bologna DOP', '#4A2E26');
    if (fr) return fr[3] === 'cesto' ? `<g transform="translate(0 -11)">${base}</g><path d="M8 105h84l-5 21h-74z" fill="${fr[1]}" ${BORDO}/>` + scritta(it.brand, 50, 115.5, 66, 17, fr[2] === '#1F3A1F' ? fr[2] : W, 12) : base + `<rect x="26" y="110" width="48" height="16" rx="2" fill="${fr[1]}" ${BORDO}/><rect x="26" y="110" width="4" height="16" fill="#2E8B4F"/><rect x="70" y="110" width="4" height="16" fill="#C8322B"/>` + scritta('Aromi di Armando', 50, 118, 37, 14, fr[2], 7);
  }
  if (sch && sch.t !== 'spicchio') { const d = pacchi().disegna(sch, it, k); if (d) return d }
  if (t === 'frutta' || t === 'verdura') return k && !['latte', 'camomilla'].includes(k) ? ombra(84) + CIBI.mucchio(k, q, n) : cassetta(it);
  if (/\bcassa\b|fardello/.test(nf)) { const a = acqua(n, it.brand); return sei(a.vetro, b, false, a) }
  if (/lattin/.test(nf)) return /resta 1|^1 /.test(fm) ? cilindro(38, 72, c, b) : sei(c, b, true);
  if (/\btubo\b|tubetto/.test(nf)) return tubo(c, b, /maiones/.test(n) ? 'uovo' : k || 'pomodoro');
  switch (t) {
    case 'bevande': return /vetro|succo|spremut/.test(nf) ? pet('#4a1f3c', b, '#f4efe2', {testo: K, tappo: '#2a2622', w: 38, h: 98}) + (k ? CIBI.figura(k, 66, 112, 22) : '') : /cola/.test(n) ? pet('#3a1610', b, c, {w: 36}) : /brick/.test(nf) ? brick(c, b, 86, k) : /acqua/.test(n) ? (a => pet(a.vetro, b, a.c, {op: .85, tappo: a.c}) + (a.b ? bolle([[40, 60, 1.8], [58, 54, 1.4], [52, 64, 1.2], [47, 44, 1.2], [40, 112, 1.8], [56, 108, 1.4], [49, 116, 1.2]]) : ''))(acqua(n, it.brand)) : pet('#a9d3ea', b, c, {op: .8, tappo: W});
    case 'infusi': { const f = k || 'te'; return /barattol|vasett/.test(fm) ? cilindro(44, 66, c, b, {vetro: '#6b4526', tappo: K, a: .2, b: .6}) : /macinat|grani/.test(n) ? busta(52, 78, c, b, {cibo: 'caffe'}) : scatola(64, 58, c, b, {d: 18, cibo: f}) }
    case 'latticini':
      if (k === 'mozzarella') return sacchettoVista(k, c, b);
      if (/grattug|granmix/.test(n)) return busta(56, 82, c, b, {cibo: 'grattugiato', vetro: 1});
      if (/burro/.test(n)) return ombra(80) + scatola(66, 30, c, '', {d: 22, fascia: false}) + scritta(b, 50, 111, 40, 26, W, 12) + p_('M10.500 96h16v30h-16z', '#f7e08c') + p_('M10.500 96h16v30h-16z', 'url(#csF)') + p_('M26.500 96l-3 5 3 5-3 5 3 5-3 5 3 5v-30z', '#e9e7e2');
      if (/yogurt|ricott|mascarpone|robiola|crescenza|stracchin|budin|fiocchi|crema|spalmabil|vasett/.test(nf)) return vasetto(c, b, /ricott|mascarp/.test(n) ? 'latte' : /pesc|albicocc/.test(n) ? 'albicocca' : k && k !== 'formaggio' ? k : 'latte', q);
      return k === 'latte' && /^latte/.test(n) && (/bottigl/.test(fm) || norm(it.brand) === 'granarolo') ? latteBottiglia(c, b, /legger|scremat|magro/.test(n) ? 'Leggero' : /intero/.test(n) ? 'Intero' : 'Latte') : k === 'latte' ? brick(c, b, /250|200/.test(fm) ? 54 : 84, 'latte') : formaggio(b, c, /castelmagn|gorgonz|toma|fontin/.test(n));
    case 'carne': return vaschetta(k || 'bistecca', b, c, k === 'hamburger' ? {n: 2} : k === 'macinato' ? {s: 1.1, passo: 30} : k === 'pollo' || k === 'tacchino' || k === 'bistecca' || !k ? {s: .95, passo: 28} : {s: .85, passo: 26});
    case 'pesce': return /tonno|sgombr|acciug/.test(n) && !freddo ? cilindro(58, 32, c, b) : vaschetta(k || 'pesce', b, c, {s: .9, passo: 30});
    case 'salumi': return k === 'pancetta' ? vaschetta(k, b, c, {s: .6, passo: 17}) : k === 'salsiccia' ? vaschetta(k, b, c, {s: .9, passo: 28}) : vaschetta(k || 'crudo', b, c, {fette: 1});
    case 'surgelati': return k === 'gelato' ? barattoloGelato(k, c, b, /lampon|fragol/.test(n) ? 2 : /croccant|cioccol|nocciol/.test(n) ? 1 : 0) : /pizz|bastoncin|scatol|sofficin/.test(nf) ? scatola(68, 60, c, b, {d: 14, cibo: k}) : /ravioli|brioche|frutti di bosco/.test(n) ? sacchettoVista(k, c, b) : busta(66, 88, c, b, {cibo: k || 'minestrone'});
    case 'pasta e riso': return freddo ? vaschetta(k || 'gnocco', b, c, k === 'sfoglia' ? {n: 1} : k === 'tortello' ? {s: .68, passo: 21} : {s: .62, passo: 17}) : k === 'chicco' ? scatola(44, 76, c, b, {d: 18, cibo: k}) : k === 'spaghetti' ? (() => { const y = 22, h = 104; return ombra(34) + ritaglio(34, y, 32, h, '#f7efdc', CIBI.g(16, 24, 1.05, 0, CIBI.pezzo(k)) + CIBI.g(16, 60, 1.05, 0, CIBI.pezzo(k)) + CIBI.g(16, 94, 1.05, 0, CIBI.pezzo(k))) + `<rect x="34" y="${y}" width="32" height="14" fill="${c}"/><rect x="34" y="56" width="32" height="34" fill="${c}"/>` + scritta(b, 50, 73, 29, 32, W, 11) + `<rect x="34" y="${y}" width="32" height="${h}" fill="url(#csC)" ${BORDO}/>` })() : busta(54, 96, c, b, {cibo: k || 'penna', vetro: 1});
    case 'conserve': return /oliv|sugo|passata|pesto|vaset|sottol|sottac|carciof/.test(nf) ? vetro(k || 'pomodoro', b, '#c8a03a', /oliv/.test(n)) : cilindro(52, 62, c, '', {}) + `<circle cx="50" cy="102" r="14" fill="#fff" opacity=".95"/>` + CIBI.figura(k || 'legume', 50, 102, 22) + scritta(b, 50, 81, 44, 14, W, 11);
    case 'condimenti': return /pesto|salsa|senape/.test(n) ? vetro(k || 'pomodoro', b, c) : /\bolio\b|aceto/.test(n) ? pet(/aceto/.test(n) ? '#e9e2bd' : /girasol/.test(n) ? '#e8c437' : '#8a9c26', b, '#f4efe2', {testo: K, tappo: '#2a2622', w: 34, h: 106}) + (/oliv/.test(n) ? CIBI.g(72, 116, .8, 25, CIBI.pezzo('oliva')) + CIBI.g(82, 118, .7, -20, CIBI.pezzo('oliva')) : '') : /\bsale\b/.test(n) ? scatola(48, 66, c, b, {d: 18, cibo: 'sale'}) : /zafferan/.test(n) ? scatola(56, 40, c, b, {d: 10, cibo: 'zafferano'}) : /besciam|panna/.test(n) ? brick(c, b, 66, 'latte') : /brodo|dado/.test(n) ? vetro('brodo', b, c) : cilindro(46, 62, '#f4efe2', b, {vetro: '#c99a3c', tappo: c, a: .22, b: .54, testo: K});
    case 'dolci': return k === 'panettone' ? panettone(/glassat|cioccol/.test(n), c, b) : /confettur|marmell|miele|nutell/.test(n) ? vetro(k && k !== 'cioccolato' ? k : 'bosco', b, '#b83224') : k === 'fiocco' || k === 'fioccoCioc' || k === 'tazza' ? scatola(52, 86, c, b, {d: 14, cibo: k}) : busta(74, 68, c, b, {cibo: k || 'biscotto'});
    case 'pane': return k === 'briciole' ? busta(52, 84, c, b, {cibo: k, vetro: 1}) : k === 'pinsa' ? ombra(84) + CIBI.g(50, 104, 2, 0, CIBI.pezzo(k)) + `<rect x="26" y="112" width="48" height="13" rx="2" fill="${c}"/>` + scritta(b, 50, 118.5, 45, 12, W, 9) : pane(k || 'pagnotta', b, c);
    case 'detersivi e casa': return /spray|spruzz/.test(nf) ? spruzzo(c, b) : /carta|rotol|tovagliol|scottex/.test(nf) ? rotoli(b) : /piatti (18|stell|cart|fest)|bicchier/.test(nf) ? piatti(b) : /\bsale\b|scatol|pastigl/.test(nf) ? scatola(50, 70, c, b, {d: 18}) : flacone(c, b);
    default: return /farin|semola/.test(n) ? busta(54, 84, '#e9dcc0', '', {cibo: 'farina'}) + `<rect x="27" y="50" width="46" height="24" fill="${c}"/>` + scritta(it.name, 50, 62, 43, 23, W, 10) : /lievito/.test(n) ? scatola(40, 32, c, b, {d: 24}) : scatola(56, 50, c, b, {d: 20});
  }
}
// vaso di vetro: si vede cosa c'è dentro
function vetro(k, t, tappo, pieno) {
  const d = 'M28 60q0-4 4-4h36q4 0 4 4v60q0 6-6 6h-32q-6 0-6-6z', col = {pomodoro: '#b4321f', basilico: '#4c7a2c', bosco: '#6a1a3a', brodo: '#c99a3c', oliva: '#8d9650', olivaNera: '#8d8f6a', albicocca: '#e0902c', arancia: '#e0861c'}[k] || '#a8472a';
  return ombra(50) + p_(d, col) + (pieno ? ritaglio(29, 58, 42, 66, col, CIBI.sparsi(k, 4, 6, 42, 64, .62, 12)) : '') + `<rect x="28" y="78" width="44" height="${pieno ? 20 : 36}" fill="#f7f1e3"/>` + scritta(t, 50, pieno ? 88 : 86, 41, pieno ? 18 : 15, K, 11) + (pieno ? '' : CIBI.figura(k, 50, 104, 18)) + p_(d, 'url(#csC)') + p_('M27 44h46v11q0 2-2 2h-42q-2 0-2-2z', tappo) + p_('M27 44h46v11q0 2-2 2h-42q-2 0-2-2z', 'url(#csC)') + `<ellipse cx="50" cy="44" rx="23" ry="4.500" fill="${tappo}"/><ellipse cx="50" cy="44" rx="23" ry="4.500" fill="#fff" opacity=".28"/>`;
}

/* ================= zoom ================= */
let aperta = '';
const VINI = ['cantina', 'cantinetta'];
const sottotipo = it => { const n = norm(it.name); return /birra/.test(n) ? 'Birra' : /grapp/.test(n) ? 'Liquore' : /spumant|prosecco|franciacort|champagne|brut/.test(n) ? 'Bollicine' : /grapp|\bgin\b|\brum\b|amaro|mirto|vermouth|liquor|vodka|whisk|bitter|porto/.test(n) ? 'Liquore' : 'Vino' };
function gruppi(z, ps) {
  const ti = i => ICONE.tipo(i), f = (n, g) => [n, ps.filter(g)];
  if (z === 'frigo') return [f('Ripiani', i => !FRESCHI.includes(ti(i)) && !ORTO.includes(ti(i))), f('Carne, pesce e salumi', i => FRESCHI.includes(ti(i))), f('Frutta e verdura', i => ORTO.includes(ti(i)))];
  if (z === 'garage') { const A = ['pasta e riso', 'conserve'], B = ['condimenti', 'infusi'], D = ['detersivi e casa']; return [f('Pasta e conserve', i => A.includes(ti(i))), f('Condimenti e infusi', i => B.includes(ti(i))), f('Bevande e altro', i => ![...A, ...B, ...D].includes(ti(i))), f('Detersivi e casa', i => D.includes(ti(i)))] }
  if (z === 'cantina') return ['Bollicine', 'Vino', 'Birra', 'Liquore'].map(s => f({Bollicine: 'Bollicine', Vino: 'Vini', Birra: 'Birre', Liquore: 'Liquori e grappe'}[s], i => sottotipo(i) === s));
  return [['', ps]];
}
let zEl;
function zoom() {
  if (!zEl) {
    document.body.insertAdjacentHTML('beforeend', DEFS + '<div class="zoom" id="zoom" role="dialog" aria-modal="true" aria-labelledby="zoT" hidden><div class="zoh"><button type="button" class="zob" id="zoX" aria-label="Torna alla casa">‹</button><h2 id="zoT" tabindex="-1"></h2><span id="zoN"></span></div><div class="zoc" id="zoC"></div></div>');
    zEl = document.getElementById('zoom');
    document.getElementById('zoX').onclick = chiudi;
    document.getElementById('zoC').onclick = e => { const b = e.target.closest('[data-og]'); if (b) CB.openItem(b.dataset.og) };
  }
  const z = aperta, ps = di(z), vino = VINI.includes(z), G = gruppi(z, ps).filter(g => g[1].length);
  document.getElementById('zoT').textContent = CB.LN[z].n;
  document.getElementById('zoN').textContent = ps.length + (ps.length === 1 ? ' prodotto' : ' prodotti');
  const h = G.map(([n, l]) => (n ? `<h3>${n} <span>${l.length}</span></h3>` : '') + `<div class="rip${vino ? ' vini' : ''}">` + l.sort((a, b) => CB.level(a).n - CB.level(b).n || String(a.name).localeCompare(b.name)).map(it => {
    const L = CB.level(it), alc = ICONE.tipo(it) === 'alcolici' || vino, q = +it.qty || 1, d = alc && vino ? bottiglia(it) : alc ? `<g transform="translate(18 0) scale(.64)">${bottiglia(it)}</g>` : oggetto(it);
    return `<button type="button" class="og" data-og="${e_(it.id)}"><span class="ogv"><svg viewBox="0 0 100 ${vino ? 204 : 130}" aria-hidden="true">${q > 1 ? `<g transform="translate(13 -4) scale(.96)" opacity=".5">${d}</g>` : ''}${d}</svg>${q > 1 ? `<b class="ogq">× ${q}</b>` : ''}</span><span class="ogt"><span class="ogn">${e_(it.name)}</span>${alc && it.brand ? `<span class="ogm">${e_(it.brand)}</span>` : ''}<span class="ogd ${L.l}">${e_(L.t)}</span><span class="ogc">${ICONE.di(it)}${alc ? sottotipo(it) : ICONE.nome(ICONE.tipo(it))}${it.opened ? ' · aperto' + (CB.PORT[String(it.portion ?? 1)] && +(it.portion ?? 1) < 1 ? ' ' + CB.PORT[String(it.portion)] : '') : ''}</span></span></button>`;
  }).join('') + '<i class="fil"></i></div>').join('') || '<div class="empty">Qui non c\'è niente di registrato.</div>';
  const C = document.getElementById('zoC'); if (C._h !== h) { C._h = h; C.innerHTML = h }
}
function mostra(z) {
  aperta = z; zoom(); if (!zEl.hidden) return;
  zEl.hidden = false; document.documentElement.classList.add('zo'); zEl.scrollTop = 0; document.getElementById('zoT').focus({preventScroll: true});
}
function nascondi() { if (!aperta) return; const z = aperta; aperta = ''; if (zEl) zEl.hidden = true; document.documentElement.classList.remove('zo'); const b = document.querySelector(`#casa [data-zona="${z}"]`); if (b) b.focus({preventScroll: true}) }
let miaHash = false;
function chiudi() { if (miaHash) { miaHash = false; history.back() } else { history.replaceState(null, '', '#'); nascondi() } }
function route_() { const m = /^#zona-(\w+)$/.exec(location.hash); if (m && CB.LN[m[1]]) mostra(m[1]); else nascondi() }
document.addEventListener('click', e => { const b = e.target.closest('[data-zona]'); if (b) { miaHash = true; location.hash = 'zona-' + b.dataset.zona } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && aperta && !document.querySelector('.sheet:not([hidden])')) chiudi() }, true);
window.addEventListener('resize', () => draw());

window.CASA = {draw, route: route_};
})();
