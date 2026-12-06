/* Shared site shell: same top menu on every page, one colour per subject.
   Usage: <script src="../assets/shell.js" data-subject="ingles"></script> at the end of <body>.
   Landing pages define window.LANDING before loading it. */
(function () {
  const me = document.currentScript;
  const base = me.src.replace(/assets\/shell\.js.*$/, "");
  const cur = me.dataset.subject || "";
  const year = me.dataset.year || "";
  const yroot = year ? base + year + "/" : base;
  const YEARS = [{ y: "5", t: "5. maila", e: "🎒", h: base + "5/" }, { y: "2", t: "2. maila", e: "🧸", h: null }];
  const SUBJ = [
    { k: "ingles", t: "Ingelesa", es: "Inglés", e: "🦁", c: "#1d5fd1", h: "ingelesa/" },
    { k: "lectura", t: "Irakurmena", es: "Lectura", e: "📖", c: "#7b3fe4", h: "irakurmena/" },
    { k: "ef", t: "Gorputz Hezkuntza", es: "Ed. Física", e: "🏃", c: "#0d6e5b", h: "gorputza/" },
    { k: "inguru", t: "Inguru", es: "Conocimiento", e: "🌍", c: "#c2410c", h: "inguru/" },
  ];
  window.SITE_SUBJECTS = SUBJ; window.SITE_BASE = base; window.SITE_YEARS = YEARS;
  const css = `
  .sitebar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:#17202e;color:#fff;font:14px/1.2 system-ui,Segoe UI,Roboto,sans-serif}
  .sitebar a{color:#fff;text-decoration:none;border-radius:99px;padding:6px 12px;border:1px solid #ffffff33;white-space:nowrap}
  .sitebar a:hover{background:#ffffff1f}
  .sitebar a.brand{font-weight:800;border:0;padding-left:4px}
  .sitebar a.on{background:var(--c);border-color:var(--c);font-weight:700}
  .sitebar a.soon{opacity:.55}
  .sitebar .row{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:1}
  .sitebar .row::-webkit-scrollbar{display:none}
  .jmlang{display:flex;margin-left:auto}.jmlang button{border:1px solid #ffffff55;background:transparent;color:#fff;padding:5px 11px;cursor:pointer;font:inherit;font-size:13px;font-weight:700}.jmlang button:first-child{border-radius:99px 0 0 99px}.jmlang button:last-child{border-radius:0 99px 99px 0}.jmlang button.on{background:#fff;color:#17202e}
  .bar .lang,#lang{display:none!important}
  [data-l=eu] .es,[data-l=es] .eu{display:none}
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
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  const nav = document.createElement("nav"); nav.className = "sitebar";
  nav.innerHTML = `<a class="brand" href="${base}">🚀 Jakin-mina</a>` + `<div class="row">` + (year ? `<a href="${yroot}" style="--c:#475569">${(YEARS.find((y) => y.y === year) || {}).e || "🎒"} ${year}. maila</a>` : "") +
    (year ? SUBJ.map((s) => `<a class="${s.k === cur ? "on" : ""}" style="--c:${s.c}" href="${yroot}${s.h}">${s.e} ${s.t} <small style="opacity:.8">· ${s.es}</small></a>`).join("") : YEARS.map((y) => `<a class="${y.h ? "" : "soon"}" href="${y.h || "#"}">${y.e} ${y.t}${y.h ? "" : " · laster"}</a>`).join("")) + `</div>`;
  document.body.prepend(nav);
  const S = SUBJ.find((s) => s.k === cur);
  if (window.LANDING && S) {
    const L = window.LANDING; document.title = L.title + " · " + year + ". maila · Jakin-mina";
    const main = document.createElement("div");
    main.style.setProperty("--c", S.c);
    main.innerHTML = `<div class="ls-head" style="background:${S.c}"><h1>${S.e} ${L.title}</h1><p>${L.intro || ""}</p></div><div class="ls-main">` +
      L.evals.map((ev) => `<h2 class="ls-ev">${ev.n}. ebaluazioa · ${ev.n}ª evaluación</h2><div class="ls-grid">` +
        (ev.topics.length ? ev.topics.map((t) => `<a class="ls-card ${t.soon ? "soon" : ""}" href="${t.href || "#"}"><span class="em">${t.e}</span><b>${t.title}</b><span class="d">${t.desc || ""}</span></a>`).join("") : `<div class="ls-card soon"><span class="em">⏳</span><b>Laster / Próximamente</b></div>`) + `</div>`).join("") + `</div>`;
    nav.after(main);
  }
  // Shared language setting (EU / ES / EU+ES), default EU+ES, remembered across all pages
  const LK = "jm-lang"; let lang = "both";
  try { lang = localStorage.getItem(LK) || "both"; } catch (e) {}
  const lb = document.createElement("div"); lb.className = "jmlang";
  lb.innerHTML = '<button data-l="eu">EU</button><button data-l="es">ES</button><button data-l="both">EU+ES</button>';
  nav.append(lb);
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
  const ab = document.createElement("script"); ab.src = base + "assets/appbar.js"; document.head.append(ab);
  const theme = document.createElement("meta"); theme.name = "theme-color"; theme.content = S ? S.c : "#17202e"; document.head.append(theme);
})();
