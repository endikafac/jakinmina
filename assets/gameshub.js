/* Games Hub links: ONE source of truth for the course -> Games Hub parameters table (UC-JM-07).
   Loaded by assets/shell.js. Tested by tools/gameshub.test.mjs (every Jakin-mina course exists, origin is fixed).
   calculoMental accepts ?course=p1..p6|e1|e2|adult (calculoMental-EFC/data.js COURSES). robot-EFC and giraEncaja-EFC
   choose their age band inside the game, so they get no parameter. Table follows docs/specs/05-course-age-table.md
   of the Games Hub repo (proposal pending the owner's approval). */
(function (root) {
  "use strict";
  var ORIGIN = "https://gameshub-efc.web.app";
  var GAMES = {
    calculoMental: { path: "/calculoMental-EFC/index.html", emoji: "🧮", eu: "Buruko kalkulua", es: "Cálculo mental" },
    robot: { path: "/robot-EFC/index.html", emoji: "🤖", eu: "Robota programatu", es: "Programa el robot" },
    giraEncaja: { path: "/giraEncaja-EFC/index.html", emoji: "🧩", eu: "Ikusmen espaziala", es: "Visión espacial" },
  };
  // Jakin-mina folder -> calculoMental course. ESO 3-4 and Bachillerato have no own course in the game: they use the last one (e2).
  var COURSES = { "1": "p1", "2": "p2", "3": "p3", "4": "p4", "5": "p5", "6": "p6", e1: "e1", e2: "e2", e3: "e2", e4: "e2", b1: "e2", b2: "e2" };
  var GAME_COURSES = ["p1", "p2", "p3", "p4", "p5", "p6", "e1", "e2", "adult"];
  var TITLE = { eu: "Praktikatu gehiago Games Hub-en", es: "Practica más en Games Hub" };
  var NOTE = { eu: "Beste fitxa batean irekitzen da.", es: "Se abre en otra pestaña." };

  function url(game, year) {
    var g = GAMES[game];
    if (!g) return null;
    var u = ORIGIN + g.path;
    if (game === "calculoMental" && year && COURSES[year]) u += "?course=" + COURSES[year];
    return u;
  }
  function links(year) {
    return Object.keys(GAMES).map(function (k) { return { game: k, href: url(k, year), emoji: GAMES[k].emoji, eu: GAMES[k].eu, es: GAMES[k].es }; });
  }
  var api = { ORIGIN: ORIGIN, GAMES: GAMES, COURSES: COURSES, GAME_COURSES: GAME_COURSES, TITLE: TITLE, NOTE: NOTE, url: url, links: links };
  root.JM_GAMESHUB = api;

  function render() {
    var doc = root.document; if (!doc) return;
    var main = doc.querySelector("main"); if (!main || doc.getElementById("gh-practice")) return;
    var year = root.JM_YEAR || "";
    if (year && !COURSES[year]) return;
    var bi = root.jmBi || function (o) { return '<span class="eu">' + o.eu + '</span><span class="es">' + o.es + "</span>"; };
    var st = doc.createElement("style");
    st.textContent = "#gh-practice{max-width:900px;margin:0 auto;padding:0 clamp(12px,3vw,28px) 48px;box-sizing:border-box}" +
      "#gh-practice h2{margin:0 4px 6px;font-size:1.15rem;color:#334155}#gh-practice p{margin:0 4px 10px;font-size:.92rem;color:#475569}" +
      "#gh-practice .ghl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}" +
      "#gh-practice a{display:flex;align-items:center;gap:10px;min-height:56px;box-sizing:border-box;padding:10px 14px;background:#fff;border:1px solid #dde3ec;border-radius:14px;color:#17202e;text-decoration:none;font-weight:600;overflow-wrap:anywhere}" +
      "#gh-practice a:hover,#gh-practice a:focus-visible{box-shadow:0 4px 14px #0002;outline:2px solid #0891b2}#gh-practice .em{font-size:1.6rem}" +
      "@media (prefers-color-scheme:dark){#gh-practice h2{color:#e8edf4}#gh-practice p{color:#9aa7b8}#gh-practice a{background:#18202b;border-color:#2a3544;color:#e8edf4}}";
    doc.head.appendChild(st);
    var sec = doc.createElement("section"); sec.id = "gh-practice"; sec.setAttribute("aria-labelledby", "gh-practice-t");
    sec.innerHTML = '<h2 id="gh-practice-t">' + bi(TITLE) + "</h2><p>" + bi(NOTE) + '</p><div class="ghl">' +
      links(year).map(function (l) { return '<a href="' + l.href + '" target="_blank" rel="noopener"><span class="em" aria-hidden="true">' + l.emoji + "</span><span>" + bi(l) + "</span></a>"; }).join("") + "</div>";
    main.insertAdjacentElement("afterend", sec);
  }
  if (root.document) { if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", render); else render(); }
})(typeof window !== "undefined" ? window : globalThis);
