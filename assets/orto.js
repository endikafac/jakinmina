/* Jakin-mina "Ortografia" engine: rules, endless random practice, dictation with word by word correction.
   Page: <script src="../../assets/orto-data.js"></script><script src="../../assets/orto.js" data-lv="3"></script>
   Every exercise is generated at random from banks (new question every time, shuffled options, mixed types). */
(function () {
  const D = window.ORTO, me = document.currentScript, LV = +(me.dataset.lv || 1), BASE = me.dataset.base || "../../";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bi = (o) => `<span class="eu">${o.eu}</span><span class="es">${o.es}</span>`;
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NOACC = (w) => w.replace(/[áéíóú]/g, (m) => "aeiou"["áéíóú".indexOf(m)]);
  const ACC = (w, i) => w.slice(0, i) + "áéíóú"["aeiou".indexOf(w[i])] + w.slice(i + 1);
  const ENDS = (w) => /[nsaeiouáéíóú]$/i.test(w);
  const lvOK = (x) => x.l <= LV;
  const st = document.createElement("style");
  st.textContent = `
  :root{--c:#d97706;--bg:#f6f8fb;--card:#fff;--ink:#17202e;--mut:#4d5a6c;--line:#dde3ec}
  @media (prefers-color-scheme:dark){:root{--bg:#10151d;--card:#18202b;--ink:#e8edf4;--mut:#aab6c6;--line:#2a3544}}
  .ob{max-width:1100px;margin:0 auto;padding:14px clamp(12px,3vw,32px) 110px;color:var(--ink);font:17px/1.55 system-ui,Segoe UI,Roboto,sans-serif}
  .ob h1{font-size:1.6rem;margin:6px 0}.ob .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:12px 0}
  .ob .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .ob .t{font:inherit;color:inherit;text-align:left;background:var(--card);border:2px solid var(--line);border-top:6px solid var(--c);border-radius:14px;padding:12px 14px;cursor:pointer;min-height:64px}
  .ob .t b{display:block}.ob .t small{color:var(--ink)}
  .ob .b{font:inherit;border:1px solid var(--line);background:var(--card);color:inherit;border-radius:12px;padding:10px 16px;cursor:pointer;min-height:44px}
  .ob .b.main{background:#b45309;color:#fff;border-color:#b45309}.ob .b.big{min-height:56px;font-size:1.15rem}.ob .b.sm{min-height:36px;padding:4px 12px;font-size:.9rem}
  .ob .tools{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.ob .note{color:var(--mut);font-size:.92rem}
  .ob .back{display:inline-flex;align-items:center;gap:10px;font:inherit;font-weight:700;color:#b45309;background:var(--card);border:2px solid #b45309;border-radius:999px;padding:6px 18px 6px 6px;cursor:pointer;margin:2px 0 10px;box-shadow:0 2px 0 #b45309;min-height:44px}
  .ob .back i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#b45309;color:#fff;font-style:normal;font-size:1.2rem}
  .ob .opts{display:grid;gap:10px;grid-template-columns:1fr}@media(min-width:700px){.ob .opts{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}}
  .ob .opt{font:inherit;font-size:1.25rem;font-weight:700;padding:14px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:inherit;cursor:pointer;min-height:56px}
  .ob .opt.ok{border-color:#16a34a;background:#dcfce7;color:#14532d}.ob .opt.ko{border-color:#dc2626;background:#fee2e2;color:#7f1d1d;animation:sh .4s}
  .ob .q{font-size:1.35rem;font-weight:700;margin:6px 0 12px}.ob .fb{min-height:1.6em;margin:10px 0;font-weight:600}.ob .fb.ok{color:#15803d}.ob .fb.ko{color:#b91c1c}
  .ob .prog{height:8px;background:var(--line);border-radius:6px;overflow:hidden;margin:8px 0}.ob .prog i{display:block;height:100%;background:#b45309}
  .ob details{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:8px 0}.ob summary{cursor:pointer;font-weight:700;min-height:32px}
  .ob .ex{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.ob .ex span{background:var(--line);border-radius:10px;padding:3px 10px;font-weight:600}
  .ob textarea{font:inherit;font-size:1.25rem;width:100%;min-height:90px;border-radius:14px;border:3px solid var(--line);padding:12px;background:var(--card);color:inherit}
  .ob .df span{display:inline-block;margin:3px 4px;padding:2px 8px;border-radius:8px;font-size:1.15rem}
  .ob .df .w-ok{background:#dcfce7}.ob .df .w-til{background:#fef3c7;border:2px solid #d97706}.ob .df .w-bad{background:#fee2e2;border:2px solid #dc2626}.ob .df .w-ext{background:#fee2e2;text-decoration:line-through}
  .ob .stars{font-size:2.4rem}.ob .pill{display:inline-block;background:#fef3c7;color:#78350f;border-radius:999px;padding:2px 12px;font-size:.85rem;font-weight:700}
  @keyframes sh{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}@media (prefers-reduced-motion:reduce){.ob .opt.ko{animation:none}}`;
  document.head.appendChild(st);
  const root = document.createElement("main"); root.className = "ob"; document.body.insertBefore(root, document.body.firstChild);
  let back = null, recent = [];
  const view = (h) => { root.innerHTML = (back ? `<button class="back" id="bkb"><i aria-hidden="true">&larr;</i>${back.h}</button>` : "") + h; if (back) $("#bkb").onclick = back.f; scrollTo(0, 0); };

  /* ---------- explanations by category ---------- */
  const WHY = {
    a: (w) => { const t = /[áéíóú]/.test(w); return t ? { es: `«${w}» es aguda (la fuerza va en la última sílaba) y acaba en n, s o vocal: lleva tilde.`, eu: `«${w}» aguda da (azken silabak indarra du) eta n, s edo bokalez amaitzen da: azentua du.` } : { es: `«${w}» es aguda y acaba en consonante distinta de n o s: no lleva tilde.`, eu: `«${w}» aguda da eta n edo s ez den kontsonantez amaitzen da: ez du azenturik.` }; },
    l: (w) => { const t = /[áéíóú]/.test(w); return t ? { es: `«${w}» es llana (la fuerza va en la penúltima sílaba) y NO acaba en n, s ni vocal: lleva tilde.`, eu: `«${w}» llana da (azken aurreko silabak indarra du) eta ez da n, s edo bokalez amaitzen: azentua du.` } : { es: `«${w}» es llana y acaba en n, s o vocal: no lleva tilde.`, eu: `«${w}» llana da eta n, s edo bokalez amaitzen da: ez du azenturik.` }; },
    e: (w) => ({ es: `«${w}» es esdrújula (la fuerza va en la antepenúltima sílaba): las esdrújulas SIEMPRE llevan tilde.`, eu: `«${w}» esdrújula da (hirugarren silaba hasieratik): esdrújulek AZKEN AZENTUA dute beti.` }),
    s: (w) => ({ es: `«${w}» es sobresdrújula (fuerza antes de la antepenúltima sílaba): SIEMPRE lleva tilde.`, eu: `«${w}» sobresdrújula da: AZENTUA du beti.` }),
    h: (w) => ({ es: `«${w}» tiene un hiato: la vocal cerrada (i, u) es la tónica y se separa de la abierta, por eso lleva tilde.`, eu: `«${w}» hiatoa du: bokal itxia (i, u) indardunak da eta zabalarengandik bereizten da, horregatik azentua du.` }),
    d: (w) => ({ es: `«${w}» tiene un diptongo y sigue las reglas generales: no lleva tilde aquí.`, eu: `«${w}» diptongoa du eta arau orokorrei jarraitzen die: hemen ez du azenturik.` }),
    m: (w) => ({ es: `«${w}» es monosílabo: los monosílabos no llevan tilde (salvo la tilde diacrítica).`, eu: `«${w}» silaba bakarrekoa da: ez du azenturik (diakritikoa izan ezik).` })
  };
  const CAT = { a: { es: "aguda", eu: "aguda" }, l: { es: "llana", eu: "llana" }, e: { es: "esdrújula", eu: "esdrújula" }, s: { es: "sobresdrújula", eu: "sobresdrújula" } };

  /* ---------- question generators (each call returns a fresh random question) ---------- */
  const key = (q) => q.key; const fresh = (list, make) => { for (let i = 0; i < 12; i++) { const q = make(pick(list)); if (!recent.includes(q.key)) { recent.push(q.key); recent = recent.slice(-12); return q; } } return make(pick(list)); };
  const genTilde = () => fresh(D.tilde.filter(lvOK), (x) => {
    const c = x.w, base = NOACC(c), vars = new Set();
    [...base].forEach((ch, i) => { if ("aeiou".includes(ch)) vars.add(ACC(base, i)); }); vars.add(base); vars.delete(c);
    let bad = shuffle([...vars]); const noTilde = bad.includes(base) && c !== base; bad = noTilde ? [base, ...bad.filter((v) => v !== base).slice(0, 2)] : bad.slice(0, 3);
    const o = shuffle([c, ...bad.slice(0, 3)]).slice(0, 4); if (!o.includes(c)) o[0] = c;
    return { key: "t" + c, q: { es: "¿Cómo se escribe correctamente?", eu: "Nola idazten da zuzen?" }, o: shuffle(o), a: c, why: WHY[x.c](c), tag: x.c };
  });
  const genClass = () => fresh(D.tilde.filter((x) => lvOK(x) && "alesh".includes(x.c) && x.c !== "h"), (x) => {
    const opts = ["a", "l", "e"].concat(LV >= 4 ? ["s"] : []);
    return { key: "c" + x.w, q: { es: `¿Cómo es la palabra «${x.w}»?`, eu: `Nolakoa da «${x.w}» hitza?` }, o: opts.map((k) => CAT[k].es), oBi: opts.map((k) => CAT[k]), a: CAT[x.c].es, why: WHY[x.c](x.w), tag: "cl" };
  });
  const genGap = (bank, tag, rulesKey) => fresh(bank.filter(lvOK), (x) => ({ key: tag + x.t, qHtml: esc(x.t), q: { es: "Elige la opción correcta.", eu: "Aukeratu aukera zuzena." }, o: shuffle(x.o), a: x.o[x.a], why: { es: x.es, eu: x.eu }, tag }));
  const genDia = () => genGap(D.dia, "dia"), genHom = () => genGap(D.hom, "hom"), genEus = () => genGap(D.eus, "eus");
  const genSp = () => fresh(D.sp.filter(lvOK), (x) => ({ key: "s" + x.w, q: { es: "¿Cuál está bien escrita?", eu: "Zein dago ondo idatzita?" }, o: shuffle([x.w, ...shuffle(x.bad).slice(0, 2)]), a: x.w, why: { es: x.es, eu: x.eu }, tag: "sp" }));
  const genEu = () => fresh(D.eu.filter(lvOK), (x) => ({ key: "e" + x.w, q: { es: "Euskera: ¿cuál está bien escrita?", eu: "Euskara: zein dago ondo idatzita?" }, o: shuffle([x.w, ...shuffle(x.bad).slice(0, 2)]), a: x.w, why: { es: x.es, eu: x.eu }, tag: "eu" }));
  const TYPES = [
    { id: "tilde", ic: "´", es: "¿Lleva tilde? ¿Dónde?", eu: "Azentua du? Non?", gen: genTilde, min: 1 },
    { id: "class", ic: "🎯", es: "Aguda, llana o esdrújula", eu: "Aguda, llana edo esdrújula", gen: genClass, min: 1 },
    { id: "sp", ic: "🔤", es: "¿Cuál está bien escrita? (b/v, g/j, h, ll/y…)", eu: "Zein dago ondo idatzita? (b/v, g/j, h…)", gen: genSp, min: 1 },
    { id: "hom", ic: "👂", es: "Palabras que suenan igual (haber/a ver…)", eu: "Antzera ahoskatzen diren hitzak", gen: genHom, min: 2 },
    { id: "dia", ic: "🔀", es: "Tilde diacrítica (tú/tu, él/el…)", eu: "Azentu diakritikoa (tú/tu…)", gen: genDia, min: 3 },
    { id: "eu", ic: "🟢", es: "Euskera: ortografía", eu: "Euskara: ortografia", gen: () => (Math.random() < .7 || !D.eus.some(lvOK) ? genEu() : genEus()), min: 1 }
  ].filter((t) => t.min <= LV);
  const pool = (t) => (D[{ tilde: "tilde", class: "tilde", sp: "sp", hom: "hom", dia: "dia", eu: "eu" }[t.id]] || []).some(lvOK);

  /* ---------- practice runner ---------- */
  function practice(types, n, title) {
    let i = 0, ok = 0, streak = 0, done = false; const endless = !n; types = types.filter(pool);
    back = { f: home, h: bi({ eu: "Atzera", es: "Volver" }) };
    const go = () => {
      if (!endless && i >= n) return endScreen();
      const t = pick(types), q = t.gen(); done = false;
      const oHtml = (q.oBi || q.o.map((x) => ({ es: x, eu: x }))).map((x, k) => `<button class="opt" data-k="${k}">${q.oBi ? bi(x) : esc(x.es)}</button>`).join("");
      view(`<p class="note">${endless ? "♾️ " + (i + 1) : i + 1 + "/" + n} · ${bi(title)} · ✓ ${ok}${streak > 2 ? " · 🔥" + streak : ""} ${endless ? `<button class="b sm" id="stop">⏹ ${bi({ eu: "Amaitu", es: "Terminar" })}</button>` : ""}</p>${endless ? "" : `<div class="prog"><i style="width:${i * 100 / n}%"></i></div>`}
      <div class="card"><p class="q">${bi(q.q)}</p>${q.qHtml ? `<p class="q" style="font-size:1.6rem">${q.qHtml}</p>` : ""}<div class="opts">${oHtml}</div><div class="fb" id="fb"></div><div class="tools"><button class="b main big" id="nx" disabled>${bi({ eu: "Hurrengoa", es: "Siguiente" })} &rarr;</button></div></div>`);
      $$(".opt").forEach((b, k) => b.onclick = () => {
        if (done) return; done = true; const val = q.o[k], good = val === q.a; b.classList.add(good ? "ok" : "ko"); if (!good) $$(".opt")[q.o.indexOf(q.a)].classList.add("ok");
        good ? (ok++, streak++, window.JM && JM.xp(1)) : (streak = 0);
        $("#fb").className = "fb " + (good ? "ok" : "ko"); $("#fb").innerHTML = (good ? "✓ " : "✗ ") + `<b>${esc(q.a)}</b><br><span class="note" style="color:inherit">${bi(q.why)}</span>`;
        $("#nx").disabled = false; $("#nx").focus();
      });
      $("#nx").onclick = () => { i++; go(); }; if (endless) $("#stop").onclick = endScreen;
    };
    const endScreen = () => {
      const tot = Math.max(i + (done ? 1 : 0), 1), pct = ok / tot, s = pct >= .9 ? 3 : pct >= .75 ? 2 : pct >= .5 ? 1 : 0;
      if (window.JM && pct >= .8) { JM.xp(6); JM.celebrate && JM.celebrate(); }
      view(`<h1>${pct >= .8 ? "🎉" : "💪"} ${ok}/${endless ? i : n}</h1><p class="stars">${"⭐".repeat(s) || "☆☆☆"}</p><div class="tools"><button class="b main big" id="ag">↻ ${bi({ eu: "Berriro", es: "Otra vez" })}</button><button class="b" id="hm">&lsaquo; ${bi({ eu: "Hasiera", es: "Inicio" })}</button></div>`);
      $("#ag").onclick = () => practice(types, n, title); $("#hm").onclick = home;
    };
    go();
  }

  /* ---------- dictation ---------- */
  const TOK = (s) => s.replace(/[¿?¡!,.;:«»"()—-]/g, " ").split(/\s+/).filter(Boolean);
  function diff(target, typed) {
    const A = TOK(target), B = TOK(typed), n = A.length, m = B.length, M = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 0; i <= n; i++) M[i][0] = i; for (let j = 0; j <= m; j++) M[0][j] = j;
    const eq = (a, b) => a.toLowerCase() === b.toLowerCase();
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) M[i][j] = Math.min(M[i - 1][j] + 1, M[i][j - 1] + 1, M[i - 1][j - 1] + (eq(A[i - 1], B[j - 1]) ? 0 : 1));
    const out = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && M[i][j] === M[i - 1][j - 1] + (eq(A[i - 1], B[j - 1]) ? 0 : 1)) { const a = A[i - 1], b = B[j - 1]; out.unshift(eq(a, b) ? { t: "ok", w: a } : NOACC(a.toLowerCase()) === NOACC(b.toLowerCase()) ? { t: "til", w: a, b } : { t: "bad", w: a, b }); i--; j--; }
      else if (i > 0 && M[i][j] === M[i - 1][j] + 1) { out.unshift({ t: "bad", w: A[i - 1], b: "" }); i--; }
      else { out.unshift({ t: "ext", w: B[j - 1] }); j--; }
    }
    return { out, total: n, right: out.filter((x) => x.t === "ok").length };
  }
  function dictado(lang, endless) {
    const bank = (lang === "es" ? D.dictEs : D.dictEu).filter(lvOK); let queue = [], i = 0, sum = 0, tot = 0;
    back = { f: home, h: bi({ eu: "Atzera", es: "Volver" }) };
    const next = () => {
      if (!queue.length) queue = shuffle(bank); if (!endless && i >= 6) return fin();
      const x = queue.pop(); let sp = null;
      const play = (slow) => { try { if (sp) sp.pause(); sp = new Audio(`${BASE}assets/orto/audio/${lang}/${x.id}${slow ? "-slow" : ""}.mp3`); sp.play().catch(() => tts(x.s, lang, slow)); } catch (e) { tts(x.s, lang, slow); } };
      view(`<p class="note">${endless ? "♾️ " + (i + 1) : i + 1 + "/6"} · ${lang === "es" ? "Castellano" : "Euskara"}${x.f ? ` · <span class="pill">${esc(x.f)}</span>` : ""} ${endless ? `<button class="b sm" id="stop">⏹ ${bi({ eu: "Amaitu", es: "Terminar" })}</button>` : ""}</p>
      <div class="card"><div class="tools"><button class="b main big" id="p1">🔊 ${bi({ eu: "Entzun", es: "Escuchar" })}</button><button class="b" id="p2">🐢 ${bi({ eu: "Astiro", es: "Despacio" })}</button></div>
      <p class="note">${bi({ eu: "Idatzi entzuten duzuna: puntuazioarekin eta azentuekin.", es: "Escribe lo que oyes, con mayúsculas, tildes y signos." })}</p><textarea id="tx" aria-label="dictado" autocomplete="off" autocapitalize="sentences" spellcheck="false"></textarea>
      <div class="tools"><button class="b main big" id="ck">✓ ${bi({ eu: "Egiaztatu", es: "Comprobar" })}</button><button class="b big" id="nx" disabled>${bi({ eu: "Hurrengoa", es: "Siguiente" })} &rarr;</button></div><div id="res"></div></div>`);
      $("#p1").onclick = () => play(false); $("#p2").onclick = () => play(true); setTimeout(() => play(false), 300); $("#tx").focus();
      $("#ck").onclick = () => {
        const r = diff(x.s, $("#tx").value); sum += r.right; tot += r.total;
        const html = r.out.map((o) => o.t === "ok" ? `<span class="w-ok">${esc(o.w)}</span>` : o.t === "til" ? `<span class="w-til" title="tilde">${esc(o.b)} → <b>${esc(o.w)}</b></span>` : o.t === "bad" ? `<span class="w-bad">${esc(o.b || "…")} → <b>${esc(o.w)}</b></span>` : `<span class="w-ext">${esc(o.w)}</span>`).join("");
        const cap = x.s[0] !== $("#tx").value.trim()[0] && /[A-ZÁÉÍÓÚÑ]/.test(x.s[0]) ? `<p class="fb ko">${bi({ eu: "Hasi letra larriz.", es: "Empieza la frase con mayúscula." })}</p>` : "";
        const tl = r.out.filter((o) => o.t === "til").length, perfect = r.right === r.total && !r.out.some((o) => o.t === "ext");
        $("#res").innerHTML = `<h2>${perfect ? "🎉" : "✍️"} ${r.right}/${r.total}</h2><div class="df">${html}</div>${tl ? `<p class="fb ko">${bi({ eu: `Azentu akatsak: ${tl}. Berrikusi arauak.`, es: `Errores de tilde: ${tl}. Repasa las reglas.` })}</p>` : ""}${cap}<p class="note">${bi({ eu: "Zuzena:", es: "Correcto:" })} <b>${esc(x.s)}</b></p>`;
        window.JM && JM.xp(perfect ? 4 : 1); $("#ck").disabled = true; $("#nx").disabled = false;
      };
      $("#nx").onclick = () => { i++; next(); }; if (endless) $("#stop").onclick = fin;
    };
    const fin = () => { const pct = tot ? sum / tot : 0, s = pct >= .95 ? 3 : pct >= .8 ? 2 : pct >= .5 ? 1 : 0; view(`<h1>${pct >= .8 ? "🎉" : "💪"} ${sum}/${tot}</h1><p class="stars">${"⭐".repeat(s) || "☆☆☆"}</p><div class="tools"><button class="b main big" id="ag">↻ ${bi({ eu: "Berriro", es: "Otra vez" })}</button><button class="b" id="hm">&lsaquo; ${bi({ eu: "Hasiera", es: "Inicio" })}</button></div>`); $("#ag").onclick = () => dictado(lang, endless); $("#hm").onclick = home; };
    next();
  }
  function tts(text, lang, slow) { try { const u = new SpeechSynthesisUtterance(text); u.lang = lang === "es" ? "es-ES" : "eu-ES"; u.rate = slow ? .55 : .85; speechSynthesis.speak(u); } catch (e) { } }

  /* ---------- rules ---------- */
  const RULES = [
    { l: 1, t: { es: "1. Sílaba tónica: la que suena más fuerte", eu: "1. Silaba indardunak: gehien ahoskatzen dena" }, b: { es: "Di la palabra en voz alta y marca con la voz la sílaba más fuerte: ca-MIÓN, Á-rbol, MÚ-si-ca. Según dónde esté, la palabra es aguda, llana o esdrújula.", eu: "Esan hitza ozen eta nabarmendu indar handiena duen silaba: ca-MIÓN, Á-rbol, MÚ-si-ca. Non dagoen, aguda, llana edo esdrújula da." }, ex: ["ca-MIÓN", "Á-rbol", "MÚ-si-ca"] },
    { l: 1, t: { es: "2. Agudas: tilde si acaban en n, s o vocal", eu: "2. Agudak: n, s edo bokalez amaitzen badira, azentua" }, b: { es: "La fuerza va en la ÚLTIMA sílaba. Llevan tilde si acaban en n, s o vocal.", eu: "Indarra AZKEN silaban dago. n, s edo bokalez amaitzen badira, azentua dute." }, ex: ["camión", "café", "inglés", "reloj (sin tilde)", "ciudad (sin tilde)"] },
    { l: 1, t: { es: "3. Llanas: tilde si NO acaban en n, s o vocal", eu: "3. Llanak: n, s edo bokalez AMAITZEN EZ badira, azentua" }, b: { es: "La fuerza va en la PENÚLTIMA sílaba. Llevan tilde si NO acaban en n, s ni vocal.", eu: "Indarra AZKEN AURREKO silaban dago. n, s edo bokalez amaitzen EZ badira, azentua dute." }, ex: ["árbol", "lápiz", "fácil", "casa (sin tilde)", "examen (sin tilde)"] },
    { l: 1, t: { es: "4. Esdrújulas: SIEMPRE llevan tilde", eu: "4. Esdrújulak: beti azentua" }, b: { es: "La fuerza va en la ANTEPENÚLTIMA sílaba. Sin excepción.", eu: "Indarra AZKEN AURREKO ETA AURREKO silaban dago. Salbuespenik gabe." }, ex: ["música", "teléfono", "sábado", "matemáticas"] },
    { l: 2, t: { es: "5. Diptongos y hiatos", eu: "5. Diptongoak eta hiatoak" }, b: { es: "Diptongo: dos vocales juntas en la misma sílaba (cie-lo, rui-do): se aplican las reglas normales. Hiato con vocal cerrada tónica (i, u) + abierta (a, e, o): siempre lleva tilde en la cerrada (dí-a, rí-o, pa-ís, ba-úl).", eu: "Diptongoa: bi bokal silaba berean (cie-lo, rui-do): arau arruntak. Hiatoa: bokal itxi indardunak (i, u) + zabal batek (a, e, o): beti azentua bokal itxian (dí-a, rí-o, pa-ís, ba-úl)." }, ex: ["día", "río", "país", "baúl", "cielo (sin tilde)"] },
    { l: 2, t: { es: "6. Monosílabos: no llevan tilde", eu: "6. Silaba bakarrekoak: azenturik ez" }, b: { es: "Una sola sílaba: fue, fui, dio, vio, pan, sol… No llevan tilde (salvo la diacrítica).", eu: "Silaba bakarra: fue, fui, dio, vio, pan, sol… Ez dute azenturik (diakritikoa izan ezik)." }, ex: ["fue", "dio", "vio", "pan"] },
    { l: 3, t: { es: "7. Tilde diacrítica: distingue dos palabras iguales", eu: "7. Azentu diakritikoa: berdin idazten diren bi hitz bereizten ditu" }, b: { es: "tú (persona) / tu (posesivo) · él (persona) / el (artículo) · mí (persona) / mi (posesivo) · sí (afirmación) / si (condición) · sé (saber, ser) / se · té (infusión) / te · dé (dar) / de · más (cantidad) / mas (pero) · aún (todavía) / aun (incluso).", eu: "tú (pertsona) / tu (jabetzazkoa) · él / el (artikulua) · mí / mi · sí (baiezkoa) / si (baldintza) · sé / se · té (infusioa) / te · dé (dar) / de · más (kopurua) / mas (pero) · aún (oraindik) / aun (nahiz)." }, ex: ["tú / tu", "él / el", "sí / si", "té / te", "más / mas"] },
    { l: 3, t: { es: "8. Interrogativos y exclamativos llevan tilde", eu: "8. Galdetzaileek eta harridurak azentua dute" }, b: { es: "qué, quién, cuál, cómo, cuándo, dónde, cuánto: con tilde en preguntas y exclamaciones, también indirectas (No sé qué hacer). Sin tilde cuando son conjunciones o relativos (Dijo que vendría; la casa donde nací).", eu: "qué, quién, cuál, cómo, cuándo, dónde, cuánto: azentuarekin galderetan eta harridurretan, zeharkakoetan ere (No sé qué hacer). Azenturik gabe juntagailu edo erlatibo direnean." }, ex: ["¿Qué quieres?", "No sé dónde está", "Dijo que vendría", "la casa donde nací"] },
    { l: 4, t: { es: "9. Adverbios en -mente", eu: "9. -mente adberbioak" }, b: { es: "Conservan la tilde del adjetivo: fácil → fácilmente, rápido → rápidamente. Si el adjetivo no la tiene, tampoco el adverbio: lento → lentamente.", eu: "Adjektiboaren azentua gordetzen dute: fácil → fácilmente. Adjektiboak ez badu, adberbioak ere ez: lento → lentamente." }, ex: ["fácilmente", "rápidamente", "lentamente"] },
    { l: 4, t: { es: "10. Sobresdrújulas: verbo + pronombres", eu: "10. Sobresdrújulak: aditza + izenordainak" }, b: { es: "Cuando añadimos pronombres a un verbo, la palabra puede acabar con la fuerza antes de la antepenúltima sílaba: siempre lleva tilde (cómpratelo, dígamelo, llévatelo).", eu: "Aditzari izenordainak gehitzean, indarra hirugarren silabatik lehenago geratzen bada, beti azentua: cómpratelo, dígamelo." }, ex: ["cómpratelo", "dígamelo", "llévatelo"] },
    { l: 2, t: { es: "11. Porque, por qué, porqué, por que", eu: "11. Porque, por qué, porqué, por que" }, b: { es: "por qué (pregunta): ¿Por qué lloras? · porque (respuesta): Lloro porque estoy triste. · el porqué (sustantivo = motivo): No sé el porqué. · por que (preposición + que): La razón por que (por la que) vine.", eu: "por qué (galdera) · porque (erantzuna) · el porqué (izena = arrazoia) · por que (preposizioa + que)." }, ex: ["¿Por qué?", "porque", "el porqué"] },
    { l: 2, t: { es: "12. Palabras que suenan igual", eu: "12. Berdin ahoskatzen diren hitzak" }, b: { es: "haber (verbo) / a ver (mirar) · hay (haber) / ahí (lugar) / ay (queja) · sino (contraste) / si no (condición) · también (además) / tan bien · hecho (hacer) / echo (echar) · hacia / hacía · valla / vaya · a / ha.", eu: "haber / a ver · hay / ahí / ay · sino / si no · también / tan bien · hecho / echo · hacia / hacía · valla / vaya · a / ha." }, ex: ["a ver", "haber", "sino", "si no"] },
    { l: 1, t: { es: "13. b/v, g/j, h, ll/y, c/z/qu, m antes de b/p", eu: "13. b/v, g/j, h, ll/y, c/z/qu, m b/p aurretik" }, b: { es: "b/v: -bir (escribir, subir), -aba (cantaba) → b; -vir (hervir, servir) → v. g/j: -aje, -jero, -gión, -ger, -gir → mensaje, extranjero, religión, coger, elegir. h: hue-, hie-, hosp-, hum-. m: siempre ANTES de b y p (campo, cambio). c/z/qu: za, zo, zu / ce, ci / que, qui.", eu: "b/v, g/j, h… arau praktikoak: -bir → b, -vir → v; -aje → j; hue-, hie- → h; m beti b eta p AURRETIK (campo, cambio)." }, ex: ["escribir", "hervir", "mensaje", "huevo", "cambio"] },
    { l: 1, t: { es: "14. Euskera: tx, ts, tz, h y -ko/-go", eu: "14. Euskara: tx, ts, tz, h eta -ko/-go" }, b: { es: "Revisión pendiente por un hablante nativo. tx (etxe, txakur), no «ch». La h existe en batua (hitz, hiru, hamar). Tras n se usa -go (hemengo, oraingo) y tras vocal -ko (Donostiako).", eu: "Euskaldun batek berrikusi behar du. tx (etxe, txakur), ez «ch». h badago batuan (hitz, hiru, hamar). n ondoren -go (hemengo, oraingo), bokal ondoren -ko (Donostiako)." }, ex: ["etxe", "hitz", "hemengo", "Donostiako"] }
  ].filter((r) => r.l <= LV);
  function reglas() {
    back = { f: home, h: bi({ eu: "Atzera", es: "Volver" }) };
    view(`<h1>📘 ${bi({ eu: "Arauak", es: "Normas y reglas" })}</h1><p class="note">${bi({ eu: "Irakurri arau bat eta gero praktikatu.", es: "Lee una regla y luego practícala." })}</p>${RULES.map((r) => `<details><summary>${bi(r.t)}</summary><p>${bi(r.b)}</p><div class="ex">${r.ex.map((e) => `<span>${esc(e)}</span>`).join("")}</div></details>`).join("")}<div class="tools"><button class="b main big" id="go">🎯 ${bi({ eu: "Praktikatu", es: "Practicar" })}</button></div>`);
    $("#go").onclick = () => practice(TYPES, 10, { eu: "Praktika", es: "Práctica" });
  }
  function home() {
    back = null;
    view(`<h1>✍️ ${bi({ eu: "Ortografia eta arauak", es: "Ortografía y normas" })}</h1><p class="note">${bi({ eu: "Azentuak, idazkera zuzena eta diktaketak. Galderak ausaz ateratzen dira eta inoiz ez dira amaitzen.", es: "Tildes, escritura correcta y dictados. Las preguntas salen al azar y nunca se acaban." })}</p>
    <div class="g"><button class="t" id="rl"><b>📘 ${bi({ eu: "Arauak", es: "Normas y reglas" })}</b><small>${RULES.length} ${bi({ eu: "arau", es: "reglas" })}</small></button>
    <button class="t" id="pr"><b>🎯 ${bi({ eu: "Praktika (10 galdera)", es: "Práctica (10 preguntas)" })}</b><small>${bi({ eu: "Mota guztiak nahastuta", es: "Todos los tipos mezclados" })}</small></button>
    <button class="t" id="en"><b>♾️ ${bi({ eu: "Amaigabea", es: "Sin fin" })}</b><small>${bi({ eu: "Galderak inoiz ez dira amaitzen", es: "Las preguntas nunca se acaban" })}</small></button>
    <button class="t" id="de"><b>✍️ ${bi({ eu: "Diktaketa (gaztelania)", es: "Dictado (castellano)" })}</b><small>${bi({ eu: "6 esaldi, entzun eta idatzi", es: "6 frases, escucha y escribe" })}</small></button>
    <button class="t" id="du"><b>✍️ ${bi({ eu: "Diktaketa (euskara)", es: "Dictado (euskera)" })}</b><small>${bi({ eu: "6 esaldi, entzun eta idatzi", es: "6 frases, escucha y escribe" })}</small></button>
    <button class="t" id="dn"><b>♾️ ${bi({ eu: "Diktaketa amaigabea", es: "Dictado sin fin" })}</b><small>${bi({ eu: "Esaldi berriak beti", es: "Frases nuevas siempre" })}</small></button></div>
    <h2>${bi({ eu: "Motaren arabera", es: "Por tipo de ejercicio" })}</h2><div class="g">${TYPES.filter(pool).map((t) => `<button class="t ty" data-id="${t.id}"><b>${t.ic} ${bi(t)}</b></button>`).join("")}</div>`);
    $("#rl").onclick = reglas; $("#pr").onclick = () => practice(TYPES, 10, { eu: "Praktika", es: "Práctica" }); $("#en").onclick = () => practice(TYPES, 0, { eu: "Amaigabea", es: "Sin fin" });
    $("#de").onclick = () => dictado("es", false); $("#du").onclick = () => dictado("eu", false); $("#dn").onclick = () => dictado(pick(["es", "es", "eu"]), true);
    $$(".ty").forEach((b) => b.onclick = () => { const t = TYPES.find((x) => x.id === b.dataset.id); practice([t], 10, t); });
  }
  window.ORTO_ENGINE = { LV, TYPES, genTilde, genClass, genSp, genDia, genHom, genEu, diff, TOK };
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const typing = /INPUT|TEXTAREA/.test(e.target.tagName);
    if (e.key === "Escape" && $("#bkb")) { $("#bkb").click(); return; }
    if (e.key === "Enter" && !typing) { const nx = $("#nx"); if (nx && !nx.disabled) { e.preventDefault(); nx.click(); } else if ($("#ag")) $("#ag").click(); return; }
    if (!typing && /^[1-4]$/.test(e.key)) { const o = $$(".opt")[+e.key - 1]; if (o) o.click(); }
  });
  home();
})();
