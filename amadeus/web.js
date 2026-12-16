/* Amadeus Formatter — adaptateur pour l'Espace billettiste (page web).
   Remplace les fonctions de l'extension Chrome (chrome.runtime / chrome.storage)
   pour que core.js et ui.js de l'extension marchent tels quels dans la page.
   À charger AVANT core.js et ui.js. */
(function () {
  'use strict';
  var VERSION = '12.4';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');

  // stockage : localStorage du navigateur (préfixe amz_)
  function lsGet(k) { try { var v = localStorage.getItem('amz_' + k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } }
  function lsSet(k, v) { try { localStorage.setItem('amz_' + k, JSON.stringify(v)); } catch (e) {} }
  function area() {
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
      set: function (o, cb) { Object.keys(o || {}).forEach(function (k) { lsSet(k, o[k]); }); if (cb) setTimeout(cb, 0); }
    };
  }

  // formulaire de remboursement (même code que background.js de l'extension)
  var FIELDS = {
    itinerary: 'Itinéraire', ticket: 'Numéro de billet', amount: 'Total A1', amount2: 'Total A2',
    fee: 'Taxes & Frais', net: 'Remboursement Net', name: 'Nom de Passagere', date: 'Date de remboursement'
  };
  var pdfLib = null;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve();
    if (pdfLib) return pdfLib;
    pdfLib = new Promise(function (ok, ko) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';
      s.onload = function () { ok(); };
      s.onerror = function () { pdfLib = null; ko(new Error('pdf-lib introuvable')); };
      document.head.appendChild(s);
    });
    return pdfLib;
  }
  function makePdf(f) {
    var doc;
    return loadPdfLib()
      .then(function () { return fetch(BASE + 'form.pdf'); })
      .then(function (r) { if (!r.ok) throw new Error('form.pdf introuvable'); return r.arrayBuffer(); })
      .then(function (bytes) { return window.PDFLib.PDFDocument.load(bytes); })
      .then(function (d) {
        doc = d;
        var form = doc.getForm();
        Object.keys(FIELDS).forEach(function (k) { form.getTextField(FIELDS[k]).setText(String(f[k] == null ? '' : f[k])); });
        return doc.embedFont(window.PDFLib.StandardFonts.Helvetica).then(function (font) { form.updateFieldAppearances(font); return doc.saveAsBase64(); });
      });
  }

  var runtime = {
    getManifest: function () { return { version: VERSION }; },
    sendMessage: function (msg, cb) {
      if (msg && msg.t === 'pdf') {
        makePdf(msg.form).then(function (b64) { if (cb) cb({ ok: true, b64: b64 }); },
          function (e) { if (cb) cb({ ok: false, err: String(e && e.message || e) }); });
      } else if (cb) setTimeout(cb, 0);
    }
  };
  var storage = { sync: area(), local: area(), onChanged: { addListener: function () {} } };

  var c = window.chrome;
  if (!c || typeof c !== 'object') { c = {}; try { window.chrome = c; } catch (e) {} }
  try { Object.defineProperty(c, 'runtime', { value: runtime, configurable: true, writable: true }); } catch (e) { try { c.runtime = runtime; } catch (e2) {} }
  try { Object.defineProperty(c, 'storage', { value: storage, configurable: true, writable: true }); } catch (e) { try { c.storage = storage; } catch (e2) {} }
  window.AmadeusWeb = { version: VERSION, base: BASE };
})();
