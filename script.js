/* AI Kaarigar — interactions */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Config: change these ----------
  const WHATSAPP_NUMBER = "918876449905"; // country code + number, no "+"

  // ---------- Theme toggle ----------
  const root = document.documentElement;
  const label = $("#themeLabel");
  // Light is the default; only an explicit toggle is remembered.
  const setTheme = (t, remember) => {
    if (t === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    label.textContent = t === "light" ? "DARK" : "LIGHT";
    if (remember) { try { localStorage.setItem("ak-theme", t); } catch (_) {} }
  };
  let saved = null;
  try { saved = localStorage.getItem("ak-theme"); } catch (_) {}
  setTheme(saved === "dark" ? "dark" : "light");
  $("#themeToggle").addEventListener("click", () =>
    setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light", true)
  );

  // ---------- Boot intro (once per session) ----------
  const boot = $("#boot");
  let seenBoot = false;
  try { seenBoot = sessionStorage.getItem("nf-boot") === "1"; } catch (_) {}
  const finishBoot = () => {
    boot.classList.add("done");
    try { sessionStorage.setItem("nf-boot", "1"); } catch (_) {}
    startHero();
  };
  if (seenBoot || reduced) {
    boot.remove();
    // Defer so the hero code further down is initialised before it runs.
    setTimeout(startHero, 0);
  } else {
    const lines = [
      "> INITIALIZING AIKAARIGAR.ACADEMY v2.7 ...",
      "> LOADING LLM_CORE + PROMPT_ENGINE ...",
      "> MOUNTING AUTOMATION_STACK [n8n · zapier · make] ...",
      "> COMPILING CURRICULUM :: 5 PHASES / 12 WEEKS ...",
      "> VERIFYING MENTORS ...",
      "> SEAT RESERVED FOR YOU.",
      "> ACCESS GRANTED.",
    ];
    const log = $("#bootLog");
    const bar = $("#bootBar");
    let i = 0;
    let done = false;
    const skip = () => { if (!done) { done = true; finishBoot(); } };
    const tick = () => {
      if (done) return;
      if (i < lines.length) {
        const li = document.createElement("li");
        li.textContent = lines[i];
        if (i >= lines.length - 2) li.className = "ok";
        log.appendChild(li);
        bar.style.width = ((i + 1) / lines.length) * 100 + "%";
        i++;
        setTimeout(tick, 260);
      } else {
        setTimeout(skip, 450);
      }
    };
    tick();
    window.addEventListener("keydown", skip, { once: true });
    boot.addEventListener("click", skip);
  }

  // ---------- Hero: rotating role + terminal ----------
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    rotateRoles();
    runTerminal();
  }

  function rotateRoles() {
    const roles = ["students", "working professionals", "business owners", "creators", "job seekers", "future founders"];
    const el = $("#roleText");
    if (reduced) return;
    let r = 0, c = roles[0].length, deleting = true;
    const step = () => {
      const word = roles[r];
      if (deleting) {
        c--;
        el.textContent = word.slice(0, c);
        if (c === 0) { deleting = false; r = (r + 1) % roles.length; }
        setTimeout(step, 40);
      } else {
        const next = roles[r];
        c++;
        el.textContent = next.slice(0, c);
        if (c === next.length) { deleting = true; setTimeout(step, 1800); }
        else setTimeout(step, 70);
      }
    };
    setTimeout(step, 1800);
  }

  function runTerminal() {
    const body = $("#terminalBody");
    const script = [
      ["c", "# week 3: build a lead-reply agent"],
      ["p", "$ kaarigar run lead-agent.flow"],
      ["", "→ trigger: new WhatsApp enquiry"],
      ["", "→ model: classify intent ..."],
      ["w", "  intent = \"course_pricing\" (0.97)"],
      ["", "→ draft reply with brand voice ..."],
      ["", "→ log lead to Google Sheet ..."],
      ["", "→ schedule follow-up in 24h ..."],
      ["ok", "✓ done in 3.2s — 1 lead handled"],
      ["", ""],
      ["c", "# time saved this week"],
      ["p", "$ kaarigar stats --me"],
      ["", "  manual hours   : 14.0h → 1.5h"],
      ["ok", "  status         : AI BUILDER ✦"],
    ];
    if (reduced) {
      body.innerHTML = script.map(([cls, t]) => `<span class="${cls}">${esc(t)}</span>`).join("\n");
      return;
    }
    let line = 0, ch = 0;
    let html = "";
    const type = () => {
      if (line >= script.length) {
        setTimeout(() => { html = ""; line = 0; ch = 0; body.innerHTML = ""; type(); }, 5000);
        return;
      }
      const [cls, text] = script[line];
      const isCmd = cls === "p";
      if (isCmd && ch < text.length) {
        ch++;
        body.innerHTML = html + `<span class="${cls}">${esc(text.slice(0, ch))}</span>▌`;
        setTimeout(type, 35);
        return;
      }
      html += `<span class="${cls}">${esc(text)}</span>\n`;
      body.innerHTML = html + "▌";
      line++; ch = 0;
      setTimeout(type, isCmd ? 350 : 220);
    };
    type();
  }

  function esc(s) {
    return s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  }

  // ---------- Clock ----------
  const clock = $("#clock");
  const tickClock = () => { clock.textContent = new Date().toLocaleTimeString("en-GB"); };
  tickClock();
  setInterval(tickClock, 1000);
  $("#year").textContent = new Date().getFullYear();

  // ---------- Mobile nav ----------
  const burger = $("#burger");
  const links = $("#navLinks");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  $$("#navLinks a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    })
  );

  // ---------- Reveal on scroll + counters ----------
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  function countUp(el) {
    const target = +el.dataset.count;
    if (reduced) { el.textContent = target.toLocaleString("en-IN"); return; }
    const start = performance.now();
    const dur = 1400;
    const frame = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // ---------- Plan buttons preselect form ----------
  $$("[data-plan]").forEach((btn) =>
    btn.addEventListener("click", () => { $("#planSelect").value = btn.dataset.plan; })
  );

  // ---------- Enquiry form → WhatsApp ----------
  const form = $("#enquiryForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    let ok = true;
    ["name", "phone"].forEach((n) => {
      const input = form.elements[n];
      const bad = !String(data.get(n) || "").trim();
      input.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { $("#formNote").textContent = "Please fill in your name and phone."; return; }
    const msg =
      `Hi AI Kaarigar! I'm ${data.get("name")} (${data.get("who")}).\n` +
      `I'm interested in: ${data.get("plan")}.\nMy number: ${data.get("phone")}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    $("#formNote").textContent = "Opening WhatsApp… we'll reply within 24 hours.";
    form.reset();
  });
})();
