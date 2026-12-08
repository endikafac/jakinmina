// node tools/sync-audio.mjs 1 2 ... e4   (run from the site root; audio-repos lives next to it, ../audio-repos)
// Checks every generated audio file is distinct (md5) and the count matches, copies into the year's audio repo, commits and pushes.
import fs from "fs"; import path from "path"; import crypto from "crypto"; import { execSync } from "child_process";
const run = (c, cwd) => execSync(c, { cwd, stdio: "pipe" }).toString();
let bad = 0;
for (const y of process.argv.slice(2)) {
  const src = `${y}/irakurmena/audio`, repo = path.resolve(`../audio-repos/jakinmina-audio-${y}`), dst = `${repo}/${y}/irakurmena/audio`;
  if (!fs.existsSync(src) || !fs.existsSync(repo)) { console.log(y, "missing source or repo"); bad++; continue; }
  let ok = true;
  for (const l of ["eu", "es", "en"]) {
    const files = fs.readdirSync(`${src}/${l}`).filter((f) => f.endsWith(".mp3"));
    const hashes = new Set(files.map((f) => crypto.createHash("md5").update(fs.readFileSync(`${src}/${l}/${f}`)).digest("hex")));
    if (hashes.size !== files.length) { console.log(y, l, "DUPLICATE AUDIO", files.length, hashes.size); ok = false; }
  }
  if (!ok) { bad++; continue; }
  fs.cpSync(src, dst, { recursive: true });
  try { run("git add -A", repo); run(`git commit -qm "audio: sync"`, repo); run("git push -q", repo); console.log(y, "pushed"); } catch (e) { console.log(y, "nothing to push or error:", String(e.stderr || e.message).slice(0, 120)); }
}
process.exit(bad ? 1 : 0);
