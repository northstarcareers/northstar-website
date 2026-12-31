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
// 2. Consultation form: one question at a time -> Google Sheet (Apps Script)
// ===========================================================
const form = document.getElementById("contact-form");
if (form) {
const statusEl = form.querySelector(".form-status");
const submitBtn = form.querySelector("button[type=submit]");
const BTN_TEXT = submitBtn.textContent;
const cfg = window.SITE_CONFIG || {};
const endpoint = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(cfg.FORM_ENDPOINT || "") ? cfg.FORM_ENDPOINT : "";

const steps = [...form.querySelectorAll(".step")];
const backBtn = form.querySelector(".step-back");
const nextBtn = form.querySelector(".step-next");
const nav = form.querySelector(".step-nav");
const bar = form.querySelector(".step-bar span");
const label = form.querySelector(".step-label");
let current = 0;
let started = false;   // don't steal focus or scroll before the visitor interacts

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
    qualification: text(f, "qualification"),
    start_timeline: text(f, "start_timeline"),
    preferred_time: text(f, "preferred_time"),
    topic: text(f, "topic"),
    heard_from: text(f, "heard_from"),
    wants_updates: f.get("wants_updates") === "yes",
    updates_answer: f.get("wants_updates") || "",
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
  if (!d.professional_status) add("professional_status", "Please choose one answer.");
  if (!d.qualification) add("qualification", "Please choose one answer.");
  if (!d.start_timeline) add("start_timeline", "Please choose one answer.");
  if (!d.preferred_time) add("preferred_time", "Please choose one answer.");
  if (d.topic.length < 3) add("topic", "Please tell us briefly what you would like to discuss.");
  if (d.heard_from.length < 2) add("heard_from", "Please tell us how you heard about Northstar.");
  if (!d.updates_answer) add("wants_updates", "Please choose Yes or No.");
  if (!d.consent) add("consent", "Please tick the box to agree to the privacy policy.");
  return p;
}

const stepOf = (id) => steps.findIndex((s) => s.querySelector("#" + id));

function clearMarks(scope) {
  scope.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
}
function mark(list) {
  list.forEach(({ id }) => document.getElementById(id).setAttribute("aria-invalid", "true"));
}

function focusStep(step) {
  const el = step.querySelector("input:not([type=radio]):not([type=checkbox]), textarea") ||
             step.querySelector("input:checked") || step.querySelector("input");
  if (el) el.focus({ preventScroll: true });
}

// ----- Wizard frame: navy side rail with a progress ring and section list -----
const SECTIONS = [
  { name: "About you", from: 0 },        // questions 1 to 4
  { name: "Your background", from: 4 },  // 5 to 6
  { name: "Your plans", from: 6 },       // 7 to 8
  { name: "Your questions", from: 8 },   // 9 to 11
  { name: "Confirm", from: 11 }          // 12
];
const secOf = (i) => SECTIONS.reduce((n, s, k) => (i >= s.from ? k : n), 0);
const RING = 2 * Math.PI * 52;

const rail = document.createElement("aside");
rail.className = "wiz-rail";
rail.setAttribute("aria-hidden", "true");
rail.innerHTML =
  '<div class="wiz-ring"><svg viewBox="0 0 120 120"><circle class="ring-bg" cx="60" cy="60" r="52"/>' +
  '<circle class="ring-fg" cx="60" cy="60" r="52" stroke-dasharray="' + RING + '" stroke-dashoffset="' + RING + '"/></svg>' +
  '<img class="wiz-star" src="assets/logo-mark-128.png" alt="" width="64" height="64"></div>' +
  '<div class="wiz-meta"><p class="wiz-pct">0% complete</p><p class="wiz-sec-now"></p></div>' +
  '<ol class="wiz-sections">' + SECTIONS.map((s) => '<li><span class="wiz-dot"></span><span>' + s.name + "</span></li>").join("") + "</ol>" +
  '<p class="wiz-note">Free, about 2 minutes, no obligation.</p>';
const main = document.createElement("div");
main.className = "wiz-main";
while (form.firstChild) main.appendChild(form.firstChild);
form.append(rail, main);
form.classList.add("is-wizard");
const ringFg = rail.querySelector(".ring-fg");
const star = rail.querySelector(".wiz-star");
const pct = rail.querySelector(".wiz-pct");
const secNow = rail.querySelector(".wiz-sec-now");
const secItems = [...rail.querySelectorAll(".wiz-sections li")];

// Stagger the answers of every choice question
form.querySelectorAll(".choices").forEach((c) => [...c.children].forEach((el, k) => el.style.setProperty("--i", k)));

function progress(done) {
  const p = Math.round(done * 100);
  ringFg.style.strokeDashoffset = RING * (1 - done);
  star.style.transform = "rotate(" + (done * 360) + "deg)";
  pct.textContent = p + "% complete";
  bar.style.width = p + "%";
}

function paint() {
  steps.forEach((s, n) => {
    s.classList.toggle("is-active", n === current);
    s.setAttribute("aria-hidden", n === current ? "false" : "true");
  });
  const sec = secOf(current);
  secItems.forEach((li, k) => {
    li.classList.toggle("is-done", k < sec);
    li.classList.toggle("is-now", k === sec);
  });
  secNow.textContent = SECTIONS[sec].name;
  progress(current / steps.length);
  label.textContent = "Question " + (current + 1) + " of " + steps.length;
  backBtn.hidden = current === 0;
  form.classList.toggle("has-started", current > 0);
  const last = current === steps.length - 1;
  nextBtn.hidden = last;
  nav.querySelector(".step-hint").hidden = last;
  setStatus("");
}

let switching = 0;
function show(i, dir) {
  const prev = steps[current];
  const target = Math.max(0, Math.min(i, steps.length - 1));
  const token = ++switching;
  const enter = () => {
    if (token !== switching) return;
    steps.forEach((s) => s.classList.remove("is-leaving", "leave-back", "from-back"));
    current = target;
    if (dir < 0) steps[current].classList.add("from-back");
    paint();
    if (started) {
      focusStep(steps[current]);
      const top = form.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * 0.4) form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };
  if (started && !reduceMotion && prev && target !== current) {
    prev.classList.add("is-leaving");
    if (dir < 0) prev.classList.add("leave-back");
    setTimeout(enter, 230);
  } else {
    enter();
  }
}

function next() {
  started = true;
  const step = steps[current];
  clearMarks(step);
  const here = problems(collect()).filter((p) => step.querySelector("#" + p.id));
  if (here.length) {
    mark(here);
    setStatus(here[0].msg, "error");
    focusStep(step);
    return;
  }
  show(current + 1, 1);
}
function back() { started = true; show(current - 1, -1); }

form.classList.add("is-stepped");
show(0, 1);
nextBtn.addEventListener("click", next);
backBtn.addEventListener("click", back);

// Enter = next question (Shift+Enter makes a new line in the text box)
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && current < steps.length - 1) {
    if (e.target.matches("textarea") && e.target.value.trim() === "") return;
    if (e.target.matches("button, a")) return;
    e.preventDefault();
    next();
    return;
  }
  // Letter keys pick an answer, unless the visitor is typing in a text box
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  if (e.target.matches("input[type=text], input[type=email], input[type=tel], textarea")) return;
  const group = steps[current].querySelector(".choice-group");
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

// Picking an answer moves on by itself after a short moment
let autoTimer;
form.addEventListener("change", (e) => {
  const group = e.target.closest(".choice-group");
  if (group) group.removeAttribute("aria-invalid");
  if (e.target.type === "radio" && steps[current].contains(e.target)) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(next, 380);
  }
});
form.addEventListener("input", (e) => {
  if (e.target.hasAttribute("aria-invalid")) { e.target.removeAttribute("aria-invalid"); setStatus(""); }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  started = true;
  const data = collect();

  // Bots fill the hidden field; pretend success and store nothing
  if (data.website) { finish(data.full_name); return; }
  delete data.website;

  clearMarks(form);
  const all = problems(data);
  if (all.length) {
    mark(all);
    const i = stepOf(all[0].id);
    if (i !== current) show(i, -1);
    setStatus(all[0].msg, "error");
    return;
  }

  if (!endpoint) {
    setStatus("The form is not connected yet. Please message us on WhatsApp instead.", "error");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending…";
  setStatus("");

  delete data.updates_answer;   // only used for the check above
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
  progress(1);
  secItems.forEach((li) => { li.classList.add("is-done"); li.classList.remove("is-now"); });
  secNow.textContent = "Request sent";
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
    let f = reduceMotion ? 1 : Math.max(0, Math.min(1, target / r.height));
    // Map vertical position to distance along the road
    let lo = 0, hi = len;
    const y = f * r.height;
    for (let k = 0; k < 22; k++) { const mid = (lo + hi) / 2; if (done.getPointAtLength(mid).y < y) lo = mid; else hi = mid; }
    const at = reduceMotion ? len : lo;
    done.style.strokeDashoffset = len - at;
    const p = done.getPointAtLength(at);
    const s = traveller.offsetWidth / 2;
    traveller.style.transform = "translate(" + (p.x - s) + "px," + (p.y - s) + "px)";
    items.forEach((li, i) => li.classList.toggle("is-reached", at >= stops[i] - 2));
    // Photos appear a little before the star arrives
    items.forEach((li) => { const t = li.getBoundingClientRect().top; if (t < innerHeight * 0.85) li.classList.add("is-near"); });
    roadmap.classList.toggle("is-done", at >= len - 4);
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
