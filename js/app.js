"use strict";

/* UI shell: header nav, folder sidebar, lesson head, stat strip, stage, timeline,
   guide rail and "You'll learn" card. */

(function () {
  const LESSONS = window.LESSONS, GROUPS = window.GROUPS, CH = window.CHAPTERS;
  const { iconSvg, legendGlyph, KINDS } = window.Iso;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad2 = (n) => String(n).padStart(2, "0");

  const state = { li: 0, si: 0, seen: {} };
  const stage = new window.Iso.Stage($("canvas"));

  function fitWindow() {
    const w = innerWidth, h = innerHeight;
    document.documentElement.dataset.layout = w >= 1280 && h >= 640 ? "desktop" : w >= 920 ? "tablet" : "stack";
  }

  function totalSteps() { return LESSONS.reduce((a, L) => a + L.steps.length, 0); }
  function seenCount() { return Object.keys(state.seen).length; }

  /* ---------- header ---------- */

  function renderNav() {
    $("nav").innerHTML =
      `<span class="nav__item is-active">${iconSvg("layers", 15)}Learn</span>` +
      `<span class="nav__item">${iconSvg("folder", 15)}${LESSONS.length} lessons</span>` +
      `<span class="nav__item">${iconSvg("star", 15)}${totalSteps()} steps</span>`;
  }

  /* ---------- sidebar ---------- */

  function renderSidebar() {
    let h = `<div class="sb-head">${iconSvg("folder", 16)}<b>Course</b><span>${LESSONS.length} lessons</span></div>`;
    GROUPS.forEach((G, gi) => {
      const ls = LESSONS.map((L, i) => [L, i]).filter(([L]) => L.group === gi);
      const done = ls.filter(([L, i]) => L.steps.every((_, si) => state.seen[i + ":" + si])).length;
      h += `<div class="sb-group"><div class="sb-group__head"><span class="sb-chev">▾</span><span class="sb-folder" style="color:${G.color}">${iconSvg("folder", 16)}</span><b>${pad2(gi + 1)}. ${esc(G.title)}</b><span class="sb-count">${done}/${ls.length}</span></div>`;
      ls.forEach(([L, i]) => {
        const cur = i === state.li;
        const finished = L.steps.every((_, si) => state.seen[i + ":" + si]);
        h += `<button class="sb-item${cur ? " is-active" : ""}" data-i="${i}" type="button"><span class="sb-dot${finished ? " is-done" : ""}"></span><span class="sb-text">${esc(L.title)}</span><span class="sb-min">${L.steps.filter((_, si) => state.seen[i + ":" + si]).length}/${L.steps.length}</span></button>`;
      });
      h += `</div>`;
    });
    h += `<div class="sb-progress"><span>PROGRESS</span><b>${seenCount()}/${totalSteps()}</b><i style="--p:${seenCount() / totalSteps()}"></i></div>`;
    $("sidebar").innerHTML = h;
    $("sidebar").querySelectorAll(".sb-item").forEach((b) => b.addEventListener("click", () => {
      go(+b.dataset.i, 0);
      document.documentElement.classList.remove("is-drawer");
    }));
  }

  /* ---------- lesson head ---------- */

  function renderHead() {
    const L = LESSONS[state.li];
    const G = GROUPS[L.group];
    const inGroup = LESSONS.filter((x) => x.group === L.group);
    $("head").innerHTML = `
      <div class="crumb">${pad2(L.group + 1)}. ${esc(G.title)}<span>/</span>Lesson ${inGroup.indexOf(L) + 1} of ${inGroup.length}</div>
      <div class="lesson-head__row">
        <div class="lesson-head__text">
          <h1 class="title">${esc(L.title)}</h1>
          <p class="subtitle">${esc(L.subtitle)}</p>
        </div>
        <div class="badges">
          <span class="badge-pill bp-amber">${iconSvg("clock", 13)}${L.minutes} min</span>
          <span class="badge-pill bp-green">${iconSvg("chart", 13)}${esc(L.level)}</span>
          <span class="badge-pill bp-lav">${iconSvg("layers", 13)}${L.steps.length} steps</span>
        </div>
      </div>`;
  }

  /* ---------- stats ---------- */

  function renderStats() {
    const L = LESSONS[state.li];
    const m = L.steps[state.si].metrics || {};
    $("stats").innerHTML = L.metrics.map(([k, label]) => {
      let v = m[k] === undefined ? "-" : m[k], tone = "";
      if (Array.isArray(v)) { tone = v[1]; v = v[0]; }
      return `<div class="stat"><span>${esc(label)}</span><b class="${tone ? "is-" + tone : ""}">${esc(v)}</b></div>`;
    }).join("");
  }

  function renderLegend() {
    $("legend").innerHTML = LESSONS[state.li].legend.map((k) => `<span class="lg">${legendGlyph(k)}${esc(KINDS[k].label)}</span>`).join("");
  }

  /* ---------- timeline ---------- */

  function renderTimeline() {
    const L = LESSONS[state.li], n = L.steps.length;
    $("timeline").innerHTML = `
      <div class="timeline__head"><span class="eyebrow">IN THIS LESSON</span><span class="timeline__count">Step ${state.si + 1} of ${n}</span></div>
      <div class="timeline__track" style="--n:${n}">
        <div class="timeline__rail"></div>
        <div class="timeline__fill" style="--p:${n > 1 ? state.si / (n - 1) : 0}"></div>
        <div class="timeline__steps">${L.steps.map((s, i) => `
          <button class="timeline__step${i < state.si ? " is-done" : ""}${i === state.si ? " is-now" : ""}" data-i="${i}" type="button">
            <span class="timeline__dot">${i < state.si ? iconSvg("check", 12) : i + 1}</span>
            <span class="timeline__label">${esc(s.short)}</span>
          </button>`).join("")}</div>
      </div>`;
    $("timeline").querySelectorAll(".timeline__step").forEach((b) => b.addEventListener("click", () => go(state.li, +b.dataset.i)));
  }

  /* ---------- guide ---------- */

  function renderGuide() {
    const L = LESSONS[state.li], s = L.steps[state.si], ch = CH[s.chapter] || CH.setup;
    $("meta").innerHTML = `<span class="eyebrow">STEP ${state.si + 1} / ${L.steps.length}</span><span class="chapter ch-${ch.tone}">${ch.label}</span>`;
    let h = `<h2 class="guide__title">${esc(s.title)}</h2>`;
    h += (s.body || []).map((p) => `<p>${p}</p>`).join("");
    if (s.list && s.list.length) h += `<ul class="glist">${s.list.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    if (s.defs && s.defs.length) h += `<div class="gdefs">${s.defs.map(([k, v]) => `<div class="gdef"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>`;
    if (s.refs && s.refs.length) h += `<div class="grefs"><div class="eyebrow">มาตรฐานอ้างอิง</div><ul>${s.refs.map(([n, d]) => `<li><span class="refname">${esc(n)}</span>${d ? `<span class="refdesc">${esc(d)}</span>` : ""}</li>`).join("")}</ul></div>`;
    if (s.callout) {
      const w = s.callout.kind === "warn";
      h += `<div class="callout callout--${s.callout.kind}"><div class="callout__head">${iconSvg(w ? "alert" : "star", 14)}${w ? "WATCH OUT" : "GOOD TO KNOW"}</div><p>${esc(s.callout.text)}</p></div>`;
    }
    if (s.code) h += `<div class="code"><div class="code__head"><span>${esc(s.code.title)}</span><span class="code__lang">${esc(s.code.lang)}</span></div><pre><code>${esc(s.code.src)}</code></pre></div>`;
    if (s.changes && s.changes.length) {
      h += `<div class="changes"><div class="eyebrow">WHAT CHANGED</div><ul>${s.changes.map((c) => {
        const t = c[0] === "+" ? "add" : c[0] === "-" ? "del" : "mod";
        return `<li class="chg chg--${t}"><b>${c[0] === "~" ? "~" : c[0]}</b><span>${esc(c.slice(1).trim())}</span></li>`;
      }).join("")}</ul></div>`;
    }
    const g = $("guide");
    g.innerHTML = h;
    g.scrollTop = 0;
    g.classList.remove("is-in"); void g.offsetWidth; g.classList.add("is-in");

    $("prev").disabled = state.li === 0 && state.si === 0;
    const last = state.si === n();
    function n() { return L.steps.length - 1; }
    const nx = last ? LESSONS[state.li + 1] : L.steps[state.si + 1];
    const nxLabel = nx ? (last ? nx.title : nx.short) : "";
    $("next").innerHTML = nx ? `ถัดไป: ${esc(nxLabel.length > 18 ? nxLabel.slice(0, 17) + "…" : nxLabel)} →` : "จบแล้ว ✓";
    $("next").title = nx ? (last ? nx.title : nx.short) : "";
    $("next").disabled = !nx;

    const goals = L.goals || [];
    $("learn").innerHTML = `<div class="eyebrow">YOU'LL LEARN</div><ul>${goals.map(([t, st]) => {
      const done = state.si + 1 >= st;
      return `<li class="${done ? "is-done" : ""}"><span class="check">${done ? iconSvg("check", 11) : ""}</span>${esc(t)}</li>`;
    }).join("")}</ul>`;
  }

  /* ---------- navigation ---------- */

  function go(li, si, first) {
    const changed = li !== state.li || first;
    state.li = Math.max(0, Math.min(LESSONS.length - 1, li));
    const L = LESSONS[state.li];
    state.si = Math.max(0, Math.min(L.steps.length - 1, si));
    state.seen[state.li + ":" + state.si] = 1;
    if (changed) {
      stage.prevIds = new Set();
      stage.fitLesson(L);
      renderHead();
      renderLegend();
    }
    renderSidebar();
    stage.render(L.steps[state.si].scene);
    renderStats();
    renderTimeline();
    renderGuide();
    history.replaceState(null, "", `#/${L.id}/${state.si + 1}`);
    document.title = `${L.steps[state.si].title} · Secret & AI Keys`;
  }

  const next = () => {
    const L = LESSONS[state.li];
    if (state.si < L.steps.length - 1) go(state.li, state.si + 1);
    else if (state.li < LESSONS.length - 1) go(state.li + 1, 0);
  };
  const prev = () => {
    if (state.si > 0) go(state.li, state.si - 1);
    else if (state.li > 0) go(state.li - 1, LESSONS[state.li - 1].steps.length - 1);
  };

  function boot() {
    fitWindow();
    addEventListener("resize", fitWindow);
    try { if (localStorage.getItem("67:theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch (e) { /* ignore */ }
    $("themeBtn").addEventListener("click", () => {
      const r = document.documentElement;
      if (r.dataset.theme === "dark") delete r.dataset.theme; else r.dataset.theme = "dark";
      try { localStorage.setItem("67:theme", r.dataset.theme || "light"); } catch (e) { /* ignore */ }
    });
    $("menuBtn").addEventListener("click", () => document.documentElement.classList.toggle("is-drawer"));
    $("scrim").addEventListener("click", () => document.documentElement.classList.remove("is-drawer"));
    $("next").addEventListener("click", next);
    $("prev").addEventListener("click", prev);
    $("replay").addEventListener("click", () => stage.replay());
    $("pause").addEventListener("click", () => {
      stage.paused = !stage.paused;
      $("pause").textContent = stage.paused ? "▶ Play" : "❚❚ Pause";
    });
    addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "r" || e.key === "R") stage.replay();
      else if (e.key === " ") { e.preventDefault(); $("pause").click(); }
    });
    renderNav();
    let li = 0, si = 0;
    const m = location.hash.match(/^#\/?([\w-]+)\/(\d+)$/);
    if (m) {
      const i = LESSONS.findIndex((L) => L.id === m[1]);
      if (i >= 0) { li = i; si = parseInt(m[2], 10) - 1; }
    }
    go(li, si, true);
    window.__go = (a, b) => go(a, b);
    document.documentElement.dataset.ready = "1";
  }

  boot();
})();
