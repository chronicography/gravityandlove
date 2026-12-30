(() => {
  document.querySelectorAll(".stars").forEach((el) => el.remove());
  const field = document.createElement("div");
  field.className = "stars";
  field.setAttribute("aria-hidden", "true");
  document.body.prepend(field);

  // new sky every page load
  let seed = (Math.random() * 4294967296) >>> 0;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const COUNT = window.innerWidth < 800 ? 140 : 160;

  // live-tweak from the console: __stars.speed = 0.2
  const cfg = { speed: 0.02, follow: 0.05, tilt: 0.15, mouse: 0.02 };
  window.__stars = cfg;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let rect = field.getBoundingClientRect();
  let W = rect.width;
  let H = rect.height;

  const stars = [];
  for (let i = 0; i < COUNT; i++) {
    const star = document.createElement("i");
    const big = rnd() > 0.82;
    const size = big ? 1.6 + rnd() * 1.4 : 0.7 + rnd() * 0.9;
    const green = rnd() > 0.86;
    const peak = big ? 0.75 + rnd() * 0.25 : 0.3 + rnd() * 0.55;
    const floor = peak * (0.05 + rnd() * 0.35);
    const dur = +(4.5 + Math.floor(rnd() * 8) * 0.64).toFixed(2);
    const delay = -rnd() * dur;

    star.style.left = "0";
    star.style.top = "0";
    star.style.width = size.toFixed(2) + "px";
    star.style.height = size.toFixed(2) + "px";
    star.style.color = green ? "#86C232" : "#eef1ec";
    star.style.setProperty("--lo", floor.toFixed(2));
    star.style.setProperty("--hi", peak.toFixed(2));
    star.style.setProperty("--dur", dur.toFixed(2) + "s");
    star.style.setProperty("--delay", delay.toFixed(2) + "s");
    field.appendChild(star);
    stars.push({ el: star, ox: 0, oy: 0, p: 1 });
  }

  // reduced motion: still sky, no flight
  if (reduced) {
    for (const s of stars) {
      s.el.style.translate =
        (rnd() * W).toFixed(1) + "px " + (rnd() * H).toFixed(1) + "px";
    }
    return;
  }

  let cx = W / 2;
  let cy = H / 2;
  let tx = cx;
  let ty = cy;

  const spawn = (s) => {
    s.p = 1;
    s.ox = rnd() * W - cx;
    s.oy = rnd() * H - cy;
  };
  stars.forEach(spawn);

  window.addEventListener("resize", () => {
    rect = field.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
  });

  window.addEventListener("mousemove", (e) => {
    tx = W / 2 + (e.clientX - rect.left - W / 2) * cfg.mouse;
    ty = H / 2 + (e.clientY - rect.top - H / 2) * cfg.mouse;
  });

  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma === null && e.beta === null) return;
    const nx = Math.max(-1, Math.min(1, e.gamma / 45));
    const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
    tx = W / 2 + nx * W * cfg.tilt;
    ty = H / 2 + ny * H * cfg.tilt;
  });

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    cx += (tx - cx) * cfg.follow;
    cy += (ty - cy) * cfg.follow;

    for (const s of stars) {
      s.p -= cfg.speed * dt;
      let t = 1 / s.p;
      let x = cx + s.ox * t;
      let y = cy + s.oy * t;
      if (s.p <= 0.02 || x < -60 || x > W + 60 || y < -60 || y > H + 60) {
        s.p = 1;
        s.ox = rnd() * W - cx;
        s.oy = rnd() * H - cy;
        x = cx + s.ox;
        y = cy + s.oy;
      }
      s.el.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
