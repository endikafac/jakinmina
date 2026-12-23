// Answer-key repairs: sets the index `a` (same in eu, es and en) of listed questions, touching nothing else.
//   node tools/answer-keys.mjs apply          applies FIXES
// Background (2026-12-23): in e3 f1..f15 and 5 aa2..aa7 the marked option was a false one (a script had moved `a` without moving the
// options); the evidence `w` of each question names the true option.
import fs from "node:fs";
import path from "node:path";
import { loadTexts, root } from "./texts-lib.mjs";
const L = ["eu", "es", "en"];
const spec = (course, id, s) => Object.entries(s).map(([qi, a]) => ({ course, id, qi: +qi, a }));
export const FIXES = [
  ...spec("e3", "f1", { 2: 1 }), ...spec("e3", "f2", { 1: 1, 2: 0, 3: 0 }), ...spec("e3", "f3", { 0: 1, 1: 0, 3: 1 }), ...spec("e3", "f4", { 0: 0, 1: 1, 3: 0 }),
  ...spec("e3", "f5", { 1: 0, 2: 1 }), ...spec("e3", "f6", { 0: 1, 2: 0, 3: 1 }), ...spec("e3", "f7", { 0: 0, 1: 0, 3: 1 }), ...spec("e3", "f8", { 1: 1, 2: 0 }),
  ...spec("e3", "f9", { 0: 1, 2: 1, 3: 0 }), ...spec("e3", "f10", { 0: 0, 2: 0, 3: 1 }), ...spec("e3", "f11", { 1: 0, 2: 1 }), ...spec("e3", "f12", { 0: 1, 1: 1, 3: 0 }),
  ...spec("e3", "f13", { 0: 0, 3: 1 }), ...spec("e3", "f14", { 1: 0, 2: 1, 3: 0 }), ...spec("e3", "f15", { 0: 1, 2: 0 }),
  ...spec("5", "aa2", { 0: 0, 1: 1 }), ...spec("5", "aa3", { 0: 1, 2: 0 }), ...spec("5", "aa4", { 0: 0, 2: 1 }), ...spec("5", "aa5", { 0: 1 }),
  ...spec("5", "aa6", { 1: 1, 2: 0 }), ...spec("5", "aa7", { 2: 1 }),
];
export function applyFixes(fixes = FIXES) {
  const byCourse = new Map(); for (const f of fixes) (byCourse.get(f.course) || byCourse.set(f.course, []).get(f.course)).push(f);
  let n = 0;
  for (const [course, list] of byCourse) {
    const dir = path.join(root, course, "irakurmena"), before = loadTexts(course);
    const manifest = fs.readFileSync(path.join(dir, "texts-manifest.js"), "utf8"), files = [...manifest.matchAll(/"(texts-[a-z0-9]+\.js)"/g)].map((m) => m[1]);
    const src = new Map(files.map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
    for (const f of list) {
      const file = files.find((x) => /["']?id["']?:"/.test("") || src.get(x).includes(`"id":"${f.id}",`) || src.get(x).includes(`{id:"${f.id}",`));
      let s = src.get(file), i = Math.max(s.indexOf(`{id:"${f.id}",`), s.indexOf(`"id":"${f.id}",`));
      const nx = [s.indexOf('\n{id:"', i + 5), s.indexOf('\n{"id":"', i + 5)].filter((x) => x >= 0), end = nx.length ? Math.min(...nx) : s.length;
      let block = s.slice(i, end);
      for (const l of L) {
        const q = before.find((t) => t.id === f.id)[l].qs[f.qi], k = block.search(new RegExp(`\\{"?q"?:${JSON.stringify(q.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")},"?o"?:`));
        if (k < 0) throw new Error(`question not found ${course} ${f.id} ${l} q${f.qi}`);
        const e = block.indexOf("],", k), re = /,("?)a\1:(\d)/y; re.lastIndex = e + 1; const m = re.exec(block);
        if (!m) throw new Error(`answer key not found ${f.id} ${l} q${f.qi}`);
        block = block.slice(0, e + 1) + `,${m[1]}a${m[1]}:${f.a}` + block.slice(e + 1 + m[0].length); n++;
      }
      src.set(file, s.slice(0, i) + block + s.slice(end));
    }
    for (const [file, s] of src) fs.writeFileSync(path.join(dir, file), s);
    const after = loadTexts(course);
    for (const t of after) { const b = before.find((x) => x.id === t.id); for (const l of L) t[l].qs.forEach((q, qi) => {
      const fx = list.find((f) => f.id === t.id && f.qi === qi), r = b[l].qs[qi];
      if (q.q !== r.q || q.w !== r.w || JSON.stringify(q.o) !== JSON.stringify(r.o) || q.a !== (fx ? fx.a : r.a)) throw new Error(`unexpected change ${course} ${t.id} ${l} q${qi}`); }); }
  }
  return n;
}
if (process.argv[1] && process.argv[1].endsWith("answer-keys.mjs") && process.argv[2] === "apply") console.log(applyFixes() + " answer keys set");
