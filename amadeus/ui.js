/* Interface commune : volet de l'icône et volet qui s'affiche à la sélection */
(function (g) {
  'use strict';
  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box}
  .wrap{display:flex;flex-direction:column;background:#fff;color:#111;font:13px/1.4 system-ui,Arial,sans-serif;height:100%}
  .wrap.ov{position:fixed;top:12px;right:12px;width:420px;height:min(680px,calc(100vh - 24px));border:1px solid #c9d0db;border-radius:8px;
    box-shadow:0 6px 24px rgba(0,0,0,.28);z-index:2147483647}
  .hd{display:flex;align-items:center;gap:8px;background:#1a56db;color:#fff;padding:8px 12px;font-weight:600;border-radius:7px 7px 0 0}
  .hd svg{width:18px;height:18px}
  .ttl{flex:1}.ttl small{font-weight:400;opacity:.8;font-size:11px;margin-left:4px}
  .x{background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:0 2px}
  .bd{flex:1;min-height:0;padding:10px;display:flex;flex-direction:column;gap:8px}
  .src{flex:1 1 0;min-height:110px;width:100%;resize:none;border:1px solid #c9d0db;border-radius:5px;padding:8px;font:12px/1.4 Consolas,monospace;color:#111;background:#fff}
  .lbl{display:flex;align-items:center;gap:8px;font-weight:600;color:#1a56db}
  .lbl em{font-style:normal;font-size:11px;background:#1a56db;color:#fff;border-radius:10px;padding:1px 8px}
  .pv{flex:1.4 1 0;min-height:130px;border:2px solid #1a56db;border-radius:5px;background:#f2f6ff;padding:10px;font:12px/1.45 Consolas,monospace;white-space:pre-wrap;overflow:auto}
  .pv .gap{height:8px}
  .copy{background:#1a56db;color:#fff;border:0;border-radius:5px;padding:12px;font:600 15px system-ui,Arial,sans-serif;cursor:pointer}
  .form{background:#fff;color:#1a56db;border:2px solid #1a56db;border-radius:5px;padding:9px;font:600 14px system-ui,Arial,sans-serif;cursor:pointer}
  .formrow{display:flex;gap:8px;align-items:center}
  .formrow .form{flex:1}
  .form:disabled{opacity:.45;cursor:default}
  .pax{width:48px}
  .others{flex:1;width:100%;min-width:0;border:1px solid #c9d0db;border-radius:4px;padding:6px;font:12px Consolas,monospace}
  .othersrow{display:flex;gap:8px;align-items:center}
  .copy:disabled{background:#9db4e8;cursor:default}
  .copy.done{background:#15803d}
  .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .seg{display:flex;border:1px solid #1a56db;border-radius:5px;overflow:hidden}
  .seg button{background:#fff;color:#1a56db;border:0;padding:5px 11px;font:600 12px system-ui,Arial,sans-serif;cursor:pointer}
  .seg button.on{background:#1a56db;color:#fff}
  .lang{border-color:#fff}
  .lang button{background:#1a56db;color:#fff;padding:3px 10px}
  .lang button.on{background:#fff;color:#1a56db}
  label{display:flex;align-items:center;gap:4px;font-size:12px}
  input{width:62px;border:1px solid #c9d0db;border-radius:4px;padding:3px;font:12px system-ui,Arial,sans-serif}
  [hidden]{display:none!important}`;

  const LOGO = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h14M14 4l4 4-4 4"/><path d="M20 16H6M10 12l-4 4 4 4"/></svg>';
  const safe = (fn) => { try { return fn(); } catch (_) { return undefined; } };

  function writeClipboard(plain, html) {
    const legacy = () => {
      const t = document.createElement('textarea');
      t.value = plain; t.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(t);
      let done = false;
      const on = (e) => { e.clipboardData.setData('text/plain', plain); if (html) e.clipboardData.setData('text/html', html); e.preventDefault(); done = true; };
      document.addEventListener('copy', on, true);
      t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { /* ignore */ }
      document.removeEventListener('copy', on, true);
      t.remove();
      return ok && done;
    };
    return new Promise((resolve) => {
      try {
        const items = { 'text/plain': new Blob([plain], { type: 'text/plain' }) };
        if (html) items['text/html'] = new Blob([html], { type: 'text/html' });
        navigator.clipboard.write([new ClipboardItem(items)]).then(() => resolve(true), () => resolve(legacy()));
      } catch (_) { resolve(legacy()); }
    });
  }

  function mount(root, opts) {
    opts = opts || {};
    const Core = g.AmadeusCore;
    const version = safe(() => chrome.runtime.getManifest().version) || '';
    root.innerHTML = '<style>' + CSS + '</style><div class="wrap' + (opts.overlay ? ' ov' : '') + '">' +
      '<div class="hd">' + LOGO + '<span class="ttl">Amadeus Formatter <small>v' + version + '</small></span>' +
      '<div class="seg lang"><button data-v="fr">FR</button><button data-v="en">EN</button></div>' +
      (opts.overlay ? '<button class="x" title="Fermer">×</button>' : '') + '</div>' +
      '<div class="bd"><textarea class="src" spellcheck="false"></textarea>' +
      '<div class="lbl"><span>Formatted text :</span><em class="badge" hidden>✓ Formaté</em></div>' +
      '<div class="pv"></div>' +
      '<div class="row bar" hidden><div class="seg acdSeg"><button data-v="0">Sans ACD</button><button data-v="1">ACD</button></div>' +
      '<div class="seg gouSeg" hidden><button data-v="1">Gouraya</button></div>' +
      '<div class="seg feeSeg"><button data-v="300">300</button><button data-v="1000">1 000</button></div></div>' +
      '<div class="row rates" hidden><label>Taux €<input class="off" type="number" step="0.01"></label>' +
      '<label>Taux ACD<input class="rt" type="number" step="0.01"></label><span class="eu"></span></div>' +
      '<div class="formrow"><button class="form" disabled>Générer le formulaire</button>' +
      '</div>' +
      '<button class="copy" disabled>Copier</button></div></div>';
    const q = (c) => root.querySelector(c);
    const qa = (c) => root.querySelectorAll(c);
    const el = { src: q('.src'), pv: q('.pv'), badge: q('.badge'), copy: q('.copy'), bar: q('.bar'), acd: q('.acdSeg'), fee: q('.feeSeg'), gou: q('.gouSeg'),
      rates: q('.rates'), form: q('.form'), off: q('.off'), rt: q('.rt'), eu: q('.eu') };

    let source = '', ctx = {}, ovAcd = null, ovFee = null, ovGou = false, res = null, lang = 'fr', pnrCache = null;
    let rate = Core.ACD_RATE, official = Core.ACD_OFFICIAL;
    const setSeg = (seg, v) => seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', v != null && b.dataset.v === String(v)));
    const setLang = () => setSeg(q('.lang'), lang);

    function render(keep) {
      const fb = Core.extractPnr(source) ? null : (ctx.pnr || pnrCache);
      res = source.trim() ? Core.buildAny(source, { lang, acd: ovAcd, fee: ovFee, gouraya: ovGou, rate, official, step: Core.ACD_STEP,
        table: ctx.table || null, flights: ctx.flights || null }, fb) : null;
      const ok = !!(res && res.ok);
      el.copy.disabled = !ok;
      el.badge.hidden = !ok;
      el.form.disabled = !(ok && res.form);
      const pricing = ok && res.kind === 'pricing', refund = ok && res.kind === 'refund';
      const acd = ok && !!res.acd;
      const tnd = ok && !!res.tnd;
      el.bar.hidden = !(pricing || refund || tnd);
      el.gou.hidden = !tnd;
      setSeg(el.gou, ovGou ? 1 : null);
      el.acd.hidden = !pricing;
      el.rates.hidden = !acd;
      if (pricing || refund) {
        setSeg(el.acd, acd ? 1 : 0);
        setSeg(el.fee, acd ? null : res.fee);
        el.fee.style.visibility = acd ? 'hidden' : 'visible';
      }
      if (!(pricing || refund)) el.fee.style.visibility = 'hidden';
      if (acd) {
        if (!keep) { el.off.value = official; el.rt.value = rate; }
        if (acd) el.eu.textContent = res.euro + ' € → ' + Core.group(res.acdDzd) + ' DA';
      }
      if (!ok) { el.pv.replaceChildren(); if (source.trim()) el.pv.textContent = (res && res.note) || 'Format non reconnu'; return; }
      const frag = document.createDocumentFragment();
      res.lines.forEach((l) => {
        const d = document.createElement('div');
        if (!l.map((x) => x.t).join('').trim()) d.className = 'gap';
        else l.forEach((x) => { const n = document.createElement(x.b ? 'b' : 'span'); n.textContent = x.t; d.appendChild(n); });
        frag.appendChild(d);
      });
      el.pv.replaceChildren(frag);
    }

    function remember(text) {
      const p = Core.extractPnr(text);
      if (p) { pnrCache = p; safe(() => chrome.storage.local.set({ amadeusPnr: { pnr: p } })); }
    }
    function setSource(text, c) {
      source = text || ''; ctx = c || {}; ovAcd = null; ovFee = null; ovGou = false;
      el.src.value = source;
      remember(source);
      if (ctx.pnr) pnrCache = ctx.pnr;
      render();
    }

    el.src.addEventListener('input', () => setSource(el.src.value, {}));
    qa('.lang button').forEach((b) => b.onclick = () => { lang = b.dataset.v; safe(() => chrome.storage.sync.set({ lang })); setLang(); render(true); });
    qa('.acdSeg button').forEach((b) => b.onclick = () => { ovAcd = b.dataset.v === '1'; render(true); });
    qa('.gouSeg button').forEach((b) => b.onclick = () => { ovGou = !ovGou; render(true); });
    qa('.feeSeg button').forEach((b) => b.onclick = () => { ovFee = Number(b.dataset.v); render(true); });
    const saveRates = () => {
      rate = Number(el.rt.value) || Core.ACD_RATE; official = Number(el.off.value) || Core.ACD_OFFICIAL;
      safe(() => chrome.storage.sync.set({ acdRate: rate, official })); render(true);
    };
    el.off.onchange = saveRates; el.rt.onchange = saveRates;

    el.copy.onclick = async () => {
      if (!res || !res.ok) return;
      const ok = await writeClipboard(res.plain, res.html);
      el.copy.textContent = ok ? 'Copié ✓' : 'Échec';
      el.copy.classList.toggle('done', ok);
      setTimeout(() => { el.copy.textContent = 'Copier'; el.copy.classList.remove('done'); if (ok && opts.onCopied) opts.onCopied(); }, 1200);
    };
    el.form.onclick = () => {
      if (!res || !res.form) return;
      const d = new Date(), pad = (n) => String(n).padStart(2, '0');
      const form = Object.assign({}, res.form, {
        date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
      });
      const label = el.form.textContent;
      el.form.textContent = '...';
      chrome.runtime.sendMessage({ t: 'pdf', form }, (r) => {
        if (!r || !r.ok) { el.form.textContent = 'Échec'; setTimeout(() => { el.form.textContent = label; }, 1800); return; }
        const bin = atob(r.b64), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url; a.download = `Formulaire remboursement ${String(form.ticket).split(' / ')[0]}.pdf`;
        (root.querySelector('.wrap') || document.body).appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        el.form.textContent = 'Téléchargé ✓';
        setTimeout(() => { el.form.textContent = label; }, 1500);
      });
    };
    const x = q('.x');
    if (x) x.onclick = () => opts.onClose && opts.onClose();

    safe(() => chrome.storage.sync.get({ acdRate: Core.ACD_RATE, official: Core.ACD_OFFICIAL, lang: 'fr' }, (s) => {
      lang = s.lang === 'en' ? 'en' : 'fr'; rate = s.acdRate || Core.ACD_RATE; official = s.official || Core.ACD_OFFICIAL;
      setLang(); render();
    }));
    safe(() => chrome.storage.local.get(['amadeusPnr'], (s) => { if (s && s.amadeusPnr) pnrCache = s.amadeusPnr.pnr; }));
    safe(() => chrome.storage.onChanged.addListener((ch, area) => {
      if (area === 'sync' && ch.lang && ch.lang.newValue !== lang) { lang = ch.lang.newValue === 'en' ? 'en' : 'fr'; setLang(); render(true); }
    }));
    setLang();
    return { setSource };
  }

  g.AmadeusUI = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
