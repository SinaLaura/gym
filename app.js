"use strict";
// Gym: plan, workout with rest timer, history. Everything is stored on the phone (localStorage), nothing is sent.

const PICS = {
  chest: '<path class="m" d="M28 24l6 38h26M46 62v22M18 84h84M92 84V16H78v10M78 28v20"/><circle class="h" cx="46" cy="16" r="9"/><path class="b" d="M44 34l2 22h22l2 22M45 36l14 8 18-7"/>',
  abductor: '<path class="m" d="M50 26h20v32H50zM60 60v24M40 84h40M24 48l-3 20M96 48l3 20"/><circle class="h" cx="60" cy="13" r="9"/><path class="b" d="M60 30v24M60 56l-26 2-4 21M60 56l26 2 4 21M59 32L46 42l3 10M61 32l13 10-3 10"/>',
  pullup: '<path class="m" d="M20 84V8h80v76M10 84h20M90 84h20M42 78h42"/><circle class="h" cx="60" cy="24" r="9"/><path class="b" d="M60 40v20l-6 10h22M60 40L44 30V10M60 40l16-10V10"/>',
  legraise: '<path class="m" d="M22 82h62M28 80c0-32 50-32 50 0"/><circle class="h" cx="21" cy="30" r="9"/><path class="b" d="M32 42l28 7M60 49l20-19 22-14M34 43l16 18"/>',
  other: '<path class="m" d="M40 45h40"/><path class="b" d="M36 26v38M84 26v38M22 35v20M98 35v20"/>',
};
const set = (reps, kg) => ({ reps, kg });
const DEFAULT_PLAN = [
  { id: "chest", pic: "chest", name: "Chest Press", rest: 60, sets: [set(10, 20), set(10, 20), set(15, 20)] },
  { id: "abductor", pic: "abductor", name: "Abductor", rest: 60, sets: [set(12, 35), set(10, 35), set(15, 35)] },
  { id: "pullup", pic: "pullup", name: "Assisted Pull Ups", assist: true, rest: 60, sets: [set(10, 55), set(10, 55), set(15, 55)] },
  { id: "legraise", pic: "legraise", name: "Leg Raise Bosu Ball / Crunch", noKg: true, rest: 60, sets: [set(10, 0), set(10, 0), set(15, 0)] },
];

const load = (k, d) => { try { return JSON.parse(localStorage.getItem("gym." + k)) || d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem("gym." + k, JSON.stringify(v)); } catch { /* storage blocked or full */ } };
const S = { plan: load("plan", DEFAULT_PLAN), run: load("run", null), log: load("log", []) };
const save = () => { store("plan", S.plan); store("run", S.run); store("log", S.log); };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const copy = (o) => JSON.parse(JSON.stringify(o));
const pic = (k, cls = "") => `<svg class="pic ${cls}" viewBox="0 0 120 90" aria-hidden="true">${PICS[k] || PICS.other}</svg>`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const setText = (x, s) => (x.noKg ? `${s.reps} reps` : `${s.reps} × ${s.kg} kg`);
const day = (t) => new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const mins = (w) => `${Math.max(1, Math.round((w.end - w.start) / 60000))} min`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const go = (h, replace) => { if (location.hash === h) render(); else if (replace) location.replace(h); else location.hash = h; };

// --- screens ---
function planScreen() {
  const last = S.log[0];
  return `<h1>Gym</h1><p class="soft">${last ? `Last workout: ${day(last.start)}` : "Tap an exercise to change it."}</p>` +
    S.plan.map((x) => `<button class="ex" data-a="edit" data-id="${esc(x.id)}"><div><h2>${esc(x.name)}</h2>
      <div class="sets">${x.sets.map((s) => `<b>${setText(x, s)}</b>`).join("")}</div>
      <div class="soft">${mmss(x.rest)} rest</div></div>${pic(x.pic)}</button>`).join("") +
    `<div class="pair"><button data-a="add">Add exercise</button><button data-a="history">History</button></div>
    <p class="soft">${esc(window.GYM_VERSION || "")}</p>
    <div class="stick"><button class="go" data-a="start" ${S.plan.length || S.run ? "" : "disabled"}>${S.run ? "Continue workout" : "Start workout"}</button></div>`;
}

function stepper(id, value, unit, name) {
  return `<div class="step"><button data-a="step" data-f="${id}" data-d="-1" aria-label="Less ${name}">−</button>
    <label><input class="num" id="${id}" data-f="${id}" inputmode="decimal" value="${value}" aria-label="${name}"><span>${unit}</span></label>
    <button data-a="step" data-f="${id}" data-d="1" aria-label="More ${name}">+</button></div>`;
}

function lastTime(x, i) {
  for (const w of S.log) {
    const y = w.items.find((y) => y.id === x.id);
    if (y) return y.sets[i] ? `Last time: ${setText(y, y.sets[i])}` : "";
  }
  return "";
}

function runScreen() {
  const r = S.run, x = r.items[r.cur], s = x.sets[r.set];
  return `<div class="bar"><button class="quiet" data-a="home">Plan</button><button class="quiet" data-a="finish">Finish</button></div>
    <nav class="tabs" aria-label="Exercises">${r.items.map((y, i) => `<button data-a="tab" data-i="${i}" class="${i === r.cur ? "on" : ""}" aria-label="${esc(y.name)}" ${i === r.cur ? 'aria-current="true"' : ""}>
      ${pic(y.pic)}<span>${y.sets.filter((s) => s.done).length} of ${y.sets.length}</span></button>`).join("")}</nav>
    ${pic(x.pic, "hero")}
    <h1>${esc(x.name)}</h1>
    <div class="chips">${x.sets.map((t, i) => `<button data-a="set" data-i="${i}" class="${t.done ? "done" : ""} ${i === r.set ? "on" : ""}" ${i === r.set ? 'aria-current="true"' : ""}>
      <small>${t.done ? "Done" : `Set ${i + 1}`}</small><span>${setText(x, t)}</span></button>`).join("")}</div>
    ${stepper("reps", s.reps, "reps", "reps")}
    ${x.noKg ? "" : stepper("kg", s.kg, "kg", "weight")}
    <p class="soft">${[lastTime(x, r.set), x.assist ? "Less help is harder." : ""].filter(Boolean).join(" · ")}</p>
    <div class="end stick"><button class="go" data-a="${s.done ? "undo" : "done"}">${s.done ? "Undo this set" : `Set ${r.set + 1} done`}</button></div>
    ${r.restEnd ? restScreen(x, s) : ""}`;
}

function restScreen(x, s) {
  return `<section class="rest" aria-label="Rest"><div class="fill" id="fill"></div><div class="layer">
    <div class="time num clock" id="clock"></div>
    <div class="card"><p class="soft">Next</p><h2>${esc(x.name)}</h2><p>Set ${S.run.set + 1}: ${setText(x, s)}</p></div>
    <div class="pair"><button data-a="rest" data-d="-15">−15 s</button><button data-a="rest" data-d="15">+15 s</button></div>
    <button class="go" data-a="skip">Skip rest</button></div></section>`;
}

const logItems = (w) => `<dl>${w.items.map((x) => `<dt>${esc(x.name)}</dt><dd>${x.sets.map((s) => setText(x, s)).join(", ")}</dd>`).join("")}</dl>`;

function doneScreen() {
  const w = S.log[0];
  return `<h1>Workout done</h1><p class="soft">${mins(w)}, ${plural(w.items.reduce((n, x) => n + x.sets.length, 0), "set")}</p>
    <div class="log">${logItems(w)}</div><div class="end"><button class="go" data-a="home">Back to plan</button></div>`;
}

function historyScreen() {
  return `<div class="bar"><button class="quiet" data-a="home">Plan</button></div><h1>History</h1>` +
    (S.log.map((w, i) => `<section class="log"><div class="bar"><h2>${day(w.start)}</h2><button class="quiet" data-a="dellog" data-i="${i}" aria-label="Delete workout of ${day(w.start)}">Delete</button></div>
      <p class="soft">${mins(w)}</p>${logItems(w)}</section>`).join("") || `<p class="soft">Finished workouts show up here.</p>`);
}

function editScreen(x) {
  const i = S.plan.indexOf(x);
  return `<div class="bar"><button class="quiet" data-a="home">Plan</button></div>
    <label>Name<input class="field" id="name" data-f="name" value="${esc(x.name)}" autocomplete="off"></label>
    <div class="row soft"><span>Set</span><span>Reps</span><span>${x.noKg ? "" : "Weight (kg)"}</span><span></span></div>
    ${x.sets.map((s, n) => `<div class="row"><b>${n + 1}</b>
      <input class="field" data-f="sreps" data-i="${n}" id="r${n}" inputmode="numeric" value="${s.reps}" aria-label="Reps, set ${n + 1}">
      ${x.noKg ? "<span></span>" : `<input class="field" data-f="skg" data-i="${n}" id="k${n}" inputmode="decimal" value="${s.kg}" aria-label="Weight, set ${n + 1}">`}
      ${x.sets.length > 1 ? `<button data-a="delset" data-i="${n}" aria-label="Remove set ${n + 1}">×</button>` : ""}</div>`).join("")}
    <button data-a="addset">Add set</button>
    <label>Rest (seconds)<input class="field" id="restsec" data-f="restsec" inputmode="numeric" value="${x.rest}"></label>
    <label class="check"><input type="checkbox" id="noKg" data-f="noKg" ${x.noKg ? "checked" : ""}>No weight</label>
    ${x.noKg ? "" : `<label class="check"><input type="checkbox" id="assist" data-f="assist" ${x.assist ? "checked" : ""}>The weight helps you (assisted)</label>`}
    <div class="pair"><button data-a="move" data-d="-1" ${i ? "" : "disabled"}>Move up</button><button data-a="move" data-d="1" ${i < S.plan.length - 1 ? "" : "disabled"}>Move down</button></div>
    <button data-a="delex">Delete exercise</button>
    <div class="stick"><button class="go" data-a="home">Done</button></div>`;
}

const editing = () => S.plan.find((x) => location.hash === "#edit/" + x.id);
let shown = null;
function render() {
  const h = location.hash, x = editing();
  $("app").innerHTML = x ? editScreen(x) : h === "#workout" && S.run ? runScreen() : h === "#done" && S.log[0] ? doneScreen() : h === "#history" ? historyScreen() : planScreen();
  if (shown !== h) { scrollTo(0, 0); shown = h; }
  $("app").querySelectorAll(".on").forEach((e) => { e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - 60; });
  tick();
  keepAwake();
}

// --- rest timer: runs on the clock, so it stays right when the phone was locked or the app reloaded ---
let audio = null, beeps = [];
function planBeep() {
  beeps.forEach((o) => { try { o.stop(); } catch { /* already over */ } });
  beeps = [];
  if (!audio || !S.run || !S.run.restEnd) return;
  const at = audio.currentTime + Math.max(0, (S.run.restEnd - Date.now()) / 1000);
  beeps = [0, 0.25, 0.5].map((d, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = at + d;
    o.frequency.value = i === 2 ? 1175 : 880;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.24);
    return o;
  });
}
function wakeAudio() { // browsers only allow sound after a tap
  try { audio = audio || new AudioContext(); if (audio.state !== "running") audio.resume(); } catch { audio = null; }
}
function endRest() { S.run.restEnd = 0; save(); render(); }
function tick() {
  const r = S.run;
  if (!r || !r.restEnd) return;
  const left = r.restEnd - Date.now();
  if (left <= 0) {
    if (navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 400]);
    return endRest();
  }
  if (!$("clock")) return;
  $("clock").textContent = mmss(Math.ceil(left / 1000));
  $("fill").style.transform = `scaleY(${Math.min(1, left / r.restLen)})`;
}
setInterval(tick, 200);

let lock = null, asking = false;
async function keepAwake() { // the screen stays on during a workout
  const want = location.hash === "#workout" && S.run && document.visibilityState === "visible";
  if (!want) { if (lock) { lock.release(); lock = null; } return; }
  if (asking || (lock && !lock.released) || !navigator.wakeLock) return;
  asking = true;
  try { lock = await navigator.wakeLock.request("screen"); } catch { lock = null; }
  asking = false;
}
document.addEventListener("visibilitychange", () => { keepAwake(); tick(); });

// --- workout ---
const openSet = (x) => x.sets.findIndex((s) => !s.done);
function select(i) {
  S.run.cur = i;
  S.run.set = Math.max(0, openSet(S.run.items[i]));
}
function finish() {
  const r = S.run;
  const items = r.items.map((x) => ({ ...x, sets: x.sets.filter((s) => s.done).map((s) => set(s.reps, s.kg)) })).filter((x) => x.sets.length);
  // a weight changed during the workout becomes the new weight in the plan
  for (const x of r.items) {
    const p = S.plan.find((p) => p.id === x.id);
    if (p) x.sets.forEach((s, i) => { if (s.done && s.kg !== s.was && p.sets[i]) p.sets[i].kg = s.kg; });
  }
  S.run = null;
  planBeep();
  if (items.length) S.log.unshift({ start: r.start, end: Date.now(), items });
  save();
  go(items.length ? "#done" : "#", true);
}
function change(f, v) { // reps or weight of the selected set; a new weight also counts for the sets after it
  const r = S.run, x = r.items[r.cur], s = x.sets[r.set];
  s[f] = v;
  if (f === "kg" && !s.done) x.sets.forEach((t, i) => { if (i > r.set && !t.done) t.kg = v; });
}
const number = (text, old, whole) => {
  const v = parseFloat(String(text).replace(",", "."));
  return v >= 0 && v < 1000 ? (whole ? Math.round(v) : Math.round(v * 100) / 100) : old;
};

function ask(text, yes, fn) {
  $("ask-text").textContent = text;
  $("ask-yes").textContent = yes;
  $("ask-yes").onclick = () => { $("ask").close(); fn(); };
  $("ask-no").onclick = () => $("ask").close();
  $("ask").showModal();
}

const ACTIONS = {
  home: () => go("#"),
  history: () => go("#history"),
  edit: (d) => go("#edit/" + d.id),
  add() {
    const x = { id: "x" + Date.now(), pic: "other", name: "New exercise", rest: 60, sets: [set(10, 20), set(10, 20), set(10, 20)] };
    S.plan.push(x); save(); go("#edit/" + x.id);
  },
  start() {
    if (!S.run) {
      const items = copy(S.plan);
      items.forEach((x) => x.sets.forEach((s) => { s.was = s.kg; }));
      S.run = { start: Date.now(), cur: 0, set: 0, restEnd: 0, restLen: 0, items };
      save();
    }
    go("#workout");
  },
  tab(d) { select(+d.i); save(); render(); },
  set(d) { S.run.set = +d.i; save(); render(); },
  step(d) {
    const r = S.run, s = r.items[r.cur].sets[r.set], by = d.f === "kg" ? 2.5 : 1;
    change(d.f, Math.min(999, Math.max(0, s[d.f] + d.d * by))); save(); render();
  },
  done() {
    const r = S.run, x = r.items[r.cur];
    x.sets[r.set].done = true;
    if (openSet(x) < 0) {
      const n = r.items.length, next = r.items.map((_, k) => (r.cur + k) % n).find((k) => openSet(r.items[k]) >= 0);
      if (next === undefined) return finish();
      select(next);
    } else select(r.cur);
    r.restLen = x.rest * 1000;
    r.restEnd = x.rest ? Date.now() + r.restLen : 0;
    save(); planBeep(); render();
  },
  undo() { const r = S.run; r.items[r.cur].sets[r.set].done = false; save(); render(); },
  rest(d) {
    const r = S.run;
    r.restEnd += d.d * 1000;
    if (r.restEnd <= Date.now()) return ACTIONS.skip();
    r.restLen = Math.max(r.restLen, r.restEnd - Date.now());
    save(); planBeep(); tick();
  },
  skip() { S.run.restEnd = 0; planBeep(); endRest(); },
  finish() {
    const all = S.run.items.flatMap((x) => x.sets), open = all.filter((s) => !s.done).length;
    if (open === all.length) ask("No set is done yet. Stop this workout?", "Stop", finish);
    else ask(`Finish now? ${plural(open, "set")} still open.`, "Finish", finish);
  },
  dellog(d) { const w = S.log[d.i]; ask(`Delete the workout of ${day(w.start)}?`, "Delete", () => { S.log.splice(S.log.indexOf(w), 1); save(); render(); }); },
  addset() { const x = editing(); x.sets.push(copy(x.sets[x.sets.length - 1])); save(); render(); },
  delset(d) { editing().sets.splice(+d.i, 1); save(); render(); },
  move(d) {
    const x = editing(), i = S.plan.indexOf(x);
    S.plan.splice(i, 1); S.plan.splice(i + +d.d, 0, x); save(); render();
  },
  delex() { const x = editing(); ask(`Delete ${x.name}?`, "Delete", () => { S.plan.splice(S.plan.indexOf(x), 1); save(); go("#", true); }); },
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  wakeAudio();
  ACTIONS[b.dataset.a](b.dataset);
});
document.addEventListener("focusin", (e) => { if (e.target.matches("input[inputmode]")) e.target.select(); });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
// Saved while typing, so nothing is lost when the app is closed; the field is tidied up when it's left.
function read(el, final) {
  const { f, i } = el.dataset, x = editing(), v = el.value;
  if (!f) return;
  if (f === "reps" || f === "kg") {
    const r = S.run, s = r.items[r.cur].sets[r.set];
    change(f, number(v, s[f], f === "reps"));
    if (final) el.value = s[f];
    r.items[r.cur].sets.forEach((t, n) => { document.querySelectorAll(".chips button span")[n].textContent = setText(r.items[r.cur], t); });
  } else if (!x) return;
  else if (f === "name") { x.name = v.trim() || x.name; if (final) el.value = x.name; }
  else if (f === "sreps") { x.sets[i].reps = number(v, x.sets[i].reps, true); if (final) el.value = x.sets[i].reps; }
  else if (f === "skg") { x.sets[i].kg = number(v, x.sets[i].kg); if (final) el.value = x.sets[i].kg; }
  else if (f === "restsec") { x.rest = number(v, x.rest, true); if (final) el.value = x.rest; }
  else if (final) { x[f] = el.checked; save(); return render(); }
  save();
}
document.addEventListener("input", (e) => read(e.target, false));
document.addEventListener("change", (e) => read(e.target, true));

addEventListener("hashchange", render);
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
