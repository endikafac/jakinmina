// Validates the study content of every page that carries vocabulary data (items with en / eu / es):
//   node tools/check-content.mjs              errors fail the run (exit 1), warnings do not
//   node tools/check-content.mjs --strict     warnings fail too (missing audio, duplicates, orphan images)
//   node tools/check-content.mjs path/to/dir  check only pages under that folder
// Rules (see the jakinmina-calidad skill): EU, ES and EN present and not empty, one translation per English word,
// every listed photo exists and is credited, audio exists for each word (normal and slow) when the page has an audio folder.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKIP_DIRS = new Set([".git", "node_modules", "tools", "audio", "img", "assets", "docs", "descargas"]);
export const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every index.html under root (skipping assets, tools, audio...). */
export function findPages(root) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p); } else if (e.name === "index.html") out.push(p);
    }
  })(root);
  return out;
}

const str = (group, key) => {
  const m = new RegExp(`(?:^|[\\s,{])${key}\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(group);
  return m ? m[1] : undefined;
};

/**
 * Extracts vocabulary items and explanation blocks from a page's source.
 * An item is the innermost { ... } that has an en: string plus eu: or es: strings.
 */
export function parsePage(html) {
  const items = [];
  const hows = [];
  // explanation blocks first (they are nested inside idiom items): how:{eu:"..",es:".."}
  const withoutHow = html.replace(/\bhow\s*:\s*\{([^{}]*)\}/g, (_m, inner) => {
    hows.push({ eu: str(inner, "eu"), es: str(inner, "es") });
    return "how:0";
  });
  for (const m of withoutHow.matchAll(/\{([^{}]*)\}/g)) {
    const g = m[1];
    const en = str(g, "en");
    if (en === undefined) continue;
    const eu = str(g, "eu");
    const es = str(g, "es");
    if (eu === undefined && es === undefined) continue;
    if (!/\bid\s*:|\ben\s*:\s*"[^"]*"\s*,\s*eu\s*:/.test(g) && !/\bes\s*:/.test(g)) continue;
    items.push({ en, eu, es });
  }
  const photos = [];
  const pm = /const\s+PHOTOS\s*=\s*new\s+Set\(\s*\[([^\]]*)\]/.exec(html);
  if (pm) for (const s of pm[1].matchAll(/"([^"]+)"/g)) photos.push(s[1]);
  return { items, hows, photos };
}

const blank = (v) => v === undefined || v.trim() === "";

/** @returns {{errors: string[], warnings: string[]}} */
export function checkPage({ items, hows, photos }, { dir, hasAudioDir = false, audioFiles = new Set(), imgFiles = new Set(), credits = "" }) {
  const errors = [];
  const warnings = [];
  const seen = new Map();
  for (const it of items) {
    const label = `"${it.en}"`;
    if (blank(it.en)) errors.push(`empty English text (eu="${it.eu}")`);
    if (blank(it.eu)) errors.push(`${label}: Basque (eu) is empty or missing`);
    if (blank(it.es)) errors.push(`${label}: Spanish (es) is empty or missing`);
    if (it.eu && /^\s|\s$|\s{2,}/.test(it.eu)) warnings.push(`${label}: eu has stray spaces`);
    if (it.es && /^\s|\s$|\s{2,}/.test(it.es)) warnings.push(`${label}: es has stray spaces`);
    const key = it.en.trim().toLowerCase();
    const prev = seen.get(key);
    if (prev) {
      if (prev.eu !== it.eu || prev.es !== it.es) errors.push(`${label}: appears twice with different translations (eu "${prev.eu}" vs "${it.eu}", es "${prev.es}" vs "${it.es}")`);
      else warnings.push(`${label}: duplicate item`);
    } else seen.set(key, it);
  }
  hows.forEach((h, i) => {
    if (blank(h.eu) || blank(h.es)) errors.push(`explanation #${i + 1}: eu or es is empty`);
  });
  for (const s of photos) {
    if (!imgFiles.has(`${s}.jpg`)) errors.push(`photo "${s}" is listed in PHOTOS but img/${s}.jpg does not exist`);
    else if (credits && !credits.includes(`${s}.jpg`)) errors.push(`img/${s}.jpg has no entry in img/CREDITS.md`);
  }
  for (const f of imgFiles) {
    if (f.endsWith(".jpg") && !photos.includes(f.slice(0, -4)) && !items.some((it) => slug(it.en) === f.slice(0, -4))) warnings.push(`img/${f} is not used by any word`);
  }
  if (hasAudioDir) {
    for (const key of seen.keys()) {
      const s = slug(key);
      for (const f of [`${s}.mp3`, `${s}-slow.mp3`]) if (!audioFiles.has(f)) warnings.push(`audio/en/${f} is missing (run tools/audio/gen-new.mjs)`);
    }
  }
  return { errors, warnings };
}

/** Reads the folders next to a page and runs the checks. */
export function checkFile(file) {
  const dir = path.dirname(file);
  const parsed = parsePage(fs.readFileSync(file, "utf8"));
  // only vocabulary pages (they declare const SETS=...); reading pages use en/eu/es as UI language labels
  if (!/const\s+SETS\s*=/.test(fs.readFileSync(file, "utf8")) || parsed.items.length === 0) return null;
  const ls = (sub) => (fs.existsSync(path.join(dir, sub)) ? new Set(fs.readdirSync(path.join(dir, sub))) : new Set());
  const creditsPath = path.join(dir, "img", "CREDITS.md");
  return {
    count: parsed.items.length,
    ...checkPage(parsed, {
      dir,
      hasAudioDir: fs.existsSync(path.join(dir, "audio", "en")),
      audioFiles: ls("audio/en"),
      imgFiles: ls("img"),
      credits: fs.existsSync(creditsPath) ? fs.readFileSync(creditsPath, "utf8") : "",
    }),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const strict = args.includes("--strict");
  const root = path.resolve(args.find((a) => !a.startsWith("--")) ?? path.join(import.meta.dirname, ".."));
  let errors = 0;
  let warnings = 0;
  for (const file of findPages(root)) {
    const r = checkFile(file);
    if (!r) continue;
    const rel = path.relative(root, file).replaceAll("\\", "/");
    console.log(`${r.errors.length ? "FAIL" : "ok  "} ${rel}: ${r.count} items, ${r.errors.length} errors, ${r.warnings.length} warnings`);
    r.errors.forEach((e) => console.log(`   error: ${e}`));
    r.warnings.slice(0, 15).forEach((w) => console.log(`   warn:  ${w}`));
    if (r.warnings.length > 15) console.log(`   warn:  ... ${r.warnings.length - 15} more`);
    errors += r.errors.length;
    warnings += r.warnings.length;
  }
  console.log(`\n${errors} errors, ${warnings} warnings`);
  process.exit(errors > 0 || (strict && warnings > 0) ? 1 : 0);
}
