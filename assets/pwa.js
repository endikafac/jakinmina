/* Jakin-mina PWA: service worker registration, "Update" banner, "Install" prompt (Android/desktop) and iOS hint. */
(function () {
  const base = window.SITE_BASE || "/";
  const g = () => (window.jmLang ? window.jmLang() : "both");
  const tt = (eu, es) => { const l = g(); return l === "eu" ? eu : l === "es" ? es : eu + " / " + es; };
  const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const KEY = "jm-inst";
  const dismissed = () => { try { return Date.now() - (+localStorage.getItem(KEY) || 0) < 14 * 864e5; } catch (e) { return false; } };
  const css = `.jmpwa{position:fixed;left:50%;transform:translateX(-50%);z-index:10000;width:min(560px,94vw);border-radius:16px;padding:12px 14px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px #0005;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .jmpwa.upd{top:max(10px,env(safe-area-inset-top));background:#1d5fd1;color:#fff}
  .jmpwa.ins{bottom:84px;background:#fff;color:#17202e;border:2px solid #1d5fd1}
  .jmpwa span{flex:1 1 200px}.jmpwa button{border:0;border-radius:99px;padding:9px 16px;font:inherit;font-weight:700;cursor:pointer;min-height:40px}
  .jmpwa.upd button{background:#fff;color:#1d5fd1}.jmpwa.ins button.go{background:#1d5fd1;color:#fff}.jmpwa.ins button.no{background:transparent;color:#5a6678}
  @media (prefers-color-scheme:dark){.jmpwa.ins{background:#18202b;color:#e8edf4}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);

  /* ---- service worker + update ---- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    let reloading = false; const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!had || reloading) return; reloading = true; location.reload(); });
    navigator.serviceWorker.register(base + "sw.js", { updateViaCache: "none" }).then((reg) => {
      reg.update().catch(() => {});
      const askUpdate = (w) => {
        if (document.querySelector(".jmpwa.upd")) return;
        const b = document.createElement("div"); b.className = "jmpwa upd";
        b.innerHTML = `<span>🔄 <b>${tt("Bertsio berria dago", "Hay una versión nueva")}</b><br>${tt("Eguneratu eta aurrera.", "Actualiza y sigue.")}</span><button>${tt("Eguneratu", "Actualizar")}</button>`;
        b.querySelector("button").onclick = () => { b.querySelector("button").textContent = "..."; w.postMessage("SKIP_WAITING"); };
        document.body.append(b);
      };
      if (reg.waiting && navigator.serviceWorker.controller) askUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing; if (!nw) return;
        nw.addEventListener("statechange", () => { if (nw.state === "installed" && navigator.serviceWorker.controller) askUpdate(nw); });
      });
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    }).catch(() => {});
  }

  /* ---- install ---- */
  let dp = null;
  window.jmCanInstall = () => !standalone() && (!!dp || ios);
  window.jmInstall = async () => {
    if (dp) { dp.prompt(); try { await dp.userChoice; } catch (e) {} dp = null; document.querySelector(".jmpwa.ins")?.remove(); return; }
    if (ios) showIos(true);
  };
  function showIos(force) {
    if (document.querySelector(".jmpwa.ins")) return;
    const b = document.createElement("div"); b.className = "jmpwa ins";
    b.innerHTML = `<span>📲 <b>${tt("Instalatu aplikazioa", "Instala la app")}</b><br>${tt("Safarin: partekatu ⬆️ eta «Hasierako pantailara gehitu».", "En Safari: pulsa compartir ⬆️ y «Añadir a pantalla de inicio».")}</span><button class="no">OK</button>`;
    b.querySelector("button").onclick = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} b.remove(); };
    document.body.append(b);
  }
  function showBanner() {
    if (standalone() || dismissed() || document.querySelector(".jmpwa.ins")) return;
    const b = document.createElement("div"); b.className = "jmpwa ins";
    b.innerHTML = `<span>📲 <b>${tt("Instalatu Jakin-mina", "Instala Jakin-mina")}</b><br>${tt("Aplikazio bezala erabili, konexiorik gabe ere.", "Úsala como una app, también sin conexión.")}</span><button class="go">${tt("Instalatu", "Instalar")}</button><button class="no">${tt("Orain ez", "Ahora no")}</button>`;
    b.querySelector(".go").onclick = () => window.jmInstall();
    b.querySelector(".no").onclick = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} b.remove(); };
    document.body.append(b);
  }
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); dp = e; setTimeout(showBanner, 4000); });
  addEventListener("appinstalled", () => { dp = null; document.querySelector(".jmpwa.ins")?.remove(); });
  if (ios && !standalone() && !dismissed()) setTimeout(() => showIos(false), 6000);
})();
