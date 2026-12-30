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
const revealTargets = document.querySelectorAll(".section-head, .workplace, .reason, .stop, .quote, .stage, .service, .fact, .inc-list li, .gl-item, .person, .side-card, .salary-photo, .table-card, .statement-text, .photo-band-text");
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

function show(i, dir) {
  current = Math.max(0, Math.min(i, steps.length - 1));
  steps.forEach((s, n) => {
    s.classList.toggle("is-active", n === current);
    s.classList.toggle("from-back", n === current && dir < 0);
    s.setAttribute("aria-hidden", n === current ? "false" : "true");
  });
  bar.style.width = ((current) / steps.length * 100) + "%";
  label.textContent = "Question " + (current + 1) + " of " + steps.length;
  backBtn.hidden = current === 0;
  form.classList.toggle("has-started", current > 0);
  const last = current === steps.length - 1;
  nextBtn.hidden = last;
  nav.querySelector(".step-hint").hidden = last;
  setStatus("");
  if (started) {
    focusStep(steps[current]);
    const top = form.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.4) form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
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
  bar.style.width = "100%";
  form.classList.add("is-done");
  done.hidden = false;
  done.focus({ preventScroll: true });
  form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  form.reset();
}
}
