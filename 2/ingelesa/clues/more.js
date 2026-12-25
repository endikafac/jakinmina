/* Merges the extra clues and sentences of clues/x*.js (window.UNIT_MORE, keyed by the English word of each item) into the base data,
   so each word has many clues and example sentences per level and the game picks a different one every time.
   Runs before the page builds its topics. Duplicates (same English text) are ignored. */
(function () {
  var M = window.UNIT_MORE || {}, U = (window.UNIT_CL = window.UNIT_CL || {}), P = window.PLACES_CL || {};
  Object.keys(M).forEach(function (k) {
    var m = M[k], e = (U[k] = U[k] || {});
    if (P[k] && m.cl) m.cl.forEach(function (a, l) { a.forEach(function (c) { if (!P[k][l].some(function (x) { return x[0] === c[0]; })) P[k][l].push(c); }); });
    if (!P[k] && m.cl) { e.cl = e.cl || [[], [], []]; m.cl.forEach(function (a, l) { a.forEach(function (c) { if (!e.cl[l].some(function (x) { return x[0] === c[0]; })) e.cl[l].push(c); }); }); }
    if (m.s) { e.s = e.s || [[], [], []]; m.s.forEach(function (a, l) { a.forEach(function (t) { if (e.s[l].indexOf(t) < 0) e.s[l].push(t); }); }); }
  });
})();
