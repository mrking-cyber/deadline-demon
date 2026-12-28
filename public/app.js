"use strict";
const $ = (id) => document.getElementById(id),
  { date, days, order, plan, classify } = Demon;
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const shapes = {
  chat: "M3 4h18v13H10l-6 4v-4H3z M8 10h.1M12 10h.1M16 10h.1",
  board: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  folder: "M3 19V5h7l2 3h9v11z",
  clock:
    "M9 2h6M12 5v-3M18 8l2-2M12 10v4l3 1M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  gear: "M10 2h4l.6 2.6 2.2 1.2 2.6-.6 2 3.4-1.9 2v2.8l1.9 2-2 3.4-2.6-.6-2.2 1.2L14 22h-4l-.6-2.6-2.2-1.2-2.6.6-2-3.4 1.9-2v-2.8l-1.9-2 2-3.4 2.6.6 2.2-1.2zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M5 19L19 5",
  check: "M4 12l5 5L20 6",
  calendar: "M3 6h18v15H3zM7 3v5M17 3v5M3 11h18",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  sort: "M3 6h18M6 12h12M9 18h6",
  play: "M7 4l12 8-12 8z",
  pause: "M8 5v14M16 5v14",
  reset: "M3 10a9 9 0 1 1 1 7M3 4v6h6",
  dice: "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M8 8h.2M16 8h.2M12 12h.2M8 16h.2M16 16h.2",
  wand: "M3 18L15 6l3 3L6 21zM12 9l3 3M6 3v4m-2-2h4m11 10v5m-2.5-2.5h5M19 2v2M18 3h2",
  sound: "M3 10h4l5-5v14l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12",
  mute: "M3 10h4l5-5v14l-5-5H3zM16 10l5 5M21 10l-5 5",
  fire: "M12 2q2 6-3 9L7 7Q-2 21 12 22Q25 21 18 8l-2 3q0-6-4-9zM10 21q-2-3 2-6 4 4 2 6",
  chev: "M6 9l6 6 6-6",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};
const git =
  '<path fill="currentColor" stroke="none" d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.2.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.2 1.9 1.2 1.1 1.9 2.8 1.4 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.9 0C17.4 4.9 18.4 5.2 18.4 5.2c.7 1.6.3 2.8.1 3.1.8.8 1.3 1.9 1.3 3.2 0 4.5-2.8 5.5-5.4 5.8.4.4.8 1.1.8 2.2v3.2c0 .4.2.7.8.6A11.6 11.6 0 0 0 12 .7Z"/>';
const I = (k, w = 18) =>
  `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${k === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${k === "dice" ? 2.3 : 1.9}" stroke-linecap="round" stroke-linejoin="round">${k === "git" ? git : '<path d="' + shapes[k] + '"/>'}</svg>`;
const sprites = {
  flame: [
    ".....r....",
    "....rr....",
    "....ror.r.",
    "..r.roorr.",
    "..rroooorr",
    ".rooyyoorr",
    ".rooyyyyor",
    ".royyyyyo.",
    "..ryyyyo..",
    "...oooo...",
  ],
  book: [
    "..oooooo..",
    ".oyyyyyyo.",
    ".owwwwwo..",
    ".owgggwo..",
    ".owwwwwo..",
    ".owgggwo..",
    ".owwwwwo..",
    ".owgggwo..",
    "oowwwwwo..",
    "oyyyyyyo..",
    ".oooooo...",
  ],
  cup: [
    "..yyyyyy..",
    "yyyyyyyyyy",
    "ywyywyoyoy",
    "yooywyoyoy",
    ".yoyyyyooy",
    "..oyyyyo..",
    "...oyyo...",
    "....oy....",
    "...yyyy...",
    "..oooooo..",
  ],
  timer: [
    "...www...",
    "....g....",
    "..rrrrr.g",
    ".rowwwwr.",
    "rowwwwwwr",
    "rowwggwwr",
    "rowwwwwwr",
    ".rowwwwr.",
    "..rrrrr..",
  ],
  bolt: [
    "....yy..",
    "...yy...",
    "..yy....",
    ".yyyyyy.",
    "....yy..",
    "...yy...",
    "..y.....",
  ],
  sword: [
    ".......ww",
    "......www",
    ".....www.",
    "....www..",
    ".g.www...",
    "..ggw....",
    "...gg....",
    "..o..g...",
    ".o.......",
  ],
};
function pixel(k, w = 26) {
  let dots = "",
    a = sprites[k];
  a.forEach((s, y) =>
    [...s].forEach((v, x) => {
      if (v !== ".")
        dots += `<rect x="${x}" y="${y}" width="1" height="1" fill="${{ r: "#ff5459", o: "#f59239", y: "#ffdc63", w: "#fff2d3", g: "#8893bc" }[v]}"/>`;
    }),
  );
  return `<svg aria-hidden="true" class="pixel" width="${w}" height="${w}" viewBox="0 0 ${a[0].length} ${a.length}" shape-rendering="crispEdges">${dots}</svg>`;
}
function btn(a, label, icon = "", cls = "", value = "", title = "") {
  return `<button type="button" class="${cls}" data-a="${a}" data-v="${esc(value)}" ${title ? 'title="' + esc(title) + '" aria-label="' + esc(title) + '"' : ""}>${icon ? I(icon) : ""}${label}</button>`;
}
const icon = (a, i, title, v = "") => btn(a, "", i, "icon quiet", v, title);
const taskBy = (id) => state.tasks.find((t) => t.id === id);
const seed = () => ({
  tasks: [
    ["Fix login redirect loop", "Northstar", -3, 3, 25],
    ["Ship the Android build", "Snowbound", -1, 3, 30],
    ["Polish the booking flow", "Northstar", 0, 2, 20],
    ["Review combat animations", "Frostfall", 0, 2, 15],
    ["Write patch notes", "Snowbound", 1, 1, 10],
    ["Update the demo screenshots", "Northstar", 3, 1, 15],
    ["Test new inventory", "Snowbound", 0, 2, 20, 1],
    ["Fix mobile navigation", "Northstar", 0, 1, 15, 1],
  ].map(([title, project, d, rank, min, done], i) => ({
    id: "demo" + i,
    title,
    project,
    due: date(d),
    rank,
    min,
    done: done ? date() : "",
    sample: true,
    notes: "",
  })),
  goal: 5,
  style: "Spicy",
  sessions: [],
  roast: 0,
  audio: false,
  snow: true,
  gitRepo: "",
  clock: null,
  sprint: 25,
});
const key = "deadline-demon:public:v1";
let state = seed(),
  persistent = true;
try {
  state = JSON.parse(localStorage.getItem(key)) || state;
} catch {
  persistent = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    persistent = false;
    $("storage").textContent = "Storage unavailable • session only";
  }
}
let tab = "Open",
  view = "Dashboard",
  filter = "",
  query = "",
  sort = "Smart",
  budget = 30,
  toastTimer,
  undo = null,
  audioContext,
  day = date(),
  results = [],
  request = 0,
  showSearch = false;
const open = () => state.tasks.filter((t) => !t.done),
  projects = () => [...new Set(state.tasks.map((t) => t.project))];
function tone(good = false) {
  if (!state.audio) return;
  try {
    audioContext ??= new AudioContext();
    audioContext.resume();
    (good ? [523, 659, 784, 1046] : [392, 523]).forEach((hz, i) => {
      const o = audioContext.createOscillator(),
        g = audioContext.createGain(),
        t = audioContext.currentTime + i * 0.075;
      o.type = "triangle";
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      o.connect(g);
      g.connect(audioContext.destination);
      o.start(t);
      o.stop(t + 0.18);
    });
  } catch {}
}
function toast(s, cb) {
  undo = cb;
  clearTimeout(toastTimer);
  $("notice").innerHTML = esc(s) + (cb ? btn("undo", "Undo", "", "quiet") : "");
  $("notice").className = "up";
  toastTimer = setTimeout(() => ($("notice").className = ""), 4500);
}
const colors = [
  "#b49afb",
  "#54dcbb",
  "#74b5ff",
  "#ffa469",
  "#ffa6d4",
  "#ffdc75",
];
function projectTag(p) {
  return `<span class="project" style="color:${colors[projects().indexOf(p) % 6]}"><i></i>${esc(p)}</span>`;
}
function dueLabel(t) {
  let d = days(t.due);
  return d === Infinity
    ? "No date"
    : d === 0
      ? "Today"
      : d === 1
        ? "Tomorrow"
        : d < 0
          ? `${Math.abs(d)} day${d === -1 ? "" : "s"} overdue`
          : new Date(t.due + "T12:00").toLocaleString("en-US", {
              month: "short",
              day: "numeric",
            });
}
function nav() {
  $("nav").innerHTML =
    ["Dashboard", "Projects", "Focus"]
      .map((v, i) =>
        btn(
          "nav",
          v,
          ["board", "folder", "clock"][i],
          v === view ? "active" : "",
          v,
        ),
      )
      .join("") + btn("ask", "Ask Demon", "chat", "askBtn");
  $("tools").innerHTML =
    btn(
      "git",
      "<span>" +
        (state.gitRepo ? "GitHub issues" : "Connect GitHub") +
        "</span>",
      "git",
      "git",
      "",
      "Import GitHub issues",
    ) +
    icon(
      "sound",
      state.audio ? "sound" : "mute",
      state.audio ? "Mute sounds" : "Enable sounds",
    ) +
    icon("settings", "gear", "Settings");
}
function speech() {
  let tasks = order(open()),
    n = tasks.length,
    m = tasks.filter((t) => days(t.due) < 0).length,
    d = tasks.filter((t) => days(t.due) === 0).length,
    p = esc(tasks[0]?.project.slice(0, 22)),
    i = state.roast;
  let options = m
    ? [
        [
          "You're on thin ice.",
          `<b>${m} overdue task${m === 1 ? "" : "s"}.</b> Even Santa ships once a year. What’s your excuse?`,
        ],
        [
          "Nice collection.",
          `You’re keeping ${m} overdue task${m === 1 ? "" : "s"} like limited-edition collectibles. Open ${p}.`,
        ],
        [
          "Ho ho hold up.",
          `${p} is ${-days(tasks[0].due)} day${days(tasks[0].due) === -1 ? "" : "s"} late. Have you tried the ancient art of starting?`,
        ],
        [
          "The sleigh has left.",
          `“Tomorrow” called. It’s tired of inheriting your backlog. Give ${p} ten minutes.`,
        ],
        [
          "On the naughty list.",
          `I checked twice. Yep, ${m} late. Shall I gift-wrap a focus timer?`,
        ],
      ]
    : n
      ? [
          [
            "Suspiciously on time.",
            `${n} still open. ${d ? d + " due today." : "No overdue tasks."} Keep this up and I’ll have to find a new job.`,
          ],
          [
            "No coal. For now.",
            `${p} is next. One small task before you earn another 47 browser tabs.`,
          ],
          [
            "Look at you go.",
            `You’ve got ${n} left. For once, the only thing on fire is my hair.`,
          ],
        ]
      : [
          [
            "You defeated me.",
            "No open tasks. I had a whole speech prepared. Go take a break.",
          ],
        ];
  if (state.style === "Gentle" && n)
    options = [
      [
        "One thing at a time.",
        `Let’s start with ${p}. Even five minutes counts. I’ll keep the cocoa warm.`,
      ],
      [
        "You’ve got this.",
        `${n} open tasks. Pick the smallest first step and give yourself room to think.`,
      ],
    ];
  if (state.style === "Infernal" && n)
    options = [
      [
        "Your backlog is feral.",
        `${n} tasks. Zero elves coming to save you. Close the tabs and open ${p}.`,
      ],
      [
        "Another side project?",
        `Finish something in ${p} before you start a productivity app about it. Yes, I see the irony.`,
      ],
      [
        "I smell smoke.",
        `Oh good, it’s just ${p}. Go do the thing you keep building systems to avoid.`,
      ],
    ];
  const [h, s] = options[i % options.length];
  $("tag").innerHTML = pixel("flame", 20) + "Demon’s verdict";
  $("speech").innerHTML = `<h1>${h}</h1><p>${s}</p>`;
  $("roast").innerHTML =
    I("dice", 20) + (state.style === "Gentle" ? "Encourage me" : "Roast me");
  $("plan").innerHTML = I("wand", 19) + "Plan my day";
  $("snow").hidden = !state.snow;
}
function filtered() {
  let a = state.tasks.filter(
    (t) =>
      (!filter || t.project === filter) &&
      (!query ||
        (t.project + " " + t.title + " " + t.notes)
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  return {
    Open: a.filter((t) => !t.done),
    Today: a.filter((t) => !t.done && days(t.due) === 0),
    Overdue: a.filter((t) => !t.done && days(t.due) < 0),
    Done: a.filter((t) => t.done),
  };
}
function taskRow(t) {
  const id = esc(t.id),
    r = ["", "Low", "Medium", "High"][t.rank],
    d = days(t.due);
  return `<article class="task ${t.done ? "done" : ""}">
 <button class="check" data-a="check" aria-label="${t.done ? "Reopen" : "Complete"} ${esc(t.title)}" data-v="${id}">${t.done ? I("check", 15) : ""}</button>
 <button class="info quiet" data-a="edit" data-v="${id}"><strong>${esc(t.title)}</strong><span class="meta">${projectTag(t.project)}<span class="date ${!t.done && d < 0 ? "red" : d === 0 ? "gold" : ""}">${I("calendar", 14)} ${t.done ? "Completed" : dueLabel(t)}</span>${t.repo ? I("git", 14) : ""}</span></button>
 <span class="rank r${t.rank}" title="${r} priority"><span class="ticks">${"<i></i>".repeat(t.rank)}</span>${r}</span>
 ${t.done ? icon("edit", "chev", "View task", t.id) : btn("start", "", state.clock?.id === t.id && state.clock.end ? "pause" : "play", "round", t.id, "Focus on " + t.title)}</article>`;
}
function queue() {
  let groups = filtered(),
    a = groups[tab];
  if (view === "Projects" && !filter) {
    $("queue").innerHTML =
      `<div class="top"><h2>${pixel("book")}Projects</h2>${btn("add", "Add task", "plus", "primary")}</div>` +
      (projects()
        .map((p) => {
          let ts = state.tasks.filter((t) => t.project === p),
            n = ts.filter((t) => t.done).length;
          return btn(
            "project",
            `<strong>${projectTag(p)}</strong><span>${n} / ${ts.length} done</span>` +
              I("chev"),
            "",
            "projrow quiet",
            p,
          );
        })
        .join("") || '<p class="empty">Add a task to create a project.</p>');
    return;
  }
  $("queue").innerHTML =
    `<div class="top"><h2>${filter ? icon("projects", "folder", "All projects") : pixel("book")}${filter ? esc(filter) : "Task queue"}</h2>${btn("add", "Add task", "plus", "primary")}</div>
 <div class="tabs"><div class="row">${Object.entries(groups)
   .map(([k, v]) =>
     btn(
       "tab",
       k + "<small>" + v.length + "</small>",
       "",
       tab === k ? "active" : "",
       k,
     ),
   )
   .join(
     "",
   )}</div><div class="row">${icon("search", "search", "Search tasks")}${icon("sort", "sort", "Sort by " + sort)}</div></div>
 ${showSearch ? `<input id="search" aria-label="Search tasks" placeholder="Find a task or project" maxlength="100" value="${esc(query)}">` : ""}
 <div id="tasks"></div>`;
  if (sort === "Smart") a = order(a);
  else if (sort === "Due date") a.sort((x, y) => days(x.due) - days(y.due));
  else if (sort === "Priority") a.sort((x, y) => y.rank - x.rank);
  else a.sort((x, y) => x.min - y.min);
  $("tasks").innerHTML =
    a.map(taskRow).join("") ||
    `<p class="empty">${query ? "No matching tasks." : { Done: "Check off a task to see it here.", Open: "All caught up. Enjoy the silence.", Overdue: "Nothing overdue. I checked twice.", Today: "Nothing due today." }[tab]}</p>`;
}
function stats() {
  let dates = new Set(state.tasks.map((t) => t.done)),
    streak = 0;
  while (dates.has(date(-(streak + (dates.has(date()) ? 0 : 1))))) streak++;
  const done = state.tasks.filter((t) => t.done === date()).length,
    minutes = state.sessions
      .filter((s) => s.day === date())
      .reduce((n, s) => n + s.min, 0);
  $("stats").innerHTML = `<h2>${pixel("cup")}Daily progress</h2>
 <div class="numbers"><div><strong>${done}</strong>Tasks done</div><div><strong>${minutes}<small>m</small></strong>Focused</div><div><strong>${pixel("flame", 23)}${streak}</strong>Day streak</div></div>
 <div class="split"><span>Daily goal</span><strong>${done} / ${state.goal} tasks</strong></div><div class="progress" aria-label="Daily goal">${Array.from({ length: 20 }, (_, i) => `<i class="${i < Math.round((done / state.goal) * 20) ? "lit" : ""}"></i>`).join("")}</div>`;
}
function remaining() {
  const c = state.clock;
  return c
    ? c.end
      ? Math.max(0, Math.ceil((c.end - Date.now()) / 1000))
      : c.left
    : state.sprint * 60;
}
const timeString = () =>
  [Math.floor(remaining() / 60), remaining() % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
function clock() {
  const c = state.clock,
    t = taskBy(c?.id) || order(open())[0];
  $("clock").innerHTML =
    `<div class="split"><h2>${pixel("timer")}Focus timer</h2>${icon("reset", "reset", "Reset timer")}</div>
 <div class="durations">${[15, 25, 45].map((n) => btn("duration", n + " min", "", (c?.min ?? state.sprint) === n ? "selected" : "", n)).join("")}</div>
 <div id="time">${timeString()}</div>
 ${t ? btn("pick", esc(t.title) + I("chev", 15), "", "pick quiet") : '<p class="empty">Free focus</p>'}
 ${btn("toggle", c?.end ? "Pause" : c?.paused ? "Resume" : "Start focus", c?.end ? "pause" : "play", "full focus")}`;
}
function render() {
  document.body.classList.toggle("knit", !!state.knit);
  save();
  nav();
  speech();
  queue();
  stats();
  clock();
  $("layout").classList.toggle("focused", view === "Focus");
  $("storage").textContent = persistent
    ? state.tasks.some((t) => t.sample)
      ? "Includes sample tasks · Saved on this device"
      : "Saved on this device"
    : "Storage unavailable • session only";
}
function tick() {
  if (day !== date()) {
    day = date();
    render();
  }
  const c = state.clock;
  if (!c?.end) {
    document.title = "Deadline Demon";
    return;
  }
  $("time").textContent = timeString();
  document.title = timeString() + " • Deadline Demon";
  if (remaining() > 0) return;
  const t = taskBy(c.id);
  if (t) t.spent = (t.spent || 0) + c.min;
  state.sessions.push({ day: date(0, new Date(c.end)), min: c.min });
  state.clock = null;
  render();
  tone(true);
  party();
  if ($("dialog").open) toast("Sprint complete! " + c.min + " min logged.");
  else
    modal(
      "Time’s up!",
      `<p>You focused for ${c.min} minutes. Even I’m impressed.</p>` +
        (t
          ? `<p>${esc(t.title)}</p>` +
            btn("check", "Mark complete", "check", "primary full", t.id)
          : "") +
        btn("close", "Take a break", "", "full quiet"),
    );
}
function begin(id, min = state.sprint, run = true) {
  if (
    state.clock &&
    (state.clock.end || state.clock.paused) &&
    !confirm("Replace your current sprint? Unfinished minutes won’t count.")
  )
    return false;
  state.clock = {
    id,
    min,
    left: min * 60,
    end: run ? Date.now() + min * 60000 : 0,
  };
  render();
  tick();
  return true;
}
function party() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 36; i++) {
    let el = document.createElement("i");
    el.className = "confetti";
    el.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % 6]};animation-delay:${Math.random() * 0.38}s`;
    document.body.append(el);
    setTimeout(() => el.remove(), 1900);
  }
}
function modal(h, html) {
  let d = $("dialog");
  d.innerHTML =
    `<div class="split"><h2>${esc(h)}</h2>${icon("close", "close", "Close")}</div>` +
    html;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function close() {
  request++;
  $("dialog").close();
}
function edit(id) {
  const t = taskBy(id) || {
    title: "",
    project: filter || "",
    rank: 2,
    due: date(),
    min: 25,
    notes: "",
  };
  modal(
    id ? "Edit task" : "New task",
    `<form id="editor">
 <label>Task<input id="title" required maxlength="140" placeholder="What needs doing?" value="${esc(t.title)}"></label>
 <label>Project<input id="project" maxlength="100" autocomplete="off" list="projects" placeholder="Personal" value="${esc(t.project)}"></label>
 <datalist id="projects">${projects()
   .map((x) => `<option value="${esc(x)}"></option>`)
   .join("")}</datalist>
 <div class="pair"><label>Due date<input type="date" id="due" value="${esc(t.due)}"></label>
 <label>Priority<select id="priority">${["Low", "Medium", "High"].map((v, i) => `<option value="${i + 1}" ${t.rank === i + 1 ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
 <div class="pair"><label>Minutes<input id="min" type="number" min="1" max="480" required value="${t.min}"></label>${btn("estimate", "Estimate", "wand", "estimate")}</div>
 <label>Notes<textarea id="notes" maxlength="1200" rows="2" placeholder="First step, context, or a reminder">${esc(t.notes)}</textarea></label>
 ${t.repo ? `<p><a href="https://github.com/${esc(t.repo)}/issues/${t.number}" target="_blank" rel="noopener noreferrer">${esc(t.repo)} #${t.number}</a> · Edits stay here.</p>` : ""}
 <div class="row actions">${id ? btn("delete", "Delete", "trash", "quiet danger", id) : ""}<button class="primary">${id ? "Save changes" : "Add task"}</button></div></form>`,
  );
  $("title").focus();
  $("editor").onsubmit = (e) => {
    e.preventDefault();
    let title = $("title").value.trim();
    if (!title) {
      $("title").focus();
      return;
    }
    Object.assign(t, {
      id: id || "local" + Date.now(),
      title,
      project: $("project").value.trim() || "Personal",
      rank: +$("priority").value,
      due: $("due").value,
      min: +$("min").value,
      notes: $("notes").value,
      done: t.done || "",
      sample: false,
    });
    if (!id) state.tasks.unshift(t);
    if (filter) filter = t.project;
    if (view === "Projects" && !filter) filter = t.project;
    tab = t.done ? "Done" : "Open";
    query = "";
    showSearch = false;
    close();
    render();
    toast(id ? "Task updated." : "Task added. I’ll be watching.");
    tone();
  };
}
function planner() {
  const list = plan(open(), budget);
  let used = list.reduce((s, a) => s + a.minutes, 0);
  modal(
    "Plan my day",
    `<p>How much time can you spare? I’ll protect the most urgent task, then fit in the best use of the remaining minutes.</p>
 <div class="durations">${[15, 30, 60, 90].map((n) => btn("budget", n + " min", "", budget === n ? "selected" : "", n)).join("")}</div>
 ${list.length ? `<div class="split summary"><strong>${used} min planned</strong><span>${budget - used} min spare</span></div>` + list.map(({ task: t, minutes: m }, i) => `<section class="step"><div class="split"><strong>${i + 1}. ${esc(t.title)}</strong>${btn("sprint", m + "m", "play", "tiny", t.id)}</div><small>${esc(t.project)} · ${dueLabel(t)} · ${["", "Low", "Medium", "High"][t.rank]} priority${m < t.min ? " · First " + m + " of " + t.min + " min" : ""}</small><p>${classify(t.title).tip}</p></section>`).join("") + btn("sprint", "Start first sprint", "play", "focus full", list[0].task.id) : "<p>Nothing left to plan. You win this round.</p>" + btn("add", "Add task", "plus", "primary full")}`,
  );
}
function settings() {
  modal(
    "Settings",
    `<form id="preferences"><label>Roast level<select id="style">${["Gentle", "Spicy", "Infernal"].map((v) => `<option ${v === state.style ? "selected" : ""}>${v}</option>`).join("")}</select></label>
 <label>Daily task goal<input id="goal" min="1" max="99" required type="number" value="${state.goal}"></label>
 <label class="row"><input id="knit" type="checkbox" ${state.knit ? "checked" : ""}>Ugly sweater mode</label>
 <label class="row"><input id="flakes" type="checkbox" ${state.snow ? "checked" : ""}>Falling snow</label>
 <label class="row"><input id="sounds" type="checkbox" ${state.audio ? "checked" : ""}>Sound effects</label>
 <button class="primary full">Save settings</button></form>
 <p>Tasks and sprints live in this browser. Clearing site data removes them.</p>` +
      btn("export", "Download backup", "", "full") +
      btn("restore", "Restore backup", "", "full") +
      '<input id="backup" type="file" accept=".json" hidden>' +
      (state.tasks.some((t) => t.sample)
        ? btn("clear", "Clear sample tasks", "trash", "quiet full danger")
        : ""),
  );
  $("preferences").onsubmit = (e) => {
    e.preventDefault();
    Object.assign(state, {
      style: $("style").value,
      goal: +$("goal").value,
      knit: $("knit").checked,
      snow: $("flakes").checked,
      audio: $("sounds").checked,
      roast: 0,
    });
    close();
    render();
    tone();
  };
  $("backup").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 2000000) throw Error();
      const v = JSON.parse(await f.text());
      const bounded = (n, max) => Number.isInteger(n) && n > 0 && n <= max;
      const str = (x) => typeof x === "string" && x.length <= 1500;
      const ymd = (x) =>
        x === "" ||
        (typeof x === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(x) &&
          Number.isFinite(Date.parse(x)));
      if (
        !Array.isArray(v.tasks) ||
        v.tasks.length > 1500 ||
        !v.tasks.every(
          (t) =>
            [t.id, t.title, t.project, t.notes].every(str) &&
            t.id &&
            t.title &&
            t.project &&
            ymd(t.due) &&
            ymd(t.done) &&
            bounded(t.rank, 3) &&
            bounded(t.min, 480) &&
            (!t.repo ||
              (str(t.repo) &&
                Demon.valid(t.repo) &&
                bounded(t.number, 1e10))) &&
            (!t.age || bounded(t.age, 1e5)) &&
            (!t.spent || bounded(t.spent, 1e7)),
        ) ||
        new Set(v.tasks.map((t) => t.id)).size !== v.tasks.length ||
        !Array.isArray(v.sessions) ||
        !v.sessions.every((s) => ymd(s.day) && bounded(s.min, 480)) ||
        !bounded(v.goal, 99)
      )
        throw Error();
      if (
        confirm(
          "Replace the current tasks, goal and focus history with this backup?",
        )
      ) {
        state = {
          ...seed(),
          tasks: v.tasks,
          sessions: v.sessions,
          goal: v.goal,
        };
        close();
        home();
        toast("Backup restored.");
      }
    } catch {
      alert("Choose a valid Deadline Demon backup.");
    }
  };
}
function home() {
  view = "Dashboard";
  tab = "Open";
  query = filter = "";
  showSearch = false;
  render();
}
const service = document.querySelector('meta[name="sprite-api"]') !== null;
function github() {
  request++;
  modal(
    "GitHub issues",
    `<p>Turn open issues into tasks. Public repositories only. Checking off a task here never closes an issue on GitHub.</p>
 <form id="lookup"><label>Repository<input id="repo" placeholder="owner/repository" maxlength="180" value="${esc(state.gitRepo || "expressjs/express")}" required></label>
 <button class="primary full">${I("git")}Find open issues</button></form><div id="hits" aria-live="polite"></div>
 <p class="hint">${service ? "The featured repository uses the Fly Sprite connector when available. Other requests go directly to GitHub." : "Uses GitHub’s public API. No sign-in or token required."} Imports are local snapshots. Reload the repository for new issues.</p>`,
  );
  $("lookup").onsubmit = async (e) => {
    e.preventDefault();
    let repo = $("repo")
      .value.trim()
      .replace(/^https:\/\/github\.com\//i, "")
      .replace(/\/$/, "");
    if (!Demon.valid(repo)) {
      $("hits").textContent = "Enter a public owner/repository name.";
      return;
    }
    const rid = ++request;
    results = [];
    $("hits").textContent = "Checking the naughty list…";
    try {
      let data = null,
        via = "GitHub public API";
      if (service) {
        const resp = await fetch(
          "/api/triage?repo=" + encodeURIComponent(repo),
          { signal: AbortSignal.timeout(12000) },
        );
        if (resp.ok) {
          const body = await resp.json();
          data = body.tasks;
          via = "GitHub via Fly Sprite";
        } else if (resp.status !== 404)
          throw Error(
            "The Sprite connection is unavailable. Check the GitHub connector and retry.",
          );
      }
      if (!data) {
        const res = await fetch(
          "https://api.github.com/repos/" +
            repo +
            "/issues?state=open&sort=updated&per_page=100",
          { credentials: "omit", signal: AbortSignal.timeout(14000) },
        );
        if (!res.ok)
          throw Error(
            res.status === 404
              ? "Repository not found. Use a public repository."
              : [403, 429].includes(res.status)
                ? "GitHub rate limit reached. Try again later."
                : "Could not read that repository.",
          );
        data = (await res.json())
          .filter((x) => !x.pull_request)
          .map((x) => Demon.issue(x, repo, state.tasks));
      }
      if (rid !== request || !$("hits")) return;
      results = order(data)
        .filter((t) => !taskBy(t.id))
        .slice(0, 20);
      $("hits").innerHTML =
        `<p class="hint">${via} · ${results.length} new from the latest 100 items. Pull requests excluded.</p>` +
        (results.length
          ? results
              .map(
                (t, i) =>
                  `<label class="hit"><input type="checkbox" class="choice" value="${i}" ${i === 0 ? "checked" : ""}><span>${esc(t.title)}<small>#${t.number} · ${t.min} min · ${dueLabel(t)}</small></span></label>`,
              )
              .join("") +
            btn("import", "Import selected", "plus", "primary full")
          : "<p>No new open issues found. Try another repository.</p>");
    } catch (err) {
      if (rid === request && $("hits"))
        $("hits").textContent =
          err instanceof TypeError || err.name === "TimeoutError"
            ? "GitHub did not respond. Check your connection and retry."
            : err.message;
    }
  };
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const { a, v } = b.dataset,
    t = taskBy(v);
  switch (a) {
    case "ask":
      if (v && $("answers")) reply(v);
      else ask(v);
      break;
    case "guided": {
      let i = v.indexOf(":"),
        id = v.slice(i + 1);
      if (taskBy(id) && begin(id, +v.slice(0, i))) {
        close();
        view = "Focus";
        render();
        tone();
        window.scrollTo(0, 0);
      }
      break;
    }
    case "nav":
    case "projects":
      home();
      view = a === "projects" ? "Projects" : v;
      render();
      break;
    case "project":
      filter = v;
      tab = "Open";
      query = "";
      showSearch = false;
      queue();
      break;
    case "tab":
      tab = v;
      queue();
      break;
    case "sort":
      modal(
        "Sort tasks",
        ["Smart", "Due date", "Priority", "Shortest first"]
          .map((x) => btn("order", x, x === sort ? "check" : "", "full", x))
          .join("") +
          "<p>Smart sorting weighs due dates, priority and issue age. Shorter tasks break ties.</p>",
      );
      break;
    case "order":
      sort = v;
      close();
      queue();
      break;
    case "search":
      showSearch = !showSearch;
      query = "";
      queue();
      $("search")?.focus();
      break;
    case "sound":
      state.audio = !state.audio;
      tone();
      save();
      nav();
      toast(state.audio ? "Sound on" : "Sound off");
      break;
    case "roast":
      if (!open().length) {
        toast("You finished everything. I’m out of material.");
        return;
      }
      state.roast++;
      save();
      speech();
      tone();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        $("speech").animate(
          [{ opacity: 0.25, transform: "translateY(5px)" }, { opacity: 1 }],
          { duration: 220 },
        );
      break;
    case "plan":
      planner();
      break;
    case "budget":
      budget = +v;
      planner();
      break;
    case "add":
      edit();
      break;
    case "edit":
      edit(v);
      break;
    case "estimate":
      $("min").value = classify($("title").value, state.tasks).min;
      break;
    case "delete": {
      state.tasks = state.tasks.filter((x) => x !== t);
      if (state.clock?.id === v) state.clock = null;
      close();
      if (!projects().includes(filter)) filter = "";
      render();
      toast("Task removed.", () => {
        state.tasks.push(t);
        render();
      });
      break;
    }
    case "check": {
      close();
      let before = t.done;
      t.done = t.done ? "" : date();
      if (t.done) {
        tone(true);
        party();
        if (state.clock?.id === v) state.clock = null;
      }
      state.roast = 0;
      render();
      toast(t.done ? "Task slain!" : "Task reopened.", () => {
        if (taskBy(v) === t) {
          t.done = before;
          render();
        }
      });
      break;
    }
    case "undo":
      undo?.();
      $("notice").className = "";
      break;
    case "settings":
      settings();
      break;
    case "clear": {
      const old = state.tasks.filter((x) => x.sample);
      state.tasks = state.tasks.filter((x) => !x.sample);
      if (old.some((t) => t.id === state.clock?.id)) state.clock = null;
      close();
      home();
      toast("Samples cleared.", () => {
        state.tasks.push(...old);
        render();
      });
      break;
    }
    case "restore":
      $("backup").click();
      break;
    case "export": {
      const link = document.createElement("a");
      link.download = "deadline-demon-" + date() + ".json";
      link.href = URL.createObjectURL(
        new Blob(
          [
            JSON.stringify({
              tasks: state.tasks,
              sessions: state.sessions,
              goal: state.goal,
            }),
          ],
          { type: "application/json" },
        ),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      break;
    }
    case "git":
      github();
      break;
    case "import": {
      const add = [...document.querySelectorAll(".choice:checked")]
        .map((el) => results[el.value])
        .filter((x) => x && !taskBy(x.id));
      if (!add.length) {
        alert("Select at least one new issue.");
        return;
      }
      state.gitRepo = add[0].repo;
      state.tasks.push(...add);
      close();
      home();
      view = "Projects";
      filter = add[0].project;
      render();
      toast("Imported " + add.length + " from GitHub.");
      break;
    }
    case "pick":
      modal(
        "Focus on",
        order(open())
          .map((x) =>
            btn(
              "choose",
              esc(x.title),
              state.clock?.id === x.id ? "check" : "",
              "full",
              x.id,
            ),
          )
          .join(""),
      );
      break;
    case "choose":
      if (begin(v, state.clock?.min || state.sprint, false)) close();
      break;
    case "duration":
      if (begin(state.clock?.id || order(open())[0]?.id, +v, false)) {
        state.sprint = +v;
        save();
      }
      break;
    case "reset":
      if (
        !state.clock ||
        (!state.clock.end && !state.clock.paused) ||
        confirm("Reset this focus sprint?")
      ) {
        state.clock = null;
        render();
      }
      break;
    case "start":
    case "sprint": {
      if (state.clock?.id === v && a === "start") {
        toggle();
        view = "Focus";
        render();
        window.scrollTo(0, 0);
        break;
      }
      if (
        begin(
          v,
          a === "sprint"
            ? plan(open(), budget).find((x) => x.task === t).minutes
            : state.sprint,
        )
      ) {
        close();
        view = "Focus";
        render();
        tone();
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      break;
    }
    case "toggle":
      toggle();
      break;
    case "help":
      modal(
        "Your little demon",
        `<p><b>Start fresh.</b> The first tasks are examples. Clear them in Settings, then add a task or import public GitHub issues.</p><p><b>Plan.</b> I weigh urgency, priority and issue age. I always start with the riskiest task, then fit more into the time left. I estimate effort from keywords and your completed sprint history.</p><p><b>Focus.</b> Pick a timer or start a planned sprint. Full sprints earn focus minutes. Check off tasks on consecutive days to keep your streak alive.</p><p><b>Privacy.</b> Planning and scripted roasts run locally. Your task list stays in this browser. Export a backup in Settings before switching devices.</p>` +
          btn("close", "Got it", "", "primary full"),
      );
      break;
    case "close":
      close();
      break;
  }
});
function toggle() {
  const c = state.clock;
  if (!c) begin(order(open())[0]?.id);
  else if (c.end) {
    if (!remaining()) {
      tick();
      return;
    }
    c.left = remaining();
    c.end = 0;
    c.paused = true;
  } else {
    c.end = Date.now() + c.left * 1000;
    c.paused = false;
  }
  render();
  tick();
  tone();
}
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    query = e.target.value;
    const i = e.target.selectionStart;
    queue();
    $("search").focus();
    $("search").setSelectionRange(i, i);
  }
});
document.addEventListener("keydown", (e) => {
  if (
    !$("dialog").open &&
    e.target.tagName !== "INPUT" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    e.key === "n"
  ) {
    e.preventDefault();
    edit();
  }
});
$("dialog").addEventListener("cancel", () => request++);
$("dialog").onclick = (e) => {
  if (e.target === $("dialog")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      close();
  }
};
$("snow").innerHTML = Array.from(
  { length: 44 },
  (_, i) =>
    `<i style="left:${(i * 71) % 100}%;animation-delay:-${i * 0.79}s;animation-duration:${6 + (i % 8)}s;width:${(i % 3) + 1}px;height:${(i % 3) + 1}px"></i>`,
).join("");
render();
tick();
setInterval(tick, 1000);
document.addEventListener("visibilitychange", tick);
function ask(question = "") {
  const examples = [
    "I have 20 minutes",
    "I’m tired",
    "What’s overdue?",
    "My progress",
    "Roast me",
  ];
  modal(
    "Ask Demon",
    `<div class="demonline"><img src="imp.svg" alt="" width="36"><p>I know your queue. Ask for a quick win, a plan, a progress check or a roast.</p></div>
 <div class="examples">${examples.map((x) => btn("ask", x, "", "", x)).join("")}</div>
 <form id="chat" class="row"><input aria-label="Question" id="question" placeholder="I have 45 min for Northstar" maxlength="160" required autocomplete="off"><button class="primary">Ask</button></form>
 <div id="answers" aria-live="polite"></div><p class="hint">Local assistant · English · Your questions stay here.</p>`,
  );
  $("chat").onsubmit = (e) => {
    e.preventDefault();
    reply($("question").value.trim());
    $("question").value = "";
  };
  if (question) reply(question);
  else $("question").focus();
}
function reply(q) {
  let { intent, budget: n } = Demon.understand(q);
  let p = projects()
    .sort((a, b) => b.length - a.length)
    .find((p) => q.toLowerCase().includes(p.toLowerCase()));
  const scope = state.tasks.filter((t) => !p || t.project === p);
  const all = order(scope.filter((t) => !t.done));
  let list = [],
    s = "";
  if (intent === "stats") {
    const done = scope.filter((t) => t.done).length,
      today = scope.filter((t) => t.done === date()).length;
    s = `${done} of ${scope.length} done, including ${today} today. ${all.length ? all.length + " still open." : "Nothing left. Suspicious."}`;
  } else if (intent === "roast") {
    state.roast++;
    save();
    speech();
    s = $("speech").innerText;
  } else if (intent === "unknown") {
    s =
      "My specialties are deadlines, priorities, progress and time budgets. Try “What should I do next?”";
  } else if (!all.length) {
    s = "No tasks left here. Get yourself some cocoa.";
  } else if (intent === "plan") {
    n = n || 30;
    list = plan(all, n);
    s = `${list.reduce((v, i) => v + i.minutes, 0)} of ${n} minutes scheduled. Start with the biggest deadline risk.`;
  } else {
    let choices = all;
    if (intent === "today") choices = all.filter((t) => days(t.due) === 0);
    if (intent === "late") choices = all.filter((t) => days(t.due) < 0);
    if (intent === "easy") choices = all.slice().sort((a, b) => a.min - b.min);
    s = {
      today: choices.length + " due today.",
      late:
        choices.length +
        " overdue. " +
        (choices.length ? "Let’s rescue one." : "My coal budget thanks you."),
      next: "Start here. This has the highest risk score in your queue.",
      easy: "Tiny victory time. This is the shortest thing on your list.",
    }[intent];
    list = choices
      .slice(0, ["next", "easy"].includes(intent) ? 1 : 10)
      .map((task) => ({ task, minutes: Math.min(45, task.min) }));
  }
  $("answers").innerHTML =
    `<p class="bubble">${esc(q)}</p><p>${p ? "<strong>" + esc(p) + "</strong> · " : ""}${esc(s)}</p>` +
    list
      .map(
        ({ task: t, minutes: m }) =>
          `<section class="step"><div class="split"><strong>${esc(t.title)}</strong>${btn("guided", m + "m", "play", "tiny", m + ":" + t.id)}</div><small>${esc(t.project)} · ${dueLabel(t)} · ${["", "Low", "Medium", "High"][t.rank]} priority</small><p>${classify(t.title).tip}</p></section>`,
      )
      .join("");
}
