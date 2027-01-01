// Temi di colore, in comune tra Cambusa e Spesa. La scelta resta salvata su questo dispositivo; chiaro e scuro seguono il telefono.
// Ogni colore è "chiaro" oppure "chiaro,scuro". Rosso e arancione delle scadenze non cambiano mai.
(() => {
'use strict';
const TEMI = {
  smeraldo: {nome: 'Smeraldo', nota: 'Quello standard', campioni: ['#00AD84', '#1D6755', '#8DDFCC', '#989E97', '#EEEEEE'],
    hd: '#8ddfcc', te: '#1d6755,#174f42', teS: '#fff', ac: '#00ad84', acT: '#14211d', so: '#8ddfcc', soT: '#14211d', bt: '#1d6755,#1f7a63', li: '#1d6755,#8ddfcc', tl: '#8ddfcc,#1d6755', sel: '#cdf1e8,#1d4a3e',
    pg: '#eeeeee,#0a1210', cd: '#fff,#16231f', bg: '#fff,#0e1815', ink: '#14211d,#eeeeee', mute: '#58625c,#a9b2ab', line: '#d6dad7,#2b3b35', soft: '#eeeeee,#172521', sh: '#e6f3ef,#1b2c27', rip: '#989e97,#4f5a54',
    m1: '#1d6755', mt: '#fff', m2: '#00ad84', m3: '#8ddfcc', k: '#17362d', muro: '#d9f3ec,#20413a', buio: '#b9ddd2,#1b3830', terra: '#c9cfca,#35443f'},
  laguna: {nome: 'Laguna', nota: 'Acqua, teak e lino', campioni: ['#45A8A8', '#31657B', '#C4A678', '#ECE2C3', '#A2632F'],
    hd: '#8fd3d3', te: '#31657b,#244c5d', teS: '#fff', ac: '#45a8a8', acT: '#10242c', so: '#c4a678', soT: '#24180b', bt: '#31657b,#3a7690', li: '#2b5a6e,#7fcaca', tl: '#8fd3d3,#31657b', sel: '#ece2c3,#26414c',
    pg: '#f3eedd,#0c1417', cd: '#fffdf7,#17242a', bg: '#fffdf7,#10191d', ink: '#15252d,#f1ebda', mute: '#5b6062,#aab4b4', line: '#ddd5bf,#2c3c43', soft: '#f3eedd,#1b2a30', sh: '#ece2c3,#22323a', rip: '#a2632f,#8a5529',
    m1: '#a2632f', mt: '#fff', m2: '#31657b', m3: '#c4a678', k: '#2a1a10', muro: '#cfe7e7,#1d3a45', buio: '#b5d6d8,#18303a', terra: '#d9cba8,#4a3a28'},
  palco: {nome: 'Palcoscenico', nota: 'Rosa, turchese e nero', campioni: ['#F9AAB6', '#49ACBD', '#F4E8C6', '#020202', '#A997C0'],
    hd: '#f9aab6', te: '#020202,#1b1620', teS: '#fff', ac: '#f9aab6', acT: '#1a0f14', so: '#49acbd', soT: '#04181c', bt: '#020202,#7c6a96', li: '#1f6a79,#7fd0de', tl: '#f9aab6,#1f6a79', sel: '#fbd3da,#43304a',
    pg: '#f9f2de,#0d0b10', cd: '#fffdf8,#1c1822', bg: '#fffdf8,#131017', ink: '#161218,#f6eedb', mute: '#625a66,#b7adbf', line: '#e6dcc3,#352e3d', soft: '#f9f2de,#211c28', sh: '#f4e8c6,#2a2433', rip: '#a997c0,#6d5d84',
    m1: '#49acbd', mt: '#04181c', m2: '#f9aab6', m3: '#a997c0', k: '#1a1320', muro: '#f4e8c6,#332a40', buio: '#dccfe8,#2b2338', terra: '#d5c7e2,#463a55'},
  velluto: {nome: 'Velluto', nota: 'Granata, oro antico e verde', campioni: ['#1D4A3B', '#787F64', '#4A0C12', '#C7B17F', '#3F7765'],
    hd: '#d9c69a', te: '#4a0c12,#3d0a0f', teS: '#fff', ac: '#c7b17f', acT: '#22170a', so: '#3f7765', soT: '#fff', bt: '#4a0c12,#7a2029', li: '#2c6050,#a9cdbf', tl: '#d9c69a,#4a0c12', sel: '#e8dcbd,#4a1f22',
    pg: '#f3eee0,#100c0a', cd: '#fffdf8,#211a17', bg: '#fffdf8,#171210', ink: '#22140f,#f2e9d5', mute: '#625c4e,#b8ae9b', line: '#ddd3bb,#3a302a', soft: '#f3eee0,#261e1a', sh: '#ece1c6,#2f2721', rip: '#787f64,#5b614b',
    m1: '#1d4a3b', mt: '#fff', m2: '#3f7765', m3: '#c7b17f', k: '#1c120d', muro: '#eadfc4,#3a1d1e', buio: '#d6c8a2,#2f1718', terra: '#b9b397,#3c3f31'},
  miele: {nome: 'Miele', nota: 'Giallo, arancio e cuoio', campioni: ['#F7E19D', '#FDC04E', '#FFA11E', '#EBDDC9', '#A96339'],
    hd: '#fdc04e', te: '#a05c34,#6e3d20', teS: '#fff', ac: '#ffa11e', acT: '#2a1506', so: '#fdc04e', soT: '#2a1506', bt: '#a05c34,#a96339', li: '#87481f,#fdc978', tl: '#fdc04e,#87481f', sel: '#f7e19d,#4a3016',
    pg: '#f6eee2,#120d08', cd: '#fffdf9,#231a12', bg: '#fffdf9,#19120c', ink: '#2a1a0f,#f5ead8', mute: '#6a5a4b,#bfae9a', line: '#e3d5c0,#3e3023', soft: '#f6eee2,#2a2017', sh: '#ebddc9,#33271c', rip: '#a96339,#8a5230',
    m1: '#a05c34', mt: '#fff', m2: '#ffa11e', m3: '#f7e19d', k: '#2f1a0c', muro: '#fbedc0,#45301a', buio: '#f3dca6,#38270f', terra: '#dcc6a6,#4d3a28'},
  torii: {nome: 'Torii', nota: 'Rosso lacca, pesca e salvia', campioni: ['#271920', '#71A291', '#F7D3A1', '#6E1A26', '#BD2923'],
    hd: '#f7d3a1', te: '#271920,#21141b', teS: '#fff', ac: '#bd2923', acT: '#fff', so: '#71a291', soT: '#0d1a15', bt: '#6e1a26,#a3302f', li: '#6e1a26,#f0b9a0', tl: '#f7d3a1,#6e1a26', sel: '#f7d3a1,#4b2029',
    pg: '#f8f0e4,#120b0f', cd: '#fffdf9,#23181d', bg: '#fffdf9,#190f14', ink: '#271920,#f6ead9', mute: '#65565b,#bcaab0', line: '#e5d6c3,#3b2a31', soft: '#f8f0e4,#2a1d23', sh: '#f9e4c6,#33242b', rip: '#6e1a26,#8a2f38',
    m1: '#6e1a26', mt: '#fff', m2: '#bd2923', m3: '#f7d3a1', k: '#1d1017', muro: '#d6e5dd,#2a3f38', buio: '#bcd3c8,#21332d', terra: '#a9c2b7,#33463f'}
};
const NOMI = {te: 'te', teS: 'teS', ac: 'lemon', li: 'basil'};
const regole = t => Object.entries(t).filter(([k]) => !['nome', 'nota', 'campioni'].includes(k)).map(([k, v]) => `--${NOMI[k] || k}:${v.includes(',') ? `light-dark(${v})` : v}`).join(';') + ';--red:var(--te);--ok:var(--basil)';
const st = document.createElement('style');
st.textContent = Object.entries(TEMI).map(([id, t]) => `html[data-tema=${id}],.tm-${id}{${regole(t)}}`).join('\n');
st.textContent += `.temi{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}
.tema{display:block;width:100%;padding:0 0 14px;border:0;border-radius:20px;background:var(--cd);color:var(--ink);text-align:left;overflow:hidden;font:inherit;position:relative;cursor:pointer;box-shadow:0 0 0 1.5px var(--line)}.tema svg{display:block;width:100%}
.tema[aria-pressed=true]{box-shadow:0 0 0 4px var(--bt)}.tema[aria-pressed=true]::after{content:"In uso";position:absolute;right:14px;bottom:16px;padding:5px 14px;border-radius:16px;background:var(--bt);color:#fff;font-size:14px;font-weight:650}
.tmT{display:block;padding:12px 16px 8px}.tmT b{display:block;font-size:19px;font-weight:650}.tmT em{font-style:normal;color:var(--mute);font-size:15px}.tmC{display:flex;gap:6px;padding:0 16px}.tmC i{width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(128,128,128,.4)}
#temiD{margin:auto;border:0;border-radius:24px;padding:20px;width:min(720px,calc(100vw - 32px));max-height:90vh;background:var(--pg);color:var(--ink)}#temiD::backdrop{background:rgba(20,18,16,.55)}.tmH{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}.tmH h2{margin:0;font-size:26px}.tmH button{min-height:46px;padding:0 18px;border:0;border-radius:23px;background:var(--cd);color:var(--basil);font:inherit;font-weight:650;cursor:pointer}`;
document.head.appendChild(st);
const leggi = () => { try { return localStorage.getItem('cambusa.tema') } catch (e) { return null } };
let ora = TEMI[leggi()] ? leggi() : 'smeraldo';
const scuro = matchMedia('(prefers-color-scheme:dark)');
function applica() {
  document.documentElement.dataset.tema = ora;
  const m = document.querySelector('meta[name="theme-color"]'), c = TEMI[ora].te.split(','); if (m) m.content = c[scuro.matches && c[1] ? 1 : 0];
}
function scegli(id) { if (!TEMI[id]) return; ora = id; try { localStorage.setItem('cambusa.tema', id) } catch (e) {} applica(); document.querySelectorAll('[data-tema-scelta]').forEach(b => b.setAttribute('aria-pressed', b.dataset.temaScelta === ora)) }
scuro.addEventListener('change', applica); applica();

// anteprima in piccolo: testata, schede, mobile della cucina e pulsanti con i colori del tema
const mini = `<svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="var(--pg)"/><rect width="300" height="34" fill="var(--te)"/><path d="M14 12h15M14 17h15M14 22h15" stroke="var(--teS)" stroke-width="2.400" stroke-linecap="round"/><rect x="38" y="12" width="58" height="10" rx="5" fill="var(--teS)"/>
<rect x="12" y="44" width="150" height="58" rx="12" fill="var(--cd)"/><rect x="22" y="53" width="34" height="34" rx="6" fill="var(--sh)"/><rect x="22" y="84" width="34" height="5" fill="var(--rip)"/><rect x="66" y="57" width="62" height="7" rx="3.500" fill="var(--ink)"/><rect x="66" y="70" width="44" height="6" rx="3" fill="var(--mute)"/><rect x="66" y="84" width="10" height="6" rx="2" fill="var(--lemon)"/><rect x="79" y="84" width="10" height="6" rx="2" fill="var(--lemon)"/><rect x="92" y="84" width="10" height="6" rx="2" fill="var(--so)"/><rect x="105" y="84" width="10" height="6" rx="2" fill="var(--so)"/><rect x="118" y="84" width="10" height="6" rx="2" fill="var(--so)"/>
<rect x="12" y="110" width="98" height="28" rx="10" fill="var(--bt)"/><rect x="38" y="121" width="46" height="6" rx="3" fill="#fff"/><rect x="118" y="110" width="28" height="28" rx="9" fill="var(--lemon)"/><path d="M132 118v12M126 124h12" stroke="var(--acT)" stroke-width="2.600" stroke-linecap="round"/>
<rect x="174" y="44" width="114" height="94" rx="12" fill="var(--muro)"/><g stroke="var(--k)" stroke-width="2"><rect x="192" y="54" width="78" height="80" rx="7" fill="var(--m1)"/><rect x="199" y="61" width="64" height="26" rx="4" fill="#f4fbf9"/><rect x="206" y="71" width="12" height="16" rx="2" fill="var(--m3)"/><path d="M226 87v-10l4-5v-6h6v6l4 5v10z" fill="#ffb648"/><rect x="246" y="74" width="12" height="13" rx="2" fill="var(--m2)"/><rect x="199" y="93" width="64" height="15" rx="4" fill="var(--m3)"/><rect x="199" y="113" width="64" height="15" rx="4" fill="var(--m2)"/></g></svg>`;
const html = () => `<div class="temi">${Object.entries(TEMI).map(([id, t]) => `<button type="button" class="tema tm-${id}" data-tema-scelta="${id}" aria-pressed="${id === ora}">${mini}<span class="tmT"><b>${t.nome}</b><em>${t.nota}</em></span><span class="tmC" aria-hidden="true">${t.campioni.map(c => `<i style="background:${c}"></i>`).join('')}</span></button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-tema-scelta]'); if (b) scegli(b.dataset.temaScelta) });
// nella versione completa si apre in una finestra
function apri() {
  let d = document.getElementById('temiD');
  if (!d) { document.body.insertAdjacentHTML('beforeend', '<dialog id="temiD" aria-labelledby="temiH"><div class="tmH"><h2 id="temiH">Temi</h2><button type="button">Chiudi</button></div><div></div></dialog>'); d = document.getElementById('temiD'); d.querySelector('.tmH button').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close() } }
  d.lastElementChild.innerHTML = html(); d.showModal();
}
window.TEMI = {html, apri, scegli, get ora() { return ora }};
})();
