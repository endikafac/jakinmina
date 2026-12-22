// Vocabulary and syntax difficulty by course: node tools/difficulty.mjs [course ...]
// Proxies (no frequency list needed): mean word length, share of long words (>= 9 letters), words per sentence,
// and the share of word types a course introduces that no lower course had used ("new vocabulary"). Spanish text.
import { loadTexts, COURSES } from "./texts-lib.mjs";
import { words, wordsPerSentence } from "./readability.mjs";
const tok = (s) => (s.toLowerCase().match(/[a-záéíóúüñ]+/g) || []);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
export function textMetrics(t) {
  const w = tok(t.es.text); const len = w.reduce((a, x) => a + x.length, 0) / Math.max(1, w.length);
  return { id: t.id, n: words(t.es.text), sent: wordsPerSentence(t.es.text), wl: len, long: w.filter((x) => x.length >= 9).length / Math.max(1, w.length), types: new Set(w) };
}
export function courseTable(courses = COURSES) {
  const known = new Set(), rows = [];
  for (const c of courses) {
    const T = loadTexts(c), M = T.map(textMetrics);
    const all = new Set(M.flatMap((m) => [...m.types]));
    const fresh = [...all].filter((x) => !known.has(x)).length / all.size;
    rows.push({ c, n: T.length, words: med(M.map((m) => m.n)), sent: +med(M.map((m) => m.sent)).toFixed(1), wl: +(M.reduce((a, m) => a + m.wl, 0) / M.length).toFixed(2), long: +(100 * M.reduce((a, m) => a + m.long, 0) / M.length).toFixed(1), fresh: +(100 * fresh).toFixed(0), types: all.size, M });
    for (const x of all) known.add(x);
  }
  return rows;
}
const z = (v, a) => { const m = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) || 1; return (v - m) / sd; };
export function misfits(row, k = 2) {
  const wl = row.M.map((m) => m.wl), sn = row.M.map((m) => m.sent), lg = row.M.map((m) => m.long);
  return row.M.map((m) => ({ id: m.id, n: m.n, score: +(z(m.wl, wl) + z(m.sent, sn) + z(m.long, lg)).toFixed(1) })).filter((x) => Math.abs(x.score) >= k * 1.7);
}
if (process.argv[1] && process.argv[1].endsWith("difficulty.mjs")) {
  const cs = process.argv.slice(2).length ? process.argv.slice(2) : COURSES;
  console.log("course    n  words sent  wordLen  long%  newVocab%  types");
  for (const r of courseTable(cs)) console.log(`${r.c.padEnd(5)} ${String(r.n).padStart(4)} ${String(r.words).padStart(5)} ${String(r.sent).padStart(5)} ${String(r.wl).padStart(7)} ${String(r.long).padStart(6)} ${String(r.fresh).padStart(9)} ${String(r.types).padStart(6)}`);
}
