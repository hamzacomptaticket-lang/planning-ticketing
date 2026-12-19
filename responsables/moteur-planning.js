/* Moteur du planning automatique : copie exacte des fonctions de l'application du PC (Gestion de planing).
   Utilisé uniquement par l'administrateur en ligne. Ne contient aucune donnée : les données (niveaux compris)
   sont lues avec le code administrateur. */
window.GPEngine = function (D) {
var JOURS = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var MOIS_C = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var data = null;
function pad(n) { return (n < 10 ? '0' : '') + n; }
function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function fr(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
function longFr(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); }
function daysOf(from, to) { var a = [], d = from; while (d <= to) { a.push(d); d = addDays(d, 1); } return a; }
function weekStart(d) { return addDays(d, -d.getDay()); }
function codeInfo(c) { for (var i = 0; i < data.codes.length; i++) if (data.codes[i].code === c) return data.codes[i]; return null; }
function lockSet() { return (data && data.settings && data.settings.lockUntil) || ''; }
function lockKey() { var l = lockSet(), y = key(addDays(new Date(), -1)); return l > y ? l : y; }
function isLocked(k) { var l = lockKey(); return !!l && k <= l; }
function agentById(id) { for (var i = 0; i < data.agents.length; i++) if (data.agents[i].id === id) return data.agents[i]; return null; }
function teams() { var t = []; data.agents.forEach(function (a) { if (t.indexOf(a.team) < 0) t.push(a.team); }); return t; }
function sepTeams() { return data.settings.sepTeams || []; }
function isSep(a) { return !!a && sepTeams().indexOf(a.team) >= 0; }
function countAgents() { return data.agents.filter(function (a) { return !isSep(a); }); }
function withoutSep(fn) { return function () { var all = data.agents; data.agents = countAgents(); try { return fn.apply(this, arguments); } finally { data.agents = all; } }; }
function fridayCode() { var fc = data.settings.fridayCode || 'Vendredi'; return codeInfo(fc) ? fc : null; }
function isDayWork(v) { var ci = v ? codeInfo(v) : null; return !!(ci && (ci.type === 'travail' || ci.code === fridayCode())); }
var LEVELS = [
  { k: 'expert', l: 'R\u00e9f\u00e9rent', lp: 'R\u00e9f\u00e9rents', s: 'R' },
  { k: 'moyen', l: 'Confirm\u00e9', lp: 'Confirm\u00e9s', s: 'C' },
  { k: 'debutant', l: 'En formation', lp: 'En formation', s: 'F' }
];
function levelInfo(k) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].k === k) return LEVELS[i]; return null; }
function hasLevels() { for (var i = 0; i < data.agents.length; i++) if (levelInfo(data.agents[i].level)) return true; return false; }
function levelCounts(k) {
  var c = { expert: 0, moyen: 0, debutant: 0 };
  countAgents().forEach(function (a) { if (levelInfo(a.level) && isDayWork((data.days[a.id] || {})[k])) c[a.level]++; });
  return c;
}
var MONTH_DAY = 25;
function monthPeriod(d) {
  var s = d.getDate() > MONTH_DAY ? new Date(d.getFullYear(), d.getMonth(), MONTH_DAY) : new Date(d.getFullYear(), d.getMonth() - 1, MONTH_DAY);
  return { from: s, to: new Date(s.getFullYear(), s.getMonth() + 1, MONTH_DAY) };
}
function periodLabel(s, e) {
  return s.getDate() + ' ' + MOIS_C[s.getMonth()] + (s.getFullYear() !== e.getFullYear() ? ' ' + s.getFullYear() : '') + ' au ' + e.getDate() + ' ' + MOIS_C[e.getMonth()] + ' ' + e.getFullYear();
}
var pa = { sel: '*', m: null };
function weekPermCodes() { var fc = fridayCode(); return data.codes.filter(function (c) { return c.type === 'permanence' && c.code !== fc; }).map(function (c) { return c.code; }); }
function shift3Code() {
  var r = null;
  (data.settings.required || []).forEach(function (g) { g.codes.forEach(function (c) { var ci = codeInfo(c); if (!r && ci && ci.type === 'travail') r = c; }); });
  return r;
}
function mainShift() { var s3 = shift3Code(), r = null; data.codes.forEach(function (c) { if (!r && c.type === 'travail' && c.code !== s3) r = c.code; }); return r; }
function defaultPool(code) {
  var ids = {};
  for (var id in data.days) { var n = 0; for (var k in data.days[id]) if (data.days[id][k] === code) n++; if (n >= 3) ids[id] = true; }
  var r = data.agents.filter(function (a) { return ids[a.id]; }).map(function (a) { return a.id; });
  if (!r.length) {
    var suf = String(code).split(' ').pop().toUpperCase();
    r = data.agents.filter(function (a) { return a.team.toUpperCase().indexOf(suf) >= 0; }).map(function (a) { return a.id; });
  }
  return r;
}
function poolFor(code) { var p = (data.settings.permPool || {})[code]; return (p && p.length ? p : defaultPool(code)).filter(function (id) { return !!agentById(id); }); }
function autoPlan() { var all = data.agents, sk = data.settings.autoSkip || []; data.agents = countAgents().filter(function (a) { return sk.indexOf(a.id) < 0; }); try { return autoPlan0.apply(this, arguments); } finally { data.agents = all; } }
function autoPlan0(from, to, opts) {
  from = weekStart(from); to = addDays(weekStart(to), 6);
  var notes = [], filled = 0, mine = {}, rest = data.settings.restCode, fc = fridayCode();
  var S1 = mainShift(), S3 = shift3Code(), perms = weekPermCodes(), skip = data.settings.skipDays || [];
  var ms = data.settings.minStaff || {}, mc = data.settings.minCode || {};
  var minThu = +(ms['4'] || 0), minSat = +(ms['6'] || 0), minThuS1 = +((mc['4'] || {})[S1] || 0), AR = autoRules(), noFri = data.settings.noFri || [], noS3 = data.settings.noS3 || [], wkPref = data.settings.wkPref || {};
  // nombre de cases d'un code pour un agent sur le mois (du 25 au 25) du jour d
  // semaines de permanence de l'agent dans le même mois (une semaine compte dans le mois de son dimanche)
  function permWeeksInMonth(a, ws) { var pf = key(monthPeriod(ws).from), n = 0, r = R(a); for (var w = addDays(ws, -35); w <= addDays(ws, 35); w = addDays(w, 7)) { if (key(w) === key(ws) || key(monthPeriod(w).from) !== pf) continue; for (var i = 0; i < 7; i++) if (perms.indexOf(r[key(addDays(w, i))]) >= 0) { n++; break; } } return n; }
  function monthCount(a, d, code) { var p = monthPeriod(d), r = data.days[a.id] || {}, n = 0; daysOf(addDays(p.from, 1), p.to).forEach(function (x) { if (r[key(x)] === code) n++; }); return n; }
  // filtre « souple » : appliqué seulement s'il reste quelqu'un, sinon on le note
  function soft(l, f, msg) { var k = l.filter(f); if (k.length) return k; if (msg && l.length) notes.push(msg); return l; }
  function R(a) { return data.days[a.id] || (data.days[a.id] = {}); }
  function tp(v) { var ci = v ? codeInfo(v) : null; return ci ? ci.type : ''; }
  function isRestV(v) { var t = tp(v); return t === 'repos' || t === 'conge' || t === 'recup'; }
  function isDayV(v) { return tp(v) === 'travail' || (!!fc && v === fc); }
  function put(a, d, v) { var r = R(a), k = key(d); if (r[k] || !v || isLocked(k)) return false; r[k] = v; mine[a.id + '|' + k] = true; filled++; return true; }
  if (!S1 || !rest) return { filled: 0, notes: ['Codes de travail ou de repos introuvables dans la légende.'], from: from, to: to };
  var pools = {}; perms.forEach(function (pc) { pools[pc] = (opts.pools && opts.pools[pc]) || poolFor(pc); });
  // 0. refaire la période : on efface tout sauf les congés
  if (opts.replace) data.agents.forEach(function (a) { var r = R(a); daysOf(from, to).forEach(function (d) { var k = key(d); if (r[k] && tp(r[k]) !== 'conge' && !isLocked(k)) delete r[k]; }); });
  // historique (pour faire tourner les tâches équitablement)
  var splitDay = {}, splitN = {}, hist = { perm: {}, vend: {}, s3: {}, thu: {} }, hFrom = key(addDays(from, -84)), fk = key(from);
  data.agents.forEach(function (a) {
    var r = data.days[a.id] || {};
    for (var k in r) {
      if (k >= fk) continue;
      var v = r[k];
      if (perms.indexOf(v) >= 0) { hist.perm[v] = hist.perm[v] || {}; if (!hist.perm[v][a.id] || hist.perm[v][a.id] < k) hist.perm[v][a.id] = k; }
      if (fc && v === fc && (!hist.vend[a.id] || hist.vend[a.id] < k)) hist.vend[a.id] = k;
      if (k >= hFrom) {
        if (v === S3) hist.s3[a.id] = (hist.s3[a.id] || 0) + 1;
        if (fromKey(k).getDay() === 4 && isRestV(v)) hist.thu[a.id] = (hist.thu[a.id] || 0) + 1;
      }
    }
  });
  var order = function (a) { return data.agents.indexOf(a); };
  // permanence terminée la veille de la période : un jour de weekend le premier dimanche
  if (AR.restAfterPerm) data.agents.forEach(function (a) { var pv = (data.days[a.id] || {})[key(addDays(from, -1))]; if (pv && perms.indexOf(pv) >= 0) put(a, from, rest); });
  var weeks = []; for (var w0 = from; w0 <= to; w0 = addDays(w0, 7)) weeks.push(w0);
  var permOf = {};
  // 1. permanences à la semaine (du dimanche au samedi), puis un jour de weekend le dimanche suivant
  weeks.forEach(function (ws) {
    var wk = key(ws); permOf[wk] = permOf[wk] || {};
    var wd = []; for (var i = 0; i < 7; i++) wd.push(addDays(ws, i));
    perms.forEach(function (pc) {
      var have = {}, cov = [];
      wd.forEach(function (d, i) { cov[i] = false; data.agents.forEach(function (a) { if ((data.days[a.id] || {})[key(d)] === pc) { have[a.id] = (have[a.id] || 0) + 1; cov[i] = true; } }); });
      var nCov = 0; cov.forEach(function (c) { if (c) nCov++; });
      var chosen = null, best = 0;
      for (var id in have) if (have[id] > best) { best = have[id]; chosen = id; }
      if (nCov === 7) { if (chosen) permOf[wk][chosen] = pc; return; }
      if (!chosen) {
        var prev = permOf[key(addDays(ws, -7))] || {};
        var cand = pools[pc].map(agentById).filter(function (a) {
          if (!a) return false;
          if (permOf[wk][a.id] || (AR.noBackToBack && prev[a.id])) return false;
          var r = data.days[a.id] || {}, pv = r[key(addDays(ws, -1))];
          if (AR.noBackToBack && pv && perms.indexOf(pv) >= 0) return false;
          for (var i = 0; i < 7; i++) { var v = r[key(wd[i])]; if (v && v !== pc) return false; }
          return true;
        });
        if (AR.onePermMonth) cand = soft(cand, function (a) { return permWeeksInMonth(a, ws) === 0; }, '');
        var ord = AR.permRotation ? permOrderFor(pc, pools[pc]) : null, hp = hist.perm[pc] || {}, lastId = null;
        if (ord) ord.forEach(function (id) { if (hp[id] && (!lastId || hp[id] > hp[lastId])) lastId = id; });
        var rot = function (a) { var i = ord.indexOf(a.id), n = ord.length, p = lastId ? ord.indexOf(lastId) : -1; return i < 0 ? 999 : (i - p - 1 + n) % n; };
        cand.sort(function (x, y) { if (ord) { var dr = rot(x) - rot(y); if (dr) return dr; } var lx = hp[x.id] || '', ly = hp[y.id] || ''; return lx < ly ? -1 : lx > ly ? 1 : order(x) - order(y); });
        chosen = cand.length ? cand[0].id : null;
      }
      if (!chosen) { notes.push('Semaine du ' + fr(ws) + ' : personne de disponible pour la ' + pc + '.'); return; }
      var ag = agentById(chosen); permOf[wk][chosen] = pc;
      wd.forEach(function (d, i) { if (!cov[i]) put(ag, d, pc); });
      hist.perm[pc] = hist.perm[pc] || {}; hist.perm[pc][chosen] = key(wd[6]);
      if (AR.restAfterPerm) put(ag, addDays(ws, 7), rest);
    });
  });
  // 2. semaine par semaine : vendredi, weekends, shifts
  var lastS3 = null, lastS3s = [];
  weeks.forEach(function (ws, wi) {
    var wk = key(ws), pw = permOf[wk] || {}, nextPw = permOf[key(addDays(ws, 7))] || {};
    var D = []; for (var i = 0; i < 7; i++) D.push(addDays(ws, i));
    var thu = D[4], fri = D[5], sat = D[6], vend = {};
    var regs = data.agents.filter(function (a) { return !pw[a.id]; });
    // 2a. vendredi : un agent de chaque équipe (weekend samedi + dimanche)
    if (fc && AR.friday) teams().forEach(function (t) {
      var has = regs.filter(function (a) { return a.team === t && R(a)[key(fri)] === fc; });
      if (has.length) { has.forEach(function (a) { vend[a.id] = true; }); return; }
      var ok = function (a, strict) {
        var r = R(a); if (a.team !== t || r[key(fri)] || nextPw[a.id] || noFri.indexOf(a.id) >= 0) return false;
        if (r[key(sat)] && !isRestV(r[key(sat)])) return false;
        var sn = r[key(addDays(sat, 1))]; if (strict && sn && !isRestV(sn)) return false;
        return true;
      };
      var cand = regs.filter(function (a) { return ok(a, true); });
      if (!cand.length) cand = regs.filter(function (a) { return ok(a, false); }); // dimanche suivant déjà rempli : tant pis pour ce dimanche
      cand.sort(function (x, y) { var lx = hist.vend[x.id] || '', ly = hist.vend[y.id] || ''; return lx < ly ? -1 : lx > ly ? 1 : order(x) - order(y); });
      // pas deux débutants ensemble le même vendredi
      var deb = false; for (var vid in vend) { var va = agentById(vid); if (va && va.level === 'debutant') deb = true; }
      if (deb && AR.fridayNoTwoBeginners) { var nd = cand.filter(function (a) { return a.level !== 'debutant'; }); if (nd.length) cand = nd; }
      // jours de suite : l'agent du vendredi travaille du dimanche au vendredi, donc on évite celui qui a travaillé le samedi d'avant
      if (AR.maxConsec && autoParam('maxConsec') < 7) cand = soft(cand, function (a) { var pv = R(a)[key(addDays(D[0], -1))]; return !(tp(pv) === 'travail' || (!!fc && pv === fc)); }, '');
      if (AR.permRestMonth) cand = soft(cand, function (a) { var mp = monthPeriod(fri), hasP = false; daysOf(mp.from, mp.to).forEach(function (x) { if (perms.indexOf(R(a)[key(x)]) >= 0) hasP = true; }); return !(hasP && monthCount(a, fri, fc) >= 1); }, '');
      if (AR.fridayMax) cand = soft(cand, function (a) { return monthCount(a, fri, fc) < autoParam('fridayMax'); }, 'Vendredi ' + fr(fri) + ' : tous les agents de l\'' + t.replace(/^Équipe/, 'équipe') + ' ont déjà ' + autoParam('fridayMax') + ' vendredi(s) ce mois-ci.');
      if (AR.fridayExpert) { var hasX = false; for (var xid in vend) { var xa = agentById(xid); if (xa && xa.level === 'expert') hasX = true; } var tl0 = teams(); if (!hasX && tl0.indexOf(t) === tl0.length - 1) { var ex = cand.filter(function (a) { return a.level === 'expert'; }); if (ex.length) cand = ex; } }
      if (!cand.length) { notes.push('Vendredi ' + fr(fri) + ' : personne de disponible dans l\'' + t.replace(/^Équipe/, 'équipe') + '.'); return; }
      var a = cand[0]; vend[a.id] = true; hist.vend[a.id] = key(fri);
      put(a, fri, fc); if (AR.fridayWeekend) { put(a, sat, rest); put(a, addDays(sat, 1), rest); }
    });
    // 2b. weekend de 2 jours qui se suivent : vendredi + samedi, ou jeudi + vendredi pour renforcer le samedi
    var others = regs.filter(function (a) { return !vend[a.id]; }), choice = {};
    function can(a, d) { var v = R(a)[key(d)]; return !v || isRestV(v); }
    others.forEach(function (a) {
      var r = R(a);
      if ((isRestV(r[key(fri)]) && isRestV(r[key(sat)])) || (isRestV(r[key(thu)]) && isRestV(r[key(fri)]))) { choice[a.id] = ''; return; }
      choice[a.id] = (can(a, fri) && can(a, sat)) ? 'A' : ((can(a, thu) && can(a, fri)) ? 'B' : '');
      if (AR.wkPref && wkPref[a.id] === 'B' && can(a, thu) && can(a, fri)) choice[a.id] = 'B';
    });
    function works(a, d) {
      var v = R(a)[key(d)]; if (v) return isDayV(v);
      if (pw[a.id]) return false;
      var ch = choice[a.id] || '';
      if (ch === 'A' && (d === fri || d === sat)) return false;
      if (ch === 'B' && (d === thu || d === fri)) return false;
      if (ch === 'S' && (d === fri || d === splitDay[a.id])) return false;
      if (!vend[a.id] && d === fri) return false;
      return true;
    }
    function staff(d) { var n = 0; data.agents.forEach(function (a) { if (works(a, d)) n++; }); return n; }
    var gapN = AR.minGap ? autoParam('minGap') : 0;
    var gapBefore = function (a, d) { var n = 0, x = addDays(d, -1); while (n < 30 && !isRestV(R(a)[key(x)])) { n++; x = addDays(x, -1); } return n; };
    var bc = others.filter(function (a) { return choice[a.id] === 'A' && can(a, thu) && (!gapN || gapBefore(a, thu) >= gapN) && !(AR.wkPref && wkPref[a.id] === 'A'); });
    var lastB = function (a) { if (!AR.alternateWeekend) return 0; var r = R(a); return isRestV(r[key(addDays(thu, -7))]) && isRestV(r[key(addDays(fri, -7))]) && !isRestV(r[key(addDays(sat, -7))]) ? 1 : 0; };
    bc.sort(function (x, y) { var dl = lastB(x) - lastB(y); if (dl) return dl; var dx = (hist.thu[x.id] || 0) - (hist.thu[y.id] || 0); return dx || ((order(x) + wi * 3) % data.agents.length) - ((order(y) + wi * 3) % data.agents.length); });
    var needS3 = S3 && skip.indexOf(4) < 0 ? 1 : 0;
    // niveaux : on répartit experts / moyens / débutants entre le jeudi et le samedi
    function lvCount(d) { var c = {}; data.agents.forEach(function (a) { if (a.level && works(a, d)) c[a.level] = (c[a.level] || 0) + 1; }); return c; }
    var totLv = {}; others.forEach(function (a) { if (a.level) totLv[a.level] = (totLv[a.level] || 0) + 1; });
    while (AR.thuFriWeekend && bc.length && staff(sat) < minSat) {
      var th = staff(thu);
      if (th - 1 < minThu || th - 1 - needS3 < minThuS1) break;
      var sL = lvCount(sat), tL = lvCount(thu), bi = 0, bs = 1e9;
      bc.forEach(function (a, i) {
        var l = AR.balanceLevels ? (a.level || '') : '', sc = l ? (sL[l] || 0) / (totLv[l] || 1) : 0.5;
        if (l && (tL[l] || 0) <= 1 && (totLv[l] || 0) >= 2) sc += 10; // garder au moins un agent de ce niveau le jeudi
        sc += i * 0.001;
        if (sc < bs) { bs = sc; bi = i; }
      });
      var mv = bc.splice(bi, 1)[0]; choice[mv.id] = 'B'; hist.thu[mv.id] = (hist.thu[mv.id] || 0) + 1;
    }
    // urgence : le samedi reste sous le minimum -> weekend séparé (vendredi + un jour du dimanche au mercredi), très limité
    if (AR.splitWeekend && minSat) {
      var mk = key(monthPeriod(thu).from), smax = autoParam('splitMax'), guardS = 0;
      while (staff(sat) < minSat && guardS++ < 10) {
        var best = null, bestDay = null, bestSc = -1e9;
        others.forEach(function (a) {
          if (choice[a.id] !== 'A' || (splitN[a.id + '|' + mk] || 0) >= smax) return;
          if (AR.wkPref && wkPref[a.id] === 'A') return;
          if (!can(a, sat) || R(a)[key(sat)]) return;
          for (var di = 0; di < 4; di++) {
            var dd = D[di], st = staff(dd), mn = +(ms[String(dd.getDay())] || 0);
            if (R(a)[key(dd)] || !works(a, dd) || st - 1 < mn) continue;
            if (di === 0 && isRestV(R(a)[key(addDays(dd, -1))])) continue;   // pas collé au weekend d'avant
            if (gapN && (gapBefore(a, dd) < gapN || 4 - di < gapN)) continue;   // weekends bien espacés
            var sc = st - mn - (splitN[a.id + '|' + mk] || 0) * 100;
            if (sc > bestSc) { bestSc = sc; best = a; bestDay = dd; }
          }
        });
        if (!best) break;
        choice[best.id] = 'S'; splitDay[best.id] = bestDay; splitN[best.id + '|' + mk] = (splitN[best.id + '|' + mk] || 0) + 1;
        notes.push('Weekend séparé (urgence, minimum du samedi ' + fr(sat) + ') : ' + best.name + ' — vendredi ' + fr(fri) + ' + ' + longFr(bestDay) + '.');
      }
    }
    others.forEach(function (a) {
      var ch = choice[a.id];
      if (ch === 'A') { put(a, fri, rest); put(a, sat, rest); }
      else if (ch === 'B') { put(a, thu, rest); put(a, fri, rest); }
      else if (ch === 'S') { put(a, fri, rest); put(a, splitDay[a.id], rest); }
      else put(a, fri, rest);
    });
    regs.forEach(function (a) { D.forEach(function (d) { put(a, d, S1); }); });
    // 2c. Shift 3 : un agent chaque jour (sauf jours sans contrôle), de préférence le même que la veille
    if (S3 && AR.s3Daily) D.forEach(function (d) {
      if (skip.indexOf(d.getDay()) >= 0) return;
      var k = key(d), have = [], want = Math.max(1, Math.round(autoParam('s3Count')) || 1), prevS3 = lastS3s;
      data.agents.forEach(function (a) { if (R(a)[k] === S3) { have.push(a.id); lastS3 = a.id; } });
      lastS3s = have.slice();
      for (var n3 = have.length; n3 < want; n3++) {
      var cand = data.agents.filter(function (a) { return !isSep(a) && R(a)[k] === S1 && mine[a.id + '|' + k] && noS3.indexOf(a.id) < 0; });
      if (!cand.length) { if (data.agents.some(function (a) { return mine[a.id + '|' + k]; })) notes.push(longFr(d) + ' : ' + (n3 ? 'seulement ' + n3 + ' agent(s)' : 'personne de disponible') + ' pour le ' + S3 + '.'); break; }
      if (AR.s3NoBeginner) cand = soft(cand, function (a) { return a.level !== 'debutant'; }, longFr(d) + ' : ' + S3 + ' donné à un débutant (personne d\'autre de disponible).');
      if (AR.s3NearPerm) cand = soft(cand, function (a) { var r = R(a), nx = r[key(addDays(d, 1))], pv = r[key(addDays(d, -1))]; return !(nx && perms.indexOf(nx) >= 0) && !(pv && perms.indexOf(pv) >= 0); }, '');
      if (lastS3s.length && lastS3s.every(function (id) { var x = agentById(id); return x && x.level === 'debutant'; })) cand = soft(cand, function (a) { return a.level !== 'debutant'; }, '');
      if (AR.s3Max) cand = soft(cand, function (a) { return monthCount(a, d, S3) < autoParam('s3Max'); }, longFr(d) + ' : tous les agents disponibles ont déjà ' + autoParam('s3Max') + ' jours de ' + S3 + ' ce mois-ci.');
      cand.sort(function (x, y) { var mx3 = monthCount(x, d, S3) - monthCount(y, d, S3); if (mx3) return mx3; if (AR.s3SameAsYesterday) { var px = prevS3.indexOf(x.id) >= 0, py = prevS3.indexOf(y.id) >= 0; if (px !== py) return px ? -1 : 1; } return ((hist.s3[x.id] || 0) - (hist.s3[y.id] || 0)) || order(x) - order(y); });
      var a = cand[0]; R(a)[k] = S3; hist.s3[a.id] = (hist.s3[a.id] || 0) + 1; lastS3 = a.id; lastS3s.push(a.id);
      }
    });
  });
  var pr = AR.permRestMonth ? applyPermRest(from, to, mine, false) : { notes: [], changed: 0 };
  if (AR.restMonthAll) { var pa = applyRestAll(from, to, mine); pr.notes = pr.notes.concat(pa.notes); }
  if (AR.maxConsec) maxConsecPass();
  if (AR.maxRestRun) maxRestPass();
  if (AR.weeklyRestCheck) weeklyRestCheck();
  // jamais plus de N jours de weekend de suite (congés et récupérations à part) : on redonne du Shift 1 à la fin du repos
  function maxRestPass() {
    var N = autoParam('maxRestRun'); if (!N || N < 1) return;
    var all = daysOf(addDays(from, -7), addDays(to, 7));
    data.agents.forEach(function (a) {
      var r = R(a), i = 0;
      while (i < all.length) {
        if (r[key(all[i])] !== rest) { i++; continue; }
        var j = i; while (j + 1 < all.length && r[key(all[j + 1])] === rest) j++;
        var len = j - i + 1;
        for (var p = j; len > N && p >= i; p--) { var dp = all[p], kp = key(dp); if (mine[a.id + '|' + kp] && !isLocked(kp) && dp >= from && dp <= to && dp.getDay() !== 5) { r[kp] = S1; len--; } }
        if (len > N) notes.push(a.name + ' : ' + len + ' jours de weekend de suite à partir du ' + fr(all[i]) + ' (maximum ' + N + ').');
        i = j + 1;
      }
    });
  }
  // contrôle : au moins 2 jours de weekend par semaine (hors semaine de permanence et congés)
  function weeklyRestCheck() {
    weeks.forEach(function (ws) {
      var pw = permOf[key(ws)] || {};
      data.agents.forEach(function (a) {
        if (pw[a.id]) return;
        var r = R(a), n = 0, cg = false, empty = false, pv = r[key(addDays(ws, -1))];
        if (pv && perms.indexOf(pv) >= 0) return;                 // semaine qui suit la permanence
        if (AR.permRestMonth) { var mp = monthPeriod(addDays(ws, 3)), hasP = false; daysOf(mp.from, mp.to).forEach(function (d) { if (perms.indexOf(r[key(d)]) >= 0) hasP = true; }); if (hasP) return; } // agent de permanence ce mois-ci : la règle des jours de weekend garantis décide
        for (var f = 0; f < 7; f++) if (fc && r[key(addDays(ws, f))] === fc) return; // agent du vendredi (weekend samedi + dimanche, à cheval sur 2 semaines)
        for (var i = 0; i < 7; i++) { var v = r[key(addDays(ws, i))], t = tp(v); if (!v) empty = true; if (t === 'conge' || t === 'recup') cg = true; if (isRestV(v)) n++; if (perms.indexOf(v) >= 0) cg = true; }
        if (!cg && !empty && n < 2) notes.push(a.name + ' : ' + n + ' jour(s) de weekend la semaine du ' + fr(ws) + ' (2 attendus).');
      });
    });
  }
  // jamais plus de N jours de travail de suite : on ajoute un jour de weekend collé au weekend le plus proche
  function maxConsecPass() {
    var N = autoParam('maxConsec'); if (!N || N < 1) return;
    var isW = function (v) { return tp(v) === 'travail' || (!!fc && v === fc); };
    var all = daysOf(addDays(from, -14), addDays(to, 7));
    function staffOn(d) { var n = 0; data.agents.forEach(function (a) { if (isDayV((data.days[a.id] || {})[key(d)])) n++; }); return n; }
    data.agents.forEach(function (a) {
      var r = R(a), i = 0;
      while (i < all.length) {
        if (!isW(r[key(all[i])])) { i++; continue; }
        var j = i; while (j + 1 < all.length && isW(r[key(all[j + 1])])) j++;
        var len = j - i + 1;
        if (len > N) {
          // jours possibles : ceux que le planning auto vient de mettre en Shift 1, sans passer sous le minimum du jour
          var cut = -1, cands = [];
          for (var p = i; p <= j; p++) { var dp = all[p], kp = key(dp); if (r[kp] === S1 && mine[a.id + '|' + kp] && !isLocked(kp) && dp >= from && dp <= to && staffOn(dp) - 1 >= +(ms[String(dp.getDay())] || 0) && (!AR.regularWeekend || dp.getDay() === 4 || dp.getDay() === 6)) cands.push(p); }
          // on coupe le plus tard possible sans dépasser N jours avant la coupure, en collant au weekend si on peut
          if (AR.restGlued) { if (cands.indexOf(j) >= 0 && j - i <= N) cut = j; else if (cands.indexOf(i) >= 0 && j - i <= N) cut = i; }
          if (cut < 0) cands.forEach(function (p) { if (p - i <= N && (j - p) >= 0 && (cut < 0 || p > cut)) cut = p; });
          if (cut < 0) { notes.push(a.name + ' : ' + len + ' jours de travail de suite à partir du ' + fr(all[i]) + ' (maximum ' + N + ').'); i = j + 1; continue; }
          r[key(all[cut])] = rest; i = cut + 1; continue;
        }
        i = j + 1;
      }
    });
  }
  return { filled: filled, notes: notes.concat(pr.notes), from: from, to: to, permRest: pr.changed };
}
var AUTO_RULES = [
  ['sec', 'Permanences', 'À la semaine, du dimanche au samedi, chacun son tour.', '&#9790;'],
  ['restAfterPerm', 'Repos après la permanence', 'Un jour de weekend le dimanche qui suit la semaine de permanence.'],
  ['permRotation', 'Rotation dans l\'ordre', 'Les permanences tournent dans l\'ordre de la liste « Rotation des permanences » : après le dernier de la liste, on recommence au premier. Un agent pas disponible (congé…) laisse passer son tour au suivant.'],
  ['onePermMonth', 'Une seule permanence par mois', 'Un agent ne fait pas deux semaines de permanence dans le même mois (du 26 au 25). Une semaine compte dans le mois de son dimanche. Si tous les agents de la liste en ont déjà une, une 2e est donnée et signalée.'],
  ['noBackToBack', 'Jamais deux semaines de suite', 'Le même agent ne fait pas deux semaines de permanence l\'une après l\'autre.'],
  ['permRestMonth', 'Weekends de l\'agent de permanence', 'Un agent qui travaille en permanence a droit à ce nombre de jours de weekend par mois.'],
  ['sec', 'Vendredi', 'Le vendredi, une petite équipe travaille avec le code du vendredi.', '&#9733;'],
  ['friday', 'Un agent de chaque équipe', 'Chaque vendredi, un agent TKT et un agent CC (code du vendredi).'],
  ['fridayWeekend', 'Weekend après le vendredi', 'L\'agent du vendredi a son weekend le samedi et le dimanche.'],
  ['fridayNoTwoBeginners', 'Pas deux débutants ensemble', 'Jamais deux agents « en formation » (F) le même vendredi.'],
  ['fridayExpert', 'Un expert le vendredi', 'Au moins un agent R (expert) parmi les agents du vendredi, si possible.'],
  ['fridayMax', 'Vendredis partagés', 'Nombre maximum de vendredis travaillés par agent et par mois.', 'fridayMax', 'vendredi(s) par mois au maximum'],
  ['sec', 'Weekends et repos', 'Weekend régulier : jeudi + vendredi, ou vendredi + samedi.', '&#9749;'],
  ['minGap', 'Weekends bien espacés', 'Nombre minimum de jours de travail entre deux weekends (la semaine de permanence compte comme du travail).', 'minGap', 'jours de travail au minimum entre deux weekends'],
  ['regularWeekend', 'Weekend régulier', 'Les jours de weekend sont toujours le jeudi + vendredi ou le vendredi + samedi. Seules exceptions : le dimanche après une semaine de permanence, le samedi + dimanche de l\'agent du vendredi, et le weekend séparé en cas d\'urgence (si ces règles sont cochées). Les jours de weekend ajoutés par les autres règles sont mis le jeudi ou le samedi.'],
  ['thuFriWeekend', 'Weekends jeudi + vendredi', 'Au lieu de vendredi + samedi, quand il faut plus de monde le samedi.'],
  ['balanceLevels', 'Mélanger les niveaux', 'Répartir les niveaux R / C / F entre le jeudi et le samedi.'],
  ['wkPref', 'Weekend choisi par agent', 'Respecter la colonne « Weekend » du tableau des agents (vendredi + samedi ou jeudi + vendredi).'],
  ['splitWeekend', 'Weekend séparé en cas d\'urgence', 'Seulement si le minimum du samedi ne peut pas être atteint autrement : un agent garde son vendredi et prend son 2e jour de weekend un autre jour de la semaine (le jour où il y a le plus de monde). Au plus ce nombre de fois par agent et par mois.', 'splitMax', 'fois par agent et par mois au maximum'],
  ['alternateWeekend', 'Alterner les weekends', 'Un agent qui a eu jeudi + vendredi la semaine d\'avant a de préférence vendredi + samedi cette semaine (et inversement).'],
  ['restMonthAll', 'Jours de weekend par mois pour tous', 'Même nombre de jours de weekend par mois pour les agents qui ne font pas de permanence ce mois-là.', 'restMonth', 'jours de weekend par mois'],
  ['maxRestRun', 'Pas trop de repos de suite', 'Nombre maximum de jours de weekend de suite (les congés et récupérations ne comptent pas).', 'maxRestRun', 'jours de weekend de suite au maximum'],
  ['restGlued', 'Repos collés au weekend', 'Un jour de weekend ajouté (trop de jours de travail de suite) est mis juste avant ou après un weekend, jamais seul au milieu de la semaine si possible.'],
  ['weeklyRestCheck', 'Contrôle : 2 jours de weekend par semaine', 'Signale dans « À vérifier » un agent qui a moins de 2 jours de weekend dans une semaine (hors semaine de permanence et congés).'],
  ['maxConsec', 'Pas trop de jours de suite', 'Nombre maximum de jours de travail de suite (Shift 1, Shift 3, vendredi). Au-delà, un jour de weekend est ajouté.', 'maxConsec', 'jours de travail de suite au maximum'],
  ['sec', 'Shift 3', 'Le service du soir.', '&#9681;'],
  ['s3Daily', 'Shift 3 chaque jour', 'Ce nombre d\'agents en Shift 3 tous les jours (sauf les jours sans contrôle), pour renforcer la fin d\'après-midi (17h à 19h).', 's3Count', 'agent(s) en Shift 3 par jour'],
  ['s3SameAsYesterday', 'Même agent plusieurs jours', 'De préférence le même agent en Shift 3 que la veille (série de jours).'],
  ['s3Max', 'Shift 3 partagés', 'Nombre maximum de jours de Shift 3 par agent et par mois.', 's3Max', 'jours de Shift 3 par mois au maximum'],
  ['s3NearPerm', 'Pas de Shift 3 autour d\'une permanence', 'Pas de Shift 3 la veille d\'une semaine de permanence ni le lendemain.'],
  ['s3NoBeginner', 'Pas de débutant en Shift 3', 'Les agents F (en formation) ne font pas le Shift 3.']
];
var AUTO_OFF = { s3NoBeginner: true, restMonthAll: true };
var AUTO_PARAMS = { maxConsec: 6, fridayMax: 2, s3Max: 8, maxRestRun: 3, restMonth: 9, splitMax: 1, minGap: 4, s3Count: 1 };
function autoParam(n) { var p = (data.settings.autoParams || {})[n]; return p == null || p === '' || isNaN(+p) ? AUTO_PARAMS[n] : +p; }
function permOrderFor(pc, pool) {
  var o = ((data.settings.permOrder || {})[pc] || []).filter(function (id) { return pool.indexOf(id) >= 0; });
  pool.forEach(function (id) { if (o.indexOf(id) < 0) o.push(id); });
  return o;
}
function ruleHidden(id) { return (data.settings.autoHidden || []).indexOf(id) >= 0; }
function autoRules() {
  var r = data.settings.autoRules || {}, o = {};
  AUTO_RULES.forEach(function (x) { if (x[0] !== 'sec') o[x[0]] = ruleHidden(x[0]) ? false : r[x[0]] == null ? !AUTO_OFF[x[0]] : r[x[0]] !== false; });
  return o;
}
function permRestTarget() { var n = data.settings.permRest; return (n == null || n === '') ? 6 : +n; }
var applyPermRest = withoutSep(applyPermRest0);
var applyRestAll = withoutSep(function (from, to, mine) { return applyPermRest0(from, to, mine, false, true); });
function applyPermRest0(from, to, mine, dry, allMode) {
  var target = allMode ? autoParam('restMonth') : permRestTarget(), rest = data.settings.restCode, S1 = mainShift(), perms = weekPermCodes(), out = { changed: 0, notes: [] };
  if (!target || !S1 || !rest) return out;
  var ms = data.settings.minStaff || {};
  function tp(v) { var ci = v ? codeInfo(v) : null; return ci ? ci.type : ''; }
  function isRestV(v) { var t = tp(v); return t === 'repos' || t === 'conge' || t === 'recup'; }
  function staff(d) { var n = 0; data.agents.forEach(function (a) { if (isDayWork((data.days[a.id] || {})[key(d)])) n++; }); return n; }
  if (!data.okIsolated) data.okIsolated = {};
  for (var p = monthPeriod(from); p.from <= to; p = monthPeriod(addDays(p.to, 1))) {
    var days = daysOf(p.from, p.to), lbl = periodLabel(p.from, p.to);
    data.agents.forEach(function (a) {
      var r = data.days[a.id] || {}, np = 0, nr = 0, nc = 0, ne = 0;
      days.forEach(function (d) { var v = r[key(d)]; if (!v) ne++; if (perms.indexOf(v) >= 0) np++; if (v === rest) nr++; if (tp(v) === 'conge') nc++; });
      if ((allMode ? np >= 3 : np < 3) || ne) return;   // agents de permanence (ou, pour « tous », les autres) ; mois pas encore rempli
      if (!dry && mine && !days.some(function (d) { return mine[a.id + '|' + key(d)]; })) return; // mois non touché par ce planning auto
      if (nc) { if (dry) out.notes.push(a.name + ' : congé du ' + lbl + ', règle des ' + target + ' jours de weekend non vérifiée'); return; }
      if (dry) { if (nr !== target) out.notes.push(a.name + ' : ' + nr + ' jours de weekend du ' + lbl + ' (' + target + ' pour les agents de permanence)'); return; }
      var editable = function (d) { return d >= from && d <= to && !isLocked(key(d)) && (!mine || mine[a.id + '|' + key(d)]); };
      var postPerm = function (d) { return perms.indexOf(r[key(addDays(d, -1))]) >= 0; };
      if (nr > target) {
        // on redonne du travail en gardant le vendredi et le dimanche après la permanence
        var prio = function (d) { var fri = isRestV(r[key(addDays(d, d.getDay() === 6 ? -1 : 1))]); return d.getDay() === 6 && fri ? 0 : (d.getDay() === 4 && fri ? 1 : 2); };
        var cand = days.filter(function (d) { return r[key(d)] === rest && d.getDay() !== 5 && !postPerm(d) && editable(d); });
        cand.sort(function (x, y) { return (prio(x) - prio(y)) || (staff(x) - staff(y)) || (x - y); });
        while (nr > target && cand.length) { var d1 = cand.shift(); r[key(d1)] = S1; nr--; out.changed++; }
      } else if (nr < target) {
        // on ajoute un jour de weekend collé à un weekend existant (jamais séparé), sans passer sous les minimums
        var cand2 = days.filter(function (d) {
          var k = key(d); if (r[k] !== S1 || !editable(d) || d.getDay() === 4) return false;
          if (autoRules().regularWeekend && d.getDay() !== 6) return false;   // weekend régulier : jeudi + vendredi ou vendredi + samedi
          if (postPerm(addDays(d, -1))) return false;   // après la permanence : un seul jour de weekend
          if (perms.indexOf(r[key(addDays(d, 1))]) >= 0) return false; // la veille d'une permanence
          return r[key(addDays(d, -1))] === rest || r[key(addDays(d, 1))] === rest;
        });
        cand2.sort(function (x, y) { return (staff(y) - (+(ms[String(y.getDay())] || 0))) - (staff(x) - (+(ms[String(x.getDay())] || 0))) || (x - y); });
        while (nr < target && cand2.length) { var d2 = cand2.shift(); if (staff(d2) - 1 < +(ms[String(d2.getDay())] || 0)) continue; r[key(d2)] = rest; nr++; out.changed++; }
      }
      days.forEach(function (d) { var k = key(d); if (r[k] === rest && !isRestV(r[key(addDays(d, -1))]) && !isRestV(r[key(addDays(d, 1))])) data.okIsolated[a.id + '|' + k] = true; });
      if (nr !== target) out.notes.push(a.name + ' : ' + nr + ' jours de weekend du ' + lbl + ' (' + target + ' demandés)');
    });
  }
  return out;
}
var planCheck = withoutSep(planCheck0);
function planCheck0(from, to) {
  var out = [], fc = fridayCode(), S1 = mainShift(), S3 = shift3Code(), perms = weekPermCodes();
  var ms = data.settings.minStaff || {}, mc = data.settings.minCode || {}, skip = data.settings.skipDays || [];
  daysOf(from, to).forEach(function (d) {
    var k = key(d), wd = d.getDay(), n = 0, c = {}, empty = 0, byTeam = {};
    data.agents.forEach(function (a) {
      var v = (data.days[a.id] || {})[k];
      if (!v) { empty++; return; }
      c[v] = (c[v] || 0) + 1; if (isDayWork(v)) n++;
      if (fc && v === fc) byTeam[a.team] = (byTeam[a.team] || 0) + 1;
    });
    var lbl = JOURS[wd].charAt(0).toUpperCase() + JOURS[wd].substr(1) + ' ' + fr(d).substr(0, 5);
    if (empty) out.push(lbl + ' : ' + empty + ' case(s) vide(s)');
    if (ms[String(wd)] && n < +ms[String(wd)]) out.push(lbl + ' : ' + n + ' personne(s) en journée (' + ms[String(wd)] + ' demandées)');
    var r = mc[String(wd)] || {}; for (var code in r) if ((c[code] || 0) < r[code]) out.push(lbl + ' : ' + (c[code] || 0) + ' en ' + code + ' (' + r[code] + ' demandés)');
    if (S3 && skip.indexOf(wd) < 0 && !c[S3]) out.push(lbl + ' : personne en ' + S3);
    if (hasLevels() && n >= 3 && !levelCounts(k).expert) out.push(lbl + ' : aucun r\u00e9f\u00e9rent en journ\u00e9e');
    perms.forEach(function (p) { if ((c[p] || 0) !== 1) out.push(lbl + ' : ' + (c[p] || 0) + ' agent(s) en ' + p); });
    if (fc && wd === 5) teams().forEach(function (t) { if ((byTeam[t] || 0) !== 1) out.push(lbl + ' : ' + (byTeam[t] || 0) + ' agent(s) de l\'' + t.replace(/^Équipe/, 'équipe') + ' en ' + fc); });
  });
  perms.forEach(function (pc) {
    data.agents.forEach(function (a) {
      var r = data.days[a.id] || {};
      daysOf(from, to).forEach(function (d) {
        if (r[key(d)] !== pc || r[key(addDays(d, 1))] === pc) return;
        if (r[key(addDays(d, -1))] !== pc || r[key(addDays(d, -2))] !== pc) return; // au moins 3 jours de permanence
        if (r[key(addDays(d, 2))] === pc || r[key(addDays(d, 3))] === pc) return;   // simple échange d'un jour
        var nx = r[key(addDays(d, 1))], ci = nx ? codeInfo(nx) : null;
        if (nx && !(ci && (ci.type === 'repos' || ci.type === 'conge'))) out.push(a.name + ' : pas de jour de weekend le ' + fr(addDays(d, 1)) + ', juste apr\u00e8s la ' + pc);
      });
    });
  });
  return out.concat(applyPermRest(from, to, null, true).notes);
}
  data = D;
  return { autoPlan: autoPlan, planCheck: planCheck, key: key, fromKey: fromKey, addDays: addDays, monthPeriod: monthPeriod, periodLabel: periodLabel, levelInfo: levelInfo };
};
