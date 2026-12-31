// Northstar launch animation: 3, 2, 1, fireworks, then the site is revealed.
// Plays once per visitor until LAUNCH_UNTIL, or every time with ?launch in the address.
// Skippable with the button, a click or Esc. Never plays for reduced-motion users.
(() => {
  "use strict";
  const LAUNCH_UNTIL = new Date("2027-01-15T23:59:59+05:30");
  const KEY = "ns-launch-seen";
  const params = new URLSearchParams(location.search);
  const forced = params.has("launch");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let seen = false;
  try { seen = localStorage.getItem(KEY) === "1"; } catch (e) { /* storage blocked: treat as unseen */ }
  if (!forced && (reduce || seen || new Date() > LAUNCH_UNTIL)) return;
  try { localStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ }

  const css = `
  .ns-launch{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;color:#fff;
    background:radial-gradient(80% 60% at 50% 40%,#2B4C8C 0%,#1D3566 45%,#0F1E3D 100%);
    font-family:Archivo,system-ui,sans-serif;transition:transform 1s cubic-bezier(.7,0,.2,1),opacity 1s ease}
  .ns-launch.is-out{transform:translateY(-100%);opacity:.6}
  .ns-launch canvas{position:absolute;inset:0;width:100%;height:100%}
  .ns-launch .ns-center{position:relative;display:grid;justify-items:center;gap:18px;text-align:center;padding:24px}
  .ns-launch .ns-star{width:96px;height:96px;border-radius:50%;background:#fff;padding:14px;
    box-shadow:0 0 0 0 rgba(248,184,0,.6);animation:ns-glow 1.6s ease-in-out infinite}
  .ns-launch .ns-kicker{margin:0;font-size:.85rem;letter-spacing:.25em;text-transform:uppercase;color:#F8B800;font-weight:700}
  .ns-launch .ns-count{font-weight:900;font-size:clamp(7rem,28vw,16rem);line-height:.9;font-variant-numeric:tabular-nums;
    text-shadow:0 10px 40px rgba(0,0,0,.35);min-height:1em}
  .ns-launch .ns-count.tick{animation:ns-tick .9s cubic-bezier(.2,.9,.3,1.3) both}
  .ns-launch .ns-live{margin:0;font-weight:900;font-size:clamp(2.4rem,8vw,5rem);line-height:1;letter-spacing:-.02em}
  .ns-launch .ns-live span{color:#F8B800}
  .ns-launch .ns-sub{margin:0;font-size:clamp(1rem,2.4vw,1.25rem);color:rgba(255,255,255,.8)}
  .ns-launch .ns-pop{animation:ns-pop .7s cubic-bezier(.2,.9,.3,1.3) both}
  .ns-launch .ns-skip{position:absolute;right:20px;top:20px;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3);
    border-radius:99px;padding:8px 16px;font:600 .875rem Archivo,system-ui,sans-serif;cursor:pointer}
  .ns-launch .ns-skip:hover{background:rgba(255,255,255,.22)}
  @keyframes ns-tick{0%{transform:scale(2.2);opacity:0;filter:blur(8px)}35%{transform:scale(1);opacity:1;filter:none}80%{opacity:1}100%{transform:scale(.6);opacity:0}}
  @keyframes ns-pop{from{transform:scale(.5);opacity:0}}
  @keyframes ns-glow{50%{box-shadow:0 0 0 18px rgba(248,184,0,0)}}
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  const el = document.createElement("div");
  el.className = "ns-launch";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Northstar launch");
  el.innerHTML =
    '<canvas></canvas><button class="ns-skip" type="button">Skip</button>' +
    '<div class="ns-center"><img class="ns-star" src="assets/logo-mark-128.png" alt="" width="96" height="96">' +
    '<p class="ns-kicker">Northstar is launching</p><div class="ns-count" aria-live="assertive"></div></div>';
  document.body.appendChild(el);
  document.documentElement.style.overflow = "hidden";

  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const center = el.querySelector(".ns-center");
  const count = el.querySelector(".ns-count");
  let w, h, dpr;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
  }
  size();
  addEventListener("resize", size);

  // ---- Fireworks ----
  const COLORS = ["#F8B800", "#FFD54A", "#FFFFFF", "#6FA8F5", "#9CC3FF", "#FFB020"];
  const rockets = [], sparks = [];
  function launchRocket(x) {
    rockets.push({ x: x ?? w * (0.15 + Math.random() * 0.7), y: h, vx: (Math.random() - 0.5) * 2 * dpr,
      vy: -(h / 55) * (0.8 + Math.random() * 0.35), target: h * (0.15 + Math.random() * 0.3),
      color: COLORS[(Math.random() * COLORS.length) | 0] });
  }
  function burst(x, y, color) {
    const n = 70 + ((Math.random() * 40) | 0);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n, s = (2 + Math.random() * 5) * dpr;
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.012 + Math.random() * 0.012,
        color: Math.random() < 0.7 ? color : COLORS[(Math.random() * COLORS.length) | 0], size: (1.5 + Math.random() * 1.8) * dpr });
    }
  }
  let running = true;
  function frame() {
    if (!running) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy *= 0.985;
      ctx.fillStyle = r.color;
      ctx.beginPath(); ctx.arc(r.x, r.y, 2.4 * dpr, 0, Math.PI * 2); ctx.fill();
      if (r.y <= r.target || r.vy > -1) { burst(r.x, r.y, r.color); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.06 * dpr; p.vx *= 0.985; p.vy *= 0.985; p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---- Sequence ----
  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  ["3", "2", "1"].forEach((n, i) => at(400 + i * 900, () => {
    count.textContent = n;
    count.classList.remove("tick"); void count.offsetWidth; count.classList.add("tick");
  }));
  at(3100, () => {
    center.innerHTML =
      '<img class="ns-star ns-pop" src="assets/logo-mark-128.png" alt="" width="96" height="96">' +
      '<p class="ns-live ns-pop">We\'re <span>live!</span></p>' +
      '<p class="ns-sub ns-pop">From MBBS in India to a doctor in Germany.</p>';
    for (let k = 0; k < 5; k++) at(k * 160, () => launchRocket(w * (0.1 + k * 0.2)));
    for (let k = 0; k < 6; k++) at(800 + k * 260, () => launchRocket());
  });
  at(6300, close);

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
    }, 1000);
  }
  function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") close(); }
  el.querySelector(".ns-skip").addEventListener("click", close);
  el.addEventListener("click", (e) => { if (e.target === canvas || e.target === el) close(); });
  addEventListener("keydown", onKey);
})();
