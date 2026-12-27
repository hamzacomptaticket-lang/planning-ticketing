/* Amadeus Formatter — adaptateur pour l'Espace billettiste (page web).
   Remplace les fonctions de l'extension Chrome (chrome.runtime / chrome.storage)
   pour que core.js et ui.js de l'extension marchent tels quels dans la page.
   À charger AVANT core.js et ui.js. */
(function () {
  'use strict';
  var VERSION = '16.0';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');

  // stockage : localStorage du navigateur (préfixe amz_), avec les événements de changement
  var listeners = [];
  function lsGet(k) { try { var v = localStorage.getItem('amz_' + k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } }
  function lsSet(k, v) { try { localStorage.setItem('amz_' + k, JSON.stringify(v)); } catch (e) {} }
  function area(name) {
    return {
      get: function (def, cb) {
        var o = {}, keys = Array.isArray(def) ? def : typeof def === 'string' ? [def] : Object.keys(def || {});
        keys.forEach(function (k) {
          var v = lsGet(k);
          if (v === undefined && def && !Array.isArray(def) && typeof def === 'object') v = def[k];
          if (v !== undefined) o[k] = v;
        });
        setTimeout(function () { if (cb) cb(o); }, 0);
      },
      set: function (o, cb) {
        var ch = {};
        Object.keys(o || {}).forEach(function (k) { ch[k] = { oldValue: lsGet(k), newValue: o[k] }; lsSet(k, o[k]); });
        setTimeout(function () { listeners.forEach(function (f) { try { f(ch, name); } catch (e) {} }); if (cb) cb(); }, 0);
      }
    };
  }

  // formulaire de remboursement (même code que background.js de l'extension) : le texte est écrit sur le modèle PDF à plat
  var pdfLib = null;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve();
    if (pdfLib) return pdfLib;
    pdfLib = new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = BASE + 'pdf-lib.min.js';
      s.onload = function () { ok(); };
      s.onerror = function () { pdfLib = null; ko(new Error('pdf-lib introuvable')); };
      document.head.appendChild(s);
    });
    return pdfLib;
  }
  const AGENCY = { name: 'NOUBA TRAVEL', iata: 'CZLR9210N', phone: '213 31 87 22 22', address: 'UV 10 Ali Mendjeli. Constantine 25000', email: 'contact@noubatravel.com' };
  const PAGE_H = 842;
  async function makePdf(f) {
    await loadPdfLib();
    const bytes = await (await fetch(BASE + 'form.pdf')).arrayBuffer();
    const doc = await window.PDFLib.PDFDocument.load(bytes);
    const page = doc.getPages()[0];
    const font = await doc.embedFont(window.PDFLib.StandardFonts.Helvetica);
    const bold = await doc.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
    const clean = (t) => String(t == null ? '' : t).normalize('NFC').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '?');
    const black = window.PDFLib.rgb(0, 0, 0);
    // texte posé sur une ligne (y = ordonnée de la ligne en partant du haut de la page), réduit pour tenir dans la largeur
    const put = (text, x, yLine, w, size, fnt) => {
      const t = clean(text);
      if (!t) return;
      const fo = fnt || font;
      let sz = size || 9;
      while (sz > 5 && fo.widthOfTextAtSize(t, sz) > w - 2) sz -= 0.5;
      page.drawText(t, { x: x + 1, y: PAGE_H - (yLine - 3), size: sz, font: fo, color: black });
    };
    const cell = (text, x0, x1, yTop, yBottom, size) => {
      const t = clean(text);
      if (!t) return;
      let sz = size || 9;
      while (sz > 5 && font.widthOfTextAtSize(t, sz) > x1 - x0 - 4) sz -= 0.5;
      const w = font.widthOfTextAtSize(t, sz);
      page.drawText(t, { x: (x0 + x1) / 2 - w / 2, y: PAGE_H - (yBottom - (yBottom - yTop - sz * 0.7) / 2), size: sz, font, color: black });
    };
    const cross = (x0, y0, x1, y1) => {
      const o = { thickness: 1.3, color: black };
      page.drawLine({ start: { x: x0 + 2.5, y: PAGE_H - (y0 + 2.5) }, end: { x: x1 - 2.5, y: PAGE_H - (y1 - 2.5) }, ...o });
      page.drawLine({ start: { x: x0 + 2.5, y: PAGE_H - (y1 - 2.5) }, end: { x: x1 - 2.5, y: PAGE_H - (y0 + 2.5) }, ...o });
    };

    // en-tête
    put(f.ref, 366.5, 98, 94);
    put(f.date, 476, 98, 80);
    // 01 client
    put(f.name, 34.5, 152, 240);
    // 02 agence
    put(AGENCY.name, 35.5, 271.5, 247);
    put(AGENCY.iata, 303, 271.5, 112);
    put(AGENCY.phone, 432.5, 271.5, 124);
    put(AGENCY.address, 35.5, 304.5, 322);
    put(AGENCY.email, 376, 304.5, 181);
    // 03 remboursement
    put(f.doc, 35.5, 357.5, 191);
    put(f.issue, 243, 357.5, 134);
    put(f.total, 394, 357.5, 163);
    const boxes = { 1: [134, 146], 2: [172.7, 185], 3: [214.5, 226.5], 4: [252, 264] };
    const others = [];
    (f.coupons || []).forEach((n) => { if (boxes[n]) cross(boxes[n][0], 377, boxes[n][1], 389); else others.push(n); });
    if (others.length) put(others.join(','), 291.5, 389, 30, 8);
    if (f.invol) cross(502, 377, 514, 389); else cross(426, 377, 438, 389);
    // 04 calcul
    put(f.monnaie, 34.5, 469, 108);
    put('CASH', 157, 469, 172);
    put(f.tarif, 346, 469, 212);
    const rows = [539.5, 557.5, 576, 594, 612.5, 629, 647.5, 665.5];
    (f.taxes || []).slice(0, 7).forEach((t, i) => {
      cell(t.code, 308.5, 386.5, rows[i], rows[i + 1]);
      cell(String(t.amt), 386.5, 464.5, rows[i], rows[i + 1]);
    });
    if (f.taxTotal != null) cell(String(f.taxTotal), 386.5, 464.5, 665.5, 683.5);
    // net à rembourser
    if (f.net) {
      const t = clean(f.net);
      let sz = 12;
      while (sz > 6 && bold.widthOfTextAtSize(t, sz) > 182) sz -= 0.5;
      page.drawText(t, { x: 40, y: PAGE_H - 677, size: sz, font: bold, color: black });
    }
    return doc.saveAsBase64();
  }

  var runtime = {
    getManifest: function () { return { version: VERSION }; },
    sendMessage: function (msg, cb) {
      if (msg && msg.t === 'pdf') {
        makePdf(msg.form).then(function (b64) { if (cb) cb({ ok: true, b64: b64 }); },
          function (e) { if (cb) cb({ ok: false, err: String(e && e.message || e) }); });
      } else if (cb) setTimeout(function () { cb(); }, 0);
    }
  };
  var storage = { sync: area('sync'), local: area('local'), onChanged: { addListener: function (f) { listeners.push(f); } } };

  var c = window.chrome;
  if (!c || typeof c !== 'object') { c = {}; try { window.chrome = c; } catch (e) {} }
  try { Object.defineProperty(c, 'runtime', { value: runtime, configurable: true, writable: true }); } catch (e) { try { c.runtime = runtime; } catch (e2) {} }
  try { Object.defineProperty(c, 'storage', { value: storage, configurable: true, writable: true }); } catch (e) { try { c.storage = storage; } catch (e2) {} }
  window.AmadeusWeb = { version: VERSION, base: BASE };
})();
