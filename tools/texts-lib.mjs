// Shared validator for the reading-text corpus (<course>/irakurmena/texts-*.js).
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
export const root = path.resolve(import.meta.dirname, "..");
export const COURSES = ["1", "2", "3", "4", "5", "6", "e1", "e2", "e3", "e4", "b1", "b2"];
export function loadTexts(course) {
  const dir = path.join(root, course, "irakurmena");
  const sb = { window: {} }; vm.createContext(sb);
  const manifest = fs.readFileSync(path.join(dir, "texts-manifest.js"), "utf8");
  vm.runInContext(manifest, sb);
  for (const f of sb.window.TEXT_FILES) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sb);
  return sb.window.TEXTS;
}
// Returns a list of problems (empty when the corpus is sound).
export function validateTexts(T) {
  const bad = [];
  const ids = T.map((t) => t.id); if (new Set(ids).size !== ids.length) bad.push("duplicate ids");
  for (const t of T) for (const l of ["eu", "es", "en"]) {
    const x = t[l], ref = t.eu || t.es || t.en;
    if (!x || !x.title || !x.text) { bad.push(`${t.id} missing ${l}`); continue; }
    if (/[—–]/.test(x.title + x.text)) bad.push(`${t.id} dash ${l}`);
    if (x.qs.length !== ref.qs.length) bad.push(`${t.id} ${l} question count`);
    x.qs.forEach((q, i) => {
      if (!q.q || !q.w) bad.push(`${t.id} ${l} q${i} empty`);
      if (!(q.a >= 0 && q.a < q.o.length)) bad.push(`${t.id} ${l} q${i} answer range`);
      if (new Set(q.o).size !== q.o.length) bad.push(`${t.id} ${l} q${i} repeated options`);
    });
  }
  return bad;
}
