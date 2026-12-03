(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sound: a tiny Web Audio synth ---------- */
  let ctx = null, soundOn = false;
  const soundBtn = document.getElementById("soundBtn");
  const scale = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880]; // C major pentatonic
  function blip(freq, dur = 0.35, type = "triangle", vol = 0.18) {
    if (!soundOn || !ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = freq;
    f.type = "lowpass"; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(400, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    if (soundOn && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx && ctx.state === "suspended") ctx.resume();
    soundBtn.setAttribute("aria-pressed", soundOn);
    soundBtn.querySelector(".sound-label").textContent = soundOn ? "Sound on" : "Sound off";
    if (soundOn) [0, 2, 4].forEach((n, i) => setTimeout(() => blip(scale[n], 0.4), i * 90));
  });

  /* ---------- hero: the name is an equaliser ---------- */
  const name = document.getElementById("name");
  const letters = [];
  name.querySelectorAll(".row").forEach(row => {
    const text = row.textContent; row.textContent = "";
    [...text].forEach(ch => {
      const s = document.createElement("span");
      s.className = "l"; s.textContent = ch; s.setAttribute("aria-hidden", "true");
      row.appendChild(s); letters.push(s);
    });
  });
  let px = null, py = null, lastHit = -1;
  name.addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; });
  name.addEventListener("pointerleave", () => { px = null; lastHit = -1; letters.forEach(l => l.classList.remove("hit")); });
  name.addEventListener("click", () => { if (lastHit >= 0) blip(scale[lastHit % scale.length] * 2, 0.6, "sawtooth", 0.1); });

  function frame(t) {
    let hit = -1;
    letters.forEach((l, i) => {
      let w, g;
      if (px !== null) {
        const r = l.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 0.6);
        const k = Math.max(0, 1 - d / 320);
        w = 55 + k * 95; g = 300 + k * 600;
        if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom) hit = i;
      } else {
        const k = (Math.sin(t / 650 - i * 0.55) + 1) / 2;
        w = 70 + k * 60; g = 500 + k * 400;
      }
      l.style.setProperty("--w", w.toFixed(1));
      l.style.setProperty("--g", g.toFixed(0));
    });
    if (hit !== lastHit) {
      letters.forEach((l, i) => l.classList.toggle("hit", i === hit));
      if (hit >= 0) blip(scale[hit % scale.length]);
      lastHit = hit;
    }
    requestAnimationFrame(frame);
  }
  if (!reduce) requestAnimationFrame(frame);
  else document.getElementById("hint").textContent = "Turn the sound on and tap my name to play it.";

  /* ---------- mixer: solo a channel ---------- */
  const strips = [...document.querySelectorAll(".strip")];
  const inspector = document.querySelector(".inspector");
  function solo(strip, focus) {
    strips.forEach(s => { const on = s === strip; s.setAttribute("aria-selected", on); s.tabIndex = on ? 0 : -1; });
    document.querySelectorAll(".panel").forEach(p => p.hidden = p.id !== strip.dataset.p);
    const c = getComputedStyle(strip).getPropertyValue("--c");
    inspector.style.setProperty("--c", c);
    if (focus) strip.focus();
    blip(scale[strips.indexOf(strip) % scale.length], 0.25, "square", 0.08);
  }
  strips.forEach((s, i) => {
    s.setAttribute("aria-controls", s.dataset.p);
    s.tabIndex = s.getAttribute("aria-selected") === "true" ? 0 : -1;
    s.addEventListener("click", () => solo(s));
    s.addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); solo(strips[(i + d + strips.length) % strips.length], true); }
    });
  });
  inspector.style.setProperty("--c", "var(--amber)");
  // meters dance; the soloed channel runs hot
  const meters = strips.map(s => s.querySelector(".meter i"));
  const lv = meters.map(() => Math.random() * 40);
  if (!reduce) setInterval(() => {
    meters.forEach((m, i) => {
      const hot = strips[i].getAttribute("aria-selected") === "true";
      const target = (hot ? 55 : 15) + Math.random() * (hot ? 45 : 35);
      lv[i] += (target - lv[i]) * 0.5;
      m.style.setProperty("--lvl", lv[i].toFixed(0) + "%");
    });
  }, 110);

  /* ---------- sequencer: step through the terms ---------- */
  const steps = [...document.querySelectorAll(".steps > li")];
  let step = 0, seqTimer = null;
  const tick = () => {
    steps.forEach((s, i) => s.classList.toggle("on", i === step));
    blip([196, 220, 261.63, 329.63][step], 0.2, "sine", 0.06);
    step = (step + 1) % steps.length;
  };
  if (!reduce && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seqTimer) { tick(); seqTimer = setInterval(tick, 1100); }
      else if (!e.isIntersecting && seqTimer) { clearInterval(seqTimer); seqTimer = null; }
    }, { threshold: 0.3 }).observe(document.querySelector(".steps"));
  } else steps[steps.length - 1].classList.add("on");
})();
