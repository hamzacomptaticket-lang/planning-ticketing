/* Amadeus Formatter - version "favori" : même principe que l'extension.
   Chargé dans la page Amadeus par le favori : dès qu'un texte Amadeus reconnu est sélectionné, le volet s'affiche. */
(() => {
  'use strict';
  const Core = window.AmadeusCore, UI = window.AmadeusUI;
  if (!Core || !UI) return;
  const safe = (fn) => { try { return fn(); } catch (_) { return undefined; } };

  if (window.__amzWeb) { window.__amzWeb.toast('Formatter déjà actif'); return; }

  function selectionText(doc) {
    const a = doc.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type === 'text')) &&
        typeof a.selectionStart === 'number' && a.selectionEnd > a.selectionStart) {
      return a.value.substring(a.selectionStart, a.selectionEnd);
    }
    const w = doc.defaultView || window;
    return String(w.getSelection() || '');
  }

  // texte de la page (shadow DOM compris) : sert seulement de contexte (PNR, villes du repricing)
  function pageText(doc) {
    const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };
    const w = doc.defaultView || window;
    const walk = (n) => {
      if (n.nodeType === 3) return n.nodeValue;
      if (n.nodeType !== 1 && n.nodeType !== 11) return '';
      let s = '';
      if (n.nodeType === 1) {
        if (SKIP[n.tagName] || n.id === 'amadeus-fmt-host') return '';
        if (n.tagName === 'BR') return '\n';
        if (n.tagName === 'TEXTAREA' || n.tagName === 'INPUT') return (n.value || '') + '\n';
        if (n.shadowRoot) s += walk(n.shadowRoot);
      }
      for (const c of n.childNodes) s += walk(c);
      if (n.nodeType === 1) {
        const d = w.getComputedStyle(n).display;
        if (d !== 'inline' && d !== 'contents' && d.indexOf('inline') !== 0) s += '\n';
      }
      return s;
    };
    let text = doc.body ? (doc.body.innerText || '') : '';
    doc.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot && el.id !== 'amadeus-fmt-host' && el.getRootNode() === doc) text += '\n' + walk(el.shadowRoot);
    });
    doc.querySelectorAll('textarea').forEach((t) => { if (t.value) text += '\n' + t.value; });
    return text.slice(-300000);
  }

  /* ---------- volet ---------- */
  let host = null, ui = null, pinned = true;
  function hide() { if (host) host.style.display = 'none'; }
  function ensureHost() {
    if (host) return;
    host = document.createElement('div');
    host.id = 'amadeus-fmt-host';
    host.style.cssText = 'all:initial;position:fixed;top:0;right:0;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'open' });
    (document.documentElement || document.body).appendChild(host);
    ui = UI.mount(root, { overlay: true, dock: false, onClose: hide, onCopied: () => { if (!pinned) hide(); }, onPin: (v) => { pinned = v; } });
    ['mousedown', 'mouseup', 'keyup', 'keydown'].forEach((ev) => host.addEventListener(ev, (e) => e.stopPropagation()));
  }
  function show(p) {
    if (!p || !p.text) return;
    ensureHost();
    host.style.display = '';
    ui.setSource(p.text, { pnr: p.pnr, table: p.table, flights: p.flights });
  }

  function toast(msg) {
    const t = document.createElement('div');
    t.textContent = '✓ ' + msg;
    t.style.cssText = 'all:initial;position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
      'background:#1a56db;color:#fff;font:600 14px system-ui,Arial,sans-serif;padding:10px 18px;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.3)';
    (document.documentElement || document.body).appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  /* ---------- sélection : seuls les textes reconnus ouvrent le volet ---------- */
  let lastText = '', lastTs = 0, timer = null;
  const inOverlay = (e) => { const p = e && e.composedPath ? e.composedPath() : []; return p.some((n) => n && n.id === 'amadeus-fmt-host'); };

  function push(doc) {
    const sel = selectionText(doc);
    if (sel.length < 12) return;
    const kind = Core.kind(sel);
    if (!kind || kind === 'pnr') return;
    if (sel === lastText && Date.now() - lastTs < 1500) return;
    lastText = sel; lastTs = Date.now();
    const payload = { text: sel.slice(0, 20000), kind };
    if (kind === 'pricing') {
      const page = safe(() => pageText(doc)) || '';
      payload.pnr = Core.extractPnr(sel) || Core.extractPnr(page);
      const tb = Core.parseTable(sel) || Core.parseTable(page);
      payload.table = tb ? tb.codes : null;
      payload.flights = tb ? tb.flights : null;
    }
    show(payload);
  }

  // écoute la page et toutes les fenêtres internes accessibles (le terminal Amadeus peut être dans un cadre)
  const hooked = new WeakSet();
  function hook(doc) {
    if (!doc || hooked.has(doc)) return;
    hooked.add(doc);
    doc.addEventListener('mousedown', (e) => { if (!inOverlay(e) && !pinned) hide(); }, true);
    const later = (e) => { if (inOverlay(e)) return; clearTimeout(timer); timer = setTimeout(() => push(doc), 120); };
    doc.addEventListener('mouseup', later, true);
    doc.addEventListener('keyup', (e) => { if (e.shiftKey || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a')) later(e); }, true);
    doc.addEventListener('copy', later, true);
  }
  function scan(doc, depth) {
    hook(doc);
    if (depth > 4) return;
    doc.querySelectorAll('iframe,frame').forEach((f) => { const d = safe(() => f.contentDocument); if (d) scan(d, depth + 1); });
  }
  scan(document, 0);
  setInterval(() => safe(() => scan(document, 0)), 2000);

  window.__amzWeb = { toast, show };
  toast('Formatter actif : sélectionnez un texte Amadeus');
})();
