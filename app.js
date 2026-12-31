"use strict";
// Gym: exercises, workout, history. Everything is stored on the phone (localStorage), nothing is sent.

const PICS = {
  chest: '<path class="m" d="M28 24l6 38h26M46 62v22M18 84h84M92 84V16H78v10M78 28v20"/><circle class="h" cx="46" cy="16" r="9"/><path class="b" d="M44 34l2 22h22l2 22M45 36l14 8 18-7"/>',
  abductor: '<path class="m" d="M50 26h20v32H50zM60 60v24M40 84h40M24 48l-3 20M96 48l3 20"/><circle class="h" cx="60" cy="13" r="9"/><path class="b" d="M60 30v24M60 56l-26 2-4 21M60 56l26 2 4 21M59 32L46 42l3 10M61 32l13 10-3 10"/>',
  pullup: '<path class="m" d="M20 84V8h80v76M10 84h20M90 84h20M42 78h42"/><circle class="h" cx="60" cy="24" r="9"/><path class="b" d="M60 40v20l-6 10h22M60 40L44 30V10M60 40l16-10V10"/>',
  legraise: '<path class="m" d="M22 25l13 36v23M22 84h28M24 29C47 26 57 52 36 61M37 62l55-23"/><circle class="h" cx="52" cy="13" r="9"/><path class="b" d="M50 31l6 28 26-3 1 21M51 33l12 11 17-10"/>',
  hyper: '<path class="m" d="M6 60l18 20M20 84h78M40 53l13-17M47 45l6 39"/><circle class="h" cx="108" cy="38" r="9"/><circle class="m" style="stroke-width:9" cx="76" cy="45" r="8"/><path class="b" d="M18 66L48 18L92 29L93 47H83"/>',
  rdl: '<path class="m" d="M10 30l14 36h52M46 66v18M16 84h90M103 84V60M95 10l8 50"/><circle class="h" cx="28" cy="15" r="9"/><path class="b" style="opacity:.5" d="M39 55l23-31 4 33h9"/><path class="b" d="M30 33l9 22 34-18 21-3"/>',
  legpress: '<path class="m" d="M10 30l14 36h30M40 66v18M16 84h90M99 84V62M91 14l8 48"/><circle class="h" cx="28" cy="15" r="9"/><path class="b" d="M30 33l9 22 21-31 26 26-3-15"/>',
  other: '<path class="m" d="M40 45h40"/><path class="b" d="M36 26v38M84 26v38M22 35v20M98 35v20"/>',
};
const set = (reps, kg) => ({ reps, kg });
const DEFAULT_PLAN = [
  { id: "chest", pic: "chest", name: "Chest Press", sets: [set(10, 20), set(10, 20), set(15, 20)] },
  { id: "abductor", pic: "abductor", name: "Abductor", sets: [set(12, 35), set(10, 35), set(15, 35)] },
  { id: "pullup", pic: "pullup", name: "Assisted Pull Ups", sets: [set(10, 55), set(10, 55), set(15, 55)] },
  { id: "legraise", pic: "legraise", name: "Leg Raise Bosu Ball / Crunch", noKg: true, sets: [set(10, 0), set(10, 0), set(15, 0)] },
];
const HYPER = { id: "hyper", pic: "hyper", name: "Hyperextension with Weight", sets: [set(10, 5), set(10, 5), set(10, 5)] };
const SPLIT = { id: "rdl", pic: "rdl", name: "Bulgarian Split Squat on Leg Press", note: "Foot high, bend the knee deeply, push through the heel", sets: Array.from({ length: 6 }, () => set(10, 20)) }; // 3 per leg; the id is from its first name
const LEGPRESS = { id: "legpress", pic: "legpress", name: "Leg Press", sets: [set(10, 40), set(10, 40), set(15, 40)] };
const BUILTIN = [...DEFAULT_PLAN, HYPER, SPLIT, LEGPRESS]; // can always be added

const FELT = { easy: "Too easy", right: "Just right", hard: "A bit too hard" }; // read out by screen readers, never shown
const FACES = {
  easy: '<path d="M20 3.5h7.5l-7.5 8h7.5M12 14h5.5l-5.5 6h5.5M5.5 22.5h4l-4 4.5h4"/>',
  right: '<path d="M28.5 27H9Q5 27 5.5 23L7.5 9.5Q8 4.5 12 4.5Q15.5 4.5 15.5 7.5Q15.5 10.5 12.5 11L11.5 19Q15 15.5 19.5 16.5Q24 17.5 28.5 21"/><path fill="currentColor" stroke="none" d="M23.5 12.7c-6.3-5.3-4.2-9.5-1.9-9.5 1.100 0 1.900 1 1.900 1.800 0-.8.8-1.800 1.900-1.800 2.300 0 4.400 4.200-1.900 9.500z"/>',
  hard: '<path d="M6 10l5 3-5 3M22 10l-5 3 5 3M8 23q2-3 4 0t4 0t4 0"/><path fill="currentColor" stroke="none" d="M27.5 4q3.5 5 0 6.5q-3.5-1.5 0-6.5z"/>',
};
const face = (k) => `<svg class="face" viewBox="0 0 32 32" role="img" aria-label="${FELT[k]}">${FACES[k]}</svg>`;

const load = (k, d) => { try { return JSON.parse(localStorage.getItem("gym." + k)) || d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem("gym." + k, JSON.stringify(v)); } catch { /* storage blocked or full */ } };
const S = { plan: load("plan", DEFAULT_PLAN), run: load("run", null), log: load("log", []) };
const save = () => { store("plan", S.plan); store("run", S.run); store("log", S.log); };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const copy = (o) => JSON.parse(JSON.stringify(o));
const pic = (k, cls = "") => `<svg class="pic ${cls}" viewBox="0 0 120 90" aria-hidden="true">${PICS[k] || PICS.other}</svg>`;
// Weights always carry the weight symbol. Next to a weight, reps are a plain number ("10 · 20 kg"); alone they are "10×".
const KG = '<svg class="kg" viewBox="0 0 30 28"><circle cx="15" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="currentColor" d="M7.500 9h15q2 0 2.500 2l3.500 13.500q.7 3-2.500 3H4q-3.200 0-2.500-3L5 11q.5-2 2.500-2z"/><text x="15" y="23" text-anchor="middle">kg</text></svg>';
const kg = (n) => `<span class="nb w">${n}${KG}</span>`;
const setText = (x, s) => (x.noKg ? `${s.reps}×` : `<span class="nb">${s.reps} · ${kg(s.kg)}</span>`);
const spoken = (x, s) => `${s.reps} reps${x.noKg ? "" : `, ${s.kg} kg`}`;
// Sets in a row with the same weight share it: "10 · 10 · 15 · 20 kg" or "10 · 35 kg, 10 · 8 · 40 kg"
const allSets = (x) => {
  if (x.noKg) return x.sets.length > 1 ? x.sets.map((s) => s.reps).join(" · ") : `${x.sets[0].reps}×`; // one number alone needs the ×
  const groups = [];
  for (const s of x.sets) {
    const g = groups[groups.length - 1];
    if (g && g.kg === s.kg) g.reps.push(s.reps); else groups.push({ kg: s.kg, reps: [s.reps] });
  }
  return groups.map((g) => `<span class="nb">${g.reps.join(" · ")} · ${kg(g.kg)}</span>`).join(", ");
};
const shortDay = (t) => !t ? "Notes" : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(Date.now() - t > 330 * 864e5 && { year: "2-digit" }) });
const day = (t) => !t ? "From your notes" : new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const HEART = '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.7 1.2 5.2 3 1.5-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
const mins = (w) => `${Math.max(1, Math.round((w.end - w.start) / 60000))} min`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const go = (h, replace) => { if (replace) location.replace(h); else location.hash = h; render(); };

// --- screens ---
const active = () => S.plan.filter((x) => !x.muted); // muted ones stand at the end of the list
const going = () => !!S.run && S.run.items.some(begun); // a workout counts as running once a set is done
function planScreen() {
  return `<div class="bar"><h1>Ankaboot</h1><button data-a="history">History</button></div>
    <div>${S.plan.map((x) => `<div class="ex ${x.muted ? "muted" : ""}"><div><h2>${esc(x.name)}</h2>
      <p class="soft">${allSets(x)}</p></div>${pic(x.pic)}</div>`).join("")}</div>
    <div><button class="line" data-a="add" data-to="list">Add exercise</button>${S.plan.length ? '<button class="line" data-a="edit">Edit exercises</button>' : ""}</div>
    <div class="stick"><button class="go" data-a="start" ${active().length || S.run ? "" : "disabled"}>${going() ? "Continue ankabootying" : "Ankabooty calling"}</button></div>
    <p class="soft" style="text-align:center">${esc(window.GYM_VERSION || "")}</p>`;
}
function editScreen() { // the same list, with the name and the note to write in and two actions
  return `<div class="bar"><h1>Edit exercises</h1></div><div>${S.plan.map((x) => `<div class="ex ${x.muted ? "muted" : ""}"><div>
      <textarea class="write name" data-f="name" data-id="${esc(x.id)}" rows="1" maxlength="60" aria-label="Name">${esc(x.name)}</textarea>
      <p class="soft">${allSets(x)}</p>${noteField(x)}
      <div class="acts"><button data-a="mute" data-id="${esc(x.id)}" aria-label="${x.muted ? "Unmute" : "Mute"} ${esc(x.name)}">${x.muted ? "Unmute" : "Mute"}</button>
      <button data-a="drop" data-id="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">Remove</button></div></div>${pic(x.pic)}</div>`).join("")}</div>
    <div class="stick"><button class="go" data-a="home">Done</button></div>`;
}

function stepper(id, value, unit, name) {
  return `<div class="step"><button data-a="step" data-f="${id}" data-d="-1" aria-label="Less ${name}">−</button>
    <label><input class="num" id="${id}" data-f="${id}" inputmode="decimal" value="${value}" aria-label="${name}"><span>${unit}</span></label>
    <button data-a="step" data-f="${id}" data-d="1" aria-label="More ${name}">+</button></div>`;
}

const lastLog = (x) => S.log.flatMap((w) => w.items).find((y) => y.id === x.id);
function lastTime(x, i) {
  const y = lastLog(x);
  return y && y.sets[i] ? `Last time: ${setText(y, y.sets[i])}` : "";
}
function lastFelt(x) {
  const y = lastLog(x);
  return y && y.felt ? face(y.felt) : "";
}
const lastLine = (x, i) => [lastTime(x, i) || (lastFelt(x) && "Last time:"), lastFelt(x)].filter(Boolean).join(" ");

// where the big button leads from a finished set: an open set of this exercise, the next open exercise, or the end
function nextOpen(r) {
  const n = r.items.length;
  return r.items.map((_, k) => (r.cur + k) % n).find((k) => openSet(r.items[k]) >= 0);
}
function nextLabel(r) {
  const n = nextOpen(r);
  return n === undefined ? "Finish workout" : n === r.cur ? `Go to set ${openSet(r.items[n]) + 1}` : "Next exercise";
}

// The row at the top: finished exercises, then started ones that were left, then the rest. Each group keeps its order, so
// the newest one lands on the right of its group. Only finishing an exercise or switching to another one moves anything.
const begun = (x) => x.sets.some((s) => s.done);
function arrange(r) {
  const x = r.items[r.cur], group = (y) => (openSet(y) < 0 ? 0 : begun(y) ? 1 : 2);
  r.items = [0, 1, 2].flatMap((g) => r.items.filter((y) => group(y) === g));
  r.cur = r.items.indexOf(x);
}

const noteField = (x) => `<textarea class="write" data-f="note" data-id="${esc(x.id)}" rows="1" maxlength="300" placeholder="Note" aria-label="Note for ${esc(x.name)}">${esc(x.note || "")}</textarea>`;
function runScreen() {
  const r = S.run, x = r.items[r.cur], s = x.sets[r.set];
  return `<div class="bar"><button class="quiet" data-a="home">Back</button><button class="quiet" data-a="add" data-to="run">Add exercise</button><button class="quiet" data-a="finish">Finish</button></div>
    <nav class="tabs" aria-label="Exercises">${r.items.map((y, i) => `<button data-a="tab" data-i="${i}" class="${openSet(y) < 0 ? "done" : begun(y) ? "begun" : ""} ${i === r.cur ? "on" : ""}" aria-label="${esc(y.name)}${openSet(y) < 0 ? ", done" : begun(y) ? ", started" : ""}" ${i === r.cur ? 'aria-current="true"' : ""}>${pic(y.pic)}</button>`).join("")}</nav>
    <div class="mid"><div><h1>${esc(x.name)}</h1>
    <div class="lastrow"><p class="soft" id="last">${lastLine(x, r.set)}</p>${lastLog(x) ? `<button data-a="peek" aria-expanded="${peeked === x.id}">History</button>` : ""}</div>
    ${peeked === x.id ? `<div class="peek">${pastRows(x.id, "usesets")}</div>` : ""}
    ${noteField(x)}</div>
    <div class="chips">${x.sets.map((t, i) => `<button data-a="set" data-i="${i}" class="${t.done ? "done" : ""} ${i === r.set ? "on" : ""}" ${i === r.set ? 'aria-current="true"' : ""} aria-label="Set ${i + 1}, ${spoken(x, t)}${t.done ? ", done" : ""}">${HEART}<span>${setText(x, t)}</span></button>`).join("")}<button class="plus" data-a="moreset" aria-label="Add a set">+</button></div>
    ${stepper("reps", s.reps, "×", "reps")}
    ${x.noKg ? "" : stepper("kg", s.kg, KG + (helps(x) ? "<small>help</small>" : ""), helps(x) ? "help" : "weight")}
    <div class="rate" role="group" aria-label="How it feels">${Object.keys(FELT).map((k) => `<button data-a="felt" data-v="${k}" aria-label="${FELT[k]}" aria-pressed="${x.felt === k}">${face(k)}</button>`).join("")}</div>
    </div>
    <div class="end stick">${s.done ? '<button class="undo" data-a="undo">Undo this set</button>' : s.extra ? '<button class="undo" data-a="lessset">Remove this set</button>' : ""}<button class="go" data-a="${s.done ? "next" : "done"}">${s.done ? nextLabel(r) : `Set ${r.set + 1} done`}</button></div>`;
}

// Every exercise the app knows: the plan, everything ever logged (newest first) and the original four.
function known() {
  const all = [...S.plan, ...S.log.flatMap((w) => w.items), ...BUILTIN];
  return all.filter((x, i) => all.findIndex((y) => y.id === x.id) === i);
}
const toRun = () => location.hash === "#add/run" && !!S.run;
const target = () => (toRun() ? S.run.items : S.plan);
function addScreen() {
  const there = (x) => target().some((y) => y.id === x.id);
  const list = known().filter((x) => !there(x) && !S.plan.some((p) => p.id === x.id && p.muted));
  return `<div class="bar"><button class="quiet" data-a="back">Back</button></div><h1>Add exercise</h1>
    <div class="new"><input class="field" id="newname" placeholder="New exercise" aria-label="New exercise" autocomplete="off"><button data-a="create">Add</button></div>
    <label class="check"><input type="checkbox" id="newnokg">No weight</label>
    <label class="check"><input type="checkbox" id="newhelps">The weight helps me</label>
    <div>${list.map((x) => `<button class="ex" data-a="pick" data-id="${esc(x.id)}"><div><h2>${esc(x.name)}</h2>
      <p class="soft">${allSets(x)}</p></div>${pic(x.pic)}</button>`).join("")}</div>`;
}
const mutedLast = () => { S.plan = [...active(), ...S.plan.filter((x) => x.muted)]; };
function leaveRun(id) { // muted or removed: also out of the running workout, unless a set is already done
  const r = S.run, i = r ? r.items.findIndex((x) => x.id === id) : -1;
  if (i < 0 || begun(r.items[i])) return;
  const now = r.items[r.cur];
  r.items.splice(i, 1);
  if (!r.items.length) S.run = null; else if (r.items.includes(now)) r.cur = r.items.indexOf(now); else { r.cur = Math.min(i, r.items.length - 1); r.set = Math.max(0, openSet(r.items[r.cur])); }
}
function addTo(x) { // to the list, and to the workout if one is running
  const c = copy(x);
  delete c.felt; delete c.muted;
  c.sets = c.sets.map((s) => set(s.reps, s.kg));
  const inRun = toRun(), muted = S.plan.find((y) => y.id === c.id && y.muted);
  if (muted) S.plan.splice(S.plan.indexOf(muted), 1); // added again: no longer muted
  for (const list of [S.plan, S.run && S.run.items]) if (list && !list.some((y) => y.id === c.id)) list.push(copy(c));
  mutedLast();
  if (inRun) select(S.run.items.findIndex((y) => y.id === c.id));
  save(); go(inRun ? "#workout" : "#", true);
}

const logItems = (w) => `<dl>${w.items.map((x) => `<dt>${esc(x.name)}</dt><dd>${allSets(x)}${x.felt ? ` ${face(x.felt)}` : ""}${x.note ? `<p class="note">${esc(x.note)}</p>` : ""}</dd>`).join("")}</dl>`;

// --- comparison with last time ---
// kg = weight moved: reps × weight, added up. On machines where the weight helps, less help is the same as more weight:
// the help saved per rep (on average) × today's reps. More or fewer reps alone don't change the kg there, because the
// weight moved per rep would be the body weight minus the help, and the app doesn't know the body weight.
const helps = (x) => (S.plan.find((p) => p.id === x.id) || x).helps ?? (x.id === "pullup" || /assist/i.test(x.name));
const reps = (x) => x.sets.reduce((n, s) => n + s.reps, 0);
const lifted = (x) => x.sets.reduce((n, s) => n + s.reps * s.kg, 0);
function gained(x, y) { // kg more than before; x or y is missing if the exercise wasn't done
  if (!helps(x || y)) return (x ? lifted(x) : 0) - (y ? lifted(y) : 0);
  return x && y && reps(x) && reps(y) ? lifted(y) / reps(y) * reps(x) - lifted(x) : 0;
}
const arrow = (up) => `<svg class="trend" viewBox="0 0 20 20" role="img" aria-label="${up ? "up" : "down"}"><path d="${up ? "M4 16 16 4M7 4h9v9" : "M4 4l12 12M16 7v9H7"}"/></svg>`;
const diff = (n) => { const v = Math.round(n * 2) / 2; return (v ? arrow(v > 0) : "") + Math.abs(v).toLocaleString("en-GB"); };
const cells = (d) => `<b>${diff(d.reps)} reps</b><b>${d.kg === null ? "" : `${diff(d.kg)} kg`}</b>`;

// One perspective: the two totals; a tap opens the exercises they are made of. pairs: [exercise now, before, note].
function progress(id) { // arrow next to the name in the history: kg total of the last time against the time before; nothing when it is the same
  const [x, y] = daysOf(id).map((d) => d.y);
  if (!y || x.noKg) return "";
  const kg = Math.round(gained(x, y) * 2) / 2, n = kg || (helps(x) ? reps(x) - reps(y) : 0);
  return n ? arrow(n > 0) : "";
}
function versus(title, pairs) {
  const sum = { reps: 0, kg: 0 };
  const rows = pairs.map(([x, y, note]) => {
    const any = x || y, name = `<span>${esc(any.name)}${note ? `<small>${note}</small>` : ""}</span>`;
    if (x && !y && note === undefined) return `<div>${name}<b class="wide">First time</b></div>`;
    const d = { reps: (x ? reps(x) : 0) - (y ? reps(y) : 0), kg: any.noKg || (helps(any) && !(x && y)) ? null : gained(x, y) };
    sum.reps += d.reps; sum.kg += d.kg || 0;
    return `<div>${name}${cells(d)}</div>`;
  });
  return `<details class="cmp"><summary><span class="soft">${title}</span>
    <span class="sum">${diff(sum.reps)}<small>reps</small></span><span class="sum">${diff(sum.kg)}<small>kg</small></span></summary>${rows.join("")}</details>`;
}
function comparison(w) {
  const older = S.log.slice(S.log.indexOf(w) + 1), last = older[0];
  if (!last) return "";
  const find = (o, x) => o.items.find((y) => y.id === x.id);
  const visit = [...w.items.map((x) => [x, find(last, x), find(last, x) ? "" : "Not done last time"]),
    ...last.items.filter((y) => !find(w, y)).map((y) => [null, y, "Not done this time"])];
  const each = w.items.map((x) => { const o = older.find((o) => find(o, x)); return o ? [x, find(o, x), shortDay(o.start)] : [x]; });
  return versus(`Compared to the visit before, ${shortDay(last.start)}`, visit) +
    (each.some(([, y]) => y) ? versus("Each exercise compared to the last time you did it", each) : "");
}

function doneScreen() {
  const w = S.log[0];
  return `<h1>Workout done ${HEART}</h1><p class="soft">${mins(w)}, ${plural(w.items.reduce((n, x) => n + x.sets.length, 0), "set")}</p>
    ${comparison(w) || `<div class="log">${logItems(w)}</div>`}<div class="end"><button class="go" data-a="home">Done</button></div>`;
}

// History by exercise, so the days stand right below each other. A day opens the whole workout.
const RECENT = 5;
const unfolded = new Set();
const logKey = (w) => String(w.id || w.start);
const daysOf = (id) => S.log.flatMap((w) => w.items.filter((y) => y.id === id).map((y) => ({ w, y })));
let peeked = null; // the exercise whose history is open during the workout
function pastRows(id, act) { // act: what a tap on a day does
  const rows = daysOf(id), all = unfolded.has(id);
  return (all ? rows : rows.slice(0, RECENT)).map(({ w, y }) => `<button class="past" data-a="${act}" data-k="${esc(logKey(w))}"><span class="soft">${shortDay(w.start)}</span><span>${allSets(y)}</span><span>${y.felt ? face(y.felt) : ""}</span></button>`).join("") +
    (rows.length > RECENT && !all ? `<button data-a="unfold" data-id="${esc(id)}">Show all ${rows.length}</button>` : "");
}
let pasting = false; // the field for an import link is open
function historyScreen() {
  const list = known().filter((x) => daysOf(x.id).length);
  return `<div class="bar"><button data-a="home">Back</button></div><h1>History</h1>` +
    (list.map((x) => `<section class="log"><div class="bar"><h2>${esc(x.name)}${progress(x.id)}</h2>${pic(x.pic)}</div>
      ${pastRows(x.id, "openlog")}</section>`).join("") || `<p class="soft">Finished workouts show up here.</p>`) +
    (pasting ? `<div class="new"><input class="field" id="paste" placeholder="Paste the link" aria-label="Import link" autocomplete="off"><button data-a="importpaste">Import</button></div><p class="soft" id="pastemsg"></p>`
      : '<button class="line" data-a="importform">Import workouts</button>');
}
const openLog = () => S.log.find((w) => location.hash === "#log/" + logKey(w));
function logScreen(w) {
  return `<div class="bar"><button data-a="history">History</button><button data-a="dellog">Delete</button></div>
    <h1>${day(w.start)}</h1>${w.end ? `<p class="soft">${mins(w)}</p>` : ""}${logItems(w)}${comparison(w)}`;
}

let shown = null;
function render() {
  const h = location.hash;
  $("app").innerHTML = h === "#workout" && S.run ? runScreen() : h === "#done" && S.log[0] ? doneScreen() : h.startsWith("#add/") ? addScreen() : openLog() ? logScreen(openLog()) : h === "#edit" ? editScreen() : h === "#history" ? historyScreen() : planScreen();
  fitNotes();
  if (shown !== h) { scrollTo(0, 0); shown = h; }
  $("app").querySelectorAll(".on").forEach((e) => { e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - 60; });
  keepAwake();
}

let lock = null, asking = false;
async function keepAwake() { // the screen stays on during a workout
  const want = location.hash === "#workout" && S.run && document.visibilityState === "visible";
  if (!want) { if (lock) { lock.release(); lock = null; } return; }
  if (asking || (lock && !lock.released) || !navigator.wakeLock) return;
  asking = true;
  try { lock = await navigator.wakeLock.request("screen"); } catch { lock = null; }
  asking = false;
}
document.addEventListener("visibilitychange", keepAwake);

// --- workout ---
const openSet = (x) => x.sets.findIndex((s) => !s.done);
function select(i) {
  const left = i !== S.run.cur;
  S.run.cur = i;
  S.run.set = Math.max(0, openSet(S.run.items[i]));
  if (left) arrange(S.run);
}
// The plan always shows what was done last. Sets that weren't done keep their planned values.
function useLast(p, sets) {
  p.sets = [...sets.map((s, i) => ({ ...set(s.reps, s.kg), ...(i >= p.sets.length && { extra: true }) })), ...p.sets.slice(sets.length)];
}
function relearn(id) { // after a workout was deleted: the sets are again those of the last one that's left
  const y = S.log.flatMap((w) => w.items).find((y) => y.id === id) || BUILTIN.find((p) => p.id === id);
  if (!y) return;
  for (const x of [...S.plan, ...(S.run ? S.run.items : [])]) if (x.id === id && !begun(x)) x.sets = y.sets.map((s) => set(s.reps, s.kg));
  if (S.run) S.run.set = Math.max(0, openSet(S.run.items[S.run.cur]));
}
function finish() {
  const r = S.run;
  const items = r.items.map((x) => ({ ...x, sets: x.sets.filter((s) => s.done).map((s) => set(s.reps, s.kg)) })).filter((x) => x.sets.length);
  for (const x of r.items) {
    const p = S.plan.find((p) => p.id === x.id);
    if (!p || !x.sets.some((s) => s.done)) continue;
    const sets = x.sets.filter((s) => s.done || !s.extra); // an extra set that wasn't done is gone again
    p.sets = sets.map((s) => ({ ...set(s.reps, s.kg), ...(s.extra && { extra: true }) }));
  }
  // next time in the order of today; exercises that weren't done come after
  const today = r.items.filter(begun).map((x) => S.plan.find((p) => p.id === x.id)).filter(Boolean);
  S.plan = [...today, ...S.plan.filter((p) => !today.includes(p))];
  mutedLast();
  S.run = null;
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

// Older workouts come in through a link, so they never have to be in the public code (the part after # isn't sent anywhere).
// #import=<id>@<yyyy-mm-dd, optional>;<exercise>:<reps>x<kg>,<reps>x<kg>;<exercise>:<reps>,<reps>_<next workout>, newest first
// On an iPhone the app on the home screen doesn't share data with Safari, so a link can also be pasted into the app.
function importLink() {
  if (!location.hash.startsWith("#import=")) return;
  const text = location.hash;
  history.replaceState(null, "", location.pathname);
  importText(text);
}
function importText(text) { // false: there is nothing to import in it
  const m = text.match(/#import=([\w.,:;@-]+)/);
  if (!m) return false;
  const all = known(), parts = m[1].split("_").map((w) => {
    const [head, ...items] = w.split(";"), [id, date] = head.split("@"), [y, m, d] = (date || "").split("-");
    return { id, start: new Date(y, m - 1, d, 12).getTime() || null, end: null, items: items.map((t) => {
      const [ex, sets] = t.split(":"), x = all.find((y) => y.id === ex);
      if (!x || !/^[\d.]+(x[\d.]+)?(,[\d.]+(x[\d.]+)?)*$/.test(sets || "")) return null;
      return { id: x.id, name: x.name, pic: x.pic, noKg: x.noKg, sets: sets.split(",").map((v) => { const [r, k] = v.split("x"); return set(+r || 0, +k || 0); }) };
    }).filter(Boolean) };
  }).filter((w) => w.id && w.items.length);
  const next = parts.find((w) => w.id === "next"), workouts = parts.filter((w) => w !== next); // "next": the sets to start with, not a workout
  if (!workouts.length) return false;
  ask(`Add ${plural(workouts.length, "workout")} from your notes?`, "Add", () => {
    // the plan takes over the newest sets, unless the exercise was already done in the app
    const ids = workouts.map((w) => w.id); // opening a link again replaces these workouts, it doesn't add them twice
    const again = S.log.some((w) => ids.includes(w.id));
    for (const p of S.plan) {
      if (again || S.log.some((w) => w.end && w.items.some((x) => x.id === p.id))) continue;
      const x = workouts.flatMap((w) => w.items).find((x) => x.id === p.id);
      const n = next && next.items.find((x) => x.id === p.id);
      if (n) p.sets = n.sets; else if (x) useLast(p, x.sets);
    }
    S.log = [...S.log.filter((w) => !ids.includes(w.id)), ...workouts].sort((a, b) => (b.start || 0) - (a.start || 0));
    pasting = false;
    save(); go("#history", true);
  });
  return true;
}

const ACTIONS = {
  home: () => go("#"),
  history: () => { pasting = false; go("#history"); },

  add: (d) => go("#add/" + d.to),
  back: () => go(toRun() ? "#workout" : "#", true),
  pick: (d) => addTo(known().find((x) => x.id === d.id)),
  create() {
    const name = $("newname").value.trim(), same = (x) => x.name.toLowerCase() === name.toLowerCase();
    if (!name) return $("newname").focus();
    const old = known().find(same); // the same name again is the same exercise, so its history stays together
    if (!old) return addTo({ id: "x" + Date.now(), pic: "other", name, noKg: $("newnokg").checked, ...($("newhelps").checked && { helps: true }), sets: [set(10, 20), set(10, 20), set(10, 20)] });
    addTo(old);
  },
  start() {
    if (!S.run) S.run = { start: Date.now(), cur: 0, set: 0, items: copy(active()) };
    if (!going()) S.run.start = Date.now();
    save(); go("#workout");
  },
  edit: () => go("#edit"),
  mute(d) { // out of the workouts, greyed out at the end of the list: the newest one first
    const x = S.plan.find((p) => p.id === d.id);
    S.plan.splice(S.plan.indexOf(x), 1);
    S.plan.splice(active().length, 0, x);
    if (x.muted) delete x.muted; else { x.muted = true; leaveRun(x.id); }
    save(); render();
  },
  drop(d) { // off the list; the history stays, and it can be added again
    const x = S.plan.find((p) => p.id === d.id), off = () => { S.plan.splice(S.plan.indexOf(x), 1); leaveRun(x.id); save(); render(); };
    const back = "You can bring it back under “Add exercise”.";
    if (lastLog(x)) ask(`Remove ${x.name}? It disappears from your list and your workouts. Your history stays. ${back}`, "Remove", off);
    else if (BUILTIN.some((p) => p.id === x.id)) ask(`Remove ${x.name}? It disappears from your list and your workouts. ${back}`, "Remove", off);
    else ask(`Delete ${x.name}? You haven’t done it yet, so it will be gone completely.`, "Delete", off);
  },
  peek() { const x = S.run.items[S.run.cur]; peeked = peeked === x.id ? null : x.id; render(); },
  usesets(d) { // the sets of an earlier day become the draft; sets already done today stay
    const r = S.run, x = r.items[r.cur], day = daysOf(x.id).find(({ w }) => logKey(w) === d.k).y.sets, now = x.sets;
    x.sets = Array.from({ length: Math.max(day.length, now.length) }, (_, i) => now[i] && now[i].done ? now[i]
      : day[i] && { ...set(day[i].reps, day[i].kg), ...((!now[i] || now[i].extra) && { extra: true }) }).filter(Boolean);
    peeked = null;
    if (openSet(x) < 0) { r.set = x.sets.length - 1; arrange(r); } else r.set = openSet(x);
    save(); render();
  },
  tab(d) { peeked = null; select(+d.i); save(); render(); },
  set(d) { S.run.set = +d.i; save(); render(); },
  step(d) {
    const r = S.run, s = r.items[r.cur].sets[r.set], by = d.f === "kg" ? 2.5 : 1;
    change(d.f, Math.min(999, Math.max(0, s[d.f] + d.d * by))); save(); render();
  },
  done() {
    const r = S.run, x = r.items[r.cur];
    x.sets[r.set].done = true;
    if (openSet(x) >= 0) select(r.cur); else arrange(r);
    save(); render();
  },
  moreset() { // one more set, only for this workout
    const r = S.run, x = r.items[r.cur], last = x.sets[x.sets.length - 1];
    x.sets.push({ ...set(last.reps, last.kg), extra: true });
    if (x.sets[r.set].done) r.set = openSet(x);
    save(); render();
  },
  lessset() {
    const r = S.run, x = r.items[r.cur];
    x.sets.splice(r.set, 1);
    r.set = openSet(x) < 0 ? x.sets.length - 1 : openSet(x);
    if (openSet(x) < 0) arrange(r);
    save(); render();
  },
  next() {
    const n = nextOpen(S.run);
    if (n === undefined) return finish();
    select(n); save(); render();
  },
  felt(d) { // tapping the chosen one again takes the rating back
    const x = S.run.items[S.run.cur];
    if (x.felt === d.v) delete x.felt; else x.felt = d.v;
    save(); render();
  },
  undo() { const r = S.run; r.items[r.cur].sets[r.set].done = false; save(); render(); },
  finish() {
    const all = S.run.items.flatMap((x) => x.sets), open = all.filter((s) => !s.done).length;
    if (open === all.length) ask("No set is done yet. Stop this workout?", "Stop", finish);
    else ask(`Finish now? ${plural(open, "set")} still open.`, "Finish", finish);
  },
  importform() { pasting = true; render(); $("paste").focus(); },
  importpaste() { if (!importText($("paste").value)) $("pastemsg").textContent = "This isn’t an import link."; },
  openlog: (d) => go("#log/" + d.k),
  unfold(d) { unfolded.add(d.id); render(); },
  dellog() {
    const w = openLog();
    ask(w.start ? `Delete the workout of ${day(w.start)}?` : "Delete this workout from your notes?", "Delete", () => { const ids = w.items.map((x) => x.id).filter((id) => S.log.find((o) => o.items.some((x) => x.id === id)) === w); S.log.splice(S.log.indexOf(w), 1); ids.forEach(relearn); save(); go("#history", true); });
  },
};

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  ACTIONS[b.dataset.a](b.dataset);
});
document.addEventListener("focusin", (e) => { if (e.target.matches("input[inputmode]")) e.target.select(); });
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) e.target.blur(); });
// Saved while typing, so nothing is lost when the app is closed; the field is tidied up when it's left.
function fitNotes() { // a note is as high as its text
  document.querySelectorAll(".write").forEach((n) => { n.style.height = "auto"; n.style.height = n.scrollHeight + "px"; });
}
function read(el, final) {
  if (el.dataset.f === "note") { // stays with the exercise: in the list, in the running workout and in the history
    for (const y of [...S.plan, ...(S.run ? S.run.items : [])].filter((y) => y.id === el.dataset.id)) { if (el.value.trim()) y.note = el.value.trim(); else delete y.note; }
    save(); fitNotes();
    return;
  }
  const { f, id } = el.dataset, v = el.value;
  if (!f) return;
  if (id) { // the name, on the edit page
    fitNotes();
    if (!final) return;
    const x = S.plan.find((p) => p.id === id), name = v.trim().replace(/\s+/g, " ");
    if (name) {
      x.helps = helps(x); // doesn't depend on the name any more
      for (const y of [x, ...(S.run ? S.run.items : []), ...S.log.flatMap((w) => w.items)]) if (y.id === id) y.name = name;
    }
    el.value = x.name; fitNotes();
    return save();
  }
  const r = S.run, s = r.items[r.cur].sets[r.set];
  change(f, number(v, s[f], f === "reps"));
  if (final) el.value = s[f];
  r.items[r.cur].sets.forEach((t, n) => { document.querySelectorAll(".chips button span")[n].innerHTML = setText(r.items[r.cur], t); });
  $("last").innerHTML = lastLine(r.items[r.cur], r.set);
  save();
}
document.addEventListener("input", (e) => read(e.target, false));
document.addEventListener("change", (e) => read(e.target, true));

addEventListener("hashchange", () => { importLink(); if (shown !== location.hash) render(); }); // the back button
if (!load("lastdone", false)) { // once: up to v16 the plan kept its own reps
  for (const p of S.plan) { const y = lastLog(p); if (y) useLast(p, y.sets); }
  store("lastdone", true); save();
}
if (!load("relearned", false)) { // once: up to v44 the sets of a deleted workout stayed
  for (const p of S.plan) if (lastLog(p)) relearn(p.id);
  store("relearned", true); save();
}
for (const x of [HYPER, SPLIT, LEGPRESS]) if (!load(x.id, false)) { // once each: a new exercise joins the list
  for (const list of [S.plan, S.run && S.run.items]) if (list && !list.some((y) => y.id === x.id)) list.push(copy(x));
  mutedLast(); save(); // without leaving the page: an import link may be open
  store(x.id, true);
}
if (!load("split", false)) { // once: up to v61 it had the wrong name and a note that belonged to it; own names and notes stay
  for (const x of [...S.plan, ...(S.run ? S.run.items : []), ...S.log.flatMap((w) => w.items)]) if (x.id === SPLIT.id) {
    if (x.name === "Single Leg RDL on Leg Press") x.name = SPLIT.name;
    if (x.note === "Foot high, toes straight, move from the hip") delete x.note;
  }
  store("split", true); save();
}
if (!load("splitnote", false)) { // once: up to v62 it came without a note; an own note stays
  for (const x of [...S.plan, ...(S.run ? S.run.items : [])]) if (x.id === SPLIT.id && !x.note) x.note = SPLIT.note;
  store("splitnote", true); save();
}
render();
importLink();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
