// Usage (from the site root): node tools/merge-texts.mjs 1 2 3 4 5 6 e1 e2 e3 e4
// Reads every <year>/irakurmena/texts-<x>.js, validates the texts, rewrites texts-manifest.js
// (file list + AUDIO_BASE of the year's audio repo). Prints problems; exit code 1 if any.
import fs from "fs";
import vm from "vm";
let bad = 0;
for (const y of process.argv.slice(2)) {
  const dir = `${y}/irakurmena`;
  if (!fs.existsSync(dir)) { console.log(y, "missing folder"); bad++; continue; }
  const files = fs.readdirSync(dir).filter((f) => /^texts-[a-z0-9]+\.js$/.test(f) && f !== "texts-manifest.js").sort();
  const sb = { window: {} }; vm.createContext(sb);
  const problems = [];
  for (const f of files) { try { vm.runInContext(fs.readFileSync(`${dir}/${f}`, "utf8"), sb); } catch (e) { problems.push(f + " parse: " + e.message); } }
  const T = sb.window.TEXTS || [], seenId = new Set(), seenTitle = {};
  for (const t of T) {
    if (seenId.has(t.id)) problems.push("dup id " + t.id); seenId.add(t.id);
    const k = (t.en?.title || "").toLowerCase(); if (seenTitle[k]) problems.push(`dup title ${t.id}=${seenTitle[k]}`); seenTitle[k] = t.id;
    for (const l of ["eu", "es", "en"]) {
      const d = t[l]; if (!d || !d.text || d.qs.length < 3 || d.qs.some((q) => q.o.length !== 3 || q.a < 0 || q.a > 2 || !q.w)) problems.push("bad " + t.id + l);
      if (d && /[—–]/.test(JSON.stringify(d))) problems.push("dash " + t.id + l);
    }
    if (t.eu && t.es && t.en && t.eu.qs.some((q, i) => q.a !== t.es.qs[i]?.a || q.a !== t.en.qs[i]?.a)) problems.push("answer mismatch " + t.id);
  }
  fs.writeFileSync(`${dir}/texts-manifest.js`, "window.TEXT_FILES=" + JSON.stringify(files) + ";\n" + `window.AUDIO_BASE="https://endikafac.github.io/jakinmina-audio-${y}/${y}/irakurmena/";\n`);
  console.log(y, T.length, "texts", problems.length ? "PROBLEMS: " + problems.join(", ") : "ok");
  bad += problems.length;
}
process.exit(bad ? 1 : 0);
