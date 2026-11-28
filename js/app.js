/* =========================================================
   App shell multi-curso: carga de cursos, router por hash,
   vistas, glosario, quizzes y progreso local.
   Rutas:
     #/                         inicio
     #/cursos                   catálogo
     #/c/<curso>                página del curso
     #/c/<curso>/m/<mod>[/lab|/quiz]
     #/c/<curso>/glosario[/<term>]
     #/c/<curso>/quiz
     #/progreso   #/mas
   ========================================================= */
(function () {
  const app = document.getElementById("app");
  const LEVELS = window.LEVELS;
  const LEVEL_KEYS = Object.keys(LEVELS);
  let COURSES = [];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vars = (x) => `--m1:${x.colors[0]};--m2:${x.colors[1]}`;
  const getCourse = (id) => COURSES.find((c) => c.id === id);
  const href = {
    course: (c) => `#/c/${c.id}`,
    mod: (c, m, tab) => `#/c/${c.id}/m/${m.id}${tab ? "/" + tab : ""}`,
    glos: (c, t) => `#/c/${c.id}/glosario${t ? "/" + t : ""}`,
    quiz: (c) => `#/c/${c.id}/quiz`,
  };

  /* ---------- Carga de cursos ---------- */
  const loadScript = (src) => new Promise((res) => {
    const s = document.createElement("script");
    s.src = src; s.onload = () => res(true); s.onerror = () => res(false);
    document.body.appendChild(s);
  });

  /* ---------- Progreso (localStorage) ---------- */
  const KEY = "aieng-progress-v1";
  let progress = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch {} };

  // Migra el progreso de la versión de un solo curso (AI Engineer)
  function migrate() {
    if (progress.v === 2) return;
    const pre = (obj) => Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => [k.includes(":") && k.split(":").length > 2 ? k : "ai-engineer:" + k, v]));
    progress.done = pre(progress.done);
    progress.quiz = Object.fromEntries(Object.entries(progress.quiz || {}).map(([k, v]) => [k.includes(":") ? k : "ai-engineer:" + k, v]));
    progress.missed = pre(progress.missed);
    if (typeof progress.last === "string") progress.last = { c: "ai-engineer", m: progress.last };
    progress.labs = progress.labs || {};
    progress.v = 2;
    save();
  }

  const isDone = (c, m, i) => !!(progress.done && progress.done[`${c.id}:${m.id}:${i}`]);
  const toggleDone = (c, m, i) => {
    progress.done = progress.done || {};
    const k = `${c.id}:${m.id}:${i}`;
    progress.done[k] ? delete progress.done[k] : (progress.done[k] = Date.now());
    progress.last = { c: c.id, m: m.id };
    save();
  };
  const modPct = (c, m) => Math.round(m.concepts.filter((_, i) => isDone(c, m, i)).length / m.concepts.length * 100);
  const quizOf = (c, m) => (progress.quiz && progress.quiz[`${c.id}:${m.id}`]) || null;
  const isMastered = (c, m) => { const q = quizOf(c, m); return !!q && q.best >= 80; };
  const labDone = (c, m) => !!(progress.labs && progress.labs[`${c.id}:${m.id}`]);
  const courseStats = (c) => {
    const all = c.modules.reduce((a, m) => a + m.concepts.length, 0);
    const done = c.modules.reduce((a, m) => a + m.concepts.filter((_, i) => isDone(c, m, i)).length, 0);
    return { all, done, pct: all ? Math.round(done / all * 100) : 0, mastered: c.modules.filter((m) => isMastered(c, m)).length, labs: c.modules.filter((m) => labDone(c, m)).length };
  };
  const globalStats = () => {
    const s = COURSES.map(courseStats);
    const all = s.reduce((a, x) => a + x.all, 0), done = s.reduce((a, x) => a + x.done, 0);
    return { all, done, pct: all ? Math.round(done / all * 100) : 0, mastered: s.reduce((a, x) => a + x.mastered, 0), modules: COURSES.reduce((a, c) => a + c.modules.length, 0) };
  };
  let pendingConcept = null;

  /* ---------- Glosario por curso ---------- */
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const letterOf = (t) => { const ch = t.normalize("NFD").replace(/^[^A-Za-z0-9]+/, "")[0] || "#"; return /[A-Za-z]/.test(ch) ? ch.toUpperCase() : "#"; };
  function prepareGlossary(c) {
    const list = (c.glossary || []).slice().sort((a, b) => a.term.replace(/^\W+/, "").localeCompare(b.term.replace(/^\W+/, ""), "es"));
    const aliasMap = {};
    list.forEach((g) => (g.match || []).forEach((a) => (aliasMap[a.toLowerCase()] = g)));
    const aliases = Object.keys(aliasMap).sort((a, b) => b.length - a.length);
    c._g = {
      list,
      bySlug: Object.fromEntries(list.map((g) => [slug(g.term), g])),
      byName: Object.fromEntries(list.map((g) => [g.term.toLowerCase(), g])),
      aliasMap,
      re: aliases.length ? new RegExp(`(?<![\\p{L}\\d_-])(${aliases.map(reEsc).join("|")})(?![\\p{L}\\d_-])`, "giu") : null,
    };
  }

  function linkify(container, c, skip) {
    const G = c._g; if (!G || !G.re || !container) return;
    const used = new Set(skip ? [skip] : []);
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.parentElement.closest("pre, code, a, button, .gl-term, h4, .code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      G.re.lastIndex = 0;
      let m, last = 0, frag = null;
      while ((m = G.re.exec(text))) {
        const g = G.aliasMap[m[1].toLowerCase()];
        if (!g || used.has(g.term)) continue;
        used.add(g.term);
        frag = frag || document.createDocumentFragment();
        frag.append(text.slice(last, m.index));
        const span = document.createElement("span");
        span.className = "gl-term"; span.tabIndex = 0; span.setAttribute("role", "button");
        span.dataset.term = slug(g.term); span.dataset.course = c.id; span.textContent = m[1];
        frag.append(span);
        last = m.index + m[1].length;
      }
      if (frag) { frag.append(text.slice(last)); node.replaceWith(frag); }
    });
  }

  const pop = document.createElement("div");
  pop.className = "gl-pop"; pop.hidden = true;
  document.body.appendChild(pop);
  function openPop(el) {
    const c = getCourse(el.dataset.course); if (!c) return;
    const g = c._g.bySlug[el.dataset.term]; if (!g) return;
    const m = c.modules.find((x) => x.id === g.module);
    pop.setAttribute("style", vars(m || c));
    pop.innerHTML = `
      <div class="gl-pop-head"><b>${esc(g.term)}</b><button class="gl-close" aria-label="Cerrar">×</button></div>
      <p>${g.def}</p>
      <div class="row"><a class="btn sm" href="${href.glos(c, slug(g.term))}">Ver en glosario →</a>${m ? `<span class="pill">M${m.num}</span>` : ""}</div>`;
    pop.hidden = false;
    if (window.innerWidth >= 900) {
      const r = el.getBoundingClientRect(), w = 340;
      pop.style.left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12) + "px";
      pop.style.top = r.bottom + 8 + "px";
      requestAnimationFrame(() => { if (r.bottom + 8 + pop.offsetHeight > window.innerHeight - 12) pop.style.top = r.top - pop.offsetHeight - 8 + "px"; });
    }
    pop.querySelector(".gl-close").onclick = closePop;
    pop.querySelector("a").onclick = closePop;
  }
  function closePop() { pop.hidden = true; }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".gl-term");
    if (t && t.dataset.course) { e.stopPropagation(); openPop(t); return; }
    if (!e.target.closest(".gl-pop")) closePop();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePop();
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("gl-term")) { e.preventDefault(); openPop(e.target); }
  });
  window.addEventListener("scroll", () => { if (window.innerWidth >= 900) closePop(); }, { passive: true });

  /* ---------- Código: resaltado + ejecución ---------- */
  const KW = "def|return|import|from|as|class|if|elif|else|for|while|in|not|and|or|is|None|True|False|with|try|except|finally|raise|async|await|lambda|yield|pass|break|continue|global|nonlocal|match|case|const|let|var|function|new|export|SELECT|FROM|WHERE|ORDER|BY|LIMIT|CREATE|TABLE|INDEX|ON|USING|EXTENSION|IF|NOT|EXISTS|PRIMARY|KEY|AS|RUN|COPY|WORKDIR|CMD|USER";
  const TOKEN_RE = new RegExp(String.raw`(#[^\n]*|//[^\n]*|--[^\n]*)|("""[\s\S]*?"""|f?"(?:\\.|[^"\\\n])*"|f?'(?:\\.|[^'\\\n])*')|\b(\d[\d_]*(?:\.\d+)?)\b|\b(` + KW + String.raw`)\b|\b([A-Za-z_]\w*)(?=\()|(@[\w.]+)`, "g");
  const highlight = (src, lang) => {
    if (["text", "markdown"].includes(lang)) return esc(src);
    let out = "", last = 0, m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      const [t, cm, s, n, k, f, d] = m;
      if (cm) out += (cm.startsWith("--") && lang !== "sql") || (cm.startsWith("#") && lang === "json") ? esc(cm) : `<span class="tk-c">${esc(cm)}</span>`;
      else if (s) out += `<span class="tk-s">${esc(s)}</span>`;
      else if (n) out += `<span class="tk-n">${esc(n)}</span>`;
      else if (k) out += `<span class="tk-k">${esc(k)}</span>`;
      else if (f) out += `<span class="tk-f">${esc(f)}</span>`;
      else if (d) out += `<span class="tk-f">${esc(d)}</span>`;
      else out += esc(t);
      last = m.index + t.length;
    }
    return out + esc(src.slice(last));
  };
  const codeBlock = (code, runnable) => `
    <div class="code ${runnable ? "runnable" : ""}">
      <div class="code-head"><span class="dots"><i></i><i></i><i></i></span><span>${code.lang}${runnable ? " · editable" : ""}</span>
        <span class="row" style="gap:6px">${runnable ? `<button class="run-btn">▶ Ejecutar</button>` : ""}<button class="copy-btn">Copiar</button></span></div>
      <pre><code ${runnable ? `contenteditable="plaintext-only" spellcheck="false"` : ""}>${highlight(code.src, code.lang)}</code></pre>
      ${runnable ? `<pre class="py-out" hidden></pre>` : ""}
    </div>`;
  function bindCode(root) {
    root.querySelectorAll(".copy-btn").forEach((b) => (b.onclick = () => {
      const txt = b.closest(".code").querySelector("code").innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { b.textContent = "¡Copiado!"; setTimeout(() => (b.textContent = "Copiar"), 1400); }).catch(() => toast("No se pudo copiar"));
    }));
    root.querySelectorAll(".run-btn").forEach((b) => (b.onclick = async () => {
      const box = b.closest(".code"), out = box.querySelector(".py-out");
      b.disabled = true; b.textContent = "⏳";
      out.hidden = false; out.classList.remove("err");
      out.textContent = window.PY.isLoaded() ? "Ejecutando…" : "Cargando Python en el navegador… (solo la primera vez)";
      try {
        const r = await window.PY.run(box.querySelector("code").innerText);
        out.textContent = [r.out, r.error].filter(Boolean).join("\n") || "(sin salida)";
        out.classList.toggle("err", !!r.error);
        r.ns.destroy && r.ns.destroy();
      } catch (e) { out.textContent = "⚠️ " + e.message; out.classList.add("err"); }
      b.disabled = false; b.textContent = "▶ Ejecutar";
    }));
  }

  /* ---------- Quiz ---------- */
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LETTERS = ["A", "B", "C", "D", "E"];

  function renderQuiz(container, c, m, root) {
    const bank = (c.quizzes || {})[m.id] || [];
    if (!bank.length) { container.innerHTML = `<div class="lab"><p class="muted">Este módulo aún no tiene quiz.</p></div>`; return; }
    const qs = bank.map((q, idx) => ({ ...q, idx, opts: shuffle(q.options.map((text, i) => ({ text, ok: i === q.correct }))) }));
    let i = 0, score = 0, answered = false;
    const wrong = [];
    const prev = quizOf(c, m);
    const reviewLink = (q) => q.concept != null && m.concepts[q.concept] ? `<button class="btn sm review" data-c="${q.concept}">📖 Repasar: ${esc(m.concepts[q.concept].title)}</button>` : "";

    const show = () => {
      answered = false;
      const q = qs[i];
      container.innerHTML = `
        <div class="quiz">
          <div class="quiz-top"><span>Pregunta <b>${i + 1}</b> de ${qs.length}</span><span>✅ ${score}</span></div>
          <div class="bar quiz-bar"><span style="width:${(i / qs.length) * 100}%"></span></div>
          <h3 class="quiz-q">${q.q}</h3>
          ${q.code ? codeBlock({ lang: q.lang || (/SELECT/.test(q.code) ? "sql" : "python"), src: q.code }, false) : ""}
          <div class="quiz-opts">${q.opts.map((o, k) => `<button class="quiz-opt" data-k="${k}"><span class="quiz-letter">${LETTERS[k]}</span><span>${o.text}</span></button>`).join("")}</div>
          <div class="quiz-feedback" hidden></div>
          ${prev ? `<p class="muted quiz-prev">Tu mejor puntaje: ${prev.best}% · ${prev.attempts} intento${prev.attempts > 1 ? "s" : ""}</p>` : ""}
        </div>`;
      container.querySelector(".copy-btn")?.remove();
      container.querySelectorAll(".quiz-opt").forEach((b) => (b.onclick = () => answer(+b.dataset.k)));
    };
    const answer = (k) => {
      if (answered) return;
      answered = true;
      const q = qs[i], ok = q.opts[k].ok;
      if (ok) score++; else wrong.push(q);
      container.querySelectorAll(".quiz-opt").forEach((b, n) => { b.disabled = true; if (q.opts[n].ok) b.classList.add("correct"); else if (n === k) b.classList.add("wrong"); });
      const fb = container.querySelector(".quiz-feedback");
      fb.hidden = false;
      fb.className = "quiz-feedback " + (ok ? "ok" : "bad");
      fb.innerHTML = `<b>${ok ? "¡Correcto! 🎉" : "No es esa 😅"}</b><p>${q.explain}</p>
        <div class="row">${!ok ? reviewLink(q) : ""}<button class="btn primary sm next-q">${i < qs.length - 1 ? "Siguiente →" : "Ver resultado 🏁"}</button></div>`;
      fb.querySelector(".next-q").onclick = next;
      bindReview(fb);
      container.querySelector(".quiz-top span:last-child").textContent = "✅ " + score;
      fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const bindReview = (el) => el.querySelectorAll(".review").forEach((b) => (b.onclick = () => {
      pendingConcept = +b.dataset.c;
      root.querySelector('.seg button[data-tab="conceptos"]').click();
    }));
    const scrollTop = () => window.scrollTo({ top: container.getBoundingClientRect().top + window.scrollY - 140, behavior: "smooth" });
    const next = () => { if (i < qs.length - 1) { i++; show(); scrollTop(); } else finish(); };
    const finish = () => {
      const pct = Math.round((score / qs.length) * 100), key = `${c.id}:${m.id}`;
      progress.quiz = progress.quiz || {};
      const old = progress.quiz[key] || { best: 0, attempts: 0 };
      const wasMastered = old.best >= 80;
      progress.quiz[key] = { best: Math.max(old.best, pct), last: pct, attempts: old.attempts + 1, at: Date.now() };
      progress.missed = progress.missed || {};
      qs.forEach((q) => { const mk = `${key}:${q.idx}`; if (wrong.includes(q)) progress.missed[mk] = Date.now(); else delete progress.missed[mk]; });
      save();
      const mastered = pct >= 80;
      const idx = c.modules.indexOf(m), nextMod = c.modules[idx + 1];
      container.innerHTML = `
        <div class="quiz quiz-end">
          <div class="ring" style="--p:${pct}"><div><b>${pct}%</b><span>${score}/${qs.length} correctas</span></div></div>
          <h3>${mastered ? "🏆 ¡Módulo dominado!" : pct >= 50 ? "Vas bien, un repaso más 💪" : "Repasa los conceptos y vuelve a intentarlo 📖"}</h3>
          <p class="muted">${mastered ? "Superaste el 80 %." : "Necesitas 80 % para marcar el módulo como dominado."} Mejor puntaje: ${progress.quiz[key].best}%</p>
          ${wrong.length ? `<div class="quiz-review"><h5>Para repasar (${wrong.length})</h5>${wrong.map((q) => `
            <div class="quiz-miss"><div>${q.q}</div><div class="quiz-ans">✔ ${q.options[q.correct]}</div>${reviewLink(q)}</div>`).join("")}</div>` : ""}
          <div class="row" style="justify-content:center;margin-top:16px">
            <button class="btn retry">↺ Reintentar</button>
            ${nextMod ? `<a class="btn primary" href="${href.mod(c, nextMod)}" style="${vars(nextMod)}">Módulo ${nextMod.num} →</a>` : `<a class="btn primary" href="${href.quiz(c)}">Ver todos los quizzes</a>`}
          </div>
        </div>`;
      container.querySelector(".retry").onclick = () => renderQuiz(container, c, m, root);
      bindReview(container);
      const pill = root.querySelector("#modQuiz");
      if (pill) pill.textContent = (isMastered(c, m) ? "🏆 Dominado · " : "Quiz · ") + progress.quiz[key].best + "%";
      renderSide();
      if (mastered && !wasMastered) toast(`🏆 ¡Módulo ${m.num} dominado!`);
      scrollTop();
    };
    const onKey = (e) => {
      if (!container.isConnected || !container.querySelector(".quiz") || /input|textarea/i.test(e.target.tagName) || e.target.isContentEditable) return;
      const k = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
      if (!answered && k >= 0 && k < (qs[i]?.opts.length || 0) && container.querySelector(".quiz-opt")) answer(k);
      else if (answered && e.key === "Enter" && container.querySelector(".next-q")) { e.preventDefault(); next(); }
    };
    if (window.__quizKey) document.removeEventListener("keydown", window.__quizKey);
    window.__quizKey = onKey;
    document.addEventListener("keydown", onKey);
    show();
  }

  /* ---------- Componentes ---------- */
  const levelBadge = (lv) => LEVELS[lv] ? `<span class="lvl lvl-${lv}">${LEVELS[lv].icon} ${LEVELS[lv].label}</span>` : "";
  const modCard = (c, m) => `
    <a class="mod-card" href="${href.mod(c, m)}" style="${vars(m)}">
      <div class="mod-top">
        <div class="mod-icon">${m.icon}</div>
        <div><div class="mod-num">MÓDULO ${m.num}</div><h4>${m.title}</h4></div>
      </div>
      <p>${m.short}</p>
      <div class="mod-meta"><span>${isMastered(c, m) ? "🏆 " : ""}${labDone(c, m) ? "✅ " : ""}${m.concepts.length} conceptos</span><div class="bar"><span style="width:${modPct(c, m)}%"></span></div><span>${modPct(c, m)}%</span></div>
    </a>`;
  const courseCard = (c) => {
    const s = courseStats(c);
    const lv = LEVEL_KEYS.filter((k) => c.modules.some((m) => m.level === k));
    return `
    <a class="course-card" href="${href.course(c)}" style="${vars(c)}">
      <div class="course-icon">${c.icon}</div>
      <div class="course-body">
        <h4>${c.title}</h4>
        <p>${c.tagline}</p>
        <div class="row" style="gap:6px;margin:8px 0">${lv.map(levelBadge).join("")}</div>
        <div class="mod-meta"><span>${c.modules.length} módulos · ${s.all} conceptos</span><div class="bar"><span style="width:${s.pct}%"></span></div><span>${s.pct}%</span></div>
      </div>
    </a>`;
  };
  const upcomingCards = () => (window.UPCOMING || []).map((u) => `
    <div class="course-card soon">
      <div class="course-icon">${u.icon}</div>
      <div class="course-body"><div class="mod-num">PRÓXIMAMENTE</div><h4>${u.title}</h4><p>${u.tagline}</p></div>
    </div>`).join("");

  /* ---------- Vistas ---------- */
  const views = {
    inicio() {
      const g = globalStats();
      const last = progress.last && getCourse(progress.last.c);
      const lastMod = last && last.modules.find((m) => m.id === progress.last.m);
      return {
        title: "Estudio",
        html: `
        <section class="hero">
          <div class="eyebrow">Tu plataforma de estudio</div>
          <h2>Aprende, practica y domina</h2>
          <p>Cursos con conceptos, ejemplos de código, laboratorios interactivos, glosario y quizzes. Todo en un solo lugar, en el celular o en el PC.</p>
          <div class="row">
            ${lastMod ? `<a class="btn primary" href="${href.mod(last, lastMod)}" style="${vars(last)}">Continuar · ${last.icon} ${last.title} M${lastMod.num} →</a>` : `<a class="btn primary" href="${href.course(COURSES[0])}">Empezar con ${COURSES[0].title} →</a>`}
            <a class="btn" href="#/cursos">Ver cursos</a>
          </div>
        </section>
        <div class="stats">
          <div class="card stat"><b>${COURSES.length}</b><span>cursos</span></div>
          <div class="card stat"><b>${g.modules}</b><span>módulos</span></div>
          <div class="card stat"><b>${g.pct}%</b><span>estudiado</span></div>
        </div>
        <div class="section-head"><h3>Tus cursos</h3><a class="muted" href="#/cursos" style="font-size:14px">Ver todos →</a></div>
        <div class="course-grid">${COURSES.map(courseCard).join("")}</div>`,
      };
    },
    cursos() {
      return {
        title: "Cursos",
        html: `
        <div class="eyebrow">Catálogo</div>
        <h2 class="page-title">Cursos</h2>
        <p class="lead">Cada curso tiene módulos por nivel, conceptos con ejemplos, laboratorios, glosario y quizzes.</p>
        <div class="course-grid">${COURSES.map(courseCard).join("")}${upcomingCards()}</div>`,
      };
    },
    curso(c) {
      const s = courseStats(c);
      const levels = LEVEL_KEYS.filter((k) => c.modules.some((m) => m.level === k));
      const other = c.modules.filter((m) => !LEVELS[m.level]);
      const quizCount = Object.values(c.quizzes || {}).reduce((a, q) => a + q.length, 0);
      return {
        title: c.title,
        back: "#/cursos",
        style: vars(c),
        html: `
        <section class="mod-hero">
          <div class="mod-icon">${c.icon}</div>
          <div class="eyebrow" style="color:#fff;opacity:.8">Curso</div>
          <h2>${c.title}</h2>
          <p>${c.description || c.tagline}</p>
          <div class="row"><span class="pill">${c.modules.length} módulos</span><span class="pill">${s.all} conceptos</span><span class="pill">${s.pct}% estudiado</span><span class="pill">🏆 ${s.mastered}/${c.modules.length}</span></div>
        </section>
        <div class="quick-links">
          ${c._g.list.length ? `<a class="card ql" href="${href.glos(c)}"><span>📖</span><div><b>Glosario</b><small>${c._g.list.length} términos</small></div></a>` : ""}
          ${quizCount ? `<a class="card ql" href="${href.quiz(c)}"><span>❓</span><div><b>Quizzes</b><small>${quizCount} preguntas</small></div></a>` : ""}
          ${c.modules.some((m) => m.lab) ? `<div class="card ql"><span>🧑‍💻</span><div><b>Ejercicios</b><small>${s.labs}/${c.modules.filter((m) => m.lab).length} resueltos</small></div></div>` : ""}
        </div>
        ${levels.length > 1 ? `<div class="gl-filters lvl-filter" id="lvF"><button class="gl-chip active" data-l="">Todos</button>${levels.map((l) => `<button class="gl-chip" data-l="${l}">${LEVELS[l].icon} ${LEVELS[l].label}</button>`).join("")}</div>` : ""}
        ${levels.map((l) => `
          <section class="lvl-section" data-l="${l}">
            <div class="section-head"><h3>${LEVELS[l].icon} ${LEVELS[l].label}</h3><span class="muted" style="font-size:13px">${c.modules.filter((m) => m.level === l).length} módulos</span></div>
            <div class="mod-grid">${c.modules.filter((m) => m.level === l).map((m) => modCard(c, m)).join("")}</div>
          </section>`).join("")}
        ${other.length ? `<div class="mod-grid">${other.map((m) => modCard(c, m)).join("")}</div>` : ""}`,
        mount(root) {
          root.querySelectorAll("#lvF .gl-chip").forEach((b) => (b.onclick = () => {
            root.querySelectorAll("#lvF .gl-chip").forEach((x) => x.classList.toggle("active", x === b));
            root.querySelectorAll(".lvl-section").forEach((sec) => (sec.hidden = !!b.dataset.l && sec.dataset.l !== b.dataset.l));
          }));
        },
      };
    },
    modulo(c, id, tab) {
      const m = c.modules.find((x) => x.id === id);
      if (!m) return views.notFound();
      tab = ["lab", "quiz"].includes(tab) ? tab : "conceptos";
      const idx = c.modules.indexOf(m), prev = c.modules[idx - 1], next = c.modules[idx + 1];
      const isExercise = m.widget === "py";
      const q = quizOf(c, m);
      const hasQuiz = !!((c.quizzes || {})[m.id] || []).length;
      return {
        title: `${c.icon} M${m.num} · ${m.title}`,
        back: href.course(c),
        style: vars(m),
        html: `
        <section class="mod-hero">
          <div class="mod-icon">${m.icon}</div>
          <div class="eyebrow" style="color:#fff;opacity:.8"><a href="${href.course(c)}">${c.title}</a> · Módulo ${m.num}</div>
          <h2>${m.title}</h2>
          <p>${m.short}</p>
          <div class="row">${levelBadge(m.level)}${m.sessions ? `<span class="pill">${m.sessions} sesión${m.sessions > 1 ? "es" : ""}</span>` : ""}<span class="pill" id="modPct">${modPct(c, m)}% estudiado</span>${hasQuiz ? `<span class="pill" id="modQuiz">${q ? (isMastered(c, m) ? "🏆 Dominado · " : "Quiz · ") + q.best + "%" : "Quiz pendiente"}</span>` : ""}${isExercise ? `<span class="pill" id="modLab">${labDone(c, m) ? "✅ Ejercicio resuelto" : "Ejercicio pendiente"}</span>` : ""}</div>
        </section>
        <div class="seg" role="tablist">
          <button data-tab="conceptos" class="${tab === "conceptos" ? "active" : ""}">📖 Conceptos</button>
          ${m.widget ? `<button data-tab="lab" class="${tab === "lab" ? "active" : ""}">${isExercise ? "🧑‍💻 Ejercicio" : "🧪 Lab"}</button>` : ""}
          ${hasQuiz ? `<button data-tab="quiz" class="${tab === "quiz" ? "active" : ""}">❓ Quiz</button>` : ""}
        </div>
        <div id="tabContent"></div>
        <div class="row" style="justify-content:space-between;margin-top:22px">
          ${prev ? `<a class="btn" href="${href.mod(c, prev)}">← M${prev.num}</a>` : "<span></span>"}
          ${next ? `<a class="btn primary" href="${href.mod(c, next)}" style="${vars(next)}">M${next.num} · ${next.title.split(":")[0]} →</a>` : `<a class="btn primary" href="${href.course(c)}">Volver al curso</a>`}
        </div>`,
        mount(root) {
          const content = root.querySelector("#tabContent");
          const renderTab = (t) => {
            root.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
            if (t === "quiz") return renderQuiz(content, c, m, root);
            if (t === "lab") {
              content.innerHTML = `<div class="lab" id="lab"></div>`;
              const w = (window.WIDGETS || {})[m.widget];
              if (w) w(content.querySelector("#lab"), m, {
                courseId: c.id,
                onSolved: () => {
                  progress.labs = progress.labs || {};
                  const first = !progress.labs[`${c.id}:${m.id}`];
                  progress.labs[`${c.id}:${m.id}`] = Date.now(); save();
                  const pill = root.querySelector("#modLab"); if (pill) pill.textContent = "✅ Ejercicio resuelto";
                  if (first) toast("🎉 ¡Ejercicio resuelto!");
                  renderSide();
                },
              });
              return;
            }
            const runnable = (code) => c.runnable && code.lang === "python" && code.run !== false;
            content.innerHTML = m.concepts.map((cp, i) => `
              <article class="concept ${isDone(c, m, i) ? "done" : ""} ${i === 0 ? "open" : ""}" data-i="${i}">
                <button class="concept-head"><span class="concept-idx">${isDone(c, m, i) ? "✓" : i + 1}</span><h4>${cp.title}</h4><span class="chev">›</span></button>
                <div class="concept-body">
                  ${cp.body}
                  ${cp.code ? `<div class="eyebrow" style="margin:4px 0 8px">Ejemplo${runnable(cp.code) ? " · edítalo y ejecútalo" : ""}</div>${codeBlock(cp.code, runnable(cp.code))}` : ""}
                  <div class="concept-foot">
                    <button class="check">${isDone(c, m, i) ? "✓ Estudiado" : "○ Marcar como estudiado"}</button>
                    ${i < m.concepts.length - 1 ? `<button class="btn sm next-c">Siguiente concepto ↓</button>` : m.widget ? `<button class="btn sm primary go-lab">${isExercise ? "Ir al ejercicio 🧑‍💻" : "Ir al laboratorio 🧪"}</button>` : ""}
                  </div>
                </div>
              </article>`).join("");
            content.querySelectorAll(".concept-body").forEach((b) => linkify(b, c));
            if (pendingConcept != null && content.children[pendingConcept]) {
              const target = content.children[pendingConcept];
              content.querySelectorAll(".concept").forEach((x) => x.classList.toggle("open", x === target));
              setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
              pendingConcept = null;
            }
            content.querySelectorAll(".concept").forEach((el) => {
              const i = +el.dataset.i;
              el.querySelector(".concept-head").onclick = () => el.classList.toggle("open");
              el.querySelector(".check").onclick = () => {
                toggleDone(c, m, i);
                const d = isDone(c, m, i);
                el.classList.toggle("done", d);
                el.querySelector(".check").textContent = d ? "✓ Estudiado" : "○ Marcar como estudiado";
                el.querySelector(".concept-idx").textContent = d ? "✓" : i + 1;
                root.querySelector("#modPct").textContent = modPct(c, m) + "% estudiado";
                renderSide();
                if (d && modPct(c, m) === 100) toast("🎉 ¡Todos los conceptos estudiados!");
              };
              const nx = el.querySelector(".next-c");
              if (nx) nx.onclick = () => { el.classList.remove("open"); const n = el.nextElementSibling; n.classList.add("open"); setTimeout(() => n.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };
              const gl = el.querySelector(".go-lab");
              if (gl) gl.onclick = () => root.querySelector('.seg button[data-tab="lab"]').click();
            });
            bindCode(content);
          };
          root.querySelectorAll(".seg button").forEach((b) => (b.onclick = () => {
            history.replaceState(null, "", href.mod(c, m, b.dataset.tab === "conceptos" ? "" : b.dataset.tab));
            renderTab(b.dataset.tab);
          }));
          renderTab(tab);
          progress.last = { c: c.id, m: m.id }; save();
        },
      };
    },
    quiz(c) {
      const s = courseStats(c);
      const missed = Object.keys(progress.missed || {}).filter((k) => k.startsWith(c.id + ":")).length;
      const attempts = c.modules.reduce((a, m) => a + (quizOf(c, m)?.attempts || 0), 0);
      return {
        title: `Quizzes · ${c.title}`,
        back: href.course(c),
        style: vars(c),
        html: `
        <div class="eyebrow">${c.icon} ${c.title}</div>
        <h2 class="page-title">Quizzes</h2>
        <p class="lead">Pon a prueba cada módulo. Con 80 % o más queda marcado como <b>dominado 🏆</b>.</p>
        <div class="stats">
          <div class="card stat"><b>${s.mastered}/${c.modules.length}</b><span>dominados</span></div>
          <div class="card stat"><b>${attempts}</b><span>intentos</span></div>
          <div class="card stat"><b>${missed}</b><span>por repasar</span></div>
        </div>
        <div class="prog-list">
          ${c.modules.filter((m) => ((c.quizzes || {})[m.id] || []).length).map((m) => { const q = quizOf(c, m); return `
          <a class="card prog-item" href="${href.mod(c, m, "quiz")}" style="${vars(m)}">
            <div class="mod-icon">${m.icon}</div>
            <div class="grow"><div>M${m.num} · ${m.title}</div>
              <div class="muted" style="font-size:12px">${LEVELS[m.level] ? LEVELS[m.level].icon + " " : ""}${c.quizzes[m.id].length} preguntas · ${q ? `mejor ${q.best}% · último ${q.last}%` : "sin intentar"}</div></div>
            <span class="pct">${q ? (q.best >= 80 ? "🏆" : q.best + "%") : "▶"}</span>
          </a>`; }).join("")}
        </div>`,
      };
    },
    glosario(c, target) {
      const G = c._g;
      const letters = [...new Set(G.list.map((g) => letterOf(g.term)))];
      const card = (g) => {
        const m = c.modules.find((x) => x.id === g.module);
        const rel = (g.related || []).filter((r) => G.byName[r.toLowerCase()]);
        return `
        <article class="gl-card" id="t-${slug(g.term)}" data-mod="${g.module}"
          data-search="${esc((g.term + " " + (g.match || []).join(" ") + " " + g.def.replace(/<[^>]+>/g, "")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""))}" style="${vars(m || c)}">
          <div class="gl-card-head"><h4>${esc(g.term)}</h4>${m ? `<a class="gl-mod" href="${href.mod(c, m)}" title="${esc(m.title)}">${m.icon} M${m.num}</a>` : ""}</div>
          <p>${g.def}</p>
          ${rel.length ? `<div class="gl-related"><span>Relacionados:</span>${rel.map((r) => `<button class="gl-chip" data-go="${slug(r)}">${esc(r)}</button>`).join("")}</div>` : ""}
        </article>`;
      };
      return {
        title: `Glosario · ${c.title}`,
        back: href.course(c),
        style: vars(c),
        html: `
        <div class="eyebrow">${c.icon} ${c.title}</div>
        <h2 class="page-title">Glosario</h2>
        <p class="lead">${G.list.length} términos. En las lecciones, las palabras <span class="gl-term" style="pointer-events:none">subrayadas así</span> abren su definición.</p>
        <div class="gl-tools">
          <input class="field" id="glQ" type="search" placeholder="Buscar término o palabra…" autocomplete="off">
          <div class="gl-filters" id="glF"><button class="gl-chip active" data-mod="">Todos</button>${c.modules.map((m) => `<button class="gl-chip" data-mod="${m.id}" style="${vars(m)}">${m.icon} M${m.num}</button>`).join("")}</div>
          <div class="gl-letters" id="glL">${letters.map((l) => `<button data-l="${l}">${l}</button>`).join("")}</div>
        </div>
        <p class="muted" id="glCount" style="font-size:13px;margin:4px 0 12px"></p>
        <div id="glList">${letters.map((l) => `<section class="gl-group" data-letter="${l}"><h3 class="gl-letter" id="l-${l}">${l}</h3>${G.list.filter((g) => letterOf(g.term) === l).map(card).join("")}</section>`).join("")}</div>
        <div class="gl-empty" id="glEmpty" hidden>No hay términos con esa búsqueda. 🔍</div>`,
        mount(root) {
          let mod = "";
          const q = root.querySelector("#glQ");
          const apply = () => {
            const term = q.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
            let n = 0;
            root.querySelectorAll(".gl-card").forEach((el) => { const ok = (!mod || el.dataset.mod === mod) && (!term || el.dataset.search.includes(term)); el.hidden = !ok; if (ok) n++; });
            root.querySelectorAll(".gl-group").forEach((s) => (s.hidden = !s.querySelector(".gl-card:not([hidden])")));
            root.querySelectorAll("#glL button").forEach((b) => (b.disabled = !!root.querySelector(`.gl-group[data-letter="${b.dataset.l}"]`).hidden));
            root.querySelector("#glCount").textContent = `${n} de ${G.list.length} términos`;
            root.querySelector("#glEmpty").hidden = n > 0;
          };
          const goTo = (s) => {
            const el = root.querySelector("#t-" + s); if (!el) return;
            if (el.hidden) { q.value = ""; mod = ""; root.querySelectorAll("#glF .gl-chip").forEach((b) => b.classList.toggle("active", b.dataset.mod === "")); apply(); }
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
            history.replaceState(null, "", href.glos(c, s));
          };
          q.addEventListener("input", apply);
          root.querySelectorAll("#glF .gl-chip").forEach((b) => (b.onclick = () => { mod = b.dataset.mod; root.querySelectorAll("#glF .gl-chip").forEach((x) => x.classList.toggle("active", x === b)); apply(); }));
          root.querySelectorAll("#glL button").forEach((b) => (b.onclick = () => { const h = root.querySelector("#l-" + b.dataset.l); if (h) window.scrollTo({ top: h.getBoundingClientRect().top + window.scrollY - (window.innerWidth >= 900 ? 120 : 190), behavior: "smooth" }); }));
          root.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => goTo(b.dataset.go)));
          root.querySelectorAll(".gl-card").forEach((el) => linkify(el.querySelector("p"), c, G.bySlug[el.id.slice(2)].term));
          apply();
          if (target) setTimeout(() => goTo(target), 120);
        },
      };
    },
    progreso() {
      const g = globalStats();
      return {
        title: "Progreso",
        html: `
        <div class="eyebrow">Tu avance</div>
        <h2 class="page-title">Progreso</h2>
        <div class="card" style="text-align:center;padding:24px">
          <div class="ring" style="--p:${g.pct}"><div><b>${g.pct}%</b><span>${g.done}/${g.all} conceptos</span></div></div>
          <p class="muted" style="margin:6px 0 0">🏆 ${g.mastered} de ${g.modules} módulos dominados · se guarda en este navegador.</p>
        </div>
        ${COURSES.map((c) => { const s = courseStats(c); return `
        <div class="section-head" style="margin-top:24px"><h3><a href="${href.course(c)}">${c.icon} ${c.title}</a></h3><span class="muted" style="font-size:13px">${s.pct}% · 🏆 ${s.mastered}/${c.modules.length}</span></div>
        <div class="prog-list" style="margin-top:0">
          ${c.modules.map((m) => `
          <a class="card prog-item" href="${href.mod(c, m)}" style="${vars(m)}">
            <div class="mod-icon">${m.icon}</div>
            <div class="grow"><div>M${m.num} · ${m.title}</div><div class="bar"><span style="width:${modPct(c, m)}%"></span></div>
              <div class="muted" style="font-size:12px;margin-top:4px">${LEVELS[m.level] ? LEVELS[m.level].icon + " " : ""}${modPct(c, m)}% estudiado · ${quizOf(c, m) ? (isMastered(c, m) ? "🏆 dominado" : "quiz " + quizOf(c, m).best + "%") : "quiz pendiente"}${m.lab ? (labDone(c, m) ? " · ✅ ejercicio" : " · ejercicio pendiente") : ""}</div></div>
            <span class="pct">${isMastered(c, m) ? "🏆" : modPct(c, m) + "%"}</span>
          </a>`).join("")}
        </div>`; }).join("")}
        <div style="text-align:center;margin-top:20px"><button class="btn sm" id="resetBtn">Reiniciar progreso</button></div>`,
        mount(root) {
          const b = root.querySelector("#resetBtn");
          b.onclick = () => {
            if (b.dataset.confirm) { progress = { v: 2 }; save(); render(); toast("Progreso reiniciado"); }
            else { b.dataset.confirm = 1; b.textContent = "¿Seguro? Toca otra vez"; }
          };
        },
      };
    },
    mas() {
      return {
        title: "Más",
        html: `
        <div class="eyebrow">Herramientas de estudio</div>
        <h2 class="page-title">Más</h2>
        <p class="lead">Glosarios y quizzes de cada curso, y opciones de tu progreso.</p>
        ${COURSES.map((c) => `
        <div class="section-head"><h3>${c.icon} ${c.title}</h3></div>
        <div class="quick-links" style="margin-bottom:18px">
          ${c._g.list.length ? `<a class="card ql" href="${href.glos(c)}" style="${vars(c)}"><span>📖</span><div><b>Glosario</b><small>${c._g.list.length} términos</small></div></a>` : ""}
          ${Object.keys(c.quizzes || {}).length ? `<a class="card ql" href="${href.quiz(c)}" style="${vars(c)}"><span>❓</span><div><b>Quizzes</b><small>${Object.values(c.quizzes).reduce((a, q) => a + q.length, 0)} preguntas</small></div></a>` : ""}
        </div>`).join("")}
        <div class="section-head"><h3>Próximamente</h3></div>
        <div class="mod-grid">
          ${[["📇", "Flashcards", "Repaso con repetición espaciada a partir de tus preguntas falladas."], ["🛠️", "Proyectos", "Retos prácticos para tu portafolio."]].map(([i, t, d]) => `
          <div class="mod-card" style="--m1:#334155;--m2:#475569;opacity:.6"><div class="mod-top"><div class="mod-icon">${i}</div><div><div class="mod-num">PRÓXIMAMENTE</div><h4>${t}</h4></div></div><p>${d}</p></div>`).join("")}
        </div>
        <div class="card" style="margin-top:18px">
          <h4 style="margin:0 0 6px">💾 Tu progreso</h4>
          <p class="muted" style="margin:0 0 12px;font-size:14px">Se guarda en este navegador. Expórtalo para pasarlo a otro dispositivo.</p>
          <div class="row"><button class="btn sm" id="expBtn">⬇ Exportar</button><label class="btn sm" style="cursor:pointer">⬆ Importar<input type="file" id="impFile" accept="application/json" hidden></label></div>
        </div>
        <div class="card" style="margin-top:12px">
          <h4 style="margin:0 0 6px">📱 Instalar como app</h4>
          <p class="muted" style="margin:0;font-size:14px">En el celular, abre el menú del navegador y elige <b>"Agregar a pantalla de inicio"</b> (Android) o <b>Compartir → "Agregar a inicio"</b> (iPhone). Requiere servir el sitio por https o localhost.</p>
        </div>`,
        mount(root) {
          root.querySelector("#expBtn").onclick = () => {
            const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob); a.download = `progreso-estudio-${new Date().toISOString().slice(0, 10)}.json`;
            a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          };
          root.querySelector("#impFile").onchange = (e) => {
            const f = e.target.files[0]; if (!f) return;
            f.text().then((t) => {
              const data = JSON.parse(t);
              if (typeof data !== "object" || !data || Array.isArray(data)) throw new Error();
              progress = data; migrate(); save(); render(); toast("✅ Progreso importado");
            }).catch(() => toast("Ese archivo no es un progreso válido"));
          };
        },
      };
    },
    notFound() {
      return { title: "No encontrado", html: `<h2 class="page-title">404</h2><p class="lead">Esta página no existe.</p><a class="btn" href="#/">Ir al inicio</a>` };
    },
  };

  /* ---------- Sidebar ---------- */
  function currentCourse() {
    const p = location.hash.replace(/^#\/?/, "").split("/");
    return p[0] === "c" ? getCourse(p[1]) : null;
  }
  function renderSide() {
    const p = location.hash.replace(/^#\/?/, "").split("/");
    const c = currentCourse();
    const link = (h, ico, label, active, extra = "", style = "") => `<a class="side-link ${active ? "active" : ""}" href="${h}" style="${style}"><span class="num">${ico}</span><span class="side-txt">${label}</span>${extra}</a>`;
    let html = link("#/", "⌂", "Inicio", p[0] === "") + link("#/cursos", "▦", "Cursos", p[0] === "cursos") + link("#/progreso", "◔", "Progreso", p[0] === "progreso") + link("#/mas", "⋯", "Más", p[0] === "mas");
    if (c) {
      html += `<a class="side-course" href="${href.course(c)}" style="${vars(c)}"><span class="course-icon sm">${c.icon}</span><span><b>${c.title}</b><small>${courseStats(c).pct}% estudiado</small></span></a>`;
      if (c._g.list.length) html += link(href.glos(c), "📖", "Glosario", p[2] === "glosario");
      if (Object.keys(c.quizzes || {}).length) html += link(href.quiz(c), "❓", "Quizzes", p[2] === "quiz");
      const groups = LEVEL_KEYS.filter((k) => c.modules.some((m) => m.level === k));
      const modLink = (m) => link(href.mod(c, m), m.num, m.title, p[2] === "m" && p[3] === m.id, `<span class="side-pct">${isMastered(c, m) ? "🏆" : modPct(c, m) ? modPct(c, m) + "%" : ""}</span>`, vars(m));
      if (groups.length) groups.forEach((l) => { html += `<div class="side-label">${LEVELS[l].icon} ${LEVELS[l].label}</div>` + c.modules.filter((m) => m.level === l).map(modLink).join(""); });
      html += c.modules.filter((m) => !LEVELS[m.level]).map(modLink).join("");
    } else {
      html += `<div class="side-label">Cursos</div>` + COURSES.map((x) => link(href.course(x), x.icon, x.title, false, `<span class="side-pct">${courseStats(x).pct ? courseStats(x).pct + "%" : ""}</span>`, vars(x))).join("");
    }
    document.getElementById("sideNav").innerHTML = html;
    const s = c ? courseStats(c) : globalStats();
    document.getElementById("sideProgress").innerHTML = `${c ? c.title : "Progreso total"} · ${s.pct}%<div class="bar"><span style="width:${s.pct}%"></span></div>`;
  }

  /* ---------- Router ---------- */
  function render() {
    let parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    // Enlaces antiguos (versión de un solo curso)
    if (["modulo", "glosario", "quiz"].includes(parts[0])) {
      const rest = parts[0] === "modulo" ? ["m"].concat(parts.slice(1)) : parts;
      location.replace("#/c/ai-engineer/" + rest.join("/"));
      return;
    }
    let v;
    if (!parts.length) v = views.inicio();
    else if (parts[0] === "c") {
      const c = getCourse(parts[1]);
      if (!c) v = views.notFound();
      else if (!parts[2]) v = views.curso(c);
      else if (parts[2] === "m") v = views.modulo(c, parts[3], parts[4]);
      else if (parts[2] === "glosario") v = views.glosario(c, parts[3]);
      else if (parts[2] === "quiz") v = views.quiz(c);
      else v = views.notFound();
    } else if (["cursos", "progreso", "mas"].includes(parts[0])) v = views[parts[0]]();
    else v = views.notFound();

    closePop();
    app.setAttribute("style", v.style || "");
    app.style.animation = "none"; void app.offsetWidth; app.style.animation = "";
    app.innerHTML = v.html;
    if (v.mount) v.mount(app);

    document.getElementById("topbarTitle").textContent = v.title;
    document.title = (v.title === "Estudio" ? "" : v.title + " · ") + "Estudio";
    const back = document.getElementById("backBtn");
    back.classList.toggle("show", !!v.back);
    back.onclick = () => (location.hash = v.back);
    const tabKey = !parts.length ? "inicio" : parts[0] === "c" ? "cursos" : parts[0];
    document.querySelectorAll(".tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tabKey));
    renderSide();
    window.scrollTo(0, 0);
  }

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }

  /* ---------- Arranque ---------- */
  async function boot() {
    app.innerHTML = `<p class="muted" style="text-align:center;padding:60px 0">Cargando cursos…</p>`;
    await Promise.all(window.COURSE_LIST.flatMap((id) => ["course", "glossary", "quizzes"].map((f) => loadScript(`courses/${id}/${f}.js`))));
    COURSES = window.COURSE_LIST.map((id) => window.COURSES[id]).filter((c) => c && c.modules && c.modules.length);
    COURSES.forEach(prepareGlossary);
    migrate();
    window.addEventListener("hashchange", render);
    render();
  }
  boot();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
