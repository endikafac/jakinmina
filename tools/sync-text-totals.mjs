// Keeps `window.TEXT_TOTAL=<n>;` in every course manifest equal to the number of reading texts, so the home
// screen can show the full count while the text files load in the background. Run by build-sw.mjs.
import fs from "node:fs";
import path from "node:path";
import { root, COURSES, loadTexts } from "./texts-lib.mjs";
export function syncTextTotals() {
  const changed = [];
  for (const c of COURSES) {
    const f = path.join(root, c, "irakurmena", "texts-manifest.js");
    const src = fs.readFileSync(f, "utf8"), line = `window.TEXT_TOTAL=${loadTexts(c).length};`;
    const out = /window\.TEXT_TOTAL=\d+;/.test(src) ? src.replace(/window\.TEXT_TOTAL=\d+;/, line) : src.replace(/\s*$/, "\n") + line + "\n";
    if (out !== src) { fs.writeFileSync(f, out); changed.push(c); }
  }
  return changed;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) console.log("updated", syncTextTotals().join(" ") || "none");
