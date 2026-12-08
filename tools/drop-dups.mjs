// node tools/drop-dups.mjs <year...>  removes texts whose English title repeats an earlier one (files in alphabetical order)
import fs from "fs"; import vm from "vm";
for (const y of process.argv.slice(2)) {
  const dir = `${y}/irakurmena`, files = fs.readdirSync(dir).filter((f) => /^texts-[a-z0-9]+\.js$/.test(f) && f !== "texts-manifest.js").sort();
  const seen = {}; let n = 0;
  for (const f of files) {
    let s = fs.readFileSync(`${dir}/${f}`, "utf8"); const sb = { window: {} }; vm.createContext(sb); vm.runInContext(s, sb);
    for (const t of sb.window.TEXTS) {
      const k = t.en.title.toLowerCase();
      if (!seen[k]) { seen[k] = t.id; continue; }
      let a = s.indexOf(`{id:"${t.id}"`); if (a < 0) a = s.indexOf(`{"id":"${t.id}"`); if (a < 0) { console.log("cannot locate", t.id); continue; }
      const m = s.slice(a + 5).search(/\n\{"?id"?:"[a-z0-9]+"|\n\]\)/);
      s = s.slice(0, a) + s.slice(a + 5 + m + 1); n++; console.log(y, f, "dropped", t.id, "=", seen[k]);
    }
    fs.writeFileSync(`${dir}/${f}`, s);
  }
}
