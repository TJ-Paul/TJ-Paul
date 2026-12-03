// Seat booking demo: mirrors Aula Dining's idempotent booking.
(() => {
  const btn = document.getElementById("bookBtn");
  const out = document.getElementById("seatCount");
  const bar = document.getElementById("seatBar");
  const log = document.getElementById("demoLog");
  const demo = btn.closest(".demo");
  const CAP = 50;
  let seats = 47, booked = false, taps = 0;
  const key = "bk_" + Math.random().toString(36).slice(2, 8);

  const render = () => {
    out.value = out.textContent = seats;
    bar.style.width = (seats / CAP * 100) + "%";
  };

  btn.addEventListener("click", () => {
    if (btn.getAttribute("aria-disabled")) { log.textContent = "Batch full. Try the next batch."; return; }
    taps++;
    if (!booked) {
      booked = true; seats++;
      btn.textContent = "Booked. Tap again?";
      log.textContent = `Seat ${seats} is yours (key ${key}).`;
    } else {
      log.textContent = `Tap ${taps}: same key ${key}, nothing changed. Still seat ${seats}.`;
    }
    render();
  });

  // Other students fill the batch over time, but never past capacity.
  const others = setInterval(() => {
    if (seats >= CAP) {
      clearInterval(others);
      demo.classList.add("full");
      demo.querySelector(".live").textContent = "full";
      if (!booked) { btn.setAttribute("aria-disabled", "true"); btn.textContent = "Batch full"; log.textContent = "50 of 50. The database refuses seat 51."; }
      return;
    }
    if (Math.random() < 0.35) { seats++; render(); }
  }, 2500);
})();
