// node tools/titles.mjs <year> [outfile]  -> English titles of existing texts of that year (for agent briefs)
import fs from "fs"; import vm from "vm";
const y = process.argv[2], out = process.argv[3] || (process.env.TEMP + "/titles" + y + ".txt");
const dir = `${y}/irakurmena`, sb = { window: {} }; vm.createContext(sb);
for (const f of fs.readdirSync(dir).filter((f) => /^texts-[a-z0-9]+\.js$/.test(f) && f !== "texts-manifest.js")) vm.runInContext(fs.readFileSync(`${dir}/${f}`, "utf8"), sb);
fs.writeFileSync(out, sb.window.TEXTS.map((t) => t.en.title).join("; ")); console.log(y, sb.window.TEXTS.length);
