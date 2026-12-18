// Readability helpers and report: node tools/readability.mjs [course ...]
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTexts, COURSES } from "./texts-lib.mjs";
import { LEVELS } from "./reading-levels.mjs";
export const words = (s) => s.split(/\s+/).filter(Boolean).length;
export const sentences = (s) => s.split(/(?<=[.!?…])\s+|\n+/).filter((x) => x.trim()).length;
export const wordsPerSentence = (s) => words(s) / Math.max(1, sentences(s));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) * p)]; };
export function report(course) {
  const T = loadTexts(course), L = LEVELS[course];
  const W = T.map((t) => words(t.es.text)), S = T.map((t) => wordsPerSentence(t.es.text));
  const idsOf = (f) => T.filter((t) => f(words(t.es.text), wordsPerSentence(t.es.text))).map((t) => t.id);
  return {
    course, n: T.length, p10: q(W, .1), med: q(W, .5), p90: q(W, .9), sentAvg: +(S.reduce((a, b) => a + b, 0) / S.length).toFixed(1),
    short: idsOf((w) => w < L.words[0]), long: idsOf((w) => w > L.words[1]), sentLong: idsOf((w, s) => s > L.sent),
  };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cs = process.argv.slice(2).length ? process.argv.slice(2) : COURSES;
  console.log("course   n  p10 med p90 sentAvg | too short / too long / long sentences (es)");
  for (const c of cs) { const r = report(c); console.log(`${c.padEnd(5)} ${String(r.n).padStart(4)} ${String(r.p10).padStart(4)} ${String(r.med).padStart(3)} ${String(r.p90).padStart(3)} ${String(r.sentAvg).padStart(6)} | ${r.short.length} / ${r.long.length} / ${r.sentLong.length}`); }
}
