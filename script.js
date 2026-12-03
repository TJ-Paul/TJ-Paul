(() => {
  // Theme toggle, remembered between visits
  const root = document.documentElement, btn = document.getElementById("themeBtn");
  const label = () => btn.setAttribute("aria-label", root.dataset.theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  if (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
  label();
  btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    label();
  });

  // Project filters
  const chips = document.querySelectorAll(".chip");
  const projects = document.querySelectorAll(".project");
  chips.forEach(c => c.addEventListener("click", () => {
    chips.forEach(x => x.setAttribute("aria-pressed", x === c));
    projects.forEach(p => p.hidden = c.dataset.f !== "all" && p.dataset.k !== c.dataset.f);
  }));
})();

(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Cursor: dot-grid spotlight + following ring
  const spot = document.getElementById("spot");
  let ring = null;
  if (fine) {
    ring = document.createElement("div"); ring.className = "cursor"; ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
  }
  let mx = -999, my = -999, rx = mx, ry = my;
  addEventListener("pointermove", e => {
    mx = e.clientX; my = e.clientY;
    spot.style.setProperty("--x", mx + "px"); spot.style.setProperty("--y", my + "px");
    if (ring) ring.classList.add("on");
    if (reduce && ring) ring.style.transform = `translate(${mx}px,${my}px)`;
  }, { passive: true });
  document.addEventListener("pointerleave", () => ring && ring.classList.remove("on"));
  if (ring) {
    addEventListener("pointerdown", () => ring.classList.add("down"));
    addEventListener("pointerup", () => ring.classList.remove("down"));
    document.addEventListener("pointerover", e => ring.classList.toggle("hover", !!e.target.closest("a,button,summary,.project")));
    if (!reduce) (function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
  }

  // Cards: edge glow follows the cursor, slight tilt
  document.querySelectorAll(".project").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
      if (!reduce) {
        card.style.setProperty("--ry", ((x / r.width - 0.5) * 5).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y / r.height) * 5).toFixed(2) + "deg");
      }
    });
    card.addEventListener("pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
  });

  // Education journey: the line fills as you scroll, stops light up
  const journey = document.getElementById("journey");
  const stops = [...journey.querySelectorAll(".stop")];
  const update = () => {
    const r = journey.getBoundingClientRect(), mark = innerHeight * 0.65;
    const p = Math.min(1, Math.max(0, (mark - r.top) / r.height));
    journey.style.setProperty("--progress", p.toFixed(3));
    stops.forEach(s => {
      const node = s.querySelector(".node").getBoundingClientRect();
      if (node.top < mark) s.classList.add("reached"); else s.classList.remove("reached");
    });
  };
  if (reduce) { journey.style.setProperty("--progress", 1); stops.forEach(s => s.classList.add("reached")); }
  else { addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update(); }

  // Contact: glow follows cursor, copy email, Dhaka clock
  const contact = document.querySelector(".contact");
  contact.addEventListener("pointermove", e => {
    const r = contact.getBoundingClientRect();
    contact.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100) + "%");
    contact.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100) + "%");
  });
  const copyBtn = document.getElementById("copyBtn"), hint = document.getElementById("copyHint");
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copyBtn.dataset.email); hint.textContent = "Copied"; }
    catch (e) { hint.textContent = "Press Ctrl+C"; getSelection().selectAllChildren(copyBtn.querySelector(".copy-text")); }
    copyBtn.classList.add("copied");
    setTimeout(() => { hint.textContent = "Copy"; copyBtn.classList.remove("copied"); }, 2000);
  });
  const t = document.getElementById("dhakaTime");
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "2-digit" });
  const tickClock = () => { t.textContent = fmt.format(new Date()); };
  tickClock(); setInterval(tickClock, 30000);
})();
