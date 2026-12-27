/* Shared site shell: same top menu on every page, one colour per subject.
   Usage: <script src="../assets/shell.js" data-subject="ingles"></script> at the end of <body>.
   Landing pages define window.LANDING before loading it. */
(function () {
  const me = document.currentScript;
  const base = me.src.replace(/assets\/shell\.js.*$/, "");
  const cur = me.dataset.subject || "";
  const year = me.dataset.year || "";
  const yroot = year ? base + year + "/" : base;
  const YEARS = [{ y: "1", t: "1. maila", s: "1. maila", e: "🐣", h: base + "1/", subj: ["lectura"] }, { y: "2", t: "2. maila", s: "2º", e: "🧸", h: base + "2/", subj: ["ingles","lectura","mates","tabla"] }, { y: "3", t: "3. maila", s: "3º", e: "🧩", h: base + "3/", subj: ["lectura"] }, { y: "4", t: "4. maila", s: "4º", e: "🚲", h: base + "4/", subj: ["lectura"] }, { y: "5", t: "5. maila", s: "5º", e: "🎒", h: base + "5/", subj: ["ingles","lectura","ef","inguru"] }, { y: "6", t: "6. maila", s: "6º", e: "🏅", h: base + "6/", subj: ["lectura"] }, { y: "e1", t: "ESO 1", s: "ESO 1", e: "🔭", h: base + "e1/", subj: ["lectura","orto"] }, { y: "e2", t: "ESO 2", s: "ESO 2", e: "🧪", h: base + "e2/", subj: ["lectura","orto"] }, { y: "e3", t: "ESO 3", s: "ESO 3", e: "🧭", h: base + "e3/", subj: ["lectura","orto"] }, { y: "e4", t: "ESO 4", s: "ESO 4", e: "🎓", h: base + "e4/", subj: ["lectura","orto"] }, { y: "b1", t: "Bach 1", s: "Bach 1", e: "🧠", h: base + "b1/", subj: ["lectura","orto"] }, { y: "b2", t: "Bach 2", s: "Bach 2", e: "🏛️", h: base + "b2/", subj: ["lectura","orto"] }];
  const yt = (yy) => ((YEARS.find((o) => o.y === yy) || {}).t || yy);
  const bi = (o) => (typeof o === "string" ? o : `<span class="eu">${o.eu}</span><span class="es">${o.es}</span>`);
  window.jmBi = bi;
  const bl = (o) => (typeof o === "string" ? o : `<span class="bl">${bi(o)}</span>`);
  const SUBJ = [
    { k: "ingles", t: "Ingelesa", es: "Inglés", e: "🦁", c: "#1d5fd1", h: "ingelesa/" },
    { k: "lectura", t: "Irakurmena", es: "Lectura", e: "📖", c: "#7b3fe4", h: "irakurmena/" },
    { k: "ef", t: "Gorputz Hezkuntza", es: "Ed. Física", e: "🏃", c: "#0d6e5b", h: "gorputza/" },
    { k: "inguru", t: "Inguru", es: "Conocimiento", e: "🌍", c: "#c2410c", h: "inguru/" },
    { k: "mates", t: "Matematika", es: "Matemáticas", e: "🔢", c: "#be185d", h: "matematika/" },
    { k: "orto", t: "Ortografia", es: "Ortografía", e: "✍️", c: "#92400e", h: "ortografia/" },
    { k: "tabla", t: "Taula periodikoa", es: "Tabla periódica", e: "🧪", c: "#0891b2", h: "taula-periodikoa/" },
  ];
  const ysubj = (yy) => { const Y = YEARS.find((o) => o.y === yy); return Y ? SUBJ.filter((s) => Y.subj.includes(s.k)) : SUBJ; };
  window.SITE_YEAR_SUBJ = ysubj;
  window.SITE_SUBJECTS = SUBJ; window.SITE_BASE = base; window.SITE_YEARS = YEARS;
  const css = `
  .sitebar .back,.sitebar .ptitle{display:none}
  .sitebar{padding-top:max(8px,env(safe-area-inset-top))!important}
  .sitebar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:#17202e;color:#fff;font:14px/1.2 system-ui,Segoe UI,Roboto,sans-serif}
  .sitebar a{color:#fff;text-decoration:none;border-radius:99px;padding:6px 12px;border:1px solid #ffffff33;white-space:nowrap}
  .sitebar a:hover{background:#ffffff1f}
  .sitebar a.brand{font-weight:800;border:0;padding-left:4px}
  .sitebar a.on{background:var(--c);border-color:var(--c);font-weight:700}
  .sitebar a.soon{opacity:.55}
  .sitebar .row{display:flex;gap:6px;flex-wrap:wrap;flex:1}
  .sitebar .row::-webkit-scrollbar{display:none}
  .jmlang{display:flex;margin-left:auto}.jmlang button{border:1px solid #ffffff55;background:transparent;color:#fff;padding:5px 11px;cursor:pointer;font:inherit;font-size:13px;font-weight:700}.jmlang button:first-child{border-radius:99px 0 0 99px}.jmlang button:last-child{border-radius:0 99px 99px 0}.jmlang button.on{background:#fff;color:#17202e}
  .bar .lang,#lang{display:none!important}
  @media (max-width:700px){.sitebar{gap:6px;padding:6px 8px}.sitebar a.brand{order:1;padding:4px 2px}.sitebar .jmchip{order:2;font-size:11px;padding:3px 8px;gap:5px}.jmlang button{padding:4px 8px;font-size:12px}.sitebar .jmlang{order:3;margin-left:auto}.sitebar .row{order:5;flex:1 1 100%}.sitebar small{display:none}.sitebar a{padding:6px 11px}
  button.b,.tools button,.opt,.tile,.spk{min-height:44px}.ls-main{padding-top:10px}.ls-head{padding:12px 14px}.ls-head h1{font-size:1.25rem}.ls-head p{font-size:.9rem}}
  .ls-head{padding:18px 16px;color:#fff}.ls-head h1{margin:0;font-size:1.5rem}.ls-head p{margin:4px 0 0;opacity:.92}
  .ls-main{max-width:900px;margin:0 auto;padding:16px clamp(12px,3vw,28px) 60px;font:17px/1.55 system-ui,Segoe UI,Roboto,sans-serif}
  .ls-ev{margin:22px 0 6px;font-size:1.15rem;border-bottom:3px solid var(--c);padding-bottom:4px;display:inline-block}
  .ls-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:10px}
  .ls-card{display:block;text-decoration:none;color:inherit;border:1px solid var(--line,#dde3ec);border-top:5px solid var(--c);border-radius:14px;padding:14px;background:var(--card,#fff)}
  .ls-card:hover{box-shadow:0 4px 14px #0002}.ls-card b{display:block;font-size:1.05rem}.ls-card .em{font-size:2rem}.ls-card span.d{color:var(--mut,#5a6678);font-size:.9rem}
  .ls-card.soon{opacity:.55;pointer-events:none;border-top-color:#aaa}
  @media (prefers-color-scheme:dark){.ls-main{background:#10151d;color:#e8edf4}.ls-card{background:#18202b;border-color:#2a3544}}
  `;
  const st = document.createElement("style"); st.textContent = css + `
  .bl .eu,.bl .es{display:block}.eu+.es:before{content:" · ";color:inherit;opacity:.6}.bl .eu+.es:before{content:""}.bl .es{opacity:1;font-size:.95em}
  [data-l=eu] .es,[data-l=es] .eu{display:none!important}
  [data-l=eu] .eu+.es:before,[data-l=es] .eu+.es:before{content:""}`; document.head.append(st);
  const nav = document.createElement("nav"); nav.className = "sitebar";
  nav.innerHTML = `<a class="brand" href="${base}">🚀 Jakin-mina</a>` + `<div class="row">` + (year ? `<a href="${yroot}" style="--c:#475569">${(YEARS.find((y) => y.y === year) || {}).e || "🎒"} ${yt(year)}</a>` : "") +
    (year ? ysubj(year).map((s) => `<a class="${s.k === cur ? "on" : ""}" style="--c:${s.c}" href="${yroot}${s.h}">${s.e} ${bi({ eu: s.t, es: s.es })}</a>`).join("") : YEARS.map((y) => `<a class="${y.h ? "" : "soon"}" href="${y.h || "#"}">${y.e} ${y.t}${y.h ? "" : " · laster"}</a>`).join("")) + `</div>`;
  document.body.prepend(nav);
  // app-like head: manifest, icons, iOS standalone, safe areas
  document.querySelectorAll('link[rel="manifest"],link[rel="apple-touch-icon"],link[rel="icon"],meta[name="theme-color"]').forEach((l) => l.remove());
  const addH = (tag, attrs) => { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); document.head.append(e); };
  addH("link", { rel: "manifest", href: base + "manifest.webmanifest" });
  addH("link", { rel: "icon", type: "image/png", href: base + "assets/icon-192.png" });
  addH("link", { rel: "apple-touch-icon", href: base + "assets/apple-touch-icon.png" });
  addH("meta", { name: "mobile-web-app-capable", content: "yes" }); addH("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
  addH("meta", { name: "apple-mobile-web-app-title", content: "Jakin-mina" }); addH("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
  const vp = document.querySelector('meta[name="viewport"]'); if (vp && !/viewport-fit/.test(vp.content)) vp.content += ",viewport-fit=cover";
  {
    const S0 = SUBJ.find((x) => x.k === cur);
    const back = window.APP_BACK || (window.LANDING ? yroot : (year && !cur ? base : ""));
    const pt = document.createElement("span"); pt.className = "ptitle"; pt.innerHTML = window.APP_TITLE ? bi(window.APP_TITLE) : S0 ? S0.e + " " + bi({ eu: S0.t, es: S0.es }) : (year ? ((YEARS.find((o) => o.y === year) || {}).e || "🎒") + " " + yt(year) : "🚀 Jakin-mina");
    nav.prepend(pt);
    if (back) { const bk = document.createElement("a"); bk.className = "back"; bk.href = back; bk.textContent = "‹"; bk.setAttribute("aria-label", "Back"); nav.prepend(bk); }
    nav.style.setProperty("--sc", S0 ? S0.c : "#17202e");
  }
  const S = SUBJ.find((s) => s.k === cur);
  if (window.LANDING && S) {
    const L = window.LANDING; document.title = (L.title.eu || L.title) + " · " + yt(year) + " · Jakin-mina";
    const main = document.createElement("div");
    main.style.setProperty("--c", S.c);
    main.innerHTML = `<div class="ls-head" style="background:${S.c}"><h1>${S.e} ${bi(L.title)}</h1><p>${bl(L.intro || "")}</p></div><div class="ls-main">` +
      L.evals.map((ev) => `<h2 class="ls-ev">${bi({ eu: ev.n + ". ebaluazioa", es: ev.n + "ª evaluación" })}</h2><div class="ls-grid">` +
        (ev.topics.length ? ev.topics.map((t) => `<a class="ls-card ${t.soon ? "soon" : ""}" href="${t.href || "#"}"><span class="em">${t.e}</span><b>${bi(t.title)}</b><span class="d">${bl(t.desc || "")}</span></a>`).join("") : `<div class="ls-card soon"><span class="em">⏳</span><b>${bi({ eu: "Laster", es: "Próximamente" })}</b></div>`) + `</div>`).join("") + `</div>`;
    nav.after(main);
  }
  // Shared language setting (EU / ES / EU+ES), default EU+ES, remembered across all pages
  const LK = "jm-lang"; let lang = "both";
  try { lang = localStorage.getItem(LK) || "both"; } catch (e) {}
  const lb = document.createElement("div"); lb.className = "jmlang";
  lb.innerHTML = '<button data-l="eu">EU</button><button data-l="es">ES</button><button data-l="both">EU+ES</button>';
  nav.append(lb);
  // Refresh button: drops the service worker and its caches, then reloads (progress in localStorage is kept)
  const rf = document.createElement("button"); rf.className = "jmref"; rf.type = "button"; rf.textContent = "🔄"; rf.title = "Eguneratu / Actualizar"; rf.setAttribute("aria-label", "Eguneratu / Actualizar");
  const rst = document.createElement("style"); rst.textContent = ".jmref{border:1px solid #ffffff55;background:transparent;color:#fff;border-radius:99px;padding:4px 9px;margin-left:6px;cursor:pointer;font-size:14px;line-height:1.2;min-width:44px;min-height:44px}"; document.head.append(rst);
  rf.onclick = async () => {
    rf.textContent = "…";
    try {
      if (navigator.serviceWorker) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map((r) => r.unregister())); }
      if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map((k) => caches.delete(k))); }
    } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("_r", Date.now()); location.replace(u.toString());
  };
  nav.append(rf);
  window.jmLang = () => lang;
  function applyLang(l, user) {
    lang = l; document.body.dataset.lang = l; document.body.dataset.l = l;
    lb.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.l === l));
    if (user) { try { localStorage.setItem(LK, l); } catch (e) {} }
    if (typeof window.setLang === "function") { try { window.setLang(l); } catch (e) {} }
    window.dispatchEvent(new CustomEvent("jm-lang", { detail: l }));
  }
  lb.onclick = (e) => { const b = e.target.closest("button"); if (b) applyLang(b.dataset.l, true); };
  applyLang(lang, false);
  const kit = document.createElement("script"); kit.src = base + "assets/kit.js"; document.head.append(kit);
  window.JM_YEAR = year;
  const gl = document.createElement("script"); gl.src = base + "assets/gameshub.js"; document.head.append(gl); // links to Games Hub practice games (UC-JM-07)
  const gs = document.createElement("script"); gs.src = base + "assets/gh-sync.js"; document.head.append(gs); // optional Games Hub sync, inert until the user clicks
  const ab = document.createElement("script"); ab.src = base + "assets/appbar.js"; document.head.append(ab);
  const theme = document.createElement("meta"); theme.name = "theme-color"; theme.content = S ? S.c : "#17202e"; document.head.append(theme);
  const pw = document.createElement("script"); pw.src = base + "assets/pwa.js"; document.head.append(pw);
})();
