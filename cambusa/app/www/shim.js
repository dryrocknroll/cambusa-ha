/* Cambusa — ponte fra l'app (scritta per gli artefatti di Claude) e il server in Home Assistant.
   Espone window.claude.use('db' | 'sample' | 'downloads') con la stessa forma usata dall'app. */
(() => {
  const base = new URL('./', location.href);
  const url = p => new URL('api/' + p, base).toString();
  const enc = encodeURIComponent;

  /* ---------- app sul telefono: chiave personale, arriva una volta e resta salvata ---------- */
  const INGRESS = /\/hassio_ingress\//.test(location.pathname);
  const ls = v => { try { if (v === undefined) return localStorage.getItem('cambusa.key') || ''; localStorage.setItem('cambusa.key', v) } catch (e) { } return v || '' };
  const qk = new URLSearchParams(location.search).get('k');
  if (qk) { ls(qk); history.replaceState(null, '', location.pathname + location.hash) }
  let key = INGRESS ? '' : qk || ls(), chiedi = null, errata = false;
  function collega() {
    if (chiedi) return;
    chiedi = document.createElement('div'); chiedi.id = 'cb-chiave';
    chiedi.innerHTML = '<style>#cb-chiave{position:fixed;inset:0;z-index:99999;overflow:auto;background:var(--pg);color:var(--ink);display:flex;align-items:center;justify-content:center;padding:20px;font:17px/1.4 Rubik,system-ui,sans-serif}#cb-chiave form{width:100%;max-width:420px;padding:24px;border-radius:20px;background:var(--cd)}#cb-chiave img{width:84px;height:84px;display:block;margin-bottom:16px}#cb-chiave h1{font-size:26px;margin:0 0 6px}#cb-chiave p{margin:0 0 14px;color:var(--mute)}#cb-chiave p.er{color:light-dark(#c62828,#ff7b6e);font-weight:600}#cb-chiave input,#cb-chiave button{box-sizing:border-box;width:100%;min-height:54px;border-radius:14px;font:inherit}#cb-chiave input{border:1.5px solid var(--rip);padding:0 14px;margin-bottom:12px;background:none;color:inherit}#cb-chiave button{border:0;background:var(--bt);color:#fff;font-weight:650}</style><form><img src="cambusa-192.png" alt=""><h1>Collega il telefono</h1><p>Incolla la chiave di Cambusa. La trovi nel registro di Cambusa in Home Assistant, nella riga \u201cApp Cambusa\u201d, dopo <b>?k=</b>.</p>' + (errata ? '<p class="er" role="alert">Chiave non valida: controlla di averla copiata tutta.</p>' : '') + '<input type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Chiave di Cambusa" placeholder="Chiave di Cambusa"><button>Collega</button></form>';
    document.body.appendChild(chiedi);
    chiedi.querySelector('form').onsubmit = e => {
      e.preventDefault();
      let v = chiedi.querySelector('input').value.trim(); const m = v.match(/[?&]k=([^&#\s]+)/); if (m) v = decodeURIComponent(m[1]);
      if (!v) return;
      key = v; errata = true; ls(v); chiedi.remove(); chiedi = null; fails = 0; const rb = document.getElementById('cbRestore'); if (rb) rb.remove(); tick(true);
    };
  }

  async function api(p, opts = {}) {
    const o = { ...opts, headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(key ? { 'X-Cambusa-Key': key } : {}), ...(opts.headers || {}) } };
    const write = o.method && o.method !== 'GET';
    if (write && !wasOnline) { flash(); throw new Error('Non collegato a casa: modifica non salvata') }
    // fuori casa le richieste restano appese: dopo un po' si considerano perse (Claude ha bisogno di più tempo)
    const ms = p === 'rev' ? 6000 : p === 'sample' || p === 'import' ? 0 : 20000;
    const ac = new AbortController(), tm = ms ? setTimeout(() => ac.abort(), ms) : 0;
    let r;
    try { r = await fetch(url(p), { ...o, signal: ac.signal }) }
    catch (e) { e.net = true; if (write) setTimeout(() => tick(), 0); throw e }
    finally { clearTimeout(tm) }
    const t = await r.text();
    let j = null;
    try { j = t ? JSON.parse(t) : null } catch (e) { }
    if (r.status === 401) { const e = new Error('Chiave di Cambusa da inserire'); e.chiave = true; if (document.body) collega(); throw e }
    if (!r.ok) { const e = new Error((j && j.error) || ('Errore ' + r.status)); if (j && j.error) e.srv = true; throw e }
    return j;
  }

  /* ---------- database con aggiornamento in tempo (quasi) reale ---------- */
  const watchers = new Set();
  let rev = null, timer = null, busy = false, fails = 0, lastOk = null;

  const docSnap = (id, d) => d && !('exists' in d && d.exists === false)
    ? { id: d.id || id, exists: true, data: () => d.data, version: d.version }
    : { id, exists: false, data: () => null };
  const colSnap = list => ({
    docs: list.map(d => ({ id: d.id, exists: true, data: () => d.data, version: d.version })),
    size: list.length, empty: !list.length
  });

  async function load(w) {
    try {
      if (w.kind === 'col') w.cb(colSnap(await api('col/' + enc(w.col))));
      else w.cb(docSnap(w.id, await api('doc/' + enc(w.col) + '/' + enc(w.id))));
    } catch (e) { if (w.err) w.err(e) }
  }

  // versione nuova sul server: ricarica la pagina, una volta sola per versione e non mentre si scrive
  function nuova(v) {
    if (!v || !window.CB_V || v === window.CB_V || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) return false;
    try { if (sessionStorage.getItem('cb.ric') === v) return false; sessionStorage.setItem('cb.ric', v) } catch (e) { return false }
    location.reload(); return true;
  }

  async function tick(force) {
    if (busy) return; busy = true;
    try {
      const r = await api('rev');
      if (nuova(r.v)) return;
      if (force || r.rev !== rev) { rev = r.rev; await Promise.all([...watchers].map(load)) }
      fails = 0; lastOk = new Date(); online(true);
    } catch (e) { if (e.chiave) return; if (++fails > 1 || !navigator.onLine || !wasOnline) online(false, !!e.net) } finally { busy = false }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(async () => { await tick(); schedule() }, document.hidden ? 30000 : 2500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); schedule() } });

  window.addEventListener('offline', () => { fails = 2; online(false, true) });
  window.addEventListener('online', () => tick());

  function watch(w) {
    watchers.add(w); load(w);
    if (!timer) { tick(); schedule() }
    return () => watchers.delete(w);
  }
  const afterWrite = r => { setTimeout(() => tick(true), 0); return r };

  function docRef(path) {
    const [col, id] = String(path).split('/');
    const p = 'doc/' + enc(col) + '/' + enc(id);
    return {
      id,
      get: () => api(p).then(d => docSnap(id, d)),
      set: (data, o) => api(p, { method: (o && o.merge) ? 'PATCH' : 'PUT', body: JSON.stringify({ data }) }).then(afterWrite),
      update: data => api(p, { method: 'PATCH', body: JSON.stringify({ data }) }).then(afterWrite),
      delete: () => api(p, { method: 'DELETE' }).then(afterWrite),
      onSnapshot: (cb, err) => watch({ kind: 'doc', col, id, cb, err })
    };
  }
  const db = {
    doc: docRef,
    collection: col => ({
      doc: id => docRef(col + '/' + id),
      get: () => api('col/' + enc(col)).then(colSnap),
      onSnapshot: (cb, err) => watch({ kind: 'col', col, cb, err })
    })
  };

  /* ---------- Claude (foto e scontrini) tramite il server ---------- */
  const toDataURL = b => new Promise((res, rej) => {
    if (typeof b === 'string') return res(b);
    const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b);
  });
  const sample = {
    limits: async () => ({ images: true }),
    json: async (prompt, opts = {}) => {
      const images = await Promise.all((opts.images || []).map(toDataURL));
      const tier = opts.modelTier === 'fast' ? 'fast' : 'default';
      const r = await api('sample', { method: 'POST', body: JSON.stringify({ prompt, images, tier }) });
      return r.json;
    }
  };

  /* ---------- download (Excel, backup) ---------- */
  const downloads = {
    save: async ({ filename, data, mimeType }) => {
      const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType || 'application/octet-stream' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename || 'download';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 5000);
    }
  };

  window.claude = { use: async name => ({ db, sample, downloads })[name] || null };
  window.cambusa = { api, url };

  /* ---------- barra di servizio: stato connessione e prima importazione ---------- */
  let bar = null;
  function ensureBar() {
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'cambusa-bar';
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;display:none;gap:10px;align-items:center;flex-wrap:wrap;' +
      'padding:12px 14px;border-radius:12px;background:#1b1a18;color:#fff;font:15px/1.4 Rubik,system-ui,sans-serif;box-shadow:0 6px 24px #0005';
    document.body.appendChild(bar);
    return bar;
  }
  let wasOnline = true;
  const oraDi = d => {
    const h = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? 'delle ' + h : 'del ' + d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }) + ', ore ' + h;
  };
  function online(ok, net) {
    if (ok === wasOnline) return; wasOnline = ok;
    const b = ensureBar();
    if (ok) { document.documentElement.classList.remove('cb-off'); if (b.dataset.mode !== 'import') b.style.display = 'none'; return }
    if (b.dataset.mode === 'import') return;
    document.documentElement.classList.add('cb-off');
    b.setAttribute('role', 'status');
    b.innerHTML = '<span style="flex:1 1 220px"><b></b><br><span></span></span>' +
      '<button type="button" style="border:0;border-radius:8px;min-height:44px;padding:0 16px;background:var(--lemon);color:var(--acT);font:600 15px Rubik,system-ui,sans-serif;cursor:pointer">Riprova</button>';
    b.querySelector('b').textContent = net ? 'Non sei collegato a casa' : 'Cambusa non risponde';
    b.querySelector('span span').textContent = (lastOk ? 'Vedi la dispensa ' + oraDi(lastOk) + '. ' : '') + 'Le modifiche non vengono salvate finché non torna il collegamento.';
    b.querySelector('button').onclick = () => { flash(); if (key && navigator.onLine) location.reload(); else tick() }; // nell'app, ricaricando torna il login se è scaduto
    b.style.display = 'flex';
  }
  function flash() { // richiama l'attenzione sull'avviso quando si prova a salvare
    if (bar && bar.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) bar.animate([{ background: '#1d6755' }, { background: '#1b1a18' }], 900);
  }
  const st = document.createElement('style');
  st.textContent = '.cb-off body{padding-bottom:130px}.cb-off .toast{bottom:128px}';
  document.head.appendChild(st);
  async function offerImport() {
    let st; try { st = await api('status') } catch (e) { return }
    if (st.docs > 0) return;
    const b = ensureBar(); b.dataset.mode = 'import';
    b.innerHTML = '<span style="flex:1 1 220px">Cambusa è vuota. Carica il file di backup della dispensa per iniziare.</span>' +
      '<label style="background:var(--lemon);color:var(--acT);border-radius:8px;padding:8px 12px;font-weight:600;cursor:pointer">Importa backup' +
      '<input type="file" accept=".json,application/json" hidden></label>';
    b.style.display = 'flex';
    b.querySelector('input').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        const r = await api('import', { method: 'POST', body: JSON.stringify(data) });
        b.textContent = 'Importati ' + r.importati + ' documenti.'; b.dataset.mode = '';
        setTimeout(() => { b.style.display = 'none' }, 4000); tick(true);
      } catch (err) { b.firstChild.textContent = 'Importazione non riuscita: ' + err.message }
    };
  }
  /* ---------- ripristino completo da un backup (sostituisce tutti i dati) ---------- */
  function addRestore() {
    const tb = document.querySelector('#vTab .tbar');
    if (!tb || document.getElementById('cbRestore')) return;
    const l = document.createElement('label');
    l.className = 'btn'; l.id = 'cbRestore';
    l.style.cssText = 'display:inline-flex;align-items:center;cursor:pointer';
    l.innerHTML = 'Ripristina backup<input type="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px">';
    tb.appendChild(l);
    l.querySelector('input').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      const b = ensureBar(); b.dataset.mode = 'import'; b.style.display = 'flex';
      try {
        const data = JSON.parse(await f.text());
        if (!data || typeof data.collections !== 'object') throw new Error('file di backup non riconosciuto');
        if (!confirm('Sostituire TUTTI i dati di Cambusa (prodotti, lista della spesa, scontrini) con quelli del file "' + f.name + '"?\n\nPrima viene salvata una copia di sicurezza dei dati attuali.')) { b.style.display = 'none'; b.dataset.mode = ''; return; }
        b.textContent = 'Ripristino in corso…';
        const r = await api('import', { method: 'POST', body: JSON.stringify(Object.assign({}, data, { replace: true })) });
        b.textContent = 'Ripristinati ' + r.importati + ' documenti. Ricarico…';
        setTimeout(() => location.reload(), 1500);
      } catch (err) { b.textContent = 'Ripristino non riuscito: ' + err.message; b.dataset.mode = ''; setTimeout(() => { b.style.display = 'none' }, 6000) }
    };
  }
  function boot() { if (key) return; offerImport(); addRestore(); } // backup e ripristino solo da Home Assistant
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
