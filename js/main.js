// ===========================================================
// 1. Menu, header and small page helpers (every page)
// ===========================================================
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector(".nav-toggle-text").textContent = open ? "Close" : "Menu";
  document.body.classList.toggle("menu-open", open);
}
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Thin line under the header once the page scrolls
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sections fade up as they scroll into view; items in the same row are staggered
const revealTargets = document.querySelectorAll(".section-head, .workplace, .line-4, .rung, .reason, .stop, .quote, .stage, .service, .fact, .inc-list li, .gl-item, .person, .side-card, .salary-photo, .table-card, .statement-text, .photo-band-text");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -10% 0px" });
  revealTargets.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.matches(el.tagName));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.07 + "s");
    el.classList.add("reveal");
    io.observe(el);
  });
}

// Gentle parallax on large photos
const parallax = [...document.querySelectorAll(".hero-photo img, .wide-photo img, .photo-band > img")];
if (parallax.length && !reduceMotion) {
  parallax.forEach((img) => img.setAttribute("data-parallax", ""));
  let ticking = false;
  const move = () => {
    const vh = window.innerHeight;
    parallax.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const progress = (r.top + r.height / 2 - vh / 2) / vh;   // -1 .. 1 around the centre
      img.style.transform = `translateY(${progress * -40}px) scale(1.08)`;
    });
    ticking = false;
  };
  // start after the unveil animation, so the two do not fight
  setTimeout(() => {
    parallax.forEach((img) => { img.style.animation = "none"; });
    move();
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(move); ticking = true; } }, { passive: true });
    window.addEventListener("resize", move);
  }, 1400);
}

// ===========================================================
// 1a. Richer motion: progress bar, counters, card glow and tilt, step line
// ===========================================================
// Scroll progress line at the very top
const bar = document.querySelector(".scroll-progress");
if (bar) {
  const setBar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  setBar();
  addEventListener("scroll", setBar, { passive: true });
  addEventListener("resize", setBar);
}

// Numbers count up when they appear (e.g. €5,700+)
const counters = document.querySelectorAll("[data-count]");
if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
  const fmt = (n) => n.toLocaleString("en-US");
  const co = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const k = Math.min((t - t0) / dur, 1), ease = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + fmt(Math.round(end * ease)) + (k === 1 ? suf : "");
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      co.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => co.observe(el));
}

// The six step line fills with colour when it comes into view
document.querySelectorAll(".line").forEach((line) => {
  if (!("IntersectionObserver" in window) || reduceMotion) { line.classList.add("drawn"); return; }
  const lo = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { line.classList.add("drawn"); lo.disconnect(); }
  }, { threshold: 0.35 });
  lo.observe(line);
});

// Cards: a soft light follows the cursor, and they tilt slightly (mouse only)
const cards = document.querySelectorAll(".reason, .service, .quote, .person, .stage, .gl-item, .inc-list li, .side-card, .price-card, .pill-list li");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
cards.forEach((card) => {
  card.classList.add("glow");
  const tiltable = finePointer && !reduceMotion && !card.matches(".stage, .gl-item, .side-card, .price-card");
  if (tiltable) card.classList.add("tilt");
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    card.style.setProperty("--mx", x + "px");
    card.style.setProperty("--my", y + "px");
    if (tiltable) {
      card.style.setProperty("--ry", ((x / r.width) - 0.5) * 6 + "deg");
      card.style.setProperty("--rx", (0.5 - (y / r.height)) * 6 + "deg");
    }
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
});

// ===========================================================
// 1b. "Is Germany right for you?" self check (pathway page)
// ===========================================================
const check = document.getElementById("selfcheck");
if (check) {
  const boxes = check.querySelectorAll("input[type=checkbox]");
  const bar = check.querySelector(".meter span");
  const out = check.querySelector(".selfcheck-text");
  const update = () => {
    const n = [...boxes].filter((b) => b.checked).length;
    bar.style.width = (n / boxes.length) * 100 + "%";
    if (n === 0) out.textContent = "Tick the statements that are true for you.";
    else if (n <= 2) out.textContent = "Germany may still work for you, but some groundwork comes first. A consultation helps you see what.";
    else if (n <= 4) out.innerHTML = 'You look like a good fit. Let us check the details together. <a href="contact.html">Book a free consultation</a>';
    else out.innerHTML = 'You are ready to start. <a href="contact.html">Book your free consultation</a>';
  };
  boxes.forEach((b) => b.addEventListener("change", update));
}

// ===========================================================
// 2. Consultation form: all questions open, animated -> Google Sheet (Apps Script)
// ===========================================================
const form = document.getElementById("contact-form");
if (form) {
const statusEl = form.querySelector(".form-status");
const submitBtn = form.querySelector("button[type=submit]");
const BTN_TEXT = submitBtn.textContent;
const cfg = window.SITE_CONFIG || {};
const endpoint = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(cfg.FORM_ENDPOINT || "") ? cfg.FORM_ENDPOINT : "";

const steps = [...form.querySelectorAll(".step")];
const bar = form.querySelector(".step-bar span");
const label = form.querySelector(".step-label");

function setStatus(text, type) {
  statusEl.textContent = text;
  statusEl.className = "form-status " + (type || "");
}

const text = (f, k) => (f.get(k) || "").toString().trim();
function collect() {
  const f = new FormData(form);
  return {
    full_name: text(f, "full_name"),
    email: text(f, "email").toLowerCase(),
    whatsapp: text(f, "whatsapp"),
    country: text(f, "country"),
    professional_status: text(f, "professional_status"),
    topic: text(f, "topic"),
    heard_from: text(f, "heard_from"),
    consent: f.get("consent") === "on",
    website: text(f, "website")
  };
}

// Returns [{ id, msg }] for every problem
function problems(d) {
  const p = [];
  const add = (id, msg) => p.push({ id, msg });
  if (d.full_name.length < 2) add("full_name", "Please enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) add("email", "Please enter a valid email address.");
  if (!/^\+?[0-9\s()-]{7,20}$/.test(d.whatsapp)) add("whatsapp", "Please enter your WhatsApp number with country code, for example +91 98765 43210.");
  if (d.country.length < 2) add("country", "Please enter the country you live in.");
  if (!d.professional_status) add("professional_status", "Please choose your professional status.");
  if (!d.consent) add("consent", "Please tick the box to agree to the privacy policy.");
  return p;
}

// ----- Animated, all-open layout -----
form.classList.add("is-open");
form.querySelectorAll(".choices").forEach((c) => [...c.children].forEach((el, k) => el.style.setProperty("--i", k)));

// Each question slides in as it scrolls into view
if ("IntersectionObserver" in window && !reduceMotion) {
  steps.forEach((s) => s.classList.add("q-hidden"));
  const qio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.remove("q-hidden"); en.target.classList.add("q-in"); qio.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  steps.forEach((s) => qio.observe(s));
}

// Progress: which questions are answered
function progress() {
  const d = collect();
  const bad = new Set(problems(d).map((x) => x.id));
  let done = 0;
  steps.forEach((s) => {
    const ids = [...s.querySelectorAll("[id]")].map((el) => el.id).filter((id) => id !== "contact-form");
    const keys = ids.filter((id) => ["full_name","email","whatsapp","country","professional_status","topic","heard_from","consent"].includes(id));
    const optional = keys.length === 1 && (keys[0] === "topic" || keys[0] === "heard_from");
    const answered = keys.length > 0 && (optional ? d[keys[0]].length > 0 : keys.every((id) => !bad.has(id)));
    s.classList.toggle("is-answered", answered);
    if (answered) done++;
  });
  const ready = problems(d).length === 0;
  // Optional questions do not hold the bar back: once all required ones are done it is full
  // The last step is the consent tick, not a question, so it is not counted
  const questions = steps.filter((s) => !s.classList.contains("step-last"));
  const answeredQ = questions.filter((s) => s.classList.contains("is-answered")).length;
  const p = ready ? 100 : Math.round((answeredQ / steps.length) * 100);
  bar.style.width = p + "%";
  label.textContent = ready ? "All set, ready to send" : answeredQ + " of " + questions.length + " answered";
  form.classList.toggle("is-complete", problems(d).length === 0);
}
progress();

// Highlight the question being answered
form.addEventListener("focusin", (e) => {
  const s = e.target.closest(".step");
  steps.forEach((x) => x.classList.toggle("is-focus", x === s));
});
form.addEventListener("focusout", () => setTimeout(() => {
  if (!form.contains(document.activeElement)) steps.forEach((x) => x.classList.remove("is-focus"));
}, 0));

// Letter keys pick an answer in the focused choice group
form.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  const group = e.target.closest(".choice-group");
  if (!group) return;
  const idx = e.key.toUpperCase().charCodeAt(0) - 65;
  const inputs = group.querySelectorAll("input[type=radio]");
  if (idx >= 0 && idx < inputs.length) {
    e.preventDefault();
    inputs[idx].checked = true;
    inputs[idx].focus();
    inputs[idx].dispatchEvent(new Event("change", { bubbles: true }));
  }
});

form.addEventListener("change", (e) => {
  const group = e.target.closest(".choice-group");
  if (group) group.removeAttribute("aria-invalid");
  const choice = e.target.closest(".choice");
  if (choice && !reduceMotion) { choice.classList.remove("pop"); void choice.offsetWidth; choice.classList.add("pop"); }
  if (e.target.matches("input") && e.target.hasAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
  progress();
});
form.addEventListener("input", (e) => {
  if (e.target.hasAttribute("aria-invalid")) { e.target.removeAttribute("aria-invalid"); setStatus(""); }
  progress();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = collect();

  // Bots fill the hidden field; pretend success and store nothing
  if (data.website) { finish(data.full_name); return; }
  delete data.website;

  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  const all = problems(data);
  if (all.length) {
    all.forEach(({ id }) => document.getElementById(id).setAttribute("aria-invalid", "true"));
    const first = document.getElementById(all[0].id);
    const s = first.closest(".step");
    s.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    if (!reduceMotion) { s.classList.remove("shake"); void s.offsetWidth; s.classList.add("shake"); }
    (first.matches("fieldset") ? first.querySelector("input") : first).focus({ preventScroll: true });
    setStatus(all.length === 1 ? all[0].msg : all[0].msg + " (" + all.length + " questions still need an answer.)", "error");
    return;
  }

  if (!endpoint) {
    setStatus("The form is not connected yet. Please message us on WhatsApp instead.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";
  setStatus("");

  data.page = location.pathname;

  // text/plain keeps this a "simple" request, so no CORS preflight is needed
  let ok = false;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      signal: ctrl.signal
    });
    clearTimeout(timer);
    const out = await res.json().catch(() => ({}));
    ok = res.ok && out.ok === true;
    if (!ok) console.error("Form endpoint answered:", res.status, out);
  } catch (err) {
    console.error(err);
  }

  submitBtn.disabled = false;
  submitBtn.textContent = BTN_TEXT;

  if (!ok) {
    setStatus("Your request was not sent. Check your connection and try again, or message us on WhatsApp.", "error");
    return;
  }
  finish(data.full_name);
});

function finish(name) {
  const done = form.querySelector(".form-done");
  done.querySelector(".done-name").textContent = (name || "").split(/\s+/)[0] || "doctor";
  form.classList.add("is-done");
  done.hidden = false;
  done.focus({ preventScroll: true });
  form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  form.reset();
}
}

// ===========================================================
// 3. Pathway roadmap: the road draws and the star travels as you scroll
// ===========================================================
const roadmap = document.querySelector("[data-roadmap]");
if (roadmap) {
  const svg = roadmap.querySelector(".road");
  const base = svg.querySelector(".road-base"), dash = svg.querySelector(".road-dash"), done = svg.querySelector(".road-done");
  const traveller = roadmap.querySelector(".road-traveller");
  const pins = [...roadmap.querySelectorAll(".ms-pin")];
  const items = [...roadmap.querySelectorAll(".milestone")];
  const start = roadmap.querySelector(".road-start .rp-dot");
  const end = roadmap.querySelector(".road-end .rp-dot");
  let len = 0, stops = [];

  const centre = (el) => {
    const r = el.getBoundingClientRect(), b = roadmap.getBoundingClientRect();
    return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
  };

  function build() {
    const pts = [start, ...pins, end].map(centre);
    const narrow = innerWidth <= 820;
    let d = "M" + pts[0].x + " " + pts[0].y;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dy = b.y - a.y;
      // On wide screens the road swings out to each side between stops, like a winding road
      const swing = narrow ? 0 : (i % 2 ? 1 : -1) * 62;   // stays inside the middle lane, clear of the cards
      d += " C" + (a.x + swing) + " " + (a.y + dy * 0.45) + " " + (b.x + swing) + " " + (b.y - dy * 0.45) + " " + b.x + " " + b.y;
    }
    [base, dash, done].forEach((p) => p.setAttribute("d", d));
    len = done.getTotalLength();
    done.style.strokeDasharray = len + " " + len;
    // Where along the road each pin sits, to know when the star has reached it
    stops = pins.map((pin) => {
      const c = centre(pin);
      let lo = 0, hi = len;
      for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (done.getPointAtLength(mid).y < c.y) lo = mid; else hi = mid; }
      return lo;
    });
    update();
  }

  function update() {
    if (!len) return;
    const r = roadmap.getBoundingClientRect();
    // The star sits at 55% of the screen height as you scroll through the roadmap
    const target = innerHeight * 0.55 - r.top;
    const f = Math.max(0, Math.min(1, target / r.height));
    // Map vertical position to distance along the road
    let lo = 0, hi = len;
    const y = f * r.height;
    for (let k = 0; k < 22; k++) { const mid = (lo + hi) / 2; if (done.getPointAtLength(mid).y < y) lo = mid; else hi = mid; }
    const at = lo;   // follows scrolling for everyone; with reduced motion the CSS simply skips the transitions
    done.style.strokeDashoffset = len - at;
    const p = done.getPointAtLength(at);
    const s = traveller.offsetWidth / 2;
    traveller.style.transform = "translate(" + (p.x - s) + "px," + (p.y - s) + "px)";
    items.forEach((li, i) => li.classList.toggle("is-reached", at >= stops[i] - 2));
    // Photos appear a little before the star arrives
    items.forEach((li) => { const t = li.getBoundingClientRect().top; if (t < innerHeight * 0.85) li.classList.add("is-near"); });
    const finished = at >= len - 4;
    if (finished && !roadmap.classList.contains("is-done")) celebrate();
    roadmap.classList.toggle("is-done", finished);
  }

  // Celebration when the star reaches Approbation: burst of confetti and stars, shockwaves, a pop-up label
  let lastParty = 0;
  function celebrate() {
    const now = performance.now();
    if (reduceMotion || now - lastParty < 2500) return;
    lastParty = now;
    const endEl = roadmap.querySelector(".road-end");
    endEl.classList.remove("party"); void endEl.offsetWidth; endEl.classList.add("party");
    for (let k = 0; k < 3; k++) {
      const ring = document.createElement("span");
      ring.className = "party-ring"; ring.style.animationDelay = (k * 0.18) + "s";
      end.appendChild(ring);
      setTimeout(() => ring.remove(), 1600);
    }
    const c = centre(end);
    const cv = document.createElement("canvas");
    cv.className = "party-canvas";
    const W = Math.min(roadmap.clientWidth, 900), H = 520, dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = "width:" + W + "px;height:" + H + "px;left:" + (c.x - W / 2) + "px;top:" + (c.y - H * 0.72) + "px";
    roadmap.appendChild(cv);
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const ox = W / 2, oy = H * 0.72;
    const COL = ["#F8B800", "#FFD54F", "#1D3566", "#3D69B8", "#9CC3FF", "#FFFFFF"];
    const bits = [];
    for (let i = 0; i < 120; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5, v = 4 + Math.random() * 8;
      bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
        w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, c: COL[(Math.random() * COL.length) | 0], star: Math.random() < 0.25, life: 1 });
    }
    const drawStar = (x, y, rad) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? rad * 0.45 : rad, an = (Math.PI / 5) * i - Math.PI / 2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
      g.closePath(); g.fill();
    };
    const t0 = performance.now();
    (function tick(t) {
      const el = (t - t0) / 1000;
      g.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.vy += 0.22; b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        b.life = Math.max(0, 1 - el / 2.4);
        g.globalAlpha = b.life; g.fillStyle = b.c;
        if (b.star) { drawStar(b.x, b.y, 5 + b.w * 0.4); }
        else { g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.abs(Math.cos(b.r * 1.3)) + 0.2); g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
      }
      if (el < 2.4) requestAnimationFrame(tick); else cv.remove();
    })(t0);
  }

  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } };
  roadmap.classList.add("is-ready", "is-live");
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(build));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  addEventListener("load", build);
  build();
}
