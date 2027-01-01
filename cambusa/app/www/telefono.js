// Versione per il telefono: due schermate, Casa e Lista, più la scheda breve del prodotto e l'aggiunta a mano.
// Usa dati e funzioni di index.html (window.CB) e i disegni di casa.js. Sopra i 700 px resta la versione completa.
(() => {
'use strict';
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const mq = matchMedia('(max-width:699px)');
let completa = false; try { completa = sessionStorage.getItem('cambusa.completa') === '1' } catch (x) {}
const attivo = () => mq.matches && !completa;
const L = it => CB.level(it);
const ic = (d, w = 1.9) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {giro: ic('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3.500v4.500h-4.500M12 8v4.500l3 1.800"/>'), home: ic('<path d="M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-6h4v6"/>'), menu: ic('<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', 2.1), giu: ic('<path d="M6 9.500l6 6 6-6"/>', 2.1), camp: ic('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>'), cal: ic('<path d="M4 6h16v14H4zM4 10.500h16M8.500 3v5M15.500 3v5"/>'), euro: ic('<path d="M18 6.500A7 7 0 1 0 18 17.500M4 10.500h9M4 13.500h9"/>'), tab: ic('<path d="M3.500 5h17v14h-17zM3.500 10h17M3.500 14.500h17M9.500 5v14"/>'), pc: ic('<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>'), casa: ic('<rect x="4" y="3" width="7" height="18"/><path d="M4 12h7M13 3h7v18h-7zM13 9h7M13 15h7"/>'), lista: ic('<path d="M4 6l1.500 1.500L8 5M4 12.500L5.500 14 8 11.500M4 19l1.500 1.500L8 18M12 6.500h8M12 13h8M12 19.500h8"/>'), cerca: ic('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', 2.1), piu: ic('<path d="M12 5v14M5 12h14"/>', 2.2), ok: ic('<path d="M5 12.500l4.500 4.500L19 7.500"/>', 2.4), via: ic('<path d="M6 6l12 12M18 6L6 18"/>')};
const disegno = (it, h) => `<svg viewBox="0 0 100 130" height="${h}" aria-hidden="true">${CASA.disegno(it)}</svg>`;
const giorni = n => n + (n === 1 ? ' giorno' : ' giorni');
const quando = it => (L(it).l === 'ok' ? 'entro il ' : '') + L(it).t.replace(/^tra /, 'scade tra ').replace(/(\d+) g$/, (m, n) => giorni(+n)).replace('TMC superato', 'data consigliata passata');
const breve = it => { const {n, l} = L(it); return n < 0 ? (l === 'x' ? 'scaduto' : 'passato') : n === 0 ? 'oggi' : n === 1 ? 'domani' : giorni(n) };
const posto = it => (CB.LN[it.location] || {n: it.location || ''}).n;
const urgenti = () => CB.active().filter(i => !['freezer', 'cantina', 'cantinetta'].includes(i.location) && L(i).n <= 3 && L(i).n > -60).sort((a, b) => L(a).n - L(b).n);
const quante = z => CB.active().filter(i => i.location === z).length;

/* ---------- schermate ---------- */
let T, ultimo = '', scheda = null, modo = '', testo = '', prec = null;
const testa = (t, sel) => `<div class="te"><div class="th"><button type="button" class="tb" data-t="menu" aria-label="Apri il menu">${I.menu}</button><h1>${t}</h1></div>${sel || ''}</div>`;
const tre = (n, una, piu) => n === 1 ? una : n + ' ' + piu;
let porte = [], occupato = false;
function home() {
  const S = RIEP.scadenze(), P = RIEP.daPortare(), C = RIEP.scorte(), R = RIEP.abituali().filter(x => !P.some(y => y.vicino && y.vicino.id === x.it.id)); porte = P;
  const frase = [S.presto.length ? tre(S.presto.length, '1 cosa scade', 'cose scadono') + ' entro 3 giorni' : 'Niente in scadenza nei prossimi 3 giorni', P.length ? tre(P.length, '1 da portare su', 'da portare su') : ''].filter(Boolean).join(', ') + '.';
  const sotto = x => `${x.it.location === 'cantina' ? 'in cantina' : 'in garage'} <b>${x.giu}</b>${x.unita ? ' ' + x.unita : ''}`;
  const tacche = g => { const n = g.su + g.giu, k = Math.max(1, Math.ceil(n / 30)); return `<span class="tac" aria-hidden="true">${'<s></s>'.repeat(Math.ceil(g.su / k))}${'<s class="g"></s>'.repeat(Math.ceil(g.giu / k))}</span>` };
  return `<div class="te"><div class="th"><button type="button" class="tb" data-t="menu" aria-label="Apri il menu">${I.menu}</button><h1>Home</h1><span class="gg">${CB.today().toLocaleDateString('it-IT', {weekday: 'long', day: 'numeric', month: 'long'})}</span></div><p>${frase}</p></div>`
    + `<div class="h2"><h2>Scade entro 3 giorni</h2></div><div class="card2">${S.presto.length ? `<div class="st">${S.presto.map(i => `<button type="button" data-p="${e(i.id)}" aria-label="${e(i.name)}, ${e(quando(i))}, ${e(posto(i))}">${disegno(i, 84)}<b>${e(i.name)}</b><i class="k-${L(i).l}">${breve(i)}</i></button>`).join('')}</div>` : '<p class="so" style="padding:0 14px">Tutto a posto.</p>'}${S.passati.length ? `<button type="button" class="pas" data-t="passati">${tre(S.passati.length, '1 già scaduto', 'già scaduti')}, da controllare${I.giu}</button>` : ''}</div>`
    + `<div class="h2"><h2>Da portare su</h2></div><div class="card2">${P.length ? P.map((x, n) => `<div class="riga"><span class="ds">${disegno(x.it, 56)}</span><span class="tx"><b>${e(x.it.name)}</b><em>${e(x.perche)}, ${sotto(x)}</em></span><button type="button" data-su="${n}" aria-label="Portato su: ${e(x.it.name)}">Portato su</button></div>`).join('') : '<p class="so">Niente da prendere in garage o in cantina.</p>'}</div>`
    + `<div class="h2"><h2>Scorte</h2></div><div class="card2"><p class="leg"><span><s></s>in cucina</span><span><s class="g"></s>in garage</span></p>${C.map(g => `<div class="riga">${g.es ? `<span class="ds">${disegno(g.es, 56)}</span>` : ''}<span class="tx"><b>${e(g.nome)}</b><em>${g.su}${g.t.id === 'te' ? ' bustine' : ''} in cucina${g.giu || g.t.id !== 'limoni' ? `, ${g.giu} in garage` : ''}${g.durata !== null ? `, circa ${giorni(g.durata)}` : ''}</em>${g.compra ? '<i class="k-u">in esaurimento</i>' : ''}${tacche(g)}</span>${g.compra ? (CB.inList(g.es) || CB.inList(g.nome) ? '<button type="button" disabled>Già in lista</button>' : `<button type="button" data-compra="${e(g.nome)}">Metti in lista</button>`) : ''}</div>`).join('')}${R.map(x => `<div class="riga"><span class="ds">${disegno(x.it, 56)}</span><span class="tx"><b>${e(x.it.name)}</b><em>${String(x.r.unitsLeft).replace('.', ',')} ${e(x.r.unit)}</em><i class="k-u">${x.giorni < 1 ? 'finisce oggi' : 'finisce tra ' + giorni(x.giorni)}</i></span>${CB.inList(x.it) ? '<button type="button" disabled>Già in lista</button>' : `<button type="button" data-ls="${e(x.it.id)}">Metti in lista</button>`}</div>`).join('')}</div>`;
}
function schermoCucina() {
  return testa('Cucina', `<button type="button" class="sel" data-t="posti" aria-haspopup="dialog">${I.casa}<span><b>Tutta la casa</b><em>${CB.active().length} prodotti</em></span>${I.giu}</button>`)
    + `<div class="card2 cu">${CUCINA.html()}</div><div class="al">${['garage', 'cantina'].map(z => `<button type="button" class="card2" data-zona="${z}">${CUCINA.sotto(z)}<b>${z === 'garage' ? 'Garage' : 'Cantina'}</b><span>${quante(z)} prodotti</span></button>`).join('')}</div>`;
}
function lista() {
  const S = CB.shop, A = S.filter(s => !s.done).sort((a, b) => (a.addedTs || 0) - (b.addedTs || 0)), P = S.filter(s => s.done).sort((a, b) => (b.doneTs || 0) - (a.doneTs || 0)), G = CB.suggeriti().slice(0, 6);
  const r = s => `<li class="${s.done ? 'pr' : ''}"><button type="button" class="rg" data-lt="${e(s.id)}" aria-pressed="${!!s.done}"><span class="bx">${s.done ? I.ok : ''}</span><span class="tx"><b>${e(s.name)}</b>${s.note ? `<em>${e(s.note)}</em>` : ''}</span></button><button type="button" class="xx" data-lx="${e(s.id)}" aria-label="Togli ${e(s.name)}">${I.via}</button></li>`;
  return testa('Lista') + `${A.length ? `<ul class="card2">${A.map(r).join('')}</ul>` : '<div class="card2"><p class="so">Non c\'è niente da comprare. Scrivi qui sotto cosa serve.</p></div>'}`
    + (P.length ? `<div class="h2"><h2>Presi</h2><button type="button" class="tt" data-t="togli">Togli i presi</button></div><ul class="card2">${P.slice(0, 20).map(r).join('')}</ul>` : '')
    + (G.length ? `<div class="h2"><h2>Stanno finendo</h2></div><ul class="card2">${G.map(i => `<li><span class="tx"><b>${e(CB.liName(i))}</b></span><button type="button" class="ag" data-ls="${e(i.id)}">Aggiungi</button></li>`).join('')}</ul>` : '');
}
let vista = 'home'; // con lo zoom aperto resta la schermata di partenza
const leggiVista = () => { if (!/^#zona-/.test(location.hash)) vista = location.hash === '#lista' ? 'lista' : location.hash === '#cucina' ? 'cucina' : location.hash === '#consumi' ? 'consumi' : 'home'; return vista };
const inLista = () => leggiVista() === 'lista';
function draw() {
  document.documentElement.classList.toggle('tel', attivo());
  if (!attivo() || !CB.ready) return;
  if (!T) {
    CASA.prepara();
    document.body.insertAdjacentHTML('beforeend', `<div id="tel"><main id="telM"></main><form id="telF" hidden><input id="telI" placeholder="Aggiungi alla lista" aria-label="Aggiungi alla lista" autocapitalize="sentences" autocomplete="off" enterkeyhint="done"><button aria-label="Aggiungi">${I.piu}</button></form><nav><a href="#">${I.home}<span>Home</span></a><button type="button" data-t="cerca">${I.cerca}<span>Cerca</span></button><button type="button" class="fab" data-t="nuovo" aria-label="Aggiungi un prodotto a mano">${I.piu}</button><a href="#lista">${I.lista}<span>Lista</span><u hidden></u></a></nav></div><div id="telS" hidden><div class="ve" data-t="chiudi"></div><section class="fo" role="dialog" aria-modal="true" tabindex="-1"></section></div>`);
    T = document.getElementById('tel'); collega();
  }
  const li = inLista(), h = li ? lista() : vista === 'consumi' ? consumi() : vista === 'cucina' ? schermoCucina() : home(), M = document.getElementById('telM');
  if (h !== ultimo) { const s = M.querySelector('.st'), x = s ? s.scrollLeft : 0; M.innerHTML = h; ultimo = h; const s2 = M.querySelector('.st'); if (s2) s2.scrollLeft = x }
  document.documentElement.classList.toggle('tli', li); document.getElementById('telF').hidden = !li;
  const [a, b] = T.querySelectorAll('nav a'), n = CB.shop.filter(s => !s.done).length, u = b.querySelector('u');
  a.toggleAttribute('aria-current', vista === 'home'); b.toggleAttribute('aria-current', li); u.hidden = !n; u.textContent = n;
  if (modo === 'scheda') disegnaScheda();
  if (modo === 'cerca') risultati();
}

/* ---------- foglio: scheda, ricerca, aggiunta ---------- */
let dopo = null;
function apri(m, html, alto) {
  const S = document.getElementById('telS'), F = S.querySelector('.fo'), era = !S.hidden;
  modo = m; F.className = 'fo ' + m; F.innerHTML = html; S.hidden = false; F.scrollTop = 0; document.documentElement.classList.add('fermo');
  if (!era) { prec = document.activeElement; history.pushState({tel: 1}, '') }
  if (!alto) F.focus({preventScroll: true});
}
function spegni() { const S = document.getElementById('telS'); if (!S || S.hidden) return; S.hidden = true; modo = ''; scheda = null; document.documentElement.classList.remove('fermo'); if (prec && prec.isConnected) prec.focus({preventScroll: true}) }
function chiudi(poi) { dopo = poi || null; if (modo) history.back(); else if (poi) { dopo = null; poi() } }
window.addEventListener('popstate', () => { if (!modo) return; spegni(); const f = dopo; dopo = null; if (f) f() });

const QUOTE = [[.25, '¼'], [.5, '½'], [.75, '¾'], [1, 'Tutto']];
function disegnaScheda() {
  const it = CB.active().find(i => i.id === scheda); if (!it) return;
  const F = document.querySelector('#telS .fo'), q = +it.qty || 1, L0 = L(it), casa = CB.isHome(it), gia = CB.inList(it);
  const h = `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><div class="gr">${disegno(it, 170)}</div><h1>${e(it.name)}</h1><p class="so">${it.brand ? e(it.brand) + '<br>' : ''}<i class="k-${L0.l}">${e(quando(it))}</i>, ${e(posto(it))}${q > 1 ? `, ${q} confezioni` : ''}</p>
  <div class="q"><span id="qT">${q > 1 ? 'Se ne apri una, quanto ne resta' : 'Quanto ne resta'}</span><div role="group" aria-labelledby="qT">${QUOTE.map(([v, t]) => `<button type="button" data-q="${v}" aria-pressed="${q === 1 && (it.opened ? +(it.portion ?? 1) === v : v === 1)}">${t}</button>`).join('')}</div></div>
  <button type="button" class="B g" data-t="finito">${q > 1 ? 'Finita una confezione' : 'Finito'}</button><div class="due"><button type="button" class="B" data-t="buttato">${q > 1 ? 'Buttata una' : 'Buttato'}</button>${casa ? '' : `<button type="button" class="B" data-t="inlista" ${gia ? 'disabled' : ''}>${gia ? 'Già in lista' : 'Metti in lista'}</button>`}</div>
  <button type="button" class="lk" data-t="dettagli">Modifica data e dettagli</button>`;
  if (F._h !== h || !F.querySelector('.gr')) { F.innerHTML = h; F._h = h }
}
function apriScheda(id) { const f = () => { scheda = id; apri('scheda', ''); document.querySelector('#telS .fo')._h = ''; disegnaScheda() }; if (modo) chiudi(f); else f() }

const voce = (t, i, n, x) => `<button type="button" data-t="${t}"${x || ''}>${i}<span>${n}</span></button>`;
function apriMenu() {
  const n = CB.shop.filter(s => !s.done).length, q = x => x ? `<em>${x}</em>` : '', li = inLista();
  apri('menu', `<h1>Cambusa</h1><nav>${voce('vai', I.home, 'Home', ` data-h=""${vista === 'home' ? ' aria-current="page"' : ''}`)}${voce('vai', I.casa, 'Cucina', ` data-h="cucina"${vista === 'cucina' ? ' aria-current="page"' : ''}`)}${voce('urgenti', I.camp, 'Da finire' + q(urgenti().length))}${voce('vai', I.lista, 'Lista della spesa' + q(n), ` data-h="lista"${li ? ' aria-current="page"' : ''}`)}<hr>${voce('nuovo', I.piu, 'Aggiungi a mano')}${voce('cerca', I.cerca, 'Cerca un prodotto')}${voce('posti', I.tab, 'Posti della casa')}${voce('vai', I.giro, 'Consumi', ` data-h="consumi"${vista === 'consumi' ? ' aria-current="page"' : ''}`)}<hr>${voce('full', I.cal, 'Calendario', ' data-h="calendario"')}${voce('full', I.euro, 'Spese', ' data-h="spese"')}${voce('full', I.pc, 'Versione completa', ' data-h=""')}</nav>`);
}
const apriPosti = () => apri('elenco', `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><h1>Dove guardi?</h1><ul>${Object.values(CB.LN).map(l => { const u = urgenti().filter(i => i.location === l.id).length; return `<li><button type="button" class="rg" data-z="${l.id}"><span class="tx"><b>${e(l.n)}</b>${u ? `<i class="k-u">${u} da finire</i>` : ''}</span><em class="nu">${quante(l.id)}</em></button></li>` }).join('')}</ul>`);
const apriUrgenti = () => apri('elenco', `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><h1>Da finire</h1>${urgenti().length ? `<ul>${urgenti().map(riga).join('')}</ul>` : '<p class="so">Niente da finire nei prossimi 3 giorni.</p>'}`);
const apriPassati = () => apri('elenco', `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><h1>Già scaduti</h1><ul>${RIEP.scadenze().passati.map(riga).join('')}</ul>`);
const poi = f => modo ? chiudi(f) : f();
function riga(it) { return `<li><button type="button" class="rg" data-p="${e(it.id)}"><span class="ds">${disegno(it, 56)}</span><span class="tx"><b>${e(it.name)}</b><i class="k-${L(it).l}">${e(quando(it))}</i><em>${e(posto(it))}</em></span></button></li>` }
function apriCerca() { testo = ''; apri('cerca', `<div class="ce">${I.cerca}<input id="telQ" type="search" placeholder="Nome o marca" aria-label="Cerca un prodotto" autocomplete="off" enterkeyhint="search"><button type="button" class="lk2" data-t="chiudi">Chiudi</button></div><div id="telR" aria-live="polite"></div>`, true); document.getElementById('telQ').focus(); risultati() }
function risultati() {
  const R = document.getElementById('telR'); if (!R) return; const p = CB.norm(testo).split(' ').filter(Boolean);
  if (!p.length) { R.innerHTML = '<p class="so">Scrivi le prime lettere: cerca in tutta la casa, garage e cantina compresi.</p>'; return }
  const A = CB.active().filter(i => { const h = CB.norm([i.name, i.brand, posto(i)].join(' ')); return p.every(x => h.includes(x)) }).sort((a, b) => L(a).n - L(b).n);
  R.innerHTML = A.length ? `<ul>${A.slice(0, 40).map(riga).join('')}</ul>` : `<p class="so">In casa non c'è "${e(testo.trim())}".</p><button type="button" class="B" data-t="manca">Metti in lista</button>`;
}

/* ---------- consumi ricorrenti ---------- */
let Q = null;
const num = n => String(Math.round(n * 100) / 100).replace('.', ','), legge = t => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null };
const UNO = {bottiglie: 'bottiglia', bustine: 'bustina', capsule: 'capsula', pezzi: 'pezzo', porzioni: 'porzione', lavaggi: 'lavaggio', confezioni: 'confezione'};
const un = (n, u) => num(n) + ' ' + (n === 1 ? UNO[u] || u : u);
const ritmo = r => r.ogni === 'settimana' ? un(Math.round(r.perDay * 700) / 100, r.unit) + ' a settimana' : un(+r.perDay, r.unit) + ' al giorno';
const vivo = r => CB.active().find(i => i.id === r.itemId);
function consumi() {
  const S = RIEP.scorte(), tot = (i, r) => { const g = S.find(g => g.qui.includes(i)); return g ? g.su : RIEP.restano(i, r) }; // stessi numeri della Home
  const durata = r => { const i = vivo(r); return i && +r.perDay > 0 ? tot(i, r) / r.perDay : -1 }, R = CB.routines.slice().sort((a, b) => !!a.paused - !!b.paused || durata(a) - durata(b));
  return testa('Consumi', '<p>Quello che usate con regolarità: la scorta scende da sola ogni giorno.</p>')
    + `<ul class="card2 con">${R.map(r => { const i = vivo(r), d = Math.floor(durata(r)), v = i || CB.items.find(x => x.id === r.itemId) || {id: '', name: r.name || 'Prodotto', category: 'altro'};
      return `<li><button type="button" class="rg" data-r="${e(r.id)}"><span class="ds">${disegno(v, 56)}</span><span class="tx"><b>${e(v.name)}</b><em>${e(ritmo(r))}</em>${r.paused ? '<i class="k-no">in pausa</i>' : !i ? '<i class="k-x">in casa è finito</i>' : `<i class="k-${d <= 3 ? 'u' : d <= 7 ? 'w' : 'ok'}">restano ${e(num(tot(i, r)))}, ${d < 1 ? 'finisce oggi' : 'circa ' + giorni(d)}</i>`}</span></button></li>` }).join('') || '<li><p class="so">Ancora nessun consumo impostato.</p></li>'}</ul><button type="button" class="B nuovoC" data-t="scegliC">Aggiungi un consumo</button>`;
}
function apriScegli() {
  apri('cerca', `<div class="ce">${I.cerca}<input id="telC" type="search" placeholder="Quale prodotto?" aria-label="Scegli il prodotto" autocomplete="off"><button type="button" class="lk2" data-t="chiudi">Chiudi</button></div><div id="telCR"></div>`, true);
  document.getElementById('telC').focus(); scegliC('');
}
function scegliC(t) {
  const p = CB.norm(t).split(' ').filter(Boolean), gia = new Set(CB.routines.map(r => r.itemId)), sotto = i => ['garage', 'cantina'].includes(i.location);
  const A = CB.active().filter(i => !gia.has(i.id) && p.every(x => CB.norm([i.name, i.brand].join(' ')).includes(x))).sort((a, b) => sotto(a) - sotto(b) || String(a.name).localeCompare(b.name));
  document.getElementById('telCR').innerHTML = A.length ? `<ul>${A.slice(0, 40).map(i => `<li><button type="button" class="rg" data-nc="${e(i.id)}"><span class="ds">${disegno(i, 56)}</span><span class="tx"><b>${e(i.name)}</b><em>${e([i.brand, posto(i)].filter(Boolean).join(', '))}</em></span></button></li>`).join('')}</ul>` : '<p class="so">Nessun prodotto in casa con questo nome.</p>';
}
function apriConsumo(r, it) {
  const pr = r ? null : RIEP.proposta(it);
  Q = r ? {r, it, quanto: r.ogni === 'settimana' ? Math.round(r.perDay * 700) / 100 : +r.perDay, ogni: r.ogni || 'giorno', unit: r.unit || 'pezzi', pack: +r.perPack || 1, resta: it ? RIEP.restano(it, r) : 0} : {r: null, it, quanto: 1, ogni: 'giorno', unit: pr.unit, pack: pr.perPack, resta: Math.round(RIEP.resto(it) * pr.perPack), auto: true};
  const campo = (k, t, id) => `<div class="et nq"><label for="${id}">${t}</label><button type="button" data-c="${k}" data-v="-1" aria-label="Meno">−</button><input id="${id}" data-k="${k}" inputmode="decimal" value="${num(Q[k])}"><button type="button" data-c="${k}" data-v="1" aria-label="Più">+</button></div>`;
  const v = it || {id: '', name: r.name || 'Prodotto', category: 'altro'};
  apri('consumo', `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><div class="gr">${disegno(v, 120)}</div><h1>${e(v.name)}</h1>${it ? '' : '<p class="so">In casa è finito: riparte da solo quando ne arriva una confezione uguale.</p>'}
  ${campo('quanto', 'Quanto ne usate', 'cQ')}<div class="ch due2" role="group" aria-label="Ogni quanto"><button type="button" data-o="giorno">al giorno</button><button type="button" data-o="settimana">a settimana</button></div>
  <label class="et nq"><span>Si conta in</span><select id="cU">${[...new Set([...Object.keys(UNO), 'g', 'ml', Q.unit])].map(u => `<option${u === Q.unit ? ' selected' : ''}>${e(u)}</option>`).join('')}</select></label>
  ${campo('pack', 'In una confezione', 'cP')}${it ? campo('resta', 'Restano adesso', 'cR') : ''}<p class="so" id="cS" aria-live="polite"></p>
  <div class="pie"><p class="er" id="nM" role="alert"></p><button type="button" class="B g" data-t="salvaC">Salva</button>${r ? `<div class="due"><button type="button" class="B" data-t="pausaC">${r.paused ? 'Riprendi' : 'Metti in pausa'}</button><button type="button" class="B" data-t="togliC">Togli</button></div>` : ''}</div>`);
  stimaC();
}
const alGiorno = () => Q.ogni === 'settimana' ? Q.quanto / 7 : Q.quanto;
function stimaC() {
  document.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === Q.ogni));
  const d = alGiorno() > 0 ? Math.floor(Q.resta / alGiorno() + 1e-9) : 0; document.getElementById('cS').textContent = Q.it && Q.quanto > 0 ? (d < 1 ? 'Finisce oggi.' : 'Così dura circa ' + giorni(d) + '.') : '';
}
// cambiando quanto c'è in una confezione, per un consumo nuovo si ricalcola anche quanto resta
function cambiaC(k) { if (k === 'resta') Q.auto = false; if (k === 'pack' && Q.auto) { Q.resta = Math.round(RIEP.resto(Q.it) * Q.pack); document.getElementById('cR').value = num(Q.resta) } document.getElementById('nM').textContent = ''; stimaC() }
async function salvaC(b) {
  const M = document.getElementById('nM'); if (!(Q.quanto > 0)) { M.textContent = 'Scrivi quanto ne usate.'; return } if (!(Q.pack > 0)) { M.textContent = 'Scrivi quanto c\'è in una confezione.'; return }
  const old = Q.r ? CB.routines.find(x => x.id === Q.r.id) || Q.r : null, it = Q.it && CB.items.find(i => i.id === Q.it.id), id = old ? old.id : 'rt-' + CB.uid(), back = it && {...it};
  const r = {...(old || {id, itemId: it.id, name: it.name, paused: false, lastDate: CB.ymd(CB.today())}), perDay: Math.round(alGiorno() * 1e4) / 1e4, ogni: Q.ogni, unit: Q.unit, perPack: Q.pack, unitsLeft: Q.it ? Q.resta : +old.unitsLeft || 0};
  const tocca = it && (!old || Q.resta !== RIEP.restano(it, old) || Q.pack !== +old.perPack);
  if (it && !tocca) r.unitsLeft = RIEP.restano(it, old);
  b.disabled = true;
  try { await CB.db.doc('routines/' + id).set(r); if (tocca && Q.resta > 0) await CB.put(CB.syncItem(it, r, Q.resta)); const n = (it || r).name; chiudi(() => CB.toast(`${n}: ${ritmo(r)}`, async () => { if (old) await CB.db.doc('routines/' + id).set(old); else await CB.db.doc('routines/' + id).delete(); if (tocca) await CB.put(back) })) }
  catch (x) { b.disabled = false; M.textContent = x.message || 'Non salvato: riprova.' }
}
let N = null;
// stesse parole di REPARTO_PAROLE in server.py
const PAROLE = [
  ['dispensa', /passata|pelati|polpa di pomodor|concentrato|\bsug(o|hi)\b|\bpesto\b/],
  ['casa', /detersiv|ammorbid|sapone|shampoo|dentifric|spazzolin|carta igien|scottex|rotolon|swiffer|guant|sacchett|pannolin|salviet|spugn|candegg|anticalc|sgrassat|deodorant|bagnoschiuma|lavastovigl|pril|pellicol|alluminio|tovagliol|piatti di carta|bicchieri/],
  ['surgelati', /surgelat|gelat|bastoncin|sofficin|findus|ghiacciol|barattolin/],
  ['bevande', /\bacqua\b|vino|birra|succo|coca|aranciat|tonica|\bte\b|\bthe\b|tisan|camomill|infus|caffe|latte di|spremut|prosecco|spumant/],
  ['latticini', /latte|yogurt|kefir|mozzarell|formagg|burro|ricott|panna|parmigian|grana|pecorin|stracchin|mascarpon|scamorz|provol|gorgonzol|uova|\buovo\b/],
  ['carne', /pollo|tacchin|manzo|maiale|vitell|hamburger|salsicc|prosciutt|speck|salam|mortadell|bresaol|guancial|pancett|wurstel|pesce|salmone|tonno fresco|merluzz|gamber|cotolett|macinat|fesa|petto/],
  ['pane', /pane|pasta|spaghett|penne|fusill|rigaton|maccheron|farfall|midollin|pastin|gnocch|tortell|ravioli|lasagn|riso|piadin|crackers|grissin|fette biscottate|sfogli|spatzle|trofie|paccher/],
  ['frutta', /mel[ae]\b|pere\b|banan|aranc|limon|mandarin|clementin|kiwi|uva\b|frag|lampon|mirtill|insalat|lattug|pomodor|zucchin|carot|patat|cipoll|aglio|basilic|prezzemol|salvia|rosmarin|funghi|champignon|spinaci|broccol|cavol|finocch|peperon|melanzan|sedan|porr|zucca|rucola|verdur|frutta/],
  ['dolci', /biscott|cioccolat|nutella|merendin|torta|panetton|pandoro|marmellat|miele|brioche|cereali|zucchero|caramell|dolc/],
  ['dispensa', /olio|aceto|sale\b|farina|lievit|passata|polpa|pelati|legum|fagiol|ceci|lentic|tonno|sughi|sugo|pesto|maionese|ketchup|senape|spezie|pepe|dado|brodo|olive|capperi|conserv/]
];
function categoria() { // prima un prodotto già avuto con lo stesso nome, poi le parole del nome, poi il posto
  const n = CB.norm(N.name), g = CB.items.find(i => i.category && i.category !== 'altro' && CB.norm(i.name) === n); if (g) return g.category;
  const p = PAROLE.find(x => x[1].test(n)), t = ICONE.tipo({name: N.name, location: N.location, reparto: p ? p[0] : N.location === 'freezer' ? 'surgelati' : 'altro'});
  return t === 'infusi' || t === 'alcolici' ? 'bevande' : t;
}
const CORTI = {frigo: 'Frigo', freezer: 'Freezer', dolce: 'Dolce', salato: 'Salato', pasta: 'Pasta e riso', farine: 'Farine', bevande: 'Bevande', garage: 'Garage', cantinetta: 'Cantinetta casa', cantina: 'Cantina'};
const DURATE = [['', 'Non so'], [3, '3 giorni'], [7, '1 settimana'], [30, '1 mese']];
function apriNuovo(zona) {
  const f = () => {
    N = {name: '', brand: '', format: '', category: '', location: zona || 'frigo', qty: 1, expiry: '', stima: '', afterOpen: 5, dateType: 'scadenza', da: null, scelta: !!zona};
    apri('nuovo', `<button type="button" class="xs" data-t="chiudi" aria-label="Chiudi">${I.via}</button><div class="gr" id="nG"></div><label class="et">Prodotto<input id="nN" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="es. Zucchine"></label><div id="nS"></div><label class="et">Marca<input id="nB" autocomplete="off" placeholder="se vuoi"></label>
    <span class="et" id="nLT">Dove lo metti</span><div class="ch" id="nL" role="group" aria-labelledby="nLT"></div><span class="et" id="nDT">Quando scade</span><div class="ch du" id="nD" role="group" aria-labelledby="nDT"></div><label class="et">Data sulla confezione<input id="nE" type="date"></label>
    <div class="et nq"><span>Confezioni</span><button type="button" data-n="-1" aria-label="Una in meno">−</button><b id="nQ" aria-live="polite">1</b><button type="button" data-n="1" aria-label="Una in più">+</button></div><div class="pie"><p class="er" id="nM" role="alert"></p><button type="button" class="B g" data-t="salva">Aggiungi</button></div>`, true);
    nuovo(); document.getElementById('nN').focus();
  };
  if (modo) chiudi(f); else f();
}
const nuovoIt = () => { return {id: 'nuovo', name: N.name.trim(), brand: N.brand.trim(), format: N.format, category: N.category || categoria(), location: N.location, qty: 1} };
function nuovo() {
  const g = document.getElementById('nG'); if (!g) return;
  g.innerHTML = N.name.trim().length > 2 ? disegno(nuovoIt(), 130) : '';
  document.getElementById('nL').innerHTML = Object.values(CB.LN).map(l => `<button type="button" data-l="${l.id}" aria-pressed="${N.location === l.id}">${e(CORTI[l.id] || l.n)}</button>`).join('');
  document.getElementById('nD').innerHTML = DURATE.map(([v, t]) => `<button type="button" data-d="${v}" aria-pressed="${!N.data && String(N.stima) === String(v)}">${t}</button>`).join('');
  document.getElementById('nQ').textContent = N.qty;
}
function simili() { // prodotti già avuti: un tocco riporta marca, formato e posto
  const B = document.getElementById('nS'), p = CB.norm(N.name).split(' ').filter(Boolean), v = new Set(), R = [];
  if (!N.da && p.join('').length > 1) for (const i of [...CB.items].sort((a, b) => CB.norm(b.name).startsWith(p[0]) - CB.norm(a.name).startsWith(p[0]) || (b.addedTs || 0) - (a.addedTs || 0))) { const h = ' ' + CB.norm(i.name + ' ' + (i.brand || '')), c = h.trim(); if (p.every(x => h.includes(' ' + x)) && !v.has(c)) { v.add(c); R.push(i); if (R.length === 4) break } }
  B.innerHTML = R.length ? `<ul>${R.map(i => `<li><button type="button" class="rg" data-s="${e(i.id)}"><span class="ds">${disegno(i, 56)}</span><span class="tx"><b>${e(i.name)}</b><em>${e([i.brand, posto(i)].filter(Boolean).join(', '))}</em></span></button></li>`).join('')}</ul>` : '';
}
async function salva(b) {
  const M = document.getElementById('nM'); if (!N.name.trim()) { M.textContent = 'Scrivi il nome del prodotto.'; document.getElementById('nN').focus(); return }
  const d = CB.today(); let exp = N.data || ''; if (!exp && N.stima) { d.setDate(d.getDate() + +N.stima); exp = CB.ymd(d) }
  const t = nuovoIt(), it = {id: CB.uid(), name: t.name, brand: t.brand, format: N.format, qty: N.qty, price: null, purchaseDate: CB.ymd(CB.today()), category: t.category, location: N.location, expiry: exp, dateType: N.dateType, estimated: !N.data && !!exp, afterOpen: N.afterOpen, opened: false, openedAt: '', portion: 1, status: 'active', addedAt: CB.ymd(CB.today()), addedTs: Date.now(), ...(N.homemade ? {homemade: true} : {})};
  b.disabled = true; M.textContent = '';
  try { await CB.put(it); const presi = await CB.tickBought([it]); chiudi(() => CB.toast(`${it.name}: aggiunto in ${posto(it)}`, async () => { await CB.del(it.id); for (const s of presi) await CB.db.doc('shopping/' + s.id).set(s) })) }
  catch (x) { b.disabled = false; M.textContent = x.message || 'Non salvato: riprova.' }
}
async function quota(v) {
  const it = CB.items.find(i => i.id === scheda); if (!it) return; const back = {...it}, oggi = CB.ymd(CB.today()), t = QUOTE.find(a => a[0] === v)[1];
  if (+it.qty > 1) { const op = {...it, id: CB.uid(), qty: 1, opened: true, openedAt: oggi, portion: v, addedTs: Date.now()}; await CB.put({...it, qty: +it.qty - 1}); await CB.put(op); scheda = op.id; draw(); CB.toast('Aperta una confezione', async () => { await CB.put(back); await CB.del(op.id) }) }
  else if (v === 1 && !it.opened) return;
  else { await CB.put({...it, opened: true, openedAt: it.openedAt || oggi, portion: v}); CB.toast(v === 1 ? 'Aperto, intero' : 'Ne resta ' + t, async () => CB.put(back)) }
}
function collega() {
  document.getElementById('telF').onsubmit = async ev => { ev.preventDefault(); const i = document.getElementById('telI'), v = i.value.trim(); if (!v) { i.focus(); return } if (CB.inList(v)) { CB.toast('È già nella lista'); return } try { const id = await CB.addToList(v, 'manuale'); i.value = ''; if (id) CB.toast('Aggiunto: ' + v, async () => CB.db.doc('shopping/' + id).delete()) } catch (x) { CB.toast(x.message || 'Non riesco a salvare') } };
  const S = document.getElementById('telS');
  S.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'telQ') { testo = t.value; risultati() }
    if (t.id === 'telC') scegliC(t.value);
    if (t.id === 'cU') Q.unit = t.value;
    if (t.dataset.k) { Q[t.dataset.k] = legge(t.value) ?? 0; cambiaC(t.dataset.k) }
    if (t.id === 'nN') { N.name = t.value; document.getElementById('nM').textContent = ''; if (N.da) { N.da = null; N.category = ''; N.format = ''; N.homemade = false } nuovo(); simili() }
    if (t.id === 'nB') { N.brand = t.value; nuovo() }
    if (t.id === 'nE') { N.data = t.value; N.stima = ''; nuovo() }
  });
  const clic = async ev => {
    const b = ev.target.closest('button,[data-t]'); if (!b) return; const D = b.dataset, it = CB.items.find(i => i.id === scheda);
    try {
      if (D.su) { if (occupato) return; occupato = true; b.disabled = true; try { const m = await RIEP.porta(porte[+D.su]); if (m) CB.toast(m.testo, m.annulla) } finally { occupato = false } return }
      if (D.compra) { const id = await CB.addToList(D.compra, 'suggerito'); if (id) CB.toast('Aggiunto alla lista: ' + D.compra, async () => CB.db.doc('shopping/' + id).delete()); return }
      if (D.r) { const r = CB.routines.find(x => x.id === D.r); if (r) apriConsumo(r, vivo(r)); return }
      if (D.nc) { const i = CB.items.find(x => x.id === D.nc); return chiudi(() => apriConsumo(null, i)) }
      if (D.o) { Q.ogni = D.o; return stimaC() }
      if (D.c) { const v = Q[D.c], min = D.c === 'quanto' ? .5 : D.c === 'pack' ? 1 : 0; Q[D.c] = +D.v > 0 ? (v < 1 && v > 0 ? 1 : v + 1) : Math.max(min, v - 1); S.querySelector(`[data-k="${D.c}"]`).value = num(Q[D.c]); return cambiaC(D.c) }
      if (D.z) return poi(() => CASA.apri(D.z));
      if (D.p) return apriScheda(D.p);
      if (D.q) return await quota(+D.q);
      if (D.l) { N.location = D.l; return nuovo() }
      if ('d' in D) { N.stima = D.d; N.data = ''; document.getElementById('nE').value = ''; return nuovo() }
      if (D.n) { N.qty = Math.max(1, N.qty + +D.n); return nuovo() }
      if (D.s) { const i = CB.items.find(x => x.id === D.s), f = String(i.format || '').replace(/\s*\(?ne rest[^)]*\)?/i, '').trim(); Object.assign(N, {name: i.name, brand: i.brand || '', format: f, category: i.category || '', location: CB.LN[i.location] ? i.location : N.location, afterOpen: +i.afterOpen || 0, dateType: i.dateType || 'scadenza', homemade: !!i.homemade, da: i.id}); document.getElementById('nN').value = N.name; document.getElementById('nB').value = N.brand; document.activeElement.blur(); nuovo(); return simili() }
      if (D.lt) { const s = CB.shop.find(x => x.id === D.lt); if (s) await CB.db.doc('shopping/' + s.id).set({...s, done: !s.done, doneTs: s.done ? 0 : Date.now()}); return }
      if (D.lx) { const s = CB.shop.find(x => x.id === D.lx); if (s) { await CB.db.doc('shopping/' + s.id).delete(); CB.toast('Tolto dalla lista', async () => CB.db.doc('shopping/' + s.id).set(s)) } return }
      if (D.ls) { const i = CB.items.find(x => x.id === D.ls), id = i && await CB.addToList(i, 'suggerito'); if (id) CB.toast('Aggiunto alla lista', async () => CB.db.doc('shopping/' + id).delete()); return }
      switch (D.t) {
        case 'chiudi': return chiudi();
        case 'cerca': return poi(apriCerca);
        case 'menu': return apriMenu();
        case 'passati': return poi(apriPassati);
        case 'scegliC': return apriScegli();
        case 'salvaC': return await salvaC(b);
        case 'pausaC': { const r = CB.routines.find(x => x.id === Q.r.id), n = {...r, paused: !r.paused, lastDate: CB.ymd(CB.today())}; await CB.db.doc('routines/' + r.id).set(n); return chiudi(() => CB.toast(n.paused ? 'Consumo in pausa' : 'Consumo ripreso', async () => CB.db.doc('routines/' + r.id).set(r))) }
        case 'togliC': { const r = CB.routines.find(x => x.id === Q.r.id); await CB.db.doc('routines/' + r.id).delete(); return chiudi(() => CB.toast('Consumo tolto', async () => CB.db.doc('routines/' + r.id).set(r))) }
        case 'posti': return poi(apriPosti);
        case 'urgenti': return poi(apriUrgenti);
        case 'vai': return poi(() => { location.hash = D.h });
        case 'full': return poi(() => { location.hash = D.h; versione(true) });
        case 'nuovo': return apriNuovo();
        case 'salva': return await salva(b);
        case 'finito': case 'buttato': { b.disabled = true; const m = await CB.concludi({...it}, D.t === 'finito' ? 'consumed' : 'discarded'); return chiudi(() => CB.toast(...m)) }
        case 'inlista': { const id = await CB.addToList(it, 'manuale'); if (id) CB.toast('Aggiunto alla lista', async () => CB.db.doc('shopping/' + id).delete()); return }
        case 'manca': { const v = testo.trim(), id = await CB.addToList(v, 'manuale'); return chiudi(() => CB.toast(id ? 'Aggiunto alla lista: ' + v : 'È già nella lista')) }
        case 'dettagli': { const id = scheda; return chiudi(() => CB.openFull(id)) }
        case 'togli': { const P = CB.shop.filter(s => s.done); for (const s of P) await CB.db.doc('shopping/' + s.id).delete(); CB.toast('Tolti i presi', async () => { for (const s of P) await CB.db.doc('shopping/' + s.id).set(s) }); return }
      }
    } catch (x) { b.disabled = false; CB.toast(x.message || 'Non riesco a salvare: riprova') }
  };
  T.addEventListener('click', clic); S.addEventListener('click', clic);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && modo) { ev.stopPropagation(); chiudi() } }, true);
  new ResizeObserver(() => draw()).observe(T);
}
function versione(c) { completa = c; try { sessionStorage.setItem('cambusa.completa', c ? '1' : '') } catch (x) {} ultimo = ''; draw(); CASA.draw(); window.scrollTo(0, 0) }
mq.addEventListener('change', () => { draw(); CASA.draw() });
window.addEventListener('hashchange', () => { const v = vista; draw(); if (attivo() && v !== vista) window.scrollTo(0, 0) });
window.TEL = {draw, attivo, scheda: apriScheda, nuovo: apriNuovo, semplice: () => versione(false)};
})();
