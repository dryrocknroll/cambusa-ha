/* Cambusa — ponte fra l'app (scritta per gli artefatti di Claude) e il server in Home Assistant.
   Espone window.claude.use('db' | 'sample' | 'downloads') con la stessa forma usata dall'app. */
(() => {
  const base = new URL('./', location.href);
  const url = p => new URL('api/' + p, base).toString();
  const enc = encodeURIComponent;

  async function api(p, opts = {}) {
    const o = { ...opts, headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } };
    const r = await fetch(url(p), o);
    const t = await r.text();
    let j = null;
    try { j = t ? JSON.parse(t) : null } catch (e) { }
    if (!r.ok) throw new Error((j && j.error) || ('Errore ' + r.status));
    return j;
  }

  /* ---------- database con aggiornamento in tempo (quasi) reale ---------- */
  const watchers = new Set();
  let rev = null, timer = null, busy = false;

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

  async function tick(force) {
    if (busy) return; busy = true;
    try {
      const r = await api('rev');
      if (force || r.rev !== rev) { rev = r.rev; await Promise.all([...watchers].map(load)) }
      online(true);
    } catch (e) { online(false) } finally { busy = false }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(async () => { await tick(); schedule() }, document.hidden ? 30000 : 2500);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); schedule() } });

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

  /* ---------- Claude (foto, scontrini, ricette) tramite il server ---------- */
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
  function online(ok) {
    if (ok === wasOnline) return; wasOnline = ok;
    const b = ensureBar();
    if (!ok) { b.textContent = 'Cambusa non risponde: controllo la connessione…'; b.style.display = 'flex' }
    else if (b.dataset.mode !== 'import') b.style.display = 'none';
  }
  async function offerImport() {
    let st; try { st = await api('status') } catch (e) { return }
    if (st.docs > 0) return;
    const b = ensureBar(); b.dataset.mode = 'import';
    b.innerHTML = '<span style="flex:1 1 220px">Cambusa è vuota. Carica il file di backup della dispensa per iniziare.</span>' +
      '<label style="background:#f4c430;color:#1b1a18;border-radius:8px;padding:8px 12px;font-weight:600;cursor:pointer">Importa backup' +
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
        if (!confirm('Sostituire TUTTI i dati di Cambusa (prodotti, lista della spesa, scontrini, ricette) con quelli del file "' + f.name + '"?\n\nPrima viene salvata una copia di sicurezza dei dati attuali.')) { b.style.display = 'none'; b.dataset.mode = ''; return; }
        b.textContent = 'Ripristino in corso…';
        const r = await api('import', { method: 'POST', body: JSON.stringify(Object.assign({}, data, { replace: true })) });
        b.textContent = 'Ripristinati ' + r.importati + ' documenti. Ricarico…';
        setTimeout(() => location.reload(), 1500);
      } catch (err) { b.textContent = 'Ripristino non riuscito: ' + err.message; b.dataset.mode = ''; setTimeout(() => { b.style.display = 'none' }, 6000) }
    };
  }
  function boot() { offerImport(); addRestore(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
