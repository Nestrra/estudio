/* =========================================================
   Python en el navegador con Pyodide (se carga solo al
   primer "Ejecutar", ~10 MB, luego queda en caché).
   ========================================================= */
(function () {
  const BASE = window.PYODIDE_BASE || "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
  let loading = null;

  function load(onStatus) {
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      onStatus && onStatus("Cargando Python en el navegador… (solo la primera vez)");
      const s = document.createElement("script");
      s.src = BASE + "pyodide.js";
      s.onload = () => window.loadPyodide({ indexURL: BASE }).then(resolve, reject);
      s.onerror = () => reject(new Error("No se pudo descargar Pyodide. Revisa tu conexión a internet."));
      document.head.appendChild(s);
    }).catch((e) => { loading = null; throw e; });
    return loading;
  }

  // Ajustes para que el código "de escritorio" funcione en el navegador
  function adapt(code) {
    // asyncio.run(main()) → await main()  (Pyodide ya tiene un event loop corriendo)
    return code.replace(/^(\s*)asyncio\.run\((.*)\)\s*$/gm, "$1await $2");
  }

  function cleanError(msg) {
    const lines = String(msg).split("\n");
    const i = lines.findIndex((l) => l.includes('File "<exec>"'));
    const useful = i >= 0 ? ["Traceback (most recent call last):"].concat(lines.slice(i)) : lines.slice(-6);
    return useful.join("\n").trim();
  }

  // Ejecuta código y devuelve { out, error, ns }
  async function run(code, opts = {}) {
    const py = await load(opts.onStatus);
    const out = [];
    py.setStdout({ batched: (s) => out.push(s) });
    py.setStderr({ batched: (s) => out.push(s) });
    const ns = py.globals.get("dict")();
    ns.set("__name__", "__main__");
    let error = null;
    try {
      await py.runPythonAsync(adapt(code), { globals: ns });
    } catch (e) {
      error = cleanError(e.message || e);
    }
    return { out: out.join("\n"), error, ns };
  }

  window.PY = { load, run, isLoaded: () => !!loading };

  /* ---------- Widget: ejercicio autocorregido ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: (k) => { try { localStorage.removeItem(k); } catch {} },
  };

  const HARNESS = `
_results = []
def check(cond, msg):
    _results.append((bool(cond), msg))
`;

  window.WIDGETS = window.WIDGETS || {};
  window.WIDGETS.py = (root, mod, ctx) => {
    const lab = mod.lab;
    const key = `py-code:${ctx.courseId}:${mod.id}`;
    root.innerHTML = `
      <h3>🧑‍💻 ${esc(lab.title)}</h3>
      <div class="py-prompt">${lab.prompt}</div>
      <div class="py-editor-wrap">
        <div class="code-head"><span class="dots"><i></i><i></i><i></i></span><span>ejercicio.py</span><span class="muted" style="font-size:11px">Tab = 4 espacios</span></div>
        <textarea class="py-editor" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="btn sm" data-a="run">▶ Ejecutar</button>
        <button class="btn primary sm" data-a="check">✅ Comprobar</button>
        <button class="btn sm" data-a="hint">💡 Pista</button>
        <button class="btn sm" data-a="sol">👀 Solución</button>
        <button class="btn sm" data-a="reset">↺ Reiniciar</button>
      </div>
      <div class="py-status muted"></div>
      <pre class="py-out" hidden></pre>
      <div class="py-results"></div>`;
    const ed = root.querySelector(".py-editor");
    const outEl = root.querySelector(".py-out");
    const status = root.querySelector(".py-status");
    const results = root.querySelector(".py-results");
    ed.value = store.get(key) || lab.starter;
    const fit = () => { ed.style.height = "auto"; ed.style.height = Math.max(180, ed.scrollHeight + 4) + "px"; };
    fit();
    ed.addEventListener("input", () => { store.set(key, ed.value); fit(); });
    ed.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const { selectionStart: a, selectionEnd: b } = ed;
        ed.value = ed.value.slice(0, a) + "    " + ed.value.slice(b);
        ed.selectionStart = ed.selectionEnd = a + 4;
        store.set(key, ed.value);
      }
    });

    const busy = (on) => root.querySelectorAll("[data-a]").forEach((b) => (b.disabled = on));
    const showOut = (text, isErr) => {
      outEl.hidden = !text;
      outEl.textContent = text;
      outEl.classList.toggle("err", !!isErr);
    };
    const exec = async (withTests) => {
      busy(true); results.innerHTML = "";
      status.textContent = window.PY.isLoaded() ? "Ejecutando…" : "";
      try {
        const code = withTests ? HARNESS + "\n" + ed.value + "\n\n" + lab.tests : ed.value;
        const r = await window.PY.run(code, { onStatus: (s) => (status.textContent = s) });
        status.textContent = "";
        const text = [r.out, r.error].filter(Boolean).join("\n");
        showOut(text || (withTests ? "" : "(sin salida — usa print() para ver resultados)"), !!r.error);
        if (withTests) {
          const raw = r.ns.get("_results");
          const list = raw ? raw.toJs() : [];
          if (r.error && !list.length) {
            results.innerHTML = `<div class="verdict bad">Tu código lanzó un error antes de poder comprobarlo. Revisa la salida.</div>`;
          } else {
            const passed = list.filter(([ok]) => ok).length;
            const all = passed === list.length && list.length > 0 && !r.error;
            results.innerHTML = `
              <div class="py-checks">${list.map(([ok, msg]) => `<div class="stage"><span>${esc(msg)}</span><span class="st ${ok ? "ok" : "bad"}">${ok ? "OK" : "FALLA"}</span></div>`).join("")}</div>
              <div class="verdict ${all ? "ok" : "warn"}">${all ? "🎉 ¡Ejercicio resuelto! Todas las pruebas pasaron." : `${passed} de ${list.length} pruebas pasan. ¡Sigue intentando!`}</div>`;
            if (all && ctx.onSolved) ctx.onSolved();
          }
        }
        r.ns.destroy && r.ns.destroy();
      } catch (e) {
        status.textContent = "";
        showOut("⚠️ " + e.message, true);
      }
      busy(false);
    };
    root.querySelector('[data-a="run"]').onclick = () => exec(false);
    root.querySelector('[data-a="check"]').onclick = () => exec(true);
    root.querySelector('[data-a="hint"]').onclick = () => { results.innerHTML = `<div class="tip"><b>Pista:</b> ${lab.hint}</div>`; };
    root.querySelector('[data-a="sol"]').onclick = (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "¿Seguro? Toca otra vez"; return; }
      ed.value = lab.solution; store.set(key, ed.value); fit();
      b.textContent = "👀 Solución"; delete b.dataset.sure;
    };
    root.querySelector('[data-a="reset"]').onclick = () => { ed.value = lab.starter; store.del(key); fit(); showOut(""); results.innerHTML = ""; };
  };
})();
