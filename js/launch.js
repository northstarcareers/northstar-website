// Northstar launch animation
// Star sky, star spins in, 3-2-1 with draining ring and shockwaves, the star shoots up
// and bursts into fireworks and confetti, "We're live!" letter by letter, iris reveal.
// Plays once per visitor until LAUNCH_UNTIL, or every time with ?launch in the address.
// Skippable with the button, a click or Esc. Never plays for reduced-motion users.
(() => {
  "use strict";
  const LAUNCH_UNTIL = new Date("2027-01-15T23:59:59+05:30");
  const KEY = "ns-launch-seen";
  const forced = new URLSearchParams(location.search).has("launch");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let seen = false;
  try { seen = localStorage.getItem(KEY) === "1"; } catch (e) { /* storage blocked */ }
  if (!forced && (reduce || seen || new Date() > LAUNCH_UNTIL)) return;
  try { localStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ }

  const css = `
  @property --ns-r { syntax: "<length>"; inherits: false; initial-value: 0px; }
  .ns-launch{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;color:#fff;
    background:radial-gradient(80% 60% at 50% 42%,#2B4C8C 0%,#1D3566 45%,#0B1630 100%);
    font-family:Archivo,system-ui,sans-serif;--ns-r:0px;
    -webkit-mask:radial-gradient(circle at 50% 45%,transparent var(--ns-r),#000 calc(var(--ns-r) + 2px));
    mask:radial-gradient(circle at 50% 45%,transparent var(--ns-r),#000 calc(var(--ns-r) + 2px));
    transition:--ns-r 1.2s cubic-bezier(.7,0,.2,1),opacity 1.2s ease}
  .ns-launch.is-out{--ns-r:150vmax;opacity:0}
  .ns-launch canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .ns-center{position:relative;display:grid;justify-items:center;gap:16px;text-align:center;padding:24px}
  .ns-badge{position:relative;width:104px;height:104px;display:grid;place-items:center}
  .ns-badge::before{content:"";position:absolute;inset:-14px;border-radius:50%;
    background:conic-gradient(from 0deg,#F8B800,transparent 30%,#6FA8F5 60%,transparent 85%,#F8B800);
    -webkit-mask:radial-gradient(circle,transparent 58px,#000 59px);mask:radial-gradient(circle,transparent 58px,#000 59px);
    animation:ns-spin 2.4s linear infinite}
  .ns-star{width:104px;height:104px;border-radius:50%;background:#fff;padding:15px;
    box-shadow:0 0 40px rgba(248,184,0,.45);animation:ns-in 1s cubic-bezier(.2,.9,.3,1.2) both}
  .ns-kicker{margin:0;font-size:.85rem;letter-spacing:.28em;text-transform:uppercase;color:#F8B800;font-weight:700;
    animation:ns-fade .8s .4s both}
  .ns-dial{position:relative;width:min(56vw,280px);aspect-ratio:1;display:grid;place-items:center}
  .ns-dial svg{position:absolute;inset:0;transform:rotate(-90deg)}
  .ns-dial circle{fill:none;stroke-width:4}
  .ns-dial .bg{stroke:rgba(255,255,255,.12)}
  .ns-dial .fg{stroke:#F8B800;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:0;filter:drop-shadow(0 0 6px rgba(248,184,0,.7))}
  .ns-dial .fg.drain{animation:ns-drain .9s linear both}
  .ns-count{font-weight:900;font-size:min(34vw,170px);line-height:1;font-variant-numeric:tabular-nums;text-shadow:0 10px 40px rgba(0,0,0,.35)}
  .ns-count.tick{animation:ns-tick .9s cubic-bezier(.2,.9,.3,1.3) both}
  .ns-wave{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px;border-radius:50%;
    border:2px solid rgba(248,184,0,.8);pointer-events:none;animation:ns-wave 1s ease-out forwards}
  .ns-rocket{position:fixed;left:50%;top:45%;width:72px;height:72px;margin:-36px;border-radius:50%;background:#fff;padding:10px;
    box-shadow:0 0 30px 10px rgba(248,184,0,.6);z-index:2;animation:ns-rise .9s cubic-bezier(.5,0,.75,0) forwards}
  .ns-live{margin:0;font-weight:900;font-size:clamp(2.6rem,9vw,5.5rem);line-height:1;letter-spacing:-.02em;white-space:nowrap}
  .ns-live i{display:inline-block;font-style:normal;animation:ns-letter .6s cubic-bezier(.2,.9,.3,1.5) both}
  .ns-live .g{color:#F8B800}
  .ns-sub{margin:0;font-size:clamp(1rem,2.4vw,1.25rem);color:rgba(255,255,255,.85);animation:ns-fade .8s .9s both}
  .ns-tag{margin:10px 0 0;display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border-radius:99px;
    background:rgba(248,184,0,.12);border:1.5px solid #F8B800;color:#fff;
    font-size:clamp(1.05rem,2.6vw,1.4rem);font-weight:800;letter-spacing:.01em;
    box-shadow:0 0 0 0 rgba(248,184,0,.5);animation:ns-fade .8s 1.2s both,ns-ping 1.8s 2s ease-out infinite}
  .ns-tag svg{width:1.2em;height:1.2em;flex:none;color:#F8B800}
  @keyframes ns-ping{0%{box-shadow:0 0 0 0 rgba(248,184,0,.55)}100%{box-shadow:0 0 0 18px rgba(248,184,0,0)}}
  .ns-skip{position:absolute;right:20px;top:20px;z-index:3;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3);
    border-radius:99px;padding:8px 16px;font:600 .875rem Archivo,system-ui,sans-serif;cursor:pointer}
  .ns-skip:hover{background:rgba(255,255,255,.22)}
  @keyframes ns-in{from{transform:scale(.2) rotate(-200deg);opacity:0}}
  @keyframes ns-spin{to{transform:rotate(1turn)}}
  @keyframes ns-fade{from{opacity:0;transform:translateY(10px)}}
  @keyframes ns-tick{0%{transform:scale(2.4);opacity:0;filter:blur(10px)}30%{transform:scale(1);opacity:1;filter:none}80%{opacity:1}100%{transform:scale(.5);opacity:0}}
  @keyframes ns-drain{from{stroke-dashoffset:0}to{stroke-dashoffset:1}}
  @keyframes ns-wave{from{transform:scale(.3);opacity:1}to{transform:scale(3.2);opacity:0}}
  @keyframes ns-rise{0%{transform:translateY(0) scale(1)}100%{transform:translateY(-42vh) scale(.35);opacity:.9}}
  @keyframes ns-letter{from{transform:translateY(60%) scale(.3) rotate(-12deg);opacity:0}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.className = "ns-launch";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Northstar launch");
  el.innerHTML =
    '<canvas class="sky"></canvas><canvas class="fx"></canvas>' +
    '<button class="ns-skip" type="button">Skip</button>' +
    '<div class="ns-center">' +
      '<div class="ns-badge"><img class="ns-star" src="assets/logo-mark-128.png" alt="" width="104" height="104"></div>' +
      '<p class="ns-kicker">Northstar is launching</p>' +
      '<div class="ns-dial"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="46"/>' +
      '<circle class="fg" cx="50" cy="50" r="46" pathLength="1"/></svg><div class="ns-count" aria-live="assertive"></div></div>' +
    "</div>";
  document.body.appendChild(el);
  document.documentElement.style.overflow = "hidden";

  const sky = el.querySelector(".sky"), fx = el.querySelector(".fx");
  const sctx = sky.getContext("2d"), ctx = fx.getContext("2d");
  const center = el.querySelector(".ns-center");
  const dial = el.querySelector(".ns-dial");
  const count = el.querySelector(".ns-count");
  const ring = el.querySelector(".ns-dial .fg");
  let w, h, dpr;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = sky.width = fx.width = innerWidth * dpr;
    h = sky.height = fx.height = innerHeight * dpr;
  }
  size();
  addEventListener("resize", size);

  // ---- Twinkling star sky ----
  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random(), y: Math.random(), r: (0.4 + Math.random() * 1.3), p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.8
  }));

  // ---- Fireworks and confetti ----
  const COLORS = ["#F8B800", "#FFD54A", "#FFFFFF", "#6FA8F5", "#9CC3FF", "#FFB020"];
  const pick = () => COLORS[(Math.random() * COLORS.length) | 0];
  const rockets = [], sparks = [], confetti = [];
  function launchRocket(x) {
    rockets.push({ x: x ?? w * (0.12 + Math.random() * 0.76), y: h, vx: (Math.random() - 0.5) * 2 * dpr,
      vy: -(h / 55) * (0.8 + Math.random() * 0.35), target: h * (0.12 + Math.random() * 0.3), color: pick() });
  }
  function burst(x, y, color, big) {
    const n = big ? 180 : 70 + ((Math.random() * 40) | 0);
    const ring2 = big || Math.random() < 0.4;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const s = (big ? 3 + Math.random() * 7 : 2 + Math.random() * 5) * dpr;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.010 + Math.random() * 0.012,
        color: Math.random() < 0.7 ? color : pick(), size: (1.4 + Math.random() * 1.8) * dpr, tw: Math.random() < 0.3 });
    }
    if (ring2) for (let i = 0; i < 40; i++) {
      const a = (Math.PI * 2 * i) / 40, s = 2.2 * dpr;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.014, color: "#FFFFFF", size: 1.6 * dpr });
    }
  }
  function rainConfetti(n) {
    for (let i = 0; i < n; i++) confetti.push({
      x: Math.random() * w, y: -20 * dpr - Math.random() * h * 0.5, vy: (1.5 + Math.random() * 2.5) * dpr,
      vx: (Math.random() - 0.5) * 1.5 * dpr, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.2,
      sw: (6 + Math.random() * 6) * dpr, sh: (3 + Math.random() * 4) * dpr, color: pick(), sway: Math.random() * 6.28
    });
  }

  let running = true;
  const t0 = performance.now();
  function frame(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    // sky
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = "#fff";
    for (const s of stars) {
      sctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(s.p + t * s.s));
      sctx.beginPath(); sctx.arc(s.x * w, s.y * h, s.r * dpr, 0, 6.283); sctx.fill();
    }
    sctx.globalAlpha = 1;
    // fireworks with trails
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy *= 0.985;
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.4 * dpr, 0, 6.283); ctx.fill();
      if (r.y <= r.target || r.vy > -1) { burst(r.x, r.y, r.color); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.05 * dpr; p.vx *= 0.986; p.vy *= 0.986; p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = p.tw ? p.life * (0.4 + 0.6 * Math.abs(Math.sin(t * 30 + i))) : p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // confetti (solid pieces)
    ctx.globalCompositeOperation = "source-over";
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.sway += 0.05; c.x += c.vx + Math.sin(c.sway) * 0.8 * dpr; c.y += c.vy; c.rot += c.vr;
      if (c.y > h + 30 * dpr) { confetti.splice(i, 1); continue; }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      ctx.scale(1, Math.abs(Math.cos(c.sway * 1.6)) + 0.15);
      ctx.fillStyle = c.color; ctx.fillRect(-c.sw / 2, -c.sh / 2, c.sw, c.sh);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- Sequence (times in ms from the start) ----
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  function wave() {
    const d = document.createElement("span");
    d.className = "ns-wave";
    dial.appendChild(d);
    setTimeout(() => d.remove(), 1000);
  }
  ["3", "2", "1"].forEach((n, i) => at(900 + i * 950, () => {
    count.textContent = n;
    count.classList.remove("tick"); ring.classList.remove("drain");
    void count.offsetWidth;
    count.classList.add("tick"); ring.classList.add("drain");
    wave();
  }));

  // Lift off: the star shoots up with a sparkling trail and bursts at the top
  at(3750, () => {
    center.style.transition = "opacity .3s"; center.style.opacity = "0";
    const rocket = document.createElement("img");
    rocket.className = "ns-rocket"; rocket.src = "assets/logo-mark-128.png"; rocket.alt = "";
    el.appendChild(rocket);
    for (let k = 0; k < 14; k++) setTimeout(() => {
      if (!running) return;
      const y = h * 0.45 - (h * 0.42) * Math.pow(k / 14, 2.2);
      for (let j = 0; j < 4; j++) sparks.push({ x: w / 2 + (Math.random() - 0.5) * 8 * dpr, y, vx: (Math.random() - 0.5) * 1.2 * dpr,
        vy: (0.5 + Math.random()) * dpr, life: 0.9, decay: 0.03, color: Math.random() < 0.6 ? "#F8B800" : "#FFFFFF", size: 1.8 * dpr });
    }, k * 60);
  });
  at(4650, () => { el.querySelector(".ns-rocket")?.remove(); burst(w / 2, h * 0.07, "#F8B800", true); });

  // We're live!
  at(4750, () => {
    const word = (txt, cls, start) => [...txt].map((ch, i) =>
      "<i" + (cls ? ' class="' + cls + '"' : "") + ' style="animation-delay:' + (start + i * 0.05).toFixed(2) + 's">' +
      (ch === " " ? "&nbsp;" : ch) + "</i>").join("");
    center.innerHTML =
      '<div class="ns-badge"><img class="ns-star" src="assets/logo-mark-128.png" alt="" width="104" height="104"></div>' +
      '<p class="ns-live">' + word("We're ", "", 0.1) + word("live!", "g", 0.45) + "</p>" +
      '<p class="ns-sub">From MBBS in India to a doctor in Germany.</p>' +
      '<p class="ns-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3z"/></svg>' +
      'northstargermany.com</p>';
    center.style.opacity = "1";
    rainConfetti(innerWidth < 600 ? 90 : 170);
  });
  for (let k = 0; k < 5; k++) at(4900 + k * 170, () => launchRocket(w * (0.1 + k * 0.2)));
  for (let k = 0; k < 7; k++) at(5850 + k * 280, () => launchRocket());
  at(8800, close);

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    el.classList.add("is-out");
    setTimeout(() => {
      running = false;
      el.remove(); style.remove();
      document.documentElement.style.overflow = "";
      removeEventListener("resize", size);
      removeEventListener("keydown", onKey);
    }, 1250);
  }
  function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") close(); }
  el.querySelector(".ns-skip").addEventListener("click", close);
  el.addEventListener("click", (e) => { if (e.target === el || e.target.tagName === "CANVAS") close(); });
  addEventListener("keydown", onKey);
})();
