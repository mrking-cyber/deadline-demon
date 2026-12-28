/* All planning stays on the device. This file is also used by the Sprite service. */
const Demon = (() => {
  const date = (n = 0, ref = new Date()) => {
    const d = new Date(ref);
    d.setDate(d.getDate() + n);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  };
  const days = (due, today = date()) =>
    due
      ? Math.round((Date.parse(due) - Date.parse(today)) / 86400000)
      : Infinity;
  const score = (t, today = date()) => {
    let d = days(t.due, today);
    return (
      (d < 0
        ? 85 + Math.min(35, -d * 5)
        : d === 0
          ? 70
          : d === 1
            ? 35
            : d <= 4
              ? 15
              : 0) +
      t.rank * 19 +
      Math.min(12, t.age || 0)
    );
  };
  // Nearest-centroid text classifier. Examples from the user's completed tasks
  // inform future estimates, without uploading the history or task notes.
  const examples = [
    [
      "fix crash bug error broken regression debug exception fails login failing timeout failure repair",
      "Reproduce it once. Write down what should have happened instead.",
      30,
    ],
    [
      "style design redesign layout icon mobile responsive ui illustration graphics draw screen polish",
      "Start at phone width. Sketch just the smallest state that needs to work.",
      25,
    ],
    [
      "message email follow client send call reply sales pitch outreach draft contact",
      "Pick one person. Draft two sentences and end with one specific ask.",
      10,
    ],
    [
      "document readme docs write copy notes guide text release article update changelog",
      "Write the headings first. Put one useful example under the first heading.",
      15,
    ],
    [
      "deploy launch publish push ship upload build version production release",
      "Check the build and rollback steps. Run one smoke test before publishing.",
      30,
    ],
    [
      "test verify audit review validate check qa coverage reproduce",
      "Try the happy path, then one edge case. Record the first failure.",
      15,
    ],
    [
      "add create implement develop feature support api code connect integrate refactor",
      "Write a tiny example of success. Make just that case work end to end.",
      45,
    ],
  ];
  const tokens = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];
  function classify(title, history = []) {
    const words = new Set(tokens(title));
    const best = examples
      .map(([text, tip, min]) => ({
        tip,
        min,
        weight:
          tokens(text).filter((w) => words.has(w)).length /
          Math.sqrt(tokens(text).length),
      }))
      .sort((a, b) => b.weight - a.weight)[0];
    const similar = history.filter(
      (t) =>
        t.done &&
        t.spent &&
        tokens(t.title).some((w) => w.length > 3 && words.has(w)),
    );
    const avg = similar.reduce((n, t) => n + t.spent, 0) / similar.length;
    return {
      tip: best.weight
        ? best.tip
        : "Define what done looks like in one sentence. Take the smallest visible step.",
      min: similar.length
        ? Math.min(120, Math.max(5, Math.ceil(avg / 5) * 5))
        : best.weight
          ? best.min
          : 25,
    };
  }
  const order = (tasks, today = date()) =>
    tasks
      .slice()
      .sort((a, b) => score(b, today) - score(a, today) || a.min - b.min);
  function plan(tasks, budget, today = date()) {
    const open = order(
      tasks.filter((t) => !t.done),
      today,
    );
    if (!open.length || budget < 1) return [];
    // Reserve time for the highest risk item, then maximize risk cleared in the time left.
    const first = open.shift(),
      take = Math.min(budget, first.min);
    let dp = Array.from({ length: budget - take + 1 }, () => ({
      value: 0,
      items: [],
    }));
    for (const t of open) {
      for (let i = dp.length - 1; i >= t.min; i--) {
        const prev = dp[i - t.min],
          value = prev.value + score(t, today);
        if (value > dp[i].value) dp[i] = { value, items: [...prev.items, t] };
      }
    }
    return [
      { task: first, minutes: take },
      ...dp.at(-1).items.map((task) => ({ task, minutes: task.min })),
    ];
  }
  function issue(x, repo, history = []) {
    const labels = (x.labels || []).map((l) => l.name || l).join(" ");
    const title = x.title.trim().slice(0, 140);
    return {
      title,
      project: repo.split("/")[1],
      due: x.milestone?.due_on ? date(0, new Date(x.milestone.due_on)) : "",
      rank: /critical|urgent|blocker|p0|priority: high/i.test(labels)
        ? 3
        : /bug|p1|enhancement/i.test(labels)
          ? 2
          : 1,
      min: classify(title, history).min,
      age: Math.max(0, -days(x.created_at?.slice(0, 10))) || 0,
      repo,
      number: x.number,
      id: "git:" + repo.toLowerCase() + ":" + x.number,
      done: "",
      notes: "",
    };
  }
  const valid = (s) =>
    /^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/.test(s) &&
    ![".", ".."].includes(s.split("/")[1]);
  // Multinomial naive Bayes intent classifier, trained from small in-app examples.
  // A confidence fallback makes unknown requests harmless. No free-form actions.
  const corpus = {
    plan: [
      "plan my day schedule this morning evening",
      "i have minutes left to work",
      "make a plan for my tasks",
      "i only have half an hour",
      "build me a schedule for today",
      "what can i do in minutes",
      "prioritize work with my time",
    ],
    next: [
      "what should i do next first",
      "which task should i start",
      "top priority urgent work",
      "what matters most right now",
      "pick the next thing to do",
      "where do i begin start focus",
    ],
    late: [
      "what is overdue late behind",
      "list the tasks i missed",
      "missed deadlines overdue",
      "how late am i",
      "which deadlines did i miss",
      "show overdue tasks",
    ],
    today: [
      "what is due today",
      "deadlines for today",
      "list tasks due now",
      "what needs doing today",
      "show todays deadlines",
      "due today list",
    ],
    easy: [
      "find a quick win easy",
      "i am tired exhausted low energy",
      "something small simple fast",
      "shortest task please",
      "easy task i can finish",
      "i feel lazy give me something quick",
    ],
    stats: [
      "how much progress did i make",
      "stats streak progress",
      "how am i doing",
      "what did i finish today",
      "show my completed tasks",
      "how many tasks are done",
      "how long have i focused",
    ],
    roast: [
      "roast me again",
      "mock me give me hell",
      "insult me burn me",
      "make fun of my procrastination",
      "naughty list roast",
    ],
  };
  const words = (s) => s.toLowerCase().match(/[a-z]+/g) || [];
  const vocab = new Set(words(Object.values(corpus).flat().join(" ")));
  const classes = Object.entries(corpus).map(([intent, examples]) => {
    const count = new Map(),
      all = words(examples.join(" "));
    for (const w of all) count.set(w, (count.get(w) || 0) + 1);
    return { intent, count, n: all.length + vocab.size };
  });
  function understand(s) {
    const w = words(s).filter((x) => vocab.has(x));
    const m = s
      .toLowerCase()
      .match(/(\d{1,3})\s*(minutes?|mins?|m|hours?|hrs?|h)\b/);
    const budget = m
      ? Math.min(240, Math.max(1, Number(m[1]) * (m[2][0] === "h" ? 60 : 1)))
      : /half an hour/i.test(s)
        ? 30
        : 0;
    const ranked = classes
      .map((c) => ({
        intent: c.intent,
        p: w.reduce(
          (v, x) => v + Math.log(((c.count.get(x) || 0) + 1) / c.n),
          0,
        ),
      }))
      .sort((a, b) => b.p - a.p);
    const intent = budget
      ? "plan"
      : ranked[0].p - ranked[1].p < 0.3
        ? "unknown"
        : ranked[0].intent;
    return { intent, budget };
  }
  return { date, days, score, order, plan, classify, issue, valid, understand };
})();
if (typeof module !== "undefined") module.exports = Demon;
