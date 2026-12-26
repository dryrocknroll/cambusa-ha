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
<linearGradient id="csC"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".18" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<linearGradient id="csE"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".2" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<linearGradient id="csF" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<radialGradient id="csS" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient>
<radialGradient id="csO"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs></svg>`;
const PAL = ['#b5452c', '#2f6b4f', '#2b5c8a', '#c98a1b', '#7a4b7d', '#3f7f86', '#a8385a', '#5b6b2f', '#8a5a33', '#475a9c'];
const MARCHE = {barilla: '#1d4f91', rummo: '#8c2f39', garofalo: '#2c4a3e', mutti: '#b3261e', 'coca cola': '#c4161c', plasmon: '#2a7abf', 'parmalat zymil': '#2f86b5', flavia: '#4a9cc9', lipton: '#e0a91b', 'mulino bianco': '#d9a441', knorr: '#2e7d3c', findus: '#2f6fb0', pril: '#2b6cb8', coccolino: '#5a94cf'};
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
const ombra = (w, y = 126, x = 50) => `<ellipse cx="${x + 3}" cy="${y}" rx="${f1(w * .62)}" ry="5" fill="url(#csO)"/>`;
const p_ = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
// scatola con fianco e coperchio in prospettiva
function scatola(w, h, c, t, o = {}) {
  const d = o.d || 13, u = d * .55, x = 50 - w / 2 - d / 2, y = 126 - h, q = `M${x} ${y}h${w}v${h}h${-w}z`;
  return ombra(w + d, 126, 50) + p_(`M${x + w} ${y}l${d} ${-u}v${h}l${-d} ${u}z`, c) + p_(`M${x + w} ${y}l${d} ${-u}v${h}l${-d} ${u}z`, '#000', 'opacity=".34"')
    + p_(`M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}z`, c) + p_(`M${x} ${y}l${d} ${-u}h${w}l${-d} ${u}z`, '#fff', 'opacity=".34"')
    + p_(q, c) + (o.img ? `<image href="${o.img}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : (o.fascia !== false ? `<rect x="${x}" y="${f1(y + h * .2)}" width="${w}" height="${f1(h * .46)}" fill="#fff" opacity=".93"/>` + scritta(t, x + w / 2, y + h * .43, w - 6, h * .42, '#1b1a18') : scritta(t, x + w / 2, y + h / 2, w - 6, h - 8))) + p_(q, 'url(#csF)');
}
// cilindro: lattina, barattolo, vasetto
function cilindro(w, h, c, t, o = {}) {
  const x = 50 - w / 2, y = 124 - h, e = w * .11, corpo = `M${x} ${y}v${h}a${w / 2} ${e} 0 0 0 ${w} 0v${-h}z`, m = o.metallo || '#c9c9c6';
  return ombra(w) + p_(corpo, o.vetro || m) + (o.vetro ? '' : '') + p_(`M${x} ${f1(y + h * (o.a || .08))}a${w / 2} ${e} 0 0 0 ${w} 0v${f1(h * (o.b || .84))}a${w / 2} ${e} 0 0 1 ${-w} 0z`, c)
    + scritta(t, 50, y + h * ((o.a || .08) + (o.b || .84) / 2) + e, w * .84, h * (o.b || .84) * .7, o.testo || W) + p_(corpo, 'url(#csC)')
    + (o.tappo ? p_(`M${x - 1} ${y - 9}v10a${w / 2 + 1} ${e} 0 0 0 ${w + 2} 0v-10z`, o.tappo) + p_(`M${x - 1} ${y - 9}v10a${w / 2 + 1} ${e} 0 0 0 ${w + 2} 0v-10z`, 'url(#csC)') + `<ellipse cx="50" cy="${y - 9}" rx="${w / 2 + 1}" ry="${e}" fill="${o.tappo}"/><ellipse cx="50" cy="${y - 9}" rx="${w / 2 + 1}" ry="${e}" fill="#fff" opacity=".3"/>`
      : `<ellipse cx="50" cy="${y}" rx="${w / 2}" ry="${e}" fill="#e3e3e0" stroke="#9a9a96" stroke-width=".8"/><ellipse cx="50" cy="${y}" rx="${w / 2 - 3}" ry="${e - 1.2}" fill="#bdbdb9"/>`);
}
function busta(w, h, c, t, o = {}) {
  const x = 50 - w / 2, y = 126 - h, d = `M${x + 3} ${y}h${w - 6}q-1 7 1 12q3 ${h * .4} 1 ${h - 16}q-1 4 -5 4h${-(w - 8)}q-5 0 -5 -4q-2 ${-h * .4} 2 ${-(h - 16)}q2 -5 1 -12z`;
  return ombra(w) + p_(d, c) + (o.finestra ? `<ellipse cx="50" cy="${f1(y + h * .77)}" rx="${f1(w * .32)}" ry="${f1(h * .13)}" fill="${o.finestra}"/>` : '') + scritta(t, 50, y + h * (o.finestra ? .4 : .5), w * .8, h * .42) + p_(d, 'url(#csC)', 'opacity=".8"') + `<path d="M${x + 4} ${y + 7}h${w - 8}" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 2"/>`;
}
function pet(c, t, et, o = {}) { // bottiglia di plastica o vetro per acqua, bibite, olio
  const h = o.h || 108, b = o.w || 36, x = 50 - b / 2, y = 124 - h, n = 7;
  const d = `M${50 - n} ${y + 8}v8c0 10 ${-(b / 2 - n)} 12 ${-(b / 2 - n)} 26v${h - 44}q0 4 4 4h${b - 8}q4 0 4 -4v${-(h - 44)}c0 -14 ${-(b / 2 - n)} -16 ${-(b / 2 - n)} -26v-8z`;
  return ombra(b) + p_(d, c, o.op ? `opacity="${o.op}"` : '') + `<rect x="${x}" y="${y + 50}" width="${b}" height="${h - 74}" fill="${et}"/>` + scritta(t, 50, y + 50 + (h - 74) / 2, b * .9, h - 78, o.testo || W, 11) + p_(d, 'url(#csC)') + `<rect x="${50 - n - 1}" y="${y}" width="${2 * n + 2}" height="9" rx="1.5" fill="${o.tappo || et}"/><rect x="${50 - n - 1}" y="${y}" width="${2 * n + 2}" height="9" rx="1.5" fill="url(#csC)"/>`;
}
function vaschetta(dentro, t, c) {
  const d = 'M12 84L22 62h66l-6 22z';
  return ombra(80, 125, 48) + p_('M12 84h70l-5 38h-60z', '#e9e7e2') + p_('M82 84l6-22-5 40-6 20z', '#c4c0b8') + p_(d, dentro) + p_('M22 82c6-16 14-16 18-16-2 5-6 11-7 16zM40 82c4-13 12-16 18-16-2 5-6 11-7 16zM58 82c4-13 12-16 18-16-2 5-4 11-5 16z', '#fff', 'opacity=".22"') + p_(d, '#fff', 'opacity=".16"') + p_('M30 64l-9 18h8l9-18z', '#fff', 'opacity=".35"')
    + `<rect x="21" y="89" width="52" height="28" rx="2" fill="${c}"/>` + scritta(t, 47, 103, 48, 26, W, 10) + `<path d="M12 84L22 62h66l-6 22z" fill="none" stroke="#b9b4aa" stroke-width="1.2"/>`;
}
function contenitore(t) {
  return ombra(76, 125, 48) + p_('M14 80h66l-4 42h-58z', '#dfe8ea') + p_('M80 80l9-12-5 42-8 12z', '#b3c3c7') + p_('M18 96h60l-2.500 25h-55z', '#d08a4c', 'opacity=".6"') + p_('M10 73h73v8h-73z', '#1f5a3a') + p_('M10 73l11-12h70l-8 12z', '#3a7a56') + p_('M83 73l8-12v8l-8 12z', '#15402a') + `<rect x="24" y="90" width="46" height="22" rx="2" fill="#fff"/>` + scritta(t, 47, 101, 43, 20, '#1b1a18', 9) + p_('M14 80h66l-4 42h-58z', 'url(#csF)');
}
const ORTA = [[/carot/, '#e07a26'], [/zucchin|spinac|insalat|lattug|porro|cavol|broccol|finocch|sedano|rucola|valerian|cetriol|erb|prezzemol/, '#4f8a3a'], [/pomodor|fragol|peperon|cilieg|lampon/, '#c8352b'], [/patat/, '#c79a5b'], [/cipoll/, '#b98a4a'], [/aglio|fungh|cavolfior/, '#efe9dd'], [/banan|limon/, '#edc531'], [/aranc|mandar|clement|\bcachi\b|zucca/, '#ec8a1c'], [/kiwi/, '#7d6a3a'], [/per[ae]\b/, '#b7b84a'], [/uva|melanzan|prugn|mirtill/, '#5a3a6b'], [/mel[ae]\b/, '#c23b32']];
function cassetta(it) {
  const n = norm(it.name), c = (ORTA.find(a => a[0].test(n)) || [0, ICONE.tipo(it) === 'frutta' ? '#d9822b' : '#5c9444'])[1];
  const s = (x, y, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#csS)"/>`;
  return ombra(80, 125, 48) + p_('M12 86l10-14h70l-9 14z', '#8a6235') + s(33, 74) + s(58, 71) + s(77, 76, 11) + s(24, 84, 11) + s(46, 83) + s(69, 84, 12) + p_('M83 90l9-16v28l-9 20z', '#8f6636') + p_('M12 90h71v32h-71z', '#c79a62') + p_('M12 100h71M12 111h71', 'none', 'stroke="#8f6636" stroke-width="1.5"') + p_('M12 90h71v32h-71z', 'url(#csF)');
}
function uova() {
  const s = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="10.500" fill="#e2b48a"/><ellipse cx="${x}" cy="${y}" rx="8" ry="10.500" fill="url(#csS)"/>`;
  return ombra(80, 125, 48) + p_('M10 96l12-14h70l-9 14z', '#8d867b') + [32, 49, 66, 82].map(x => s(x, 86)).join('') + [21, 38, 55, 72].map(x => s(x, 95)).join('') + p_('M83 98l9-14v22l-9 16z', '#8d867b') + p_('M10 98q9 7 18 0q9 7 18 0q9 7 18 0q9 7 19 0v24h-73z', '#b3ab9e') + p_('M10 98q9 7 18 0q9 7 18 0q9 7 18 0q9 7 19 0v24h-73z', 'url(#csF)');
}
function sei(c, t, latt) { // confezione da sei
  const b = (x, y) => latt ? `<g transform="translate(${x} ${y})"><rect width="20" height="40" rx="3" fill="${c}"/><rect width="20" height="40" rx="3" fill="url(#csC)"/><ellipse cx="10" cy="1.500" rx="9" ry="2.500" fill="#dcdcd8"/></g>` : `<g transform="translate(${x} ${y})"><path d="M7 0h7v7c0 7 7 8 7 17v44h-21V24c0-9 7-10 7-17z" fill="${c}" opacity=".85"/><path d="M7 0h7v7c0 7 7 8 7 17v44h-21V24c0-9 7-10 7-17z" fill="url(#csC)"/><rect x="6" y="-4" width="9" height="6" rx="1" fill="#fff"/></g>`;
  const y = latt ? 74 : 48, y2 = latt ? 84 : 56;
  return ombra(82, 125, 50) + [24, 46, 68].map(x => b(x, y)).join('') + [15, 37, 59].map(x => b(x, y2)).join('') + p_(`M12 ${latt ? 94 : 86}h71v${latt ? 26 : 30}h-71z`, W, 'opacity=".9"') + scritta(t, 47, latt ? 107 : 101, 66, 26, '#1b1a18', 11) + p_('M83 ' + (latt ? 94 : 86) + 'l8-8v' + (latt ? 26 : 30) + 'l-8 8z', '#cfccc4', 'opacity=".9"');
}
const flacone = (c, t) => { const d = 'M34 54q0-8 8-10v-8h16v8q12 3 12 16v56q0 6-6 6h-26q-6 0-6-6z'; return ombra(44) + p_(d, c) + p_('M60 60q4 0 4 5v18q0 4-4 4z', '#000', 'opacity=".28"') + `<rect x="34" y="78" width="32" height="34" rx="2" fill="#fff" opacity=".93"/>` + scritta(t, 50, 95, 30, 32, '#1b1a18', 9) + p_(d, 'url(#csC)') + `<rect x="41" y="24" width="18" height="14" rx="2" fill="#fff"/><rect x="41" y="24" width="18" height="14" rx="2" fill="url(#csC)"/>` };
const spruzzo = (c, t) => { const d = 'M36 62q0-6 7-12v-8h14v8q7 6 7 12v56q0 5-5 5h-18q-5 0-5-5z'; return ombra(36) + p_(d, c) + `<rect x="36" y="74" width="28" height="36" fill="#fff" opacity=".93"/>` + scritta(t, 50, 92, 26, 34, '#1b1a18', 8.5) + p_(d, 'url(#csC)') + p_('M42 42v-10h-14v-9h30q8 0 8 10v9z', '#e9e7e2') + p_('M36 32l-6 14 4 1 8-12z', '#b83224') + p_('M42 42v-10h-14v-9h30q8 0 8 10v9z', 'url(#csF)') };
const rotoli = t => { const r = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0v24a12 3.500 0 0 0 24 0v-24z" fill="#f7f5f0"/><path d="M0 0v24a12 3.500 0 0 0 24 0v-24z" fill="url(#csE)"/><ellipse cx="12" rx="12" ry="3.500" fill="#fff" stroke="#cfcabf" stroke-width=".7"/><ellipse cx="12" rx="4" ry="1.300" fill="#a89f8f"/></g>`; return ombra(76) + [22, 47].map(x => r(x + 6, 62)).join('') + [16, 41, 66].map(x => r(x - 4, 94)).join('') + `<rect x="18" y="98" width="58" height="18" rx="2" fill="#2b5c8a"/>` + scritta(t, 47, 107, 54, 17, W, 9) };
const pouch = (c, t) => { const d = 'M30 58h40l6 58q0 8-8 8h-36q-8 0-8-8z'; return ombra(46) + p_(d, c) + scritta(t, 50, 92, 40, 40, W, 11) + p_(d, 'url(#csC)', 'opacity=".75"') + `<rect x="44" y="46" width="12" height="13" fill="#eee"/><rect x="41" y="36" width="18" height="12" rx="3" fill="#fff"/><rect x="41" y="36" width="18" height="12" rx="3" fill="url(#csC)"/>` };
const brick = (c, t, h = 86) => { const w = 40, y = 126 - h; return scatola(w, h, c, t) + p_(`M${50 - w / 2 - 6.5} ${y}l9 -13h${w - 5}l${9} 6z`, '#f3f1ec') + `<rect x="46" y="${y - 12}" width="11" height="7" rx="1.500" fill="#2b5c8a"/>` };
function pane(t, c) { const d = 'M12 92q0-18 14-18h46q16 0 16 18v24q0 8-8 8h-60q-8 0-8-8z'; return ombra(80, 125) + p_('M18 94q-6-20 14-20h40q18 2 12 20v26h-66z', '#c98b45') + p_('M28 78l6 12M44 77l6 12M60 77l6 12', 'none', 'stroke="#f0d3a0" stroke-width="3" stroke-linecap="round"') + p_(d, '#fff', 'opacity=".25"') + `<rect x="18" y="95" width="64" height="22" rx="2" fill="${c}"/>` + scritta(t, 50, 106, 60, 21, W, 10) + p_(d, 'url(#csF)') + p_('M84 84l10-8v14z', '#e9dcc4') }
const panettone = (c, t) => scatola(58, 62, c, t, {d: 18}) + `<path d="M44 60c-2-20 22-20 20-2" fill="none" stroke="#8a5a33" stroke-width="2.500"/>`;
const formaggio = (t, c) => ombra(78, 125) + p_('M10 98L72 74q16 4 18 18v24l-80 6z', '#f0c95a') + p_('M10 98L72 74q16 4 18 18z', '#f8e2a0') + `<rect x="22" y="101" width="52" height="16" rx="2" fill="${c}"/>` + scritta(t, 48, 109, 48, 15, W, 9) + p_('M10 98l80-6v24l-80 6z', 'url(#csF)');
const piatti = t => ombra(80, 124) + [0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="50" cy="${118 - i * 4}" rx="38" ry="9" fill="${i % 2 ? '#fff' : '#ddd8cd'}" stroke="#bbb5a8" stroke-width=".7"/>`).join('') + `<ellipse cx="50" cy="98" rx="26" ry="5.500" fill="#efece4"/>` + scritta(t, 50, 78, 80, 20, 'var(--ink)', 10);

// bottiglie di vino, birra e liquori, con etichetta vera se c'è
function bottiglia(it, f) {
  const n = norm(it.name + ' ' + it.format + ' ' + it.brand), birra = /birra/.test(n), spum = !/grapp/.test(n) && /spumant|prosecco|franciacort|champagne|brut/.test(n), picc = /33 ?cl|0 33|picc|200 ml|mignon/.test(n), liq = !birra && !spum && /grapp|\bgin\b|\brum\b|amaro|mirto|vermouth|liquor|vodka|whisk|bitter|porto/.test(n);
  if (f && f.forma === 'scatola') {
    const r = f.ratio || .7, H = r > .95 ? 78 : r > .72 ? 118 : 150, w = Math.min(76, H * r);
    return `<g transform="translate(0 74)">${scatola(f1(w), f1(w / r), '#d8d4cb', '', {img: f.img, d: 15})}</g>`;
  }
  const V = {scuro: '#20261c', verde: '#2c4a2a', ambra: '#8a4a14', chiaro: '#d9d48c', bianco: '#dfe8e6', rosso: '#4a1420'};
  const vet = V[f && f.vetro] || (liq ? (/\bgin\b|vodka/.test(n) ? V.bianco : /mirto|porto|vermouth/.test(n) ? V.rosso : /amaro|rum|bitter|grapp/.test(n) ? V.ambra : V.verde) : birra ? '#3a2214' : V.scuro);
  const cap = (f && f.tappo) || (spum ? ['#c9a13b', '#b9b9bd', '#d08a3a'][norm(it.name).length % 3] : birra ? '#c8b13a' : liq ? '#2a2622' : '#5a1a26');
  const H = picc ? 122 : 178, b = picc ? 38 : spum ? 58 : liq ? 54 : 52, c = b / 2, y = 200 - H, col = spum ? 9.5 : 8.5;
  const ys = y + H * (liq ? .27 : .29), yb = y + H * (liq ? .4 : .5);
  const d = `M${50 - col} ${f1(y + 6)}V${f1(ys)}C${50 - col} ${f1(ys + (yb - ys) * .5)} ${f1(50 - c)} ${f1(ys + (yb - ys) * .5)} ${f1(50 - c)} ${f1(yb)}V194q0 5 6 5h${f1(b - 12)}q6 0 6-5V${f1(yb)}C${f1(50 + c)} ${f1(ys + (yb - ys) * .5)} ${50 + col} ${f1(ys + (yb - ys) * .5)} ${50 + col} ${f1(ys)}V${f1(y + 6)}z`;
  const cl = 'cb' + norm(it.id).replace(/ /g, '');
  let et;
  const spazio = 192 - yb + 6;
  if (f && f.img) {
    const r = f.ratio || .8; let w = b, h = w / r; const mx = spazio * (r < .5 ? 1.15 : 1); if (h > mx) { h = mx; w = h * r }
    const x = 50 - w / 2, y0 = 193 - h - (spazio - Math.min(h, spazio)) * .35, cy = y0 + h / 2;
    et = `<clipPath id="${cl}">${f.forma === 'ovale' ? `<ellipse cx="50" cy="${f1(cy)}" rx="${f1(w / 2)}" ry="${f1(h / 2)}"/>` : `<path d="${d}"/>`}</clipPath><image href="${f.img}" x="${f1(x)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="none" clip-path="url(#${cl})"/>`;
  } else {
    const h = Math.min(56, spazio - 10), y0 = 190 - h, x = 50 - c + 1;
    et = `<rect x="${x}" y="${f1(y0)}" width="${b - 2}" height="${f1(h)}" fill="#f4efe2"/><rect x="${x}" y="${f1(y0)}" width="${b - 2}" height="4" fill="${colore(it)}"/>` + scritta(it.brand || '', 50, y0 + h * .3, b - 6, h * .32, K, 10) + scritta(it.name, 50, y0 + h * .7, b - 6, h * .46, '#5b554c', 6.5, 500);
  }
  const fh = spum ? ys - y + 6 : birra ? 9 : ys - y - 8, w2 = col + 1.5;
  return ombra(b, 199) + p_(d, vet) + et + p_(d, f && f.img ? 'url(#csE)' : 'url(#csC)') + p_(`M${f1(50 - c + b * .14)} ${f1(yb + 3)}V190`, 'none', `stroke="#fff" stroke-opacity="${f && f.img ? .28 : .3}" stroke-width="2.200" stroke-linecap="round"`)
    + (spum ? p_(`M${50 - w2} ${f1(y + 5)}q0-6 ${w2}-6t${w2} 6v18l-1.500 3v${f1(fh - 26)}h${f1(-2 * w2 + 3)}v${f1(-(fh - 26))}l-1.500-3z`, cap) + p_(`M${50 - w2} ${f1(y + 5)}q0-6 ${w2}-6t${w2} 6v18l-1.500 3v${f1(fh - 26)}h${f1(-2 * w2 + 3)}v${f1(-(fh - 26))}l-1.500-3z`, 'url(#csC)') : `<rect x="${50 - w2}" y="${f1(y)}" width="${2 * w2}" height="${f1(fh)}" rx="2" fill="${cap}"/><rect x="${50 - w2}" y="${f1(y)}" width="${2 * w2}" height="${f1(fh)}" rx="2" fill="url(#csC)"/>`);
}
function oggetto(it) {
  const t = ICONE.tipo(it), n = norm(it.name), fm = norm(it.format), nf = n + ' ' + fm, c = colore(it), casa = CB.isHome(it), b = casa ? it.name : it.brand || it.name;
  if (t === 'uova') return uova();
  if (casa) return contenitore(it.name);
  if (/pouch|frutta frullata/.test(nf)) return pouch(c, b);
  if (t === 'frutta' || t === 'verdura') return cassetta(it);
  if (/\bcassa\b|fardello/.test(nf)) return sei('#a9d3ea', b);
  if (/lattin/.test(nf)) return /ne resta 1|^1 /.test(fm) ? cilindro(38, 72, c, b) : sei(c, b, true);
  if (/zuppiera|torta/.test(n)) return contenitore(it.name);
  switch (t) {
    case 'bevande': return /vetro|succo|spremut/.test(nf) ? pet('#4a1f3c', b, '#f4efe2', {testo: K, tappo: '#2a2622', w: 38, h: 98}) : /cola/.test(n) ? pet('#3a1610', b, c, {w: 36}) : /brick|succo/.test(nf) ? brick(c, b) : pet('#a9d3ea', b, c, {op: .8, tappo: W});
    case 'infusi': return /solubile|orzo/.test(n) && /barattol|vas/.test(fm) ? cilindro(44, 66, c, b, {vetro: '#6b4526', tappo: K, a: .2, b: .6}) : /macinat|grani|capsul/.test(n) ? scatola(46, 58, c, b, {d: 22}) : scatola(62, 46, c, b, {d: 20});
    case 'latticini': return /latte|panna|kefir/.test(n) && !/cioccolat/.test(n) ? brick(c, b, /250|200/.test(fm) ? 54 : 84) : /yogurt|ricott|mascarpone|philadelphia|robiola|crescenza|stracchin|budin|fiocchi|crema|spalmabil/.test(n) ? cilindro(56, 40, c, b, {metallo: '#f1efe9', a: .12, b: .72}) : /burro/.test(n) ? scatola(66, 26, c, b, {d: 20}) : /mozzarell|bocconcin/.test(n) ? busta(66, 56, c, b, {}) : /grattug/.test(n) ? busta(54, 70, c, b, {finestra: '#f3e3b0'}) : formaggio(b, c);
    case 'carne': return vaschetta('#d98a86', b, c);
    case 'pesce': return vaschetta('#e79a6c', b, c);
    case 'salumi': return vaschetta('#b8473f', b, c);
    case 'surgelati': return /pizz|bastoncin|scatol|croccol|gelat/.test(nf) ? scatola(68, 56, c, b, {d: 14}) : busta(62, 82, c, b);
    case 'pasta e riso': return /\briso\b|cous|farro|orzo/.test(n) && !/farfall/.test(n) ? scatola(42, 70, c, b, {d: 18}) : it.location === 'frigo' || it.location === 'freezer' ? vaschetta('#e9c97c', b, c) : busta(50, 92, c, b, {finestra: '#ecc873'});
    case 'conserve': return /oliv|sugo|passata|pesto|vaset|sottol|sottac|carciof|marmell/.test(nf) ? cilindro(46, 70, '#f4efe2', b, {vetro: /oliv/.test(n) ? '#6e7a36' : '#a8301f', tappo: '#c8a03a', a: .22, b: .5, testo: K}) : cilindro(48, 58, c, b);
    case 'condimenti': return /olio|aceto/.test(n) ? pet(/aceto/.test(n) ? '#e9e2bd' : /girasol/.test(n) ? '#e8c437' : '#6d7a22', b, '#f4efe2', {testo: K, tappo: '#2a2622', w: 34, h: 106}) : /\bsale\b/.test(n) ? scatola(46, 58, c, b, {d: 18}) : /zafferan|dado/.test(n) ? scatola(48, 26, c, b, {d: 14, fascia: false}) : /besciam|panna/.test(n) ? brick(c, b, 60) : cilindro(46, 62, '#f4efe2', b, {vetro: '#c99a3c', tappo: c, a: .22, b: .54, testo: K});
    case 'dolci': return /panetton|pandor|colomb/.test(n) ? panettone(c, b) : /confettur|marmell|miele|nutell|crema/.test(n) ? cilindro(44, 56, '#f4efe2', b, {vetro: '#7a1f3a', tappo: '#b83224', a: .24, b: .5, testo: K}) : /flakes|cereal|ciobar|muesli|cacao/.test(n) ? scatola(50, 80, c, b, {d: 14}) : busta(68, 58, c, b);
    case 'pane': return /grattug|pangratt/.test(n) ? busta(48, 78, c, b, {finestra: '#e5c48e'}) : pane(b, c);
    case 'detersivi e casa': return /spray|spruzz/.test(nf) ? spruzzo(c, b) : /carta|rotol|tovagliol|scottex/.test(nf) ? rotoli(b) : /piatti (18|stell|cart|fest)|bicchier/.test(nf) ? piatti(b) : /\bsale\b|scatol|pastigl/.test(nf) ? scatola(50, 70, c, b, {d: 18}) : flacone(c, b);
    default: return /farin|zuccher|lievit|semola/.test(n) ? busta(50, 80, '#efe6d2', '') + `<rect x="29" y="70" width="42" height="34" fill="${c}"/>` + scritta(it.name, 50, 87, 39, 32, W, 10) : scatola(56, 50, c, b, {d: 20});
  }
}

/* ================= zoom ================= */
let aperta = '', foto = {}, fotoOk = false;
const VINI = ['cantina', 'cantinetta'];
const chiave = it => norm(it.name + ' ' + (it.brand || ''));
const fotoDi = it => foto[it.id] || (() => { const k = chiave(it); return Object.values(foto).find(f => f.chiave === k) })();
async function caricaFoto() {
  if (!CB.db) return;
  try { const s = await CB.db.collection('foto').get(); foto = {}; s.docs.forEach(d => { foto[d.id] = d.data() || {} }); fotoOk = true; if (aperta) zoom(true) } catch (e) { fotoOk = false }
}
const sottotipo = it => { const n = norm(it.name); return /birra/.test(n) ? 'Birra' : /grapp/.test(n) ? 'Liquore' : /spumant|prosecco|franciacort|champagne|brut/.test(n) ? 'Bollicine' : /grapp|\bgin\b|\brum\b|amaro|mirto|vermouth|liquor|vodka|whisk|bitter|porto/.test(n) ? 'Liquore' : 'Vino' };
function gruppi(z, ps) {
  const ti = i => ICONE.tipo(i), f = (n, g) => [n, ps.filter(g)];
  if (z === 'frigo') return [f('Ripiani', i => !FRESCHI.includes(ti(i)) && !ORTO.includes(ti(i))), f('Carne, pesce e salumi', i => FRESCHI.includes(ti(i))), f('Frutta e verdura', i => ORTO.includes(ti(i)))];
  if (z === 'garage') { const A = ['pasta e riso', 'conserve'], B = ['condimenti', 'infusi'], D = ['detersivi e casa']; return [f('Pasta e conserve', i => A.includes(ti(i))), f('Condimenti e infusi', i => B.includes(ti(i))), f('Bevande e altro', i => ![...A, ...B, ...D].includes(ti(i))), f('Detersivi e casa', i => D.includes(ti(i)))] }
  if (z === 'cantina') return ['Bollicine', 'Vino', 'Birra', 'Liquore'].map(s => f({Bollicine: 'Bollicine', Vino: 'Vini', Birra: 'Birre', Liquore: 'Liquori e grappe'}[s], i => sottotipo(i) === s));
  return [['', ps]];
}
let zEl;
function zoom(forza) {
  if (!zEl) {
    document.body.insertAdjacentHTML('beforeend', DEFS + '<div class="zoom" id="zoom" role="dialog" aria-modal="true" aria-labelledby="zoT" hidden><div class="zoh"><button type="button" class="zob" id="zoX" aria-label="Torna alla casa">‹</button><h2 id="zoT" tabindex="-1"></h2><span id="zoN"></span></div><div class="zoc" id="zoC"></div><div class="zof" id="zoF"><span></span><label class="link">Carica file etichette<input type="file" id="zoFile"></label></div></div>');
    zEl = document.getElementById('zoom');
    document.getElementById('zoX').onclick = chiudi;
    document.getElementById('zoC').onclick = e => { const b = e.target.closest('[data-og]'); if (b) CB.openItem(b.dataset.og) };
    document.getElementById('zoFile').onchange = importa;
  }
  const z = aperta, ps = di(z), vino = VINI.includes(z), G = gruppi(z, ps).filter(g => g[1].length);
  document.getElementById('zoT').textContent = CB.LN[z].n;
  document.getElementById('zoN').textContent = ps.length + (ps.length === 1 ? ' prodotto' : ' prodotti');
  const h = G.map(([n, l]) => (n ? `<h3>${n} <span>${l.length}</span></h3>` : '') + `<div class="rip${vino ? ' vini' : ''}">` + l.sort((a, b) => CB.level(a).n - CB.level(b).n || String(a.name).localeCompare(b.name)).map(it => {
    const L = CB.level(it), alc = ICONE.tipo(it) === 'alcolici' || vino, q = +it.qty || 1, d = alc && vino ? bottiglia(it, fotoDi(it)) : alc ? `<g transform="translate(18 0) scale(.64)">${bottiglia(it, fotoDi(it))}</g>` : oggetto(it);
    return `<button type="button" class="og" data-og="${e_(it.id)}"><span class="ogv"><svg viewBox="0 0 100 ${vino ? 204 : 130}" aria-hidden="true">${q > 1 ? `<g transform="translate(13 -4) scale(.96)" opacity=".5">${d.replace(/<clipPath[\s\S]*?<\/clipPath>/g, '')}</g>` : ''}${d}</svg>${q > 1 ? `<b class="ogq">× ${q}</b>` : ''}</span><span class="ogt"><span class="ogn">${e_(it.name)}</span>${alc && it.brand ? `<span class="ogm">${e_(it.brand)}</span>` : ''}<span class="ogd ${L.l}">${e_(L.t)}</span><span class="ogc">${ICONE.di(it)}${alc ? sottotipo(it) : ICONE.nome(ICONE.tipo(it))}${it.opened ? ' · aperto' + (CB.PORT[String(it.portion ?? 1)] && +(it.portion ?? 1) < 1 ? ' ' + CB.PORT[String(it.portion)] : '') : ''}</span></span></button>`;
  }).join('') + '<i class="fil"></i></div>').join('') || '<div class="empty">Qui non c\'è niente di registrato.</div>';
  const C = document.getElementById('zoC'); if (forza || C._h !== h) { C._h = h; C.innerHTML = h }
  const F = document.getElementById('zoF'), senza = ps.filter(i => !fotoDi(i)).length; F.hidden = !vino || !ps.length;
  F.querySelector('span').textContent = !fotoOk ? '' : senza ? `${senza} ${senza === 1 ? 'bottiglia è senza etichetta vera: toccala' : 'bottiglie sono senza etichetta vera: toccale'} per aggiungere la foto.` : 'Tutte le bottiglie hanno la loro etichetta.';
}
function mostra(z) {
  aperta = z; zoom(); if (!zEl.hidden) return;
  zEl.hidden = false; document.documentElement.classList.add('zo'); zEl.scrollTop = 0; document.getElementById('zoT').focus({preventScroll: true});
  if (!fotoOk) caricaFoto();
}
function nascondi() { if (!aperta) return; const z = aperta; aperta = ''; if (zEl) zEl.hidden = true; document.documentElement.classList.remove('zo'); const b = document.querySelector(`#casa [data-zona="${z}"]`); if (b) b.focus({preventScroll: true}) }
let miaHash = false;
function chiudi() { if (miaHash) { miaHash = false; history.back() } else { history.replaceState(null, '', '#'); nascondi() } }
function route_() { const m = /^#zona-(\w+)$/.exec(location.hash); if (m && CB.LN[m[1]]) mostra(m[1]); else nascondi() }
document.addEventListener('click', e => { const b = e.target.closest('[data-zona]'); if (b) { miaHash = true; location.hash = 'zona-' + b.dataset.zona } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && aperta && !document.querySelector('.sheet:not([hidden])')) chiudi() }, true);
window.addEventListener('resize', () => draw());

/* ================= etichette ================= */
async function importa(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (!d || d.app !== 'cambusa-etichette' || typeof d.foto !== 'object') throw 0;
    CB.toast('Carico le etichette…'); let n = 0; for (const [id, v] of Object.entries(d.foto)) { if (!/^data:image\/(jpeg|png|webp);base64,/.test(v.img || '')) continue; await CB.db.doc('foto/' + id).set(v); n++ }
    await caricaFoto(); CB.toast(n + ' etichette caricate');
  } catch (x) { CB.toast(x && x.message && !(x instanceof SyntaxError) ? 'Non caricate: ' + x.message : 'Questo file non contiene etichette') }
}
// nella scheda prodotto: etichetta attuale e pulsante per fotografarla
function scheda(it) {
  if (ICONE.tipo(it) !== 'alcolici') return '';
  const f = fotoDi(it);
  return `<span class="lbl">Etichetta</span><div class="etb">${f ? `<img src="${f.img}" alt="Etichetta di ${e_(it.name)}">` : ''}<label class="btn">${f ? 'Cambia foto' : 'Aggiungi foto dell\'etichetta'}<input type="file" accept="image/*" id="etFile"></label></div><div id="etCrop"></div>`;
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'etFile') return; const file = e.target.files[0], it = CB.cur; if (!file) return;
  const box = document.getElementById('etCrop'); let bmp;
  try { bmp = await createImageBitmap(file, {imageOrientation: 'from-image'}) } catch (x) { box.innerHTML = '<div class="msg">Non riesco ad aprire questa foto: prova con un JPEG.</div>'; return }
  box.innerHTML = '<p class="etp">Sposta gli angoli intorno all\'etichetta.</p><div class="etc"><canvas></canvas><div class="etr"><i></i><i></i><i></i><i></i></div></div><div class="row2"><button type="button" class="btn go" id="etOk">Salva etichetta</button><button type="button" class="btn" id="etNo">Annulla</button></div>';
  const cv = box.querySelector('canvas'), r = box.querySelector('.etr'), s = Math.min(1, 900 / Math.max(bmp.width, bmp.height)); cv.width = bmp.width * s; cv.height = bmp.height * s; cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const q = [.25, .4, .75, .8], met = () => { r.style.cssText = `left:${q[0] * 100}%;top:${q[1] * 100}%;width:${(q[2] - q[0]) * 100}%;height:${(q[3] - q[1]) * 100}%` }; met();
  const A = box.querySelector('.etc'); let g = null; const pos = v => { const b = cv.getBoundingClientRect(); return [Math.max(0, Math.min(1, (v.clientX - b.left) / b.width)), Math.max(0, Math.min(1, (v.clientY - b.top) / b.height))] };
  A.onpointerdown = v => { v.preventDefault(); A.setPointerCapture(v.pointerId); const [x, y] = pos(v), b = cv.getBoundingClientRect(); const D = [[0, 1], [2, 1], [0, 3], [2, 3]].map(([a, c]) => [Math.hypot((q[a] - x) * b.width, (q[c] - y) * b.height), a, c]).sort((m, n) => m[0] - n[0])[0]; g = D[0] < 44 ? {a: D[1], c: D[2]} : {m: [x, y, ...q]} };
  A.onpointermove = v => { if (!g) return; const [x, y] = pos(v); if (g.m) { const w = g.m[4] - g.m[2], h = g.m[5] - g.m[3]; q[0] = Math.max(0, Math.min(1 - w, g.m[2] + x - g.m[0])); q[1] = Math.max(0, Math.min(1 - h, g.m[3] + y - g.m[1])); q[2] = q[0] + w; q[3] = q[1] + h } else { q[g.a] = g.a ? Math.max(x, q[0] + .06) : Math.min(x, q[2] - .06); q[g.c] = g.c === 3 ? Math.max(y, q[1] + .04) : Math.min(y, q[3] - .04) } met() };
  A.onpointerup = A.onpointercancel = () => { g = null };
  document.getElementById('etNo').onclick = () => { box.innerHTML = '' };
  document.getElementById('etOk').onclick = async v => {
    v.target.disabled = true; const w = (q[2] - q[0]) * bmp.width, h = (q[3] - q[1]) * bmp.height, k = Math.min(1, 420 / Math.max(w, h)), o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, q[0] * bmp.width, q[1] * bmp.height, w, h, 0, 0, o.width, o.height);
    const v0 = fotoDi(it) || {};
    try { await CB.db.doc('foto/' + it.id).set({img: o.toDataURL('image/jpeg', .8), forma: 'rett', ratio: Math.round(w / h * 1000) / 1000, chiave: chiave(it), ...(v0.vetro ? {vetro: v0.vetro} : {}), ...(v0.tappo ? {tappo: v0.tappo} : {})}); await caricaFoto(); if (CB.cur && CB.cur.id === it.id) CB.drawItem(); CB.toast('Etichetta salvata') }
    catch (x) { v.target.disabled = false; CB.toast('Non salvata: ' + (x.message || 'riprova')) }
  };
});
window.CASA = {draw, route: route_, scheda, foto: caricaFoto};
})();
