// node tools/integrate-texts.mjs 1:e 3:s 4:e ...   (course:fileLetter)
// Validates the new texts-<letter>.js of each course (shape, ids, questions, answers, no em dash, no duplicate titles)
// and appends the file to texts-manifest.js when it is missing.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
let problems = 0;
for (const arg of process.argv.slice(2)) {
  const [c, letter] = arg.split(":");
  const dir = path.join(root, c, "irakurmena");
  const sb = { window: {} }; vm.createContext(sb);
  const files = fs.readdirSync(dir).filter((f) => /^texts-[a-z]{1,2}\.js$/.test(f)).sort();
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sb);
  const T = sb.window.TEXTS, mine = T.filter((t) => t.id.startsWith(letter));
  const bad = [];
  const ids = T.map((t) => t.id); if (new Set(ids).size !== ids.length) bad.push("duplicate ids");
  const titles = T.map((t) => t.es.title); const dups = titles.filter((x, i) => titles.indexOf(x) !== i); if (dups.length) bad.push("duplicate titles " + dups.join("; "));
  const ref = T.find((t) => !t.id.startsWith(letter));
  const nq = ref.eu.qs.length, no = ref.eu.qs[0].o.length;
  for (const t of mine) for (const l of ["eu", "es", "en"]) {
    const x = t[l]; if (!x || !x.title || !x.text) { bad.push(t.id + " missing " + l); continue; }
    if (/[—–]/.test(x.title + x.text)) bad.push(t.id + " em dash " + l);
    if (x.qs.length !== nq) bad.push(`${t.id} ${l} has ${x.qs.length} questions (expected ${nq})`);
    x.qs.forEach((q, i) => { if (q.o.length !== no || !(q.a >= 0 && q.a < no) || !q.w || !q.q) bad.push(`${t.id} ${l} q${i}`); if (new Set(q.o).size !== q.o.length) bad.push(`${t.id} ${l} q${i} repeated options`); if (q.a !== t.eu.qs[i].a) bad.push(`${t.id} ${l} q${i} answer differs`); });
  }
  const w = (s) => s.split(/\s+/).length, avg = (l) => Math.round(mine.reduce((a, t) => a + w(t[l].text), 0) / (mine.length || 1));
  const mf = path.join(dir, "texts-manifest.js"); let m = fs.readFileSync(mf, "utf8");
  if (!m.includes(`"texts-${letter}.js"`)) { m = m.replace(/(TEXT_FILES=\[[^\]]*)\]/, `$1,"texts-${letter}.js"]`); fs.writeFileSync(mf, m); }
  console.log(`${c}: total ${T.length}, new ${mine.length}, eu/es/en words ${avg("eu")}/${avg("es")}/${avg("en")}`, bad.length ? "PROBLEMS: " + bad.slice(0, 6).join(" | ") : "ok");
  problems += bad.length;
}
process.exit(problems ? 1 : 0);
