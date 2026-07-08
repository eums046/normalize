/* =============================================================
   normalize — interactivity
   Everything is stored locally (localStorage). No servers, no accounts.
   ============================================================= */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const dkey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /* ---------------------------------------------------------
     Hand-drawn mood faces (SVG)
     --------------------------------------------------------- */
  const FACES = {
    happy:   `<circle cx="38" cy="43" r="3" fill="currentColor"/><circle cx="62" cy="43" r="3" fill="currentColor"/><path d="M34 57 C42 70 58 70 66 57" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
    calm:    `<path d="M32 45 C36 40 42 40 45 45" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M55 45 C58 40 64 40 68 45" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M38 60 C45 66 55 66 62 60" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
    neutral: `<circle cx="38" cy="45" r="3" fill="currentColor"/><circle cx="62" cy="45" r="3" fill="currentColor"/><path d="M38 61 H62" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
    sad:     `<path d="M31 40 L44 44 M69 40 L56 44" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="39" cy="49" r="3" fill="currentColor"/><circle cx="61" cy="49" r="3" fill="currentColor"/><path d="M36 66 C43 56 57 56 64 66" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
    anxious: `<path d="M32 38 C37 34 42 35 45 38 M55 38 C58 35 63 34 68 38" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="39" cy="47" r="3" fill="currentColor"/><circle cx="61" cy="47" r="3" fill="currentColor"/><path d="M35 62 q4 -6 7 0 t7 0 t7 0 t7 0" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>`,
    angry:   `<path d="M32 41 L45 45 M68 41 L55 45" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/><circle cx="40" cy="50" r="3" fill="currentColor"/><circle cx="60" cy="50" r="3" fill="currentColor"/><path d="M39 64 C46 58 54 58 61 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
  };
  const faceSVG = (type, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" stroke-width="4"/>${FACES[type] || FACES.neutral}</svg>`;

  const MOODS = [
    { id: "happy",   label: "happy" },
    { id: "calm",    label: "calm" },
    { id: "neutral", label: "meh" },
    { id: "sad",     label: "sad" },
    { id: "anxious", label: "anxious" },
    { id: "angry",   label: "angry" },
  ];
  const moodLabel = (id) => (MOODS.find((m) => m.id === id) || {}).label || id;

  /* =========================================================
     THEME  (White Space  <->  Black Space)
     ========================================================= */
  const themeToggle = $("#themeToggle");
  const applyTheme = (t) => {
    document.documentElement.setAttribute("data-theme", t);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "black" ? "#121210" : "#f3f0e9");
  };
  applyTheme(store.get("normalize.theme", "white"));
  themeToggle?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "black" ? "white" : "black";
    applyTheme(next);
    store.set("normalize.theme", next);
  });

  /* =========================================================
     NAV — mobile menu, active link, back-to-top
     ========================================================= */
  const navLinks = $("#navLinks");
  const menuBtn = $("#menuBtn");
  menuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn?.setAttribute("aria-expanded", "false");
    })
  );

  const sections = $$("main section[id]");
  const linkFor = (id) => $(`#navLinks a[href="#${id}"]`);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            $$("#navLinks a").forEach((a) => a.classList.remove("active"));
            linkFor(e.target.id)?.classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  const toTop = $("#toTop");
  addEventListener("scroll", () => toTop?.classList.toggle("show", scrollY > 500), { passive: true });
  toTop?.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

  /* =========================================================
     AWARENESS — flip cards
     ========================================================= */
  $$(".flip-card").forEach((card) =>
    card.addEventListener("click", () => {
      const on = card.getAttribute("aria-pressed") === "true";
      card.setAttribute("aria-pressed", String(!on));
    })
  );

  /* =========================================================
     MOOD TRACKER
     ========================================================= */
  const MOOD_KEY = "normalize.moods";
  const moodGrid = $("#moodGrid");
  const moodNote = $("#moodNote");
  const moodSave = $("#moodSave");
  const moodFlash = $("#moodFlash");
  const moodList = $("#moodList");
  const moodWeek = $("#moodWeek");
  const moodEmpty = $("#moodEmpty");
  const moodClear = $("#moodClear");
  let selectedMood = null;

  if (moodGrid) {
    moodGrid.innerHTML = MOODS.map(
      (m) =>
        `<button class="mood-opt" role="radio" aria-checked="false" data-mood="${m.id}">
           ${faceSVG(m.id, "mood-face")}<span>${m.label}</span>
         </button>`
    ).join("");
    moodGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".mood-opt");
      if (!btn) return;
      $$(".mood-opt", moodGrid).forEach((b) => b.setAttribute("aria-checked", "false"));
      btn.setAttribute("aria-checked", "true");
      selectedMood = btn.dataset.mood;
      if (moodFlash) moodFlash.textContent = "";
    });
  }

  const fmtDate = (ts) => {
    const d = new Date(ts);
    const today = dkey(new Date());
    const yest = dkey(new Date(Date.now() - 864e5));
    const day = dkey(d);
    const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (day === today) return `today · ${time}`;
    if (day === yest) return `yesterday · ${time}`;
    return d.toLocaleDateString([], { month: "short", day: "numeric" }) + ` · ${time}`;
  };

  function renderMoods() {
    const entries = store.get(MOOD_KEY, []).sort((a, b) => b.ts - a.ts);
    if (moodEmpty) moodEmpty.style.display = entries.length ? "none" : "block";

    // week strip: last 7 days, most recent mood per day
    if (moodWeek) {
      const byDay = {};
      entries.forEach((e) => { const k = dkey(new Date(e.ts)); if (!byDay[k]) byDay[k] = e.mood; });
      let html = "";
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 864e5);
        const mood = byDay[dkey(d)];
        const lbl = d.toLocaleDateString([], { weekday: "narrow" });
        html += `<div class="week-day"><div class="week-dot">${mood ? faceSVG(mood, "mood-face") : ""}</div><div class="week-label">${lbl}</div></div>`;
      }
      moodWeek.innerHTML = html;
    }

    if (moodList) {
      moodList.innerHTML = entries
        .slice(0, 30)
        .map(
          (e) =>
            `<li class="entry-item">
               ${faceSVG(e.mood, "entry-face")}
               <div class="entry-body">
                 <div class="entry-mood">${moodLabel(e.mood)}</div>
                 <div class="entry-date">${fmtDate(e.ts)}</div>
                 ${e.note ? `<div class="entry-note">“${escapeHTML(e.note)}”</div>` : ""}
               </div>
               <button class="entry-del" data-id="${e.id}" aria-label="Delete entry" title="Delete">✕</button>
             </li>`
        )
        .join("");
    }
  }

  moodSave?.addEventListener("click", () => {
    if (!selectedMood) {
      moodFlash.textContent = "pick a feeling first 🌼";
      return;
    }
    const entries = store.get(MOOD_KEY, []);
    entries.push({ id: Date.now() + "" + Math.random().toString(36).slice(2, 6), mood: selectedMood, note: (moodNote.value || "").trim(), ts: Date.now() });
    store.set(MOOD_KEY, entries);
    moodNote.value = "";
    selectedMood = null;
    $$(".mood-opt", moodGrid).forEach((b) => b.setAttribute("aria-checked", "false"));
    moodFlash.textContent = "logged. thank you for checking in 💛";
    renderMoods();
  });

  moodList?.addEventListener("click", (e) => {
    const btn = e.target.closest(".entry-del");
    if (!btn) return;
    store.set(MOOD_KEY, store.get(MOOD_KEY, []).filter((x) => x.id !== btn.dataset.id));
    renderMoods();
  });

  moodClear?.addEventListener("click", () => {
    if (!store.get(MOOD_KEY, []).length) return;
    if (confirm("Clear all your mood check-ins? This can't be undone.")) {
      store.del(MOOD_KEY);
      renderMoods();
    }
  });

  renderMoods();

  /* =========================================================
     HABIT TRACKER
     ========================================================= */
  const HABIT_KEY = "normalize.habits";
  const habitForm = $("#habitForm");
  const habitInput = $("#habitInput");
  const habitList = $("#habitList");
  const habitEmpty = $("#habitEmpty");

  const getHabits = () => store.get(HABIT_KEY, []);
  const setHabits = (h) => store.set(HABIT_KEY, h);

  function streakOf(history) {
    let s = 0;
    const cur = new Date();
    if (!history[dkey(cur)]) cur.setDate(cur.getDate() - 1); // allow today to still be pending
    while (history[dkey(cur)]) { s++; cur.setDate(cur.getDate() - 1); }
    return s;
  }

  function renderHabits() {
    const habits = getHabits();
    if (habitEmpty) habitEmpty.style.display = habits.length ? "none" : "block";
    const todayK = dkey(new Date());

    habitList.innerHTML = habits
      .map((h) => {
        const done = !!h.history[todayK];
        const s = streakOf(h.history);
        let dots = "";
        for (let i = 6; i >= 0; i--) {
          const d = new Date(Date.now() - i * 864e5);
          const k = dkey(d);
          dots += `<span class="hw-dot ${h.history[k] ? "on" : ""} ${k === todayK ? "today" : ""}"></span>`;
        }
        return `<li class="habit-item ${done ? "done" : ""} sketch-box" data-id="${h.id}">
            <button class="habit-check" aria-pressed="${done}" aria-label="Mark '${escapeAttr(h.name)}' done for today"><span class="tick">✓</span></button>
            <div>
              <div class="habit-name">${escapeHTML(h.name)}</div>
              <div class="habit-week">${dots}</div>
            </div>
            <div class="habit-meta">
              <span class="habit-streak ${s >= 3 ? "hot" : ""}">${s > 0 ? `🔥 ${s} day${s > 1 ? "s" : ""}` : "start today"}</span>
              <button class="habit-del" aria-label="Delete habit" title="Delete">🗑</button>
            </div>
          </li>`;
      })
      .join("");
  }

  function addHabit(name) {
    name = (name || "").trim();
    if (!name) return;
    const habits = getHabits();
    habits.push({ id: Date.now() + "" + Math.random().toString(36).slice(2, 6), name, history: {} });
    setHabits(habits);
    renderHabits();
  }

  habitForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    addHabit(habitInput.value);
    habitInput.value = "";
    habitInput.focus();
  });

  $("#habitSuggest")?.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-h]");
    if (b) addHabit(b.dataset.h);
  });

  habitList?.addEventListener("click", (e) => {
    const item = e.target.closest(".habit-item");
    if (!item) return;
    const id = item.dataset.id;
    const habits = getHabits();
    const h = habits.find((x) => x.id === id);
    if (!h) return;

    if (e.target.closest(".habit-check")) {
      const k = dkey(new Date());
      if (h.history[k]) delete h.history[k];
      else h.history[k] = true;
      setHabits(habits);
      renderHabits();
    } else if (e.target.closest(".habit-del")) {
      if (confirm(`Remove “${h.name}”?`)) {
        setHabits(habits.filter((x) => x.id !== id));
        renderHabits();
      }
    }
  });

  renderHabits();

  /* =========================================================
     SLEEP — 4-7-8 breathing
     ========================================================= */
  const circle = $("#breatheCircle");
  const bText = $("#breatheText");
  const bToggle = $("#breatheToggle");
  const PHASES = [
    { t: "breathe in…", ms: 4000 },
    { t: "hold…", ms: 7000 },
    { t: "breathe out…", ms: 8000 },
  ];
  let bRunning = false, bTimer = null, bPhase = 0;

  function nextPhase() {
    bText.textContent = PHASES[bPhase].t;
    bTimer = setTimeout(() => {
      bPhase = (bPhase + 1) % PHASES.length;
      nextPhase();
    }, PHASES[bPhase].ms);
  }
  function startBreathe() {
    bRunning = true; bPhase = 0;
    circle.classList.add("run");
    bToggle.textContent = "stop";
    nextPhase();
  }
  function stopBreathe() {
    bRunning = false;
    clearTimeout(bTimer);
    circle.classList.remove("run");
    bText.textContent = "tap to begin";
    bToggle.textContent = "start";
  }
  bToggle?.addEventListener("click", () => (bRunning ? stopBreathe() : startBreathe()));
  circle?.addEventListener("click", () => (bRunning ? stopBreathe() : startBreathe()));

  /* =========================================================
     SLEEP — bedtime calculator (90-min cycles + 15 min to drift off)
     ========================================================= */
  const wakeTime = $("#wakeTime");
  const bedtimeCalc = $("#bedtimeCalc");
  const bedtimeResults = $("#bedtimeResults");

  const fmt12 = (d) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  bedtimeCalc?.addEventListener("click", () => {
    const val = wakeTime.value;
    if (!val) return;
    const [h, m] = val.split(":").map(Number);
    const wake = new Date();
    wake.setHours(h, m, 0, 0);

    const cycleData = [
      { c: 6, h: "9 hrs" },
      { c: 5, h: "7.5 hrs" },
      { c: 4, h: "6 hrs" },
      { c: 3, h: "4.5 hrs" },
    ];
    bedtimeResults.innerHTML =
      `<p class="tool-q" style="margin:0 0 4px">to wake up at <strong>${fmt12(wake)}</strong>, try falling asleep around:</p>` +
      cycleData
        .map((cd) => {
          const bed = new Date(wake.getTime() - (cd.c * 90 + 15) * 60000);
          const best = cd.c === 5 || cd.c === 6;
          return `<div class="bedtime-pill ${best ? "best" : ""}">
              <span class="bedtime-time">${fmt12(bed)}</span>
              <span class="bedtime-cycles">${cd.c} cycles · ${cd.h}${best ? " · ✨ ideal" : ""}</span>
            </div>`;
        })
        .join("");
  });

  /* =========================================================
     DONATE — copy to clipboard
     ========================================================= */
  const copyFlash = $("#copyFlash");
  $$(".copy-chip").forEach((chip) =>
    chip.addEventListener("click", async () => {
      const text = chip.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const t = document.createElement("textarea");
        t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand("copy"); } catch {}
        t.remove();
      }
      if (copyFlash) {
        copyFlash.textContent = `copied “${text}” — thank you for your kindness 💛`;
        clearTimeout(chip._t);
        chip._t = setTimeout(() => (copyFlash.textContent = ""), 3500);
      }
    })
  );

  /* ---------------------------------------------------------
     helpers
     --------------------------------------------------------- */
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function escapeAttr(s) { return escapeHTML(s); }
})();
