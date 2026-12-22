// Rebalance the answer options of the reading texts (the correct option must not be the longest one).
//   node tools/option-patch.mjs dump  <course> <outDir> [textsPerChunk=10] [targetPercent=42]   -> chunk-NN.json to be rewritten
//   node tools/option-patch.mjs apply <course> <patch.json ...>                    -> validates and edits the texts-*.js files
//   node tools/option-patch.mjs stats <course>                                      -> share of questions whose correct option is the single longest
// A patch is [{id, qi, eu:[3 options], es:[...], en:[...]}]: the full option arrays; the correct option must stay byte identical
// and at the same index, only the wrong ones change. Everything else of the file is left untouched.
import fs from "node:fs";
import path from "node:path";
import { loadTexts, root } from "./texts-lib.mjs";
const LANGS = ["eu", "es", "en"];
const lens = (o) => o.map((x) => x.length);
export const uniqueLongest = (q) => { const l = lens(q.o), mx = Math.max(...l); return l[q.a] === mx && l.filter((v) => v === mx).length === 1; };
export function share(T, lang = "es") { let n = 0, k = 0; for (const t of T) for (const q of t[lang].qs) { n++; if (uniqueLongest(q)) k++; } return n ? (100 * k) / n : 0; }

function dump(course, out, per = 10, target = 42) {
  // Pick just enough flagged questions (spread evenly over the course) to bring the Spanish share down to `target` %.
  const T = loadTexts(course); fs.mkdirSync(out, { recursive: true });
  const flagged = []; let n = 0;
  for (const t of T) t.es.qs.forEach((q, i) => { n++; if (uniqueLongest(q)) flagged.push([t.id, i]); });
  const need = Math.max(0, flagged.length - Math.floor((target / 100) * n));
  const pick = new Set(); for (let k = 0; k < need; k++) { const [id, i] = flagged[Math.floor((k * flagged.length) / need)]; pick.add(id + ":" + i); }
  const items = T.filter((t) => t.es.qs.some((_, i) => pick.has(t.id + ":" + i))).map((t) => {
    const fix = t.es.qs.map((_, i) => i).filter((i) => pick.has(t.id + ":" + i));
    return { id: t.id, fix, context_es: { title: t.es.title, text: t.es.text }, ...Object.fromEntries(LANGS.map((l) => [l, fix.map((i) => ({ qi: i, q: t[l].qs[i].q, o: t[l].qs[i].o, a: t[l].qs[i].a }))])) };
  });
  let c = 0; for (let i = 0; i < items.length; i += per) fs.writeFileSync(path.join(out, `chunk-${String(++c).padStart(2, "0")}.json`), JSON.stringify(items.slice(i, i + per)));
  console.log(`${course}: ${n} questions, ${flagged.length} flagged, ${need} to fix (target ${target} %), ${items.length} texts, ${c} chunks in ${out}`);
}

export function validate(course, patch) {
  const T = new Map(loadTexts(course).map((t) => [t.id, t])), bad = [];
  for (const p of patch) {
    const t = T.get(p.id); if (!t) { bad.push(`${p.id}: unknown id`); continue; }
    for (const l of LANGS) {
      const q = t[l].qs[p.qi], o = p[l];
      if (!q || !Array.isArray(o) || o.length !== q.o.length) { bad.push(`${p.id} q${p.qi} ${l}: wrong shape`); continue; }
      if (o[q.a] !== q.o[q.a]) bad.push(`${p.id} q${p.qi} ${l}: the correct option changed`);
      if (new Set(o).size !== o.length) bad.push(`${p.id} q${p.qi} ${l}: repeated options`);
      if (o.some((x) => typeof x !== "string" || !x.trim() || /[—–]/.test(x) || x.length > 400)) bad.push(`${p.id} q${p.qi} ${l}: bad option text`);
      const tail = (x) => x.split(" ").slice(-3).join(" ");
      o.forEach((x, i) => { if (i !== q.a && q.o[i] !== x && x.split(" ").length > 6 && o.some((y, j) => j !== i && tail(y) === tail(x))) bad.push(`${p.id} q${p.qi} ${l}: same ending on two options`); });
    }
  }
  // recurring filler: the same trailing 3 words on many rewritten wrong options of one language
  for (const l of LANGS) { const c = {}; for (const p of patch) { const t = T.get(p.id); if (!t) continue; const q = t[l].qs[p.qi]; if (!q) continue; (p[l] || []).forEach((x, i) => { if (i !== q.a && x !== q.o[i]) { const k = x.split(" ").slice(-3).join(" "); c[k] = (c[k] || 0) + 1; } }); }
    for (const [k, v] of Object.entries(c)) if (v >= 6) bad.push(`${l}: filler ending "${k}" repeated ${v} times`); }
  return bad;
}

function apply(course, files) {
  const patch = files.flatMap((f) => JSON.parse(fs.readFileSync(f, "utf8")));
  const bad = validate(course, patch); if (bad.length) { console.error(bad.slice(0, 30).join("\n")); console.error(bad.length + " problems, nothing written"); process.exit(1); }
  const dir = path.join(root, course, "irakurmena"), before = loadTexts(course);
  const manifest = fs.readFileSync(path.join(dir, "texts-manifest.js"), "utf8"), fl = [...manifest.matchAll(/"(texts-[a-z0-9]+\.js)"/g)].map((m) => m[1]);
  const src = new Map(fl.map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")])); let done = 0;
  for (const p of patch) {
    const idm = [`{id:"${p.id}",`, `{"id":"${p.id}",`], f = fl.find((x) => idm.some((m) => src.get(x).includes(m))); if (!f) throw new Error("no source for " + p.id);
    let s = src.get(f); const jq = !s.includes(idm[0]), i = s.indexOf(jq ? idm[1] : idm[0]), j = s.indexOf(jq ? '\n{"id":"' : '\n{id:"', i + 5), end = j < 0 ? s.length : j; let block = s.slice(i, end);
    for (const l of LANGS) {
      const q = before.find((t) => t.id === p.id)[l].qs[p.qi], key = jq ? `{"q":${JSON.stringify(q.q)},"o":` : `{q:${JSON.stringify(q.q)},o:`;
      const k = block.indexOf(key); if (k < 0) throw new Error(`question not found ${p.id} ${l} q${p.qi}`);
      const a = k + key.length, e = block.indexOf(jq ? '],"a":' : "],a:", a) + 1; if (e <= a) throw new Error("bad option array " + p.id);
      block = block.slice(0, a) + JSON.stringify(p[l]) + block.slice(e); done++;
    }
    src.set(f, s.slice(0, i) + block + s.slice(end));
  }
  for (const [f, s] of src) fs.writeFileSync(path.join(dir, f), s);
  const after = loadTexts(course), diffs = [];
  for (const t of after) { const b = before.find((x) => x.id === t.id); for (const l of LANGS) { if (t[l].title !== b[l].title || t[l].text !== b[l].text) diffs.push(t.id + " text changed"); t[l].qs.forEach((q, i) => { const r = b[l].qs[i]; if (q.q !== r.q || q.a !== r.a || q.w !== r.w || q.o[q.a] !== r.o[r.a]) diffs.push(`${t.id} ${l} q${i} changed`); }); } }
  if (diffs.length) { console.error("UNEXPECTED CHANGES:\n" + diffs.slice(0, 10).join("\n")); process.exit(2); }
  console.log(`${course}: ${patch.length} questions patched (${done} language versions). Unique-longest share now eu/es/en: ${LANGS.map((l) => share(after, l).toFixed(1)).join(" / ")} %`);
}

const [cmd, course, ...rest] = process.argv[1] && process.argv[1].endsWith("option-patch.mjs") ? process.argv.slice(2) : [];
if (cmd === "dump") dump(course, rest[0], Number(rest[1]) || 10, Number(rest[2]) || 42);
else if (cmd === "apply") apply(course, rest);
else if (cmd === "stats") console.log(course, LANGS.map((l) => l + " " + share(loadTexts(course), l).toFixed(1) + " %").join("  "));
else if (cmd) console.error("usage: dump|apply|stats");
