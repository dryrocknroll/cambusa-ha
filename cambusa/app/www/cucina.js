// La cucina disegnata come un'illustrazione: stessa disposizione di quella vera, con sui ripiani i prodotti registrati.
// Usa window.CB (dati) e CASA.disegno (prodotti di casa.js).
(() => {
'use strict';
const K = 'var(--k)', F = n => Math.round(n * 10) / 10;
const C = {em: 'var(--m2)', gf: 'var(--m1)', rw: 'var(--m3)', mc: '#989e97', sw: '#eeeeee', dentro: '#f4fbf9', ombra: '#d5ebe4'}; // mobili: dal tema
const di = z => CB.active().filter(i => i.location === z);
const urgente = i => { const {l, n} = CB.level(i); return l === 'x' ? 2 : n >= 0 && n <= 3 ? 1 : 0 };
const r = (x, y, w, h, f, q = 6, s = 2.4) => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" rx="${q}" fill="${f}"${s ? ` stroke="${K}" stroke-width="${s}"` : ''}/>`;
const p = (d, f = 'none', s = 2.4, c = K) => `<path d="${d}" fill="${f}"${s ? ` stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
// i prodotti da mostrare: prima i più urgenti, poi uno per tipo, senza doppioni
function scelti(L, n) {
  const visti = new Set(), A = L.slice().sort((a, b) => urgente(b) - urgente(a) || CB.level(a).n - CB.level(b).n).map(i => ({d: CASA.disegno(i), t: ICONE.tipo(i)})).filter(x => !visti.has(x.d) && visti.add(x.d)), O = [], T = {};
  for (const x of A) (T[x.t] ||= []).push(x);
  while (O.length < n && Object.keys(T).length) for (const t of Object.keys(T)) { O.push(T[t].shift()); if (!T[t].length) delete T[t]; if (O.length === n) break }
  return O;
}
// prodotti in fila, appoggiati a yb
function fila(L, x0, x1, yb, h, largo = 76) {
  const s = h / 130, passo = largo * s, n = Math.max(1, Math.floor((x1 - x0 - 24 * s) / passo)), S = scelti(L, n), w = (S.length - 1) * passo + 100 * s;
  return S.map((x, i) => `<g transform="translate(${F((x0 + x1 - w) / 2 + i * passo)} ${F(yb - 126 * s)}) scale(${F(s * 100) / 100})">${x.d}</g>`).join('');
}
// targhetta con nome, numero e, se serve, quanti sono da finire
function targa(z, nome, x, y, w, scura, testo) {
  const L = di(z), u = L.map(urgente), n = u.filter(Boolean).length, c = scura ? 'var(--mt)' : K, b = u.includes(2) ? '#c62828' : '#c75400';
  return `<text x="${F(x + 8)}" y="${F(y + 14.5)}" font-size="13" font-weight="650" fill="${c}">${nome}</text>` + (n ? `<circle cx="${F(x + w - 13)}" cy="${F(y + 10)}" r="9" fill="${b}" stroke="#fff" stroke-width="1.5"/><text x="${F(x + w - 13)}" y="${F(y + 14.300)}" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>` : '') + `<text x="${F(x + w - (n ? 27 : 8))}" y="${F(y + 14.500)}" font-size="13" font-weight="500" fill="${c}" text-anchor="end">${L.length}</text>`;
}
const ZONE = {frigo: [10, 34, 112, 274], freezer: [10, 308, 112, 136], farine: [130, 34, 110, 94], pasta: [130, 128, 110, 84], salato: [130, 212, 110, 80], dolce: [130, 292, 110, 80], cantinetta: [240, 34, 110, 94], bevande: [240, 336, 110, 108]};
const W = 360, H = 470;
function scena() {
  const t = i => ICONE.tipo(i), FR = di('frigo'), fresco = i => ['salumi', 'carne', 'pesce'].includes(t(i)), orto = i => ['frutta', 'verdura'].includes(t(i)), alto = FR.filter(i => !fresco(i) && !orto(i));
  let o = `<rect width="${W}" height="${H}" class="cMuro"/><rect y="438" width="${W}" height="32" class="cTerra"/>` + p('M0 438H360', 'none', 2.4);
  // sopra i mobili: pianta, barattoli, tazza
  o += p('M26 34c-9-8-12-15-9-21 7 2 10 9 10 17-1-12 2-20 9-24 5 8 2 17-6 24 4-8 11-12 18-10 0 8-7 13-17 14z', '#00ad84', 2) + p('M18 32h22l-2.500-1z', C.gf, 2);
  o += r(148, 13, 19, 20, '#fff', 4, 2) + r(146, 9, 23, 6, C.em, 3, 2) + p('M152 24h11', 'none', 2, C.mc) + r(172, 18, 15, 15, C.rw, 4, 2) + r(170, 14, 19, 6, C.gf, 3, 2);
  o += p('M306 14h20v13q0 6-6 6h-8q-6 0-6-6z', '#fff', 2) + p('M326 17h4q4 0 4 5t-4 5h-4', 'none', 2) + p('M312 10q-3-3 0-6M319 10q-3-3 0-6', 'none', 1.8, C.mc);
  // piedini e ombra
  o += `<ellipse cx="66" cy="449" rx="58" ry="5" fill="#000" opacity=".12"/><ellipse cx="240" cy="449" rx="114" ry="5" fill="#000" opacity=".12"/>` + r(20, 440, 14, 8, K, 2, 0) + r(98, 440, 14, 8, K, 2, 0) + r(136, 440, 208, 7, K, 2, 0);

  // frigorifero
  o += r(10, 34, 112, 408, C.sw, 16, 2.8) + p('M17 52V426', 'none', 3, '#fff') + r(17, 62, 98, 240, '#e9f8fb', 8);
  o += `<path d="M22 66h88v8H22z" fill="#fff" opacity=".9"/><circle cx="66" cy="70" r="3" fill="#ffe58a"/>` + targa('frigo', 'Frigo', 14, 39, 104);
  const G = [alto.filter(i => t(i) === 'pasta e riso'), alto.filter(i => t(i) === 'latticini'), alto.filter(i => !['pasta e riso', 'latticini'].includes(t(i)))];
  [124, 176, 228].forEach((y, i) => { o += fila(G[i], 19, 113, y, 47) + r(18, y, 96, 4, '#b9e3ea', 1, 1.6) });
  [[264, fresco], [300, orto]].forEach(([y, f]) => { o += fila(FR.filter(f), 24, 108, y - 5, 33) + `<path d="M22 ${y - 24}h88v19q0 5-5 5h-78q-5 0-5-5z" fill="#c3ecf2" fill-opacity=".3" stroke="${K}" stroke-width="2"/>` + r(52, y - 21, 28, 5, '#fff', 2.5, 1.6) });
  // freezer
  o += p('M11 310h110', 'none', 2.4) + targa('freezer', 'Freezer', 14, 313, 104) + r(17, 336, 98, 98, '#d9f1fa', 8);
  const Z = di('freezer'), z1 = Z.filter(i => t(i) !== 'surgelati'), z2 = Z.filter(i => t(i) === 'surgelati'), meta = z1.length ? [z1, z2] : [z2.filter((_, i) => i % 2), z2.filter((_, i) => i % 2 === 0)];
  [382, 430].forEach((y, i) => { o += fila(meta[i], 19, 113, y, 42); if (!i) o += r(18, y, 96, 4, '#a9d8ea', 1, 1.6) });
  o += p('M18 343q0-6 6-6h84q6 0 6 6v3q-5 9-9 0-5 13-10 0-5 7-10 0-5 15-10 0-5 8-10 0-5 12-10 0-5 7-10 0-5 13-10 0-4 7-7 0-3 5-10 0z', '#fff', 1.8);

  // colonna dispensa e colonna forno
  o += r(130, 34, 220, 408, C.gf, 12, 2.8) + p('M240 36v404', 'none', 2.4);
  const nicchia = (x, y, h) => r(x + 7, y, 96, h, C.dentro, 5) + `<path d="M${x + 9} ${y + 2}h92v7h-92z" fill="${C.ombra}"/>`;
  const ripiano = (z, n, x, y) => targa(z, n, x + 3, y, 104, true);
  o += nicchia(130, 42, 64) + fila(di('farine'), 139, 231, 105, 54, 62) + ripiano('farine', 'Farine', 130, 107);
  o += nicchia(130, 132, 58) + fila(di('pasta'), 139, 231, 189, 52) + ripiano('pasta', 'Pasta e riso', 130, 191);
  // cassetti aperti: i prodotti spuntano da dietro il frontale
  const cassetto = (z, n, y) => r(137, y, 96, 44, C.dentro, 5) + `<path d="M139 ${y + 2}h92v7h-92z" fill="${C.ombra}"/>` + fila(di(z), 140, 230, y + 46, 46, 66) + r(133, y + 38, 104, 34, C.rw, 7) + r(171, y + 62, 28, 5, C.gf, 2.5, 0) + targa(z, n, 133, y + 40, 104);
  o += cassetto('salato', 'Salato', 216) + cassetto('dolce', 'Dolce', 296);
  for (const y of [376, 408]) o += r(137, y, 96, 27, C.em, 7) + r(171, y + 7, 28, 5, C.gf, 2.5, 0);
  // cantinetta, anta, forno
  o += nicchia(240, 42, 64) + fila(di('cantinetta'), 249, 341, 105, 58, 50) + ripiano('cantinetta', 'Cantinetta', 240, 107);
  o += r(247, 132, 96, 46, C.em, 7) + r(281, 165, 28, 5, C.gf, 2.5, 0);
  o += r(247, 184, 96, 104, '#dfe5e2', 9) + r(254, 190, 82, 17, '#fff', 6, 2) + [265, 325].map(x => `<circle cx="${x}" cy="198.500" r="5" fill="${C.em}" stroke="${K}" stroke-width="1.8"/><path d="M${x} 198v-4" stroke="${K}" stroke-width="1.8"/>`).join('') + `<text x="295" y="202.500" font-size="10.500" font-weight="700" fill="${C.gf}" text-anchor="middle">180°</text>`;
  o += r(255, 212, 80, 5, K, 2.5, 0) + r(255, 222, 80, 58, '#3b4a45', 9) + r(262, 228, 66, 46, '#ffcf70', 6, 0) + p('M262 262h66', 'none', 2, '#8a5a1e') + p('M277 261q-3-18 18-18t18 18z', '#e2964a', 2) + p('M287 250l4 5M295 248v6M303 250l-4 5', 'none', 2, '#fff3d6') + p('M268 266l12-36M276 268l12-38', 'none', 3, 'rgba(255,255,255,.35)');
  o += r(247, 294, 96, 36, C.em, 7) + r(281, 318, 28, 5, C.gf, 2.5, 0);
  o += nicchia(240, 338, 78) + fila(di('bevande'), 247, 343, 415, 66, 54) + ripiano('bevande', 'Bevande', 240, 417.500);
  return o;
}
const svg = (w, h, t) => `<svg viewBox="0 0 ${w} ${h}" width="100%" aria-hidden="true">${t}</svg>`;
function html() {
  return `<div class="cuc2">${svg(W, H, scena())}${Object.entries(ZONE).map(([z, q]) => `<button type="button" class="zona" data-zona="${z}" aria-label="${CASA.conta(z)}" style="left:${F(q[0] / W * 100)}%;top:${F(q[1] / H * 100)}%;width:${F(q[2] / W * 100)}%;height:${F(q[3] / H * 100)}%"></button>`).join('')}</div>`;
}
// garage: scaffale di metallo; cantina: muro ad arco con le bottiglie
function sotto(z) {
  const L = di(z), g = z === 'garage', w = 170, h = 128; let o = `<rect width="${w}" height="${h}" class="${g ? 'cMuro' : 'cBuio'}"/>`;
  if (g) {
    o += `<rect y="116" width="${w}" height="12" class="cTerra"/>` + r(14, 6, 7, 113, C.mc, 2, 2) + r(149, 6, 7, 113, C.mc, 2, 2);
    const a = L.filter((_, i) => i % 2), b = L.filter((_, i) => i % 2 === 0);
    o += fila(a, 22, 148, 57, 46) + r(10, 57, 150, 7, C.gf, 2, 2) + fila(b, 22, 148, 107, 42) + r(10, 107, 150, 7, C.gf, 2, 2);
  } else {
    o += p('M14 128V62a71 52 0 0 1 142 0v66z', 'var(--m1)', 2.4) + p('M24 128V64a61 44 0 0 1 122 0v64z', 'color-mix(in srgb,var(--m1) 72%,#000)', 2);
    o += fila(L, 28, 142, 110, 74, 48) + r(18, 110, 134, 8, C.mc, 2, 2);
  }
  return svg(w, h, o);
}
window.CUCINA = {html, sotto};
})();
