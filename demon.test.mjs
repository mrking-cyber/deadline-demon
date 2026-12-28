import test from "node:test";
import assert from "node:assert/strict";
import d from "./public/engine.js";
import { triage, application, repo, githubGateway } from "./server.mjs";
const day = "2026-12-28";
const todo = (id, min, rank = 2, due = day) => ({ id, min, rank, due });
test("Local calendar dates and missing deadlines", () => {
  assert.equal(d.date(1, new Date(2026, 11, 31)), "2027-01-01");
  assert.equal(d.days("2027-01-02", day), 5);
  assert.equal(d.days(""), Infinity);
});
test("Reserve first sprint for urgent work even if it needs splitting", () => {
  const tasks = [todo(1, 5, 1, ""), todo(2, 30, 3, "2026-12-26")];
  assert.deepEqual(d.plan(tasks, 15, day), [{ task: tasks[1], minutes: 15 }]);
  assert.equal(d.plan([], 60).length, 0);
});
test("Fit several wins and skip closed work", () => {
  const tasks = [
    todo(1, 10, 3),
    todo(2, 14, 2),
    todo(3, 7),
    todo(4, 8),
    { ...todo(5, 1, 3), done: day },
  ];
  assert.deepEqual(
    d.plan(tasks, 25, day).map((x) => x.task.id),
    [1, 3, 4],
  );
});
test("Plans never exceed the budget or duplicate work", () => {
  for (let n = 1; n <= 120; n++) {
    const list = d.plan(
      Array.from({ length: 32 }, (_, i) =>
        todo(i, ((i * 7 + n) % 35) + 1, (i % 3) + 1),
      ),
      n,
      day,
    );
    assert.ok(list.reduce((sum, x) => sum + x.minutes, 0) <= n);
    assert.equal(new Set(list.map((x) => x.task.id)).size, list.length);
  }
});
test("Assistant finds intent and time budget", () => {
  for (const [q, intent] of Object.entries({
    "I’m tired": "easy",
    "What’s overdue?": "late",
    "My progress": "stats",
    "What should I do next?": "next",
    "roast me": "roast",
    "what is due today": "today",
    zzz: "unknown",
  }))
    assert.equal(d.understand(q).intent, intent, q);
  assert.deepEqual(d.understand("I have 2 hours for Snowbound"), {
    intent: "plan",
    budget: 120,
  });
  assert.equal(d.understand("only 10 min").budget, 10);
});
test("Similar completed work adjusts estimated minutes", () => {
  assert.equal(d.classify("Fix crash").min, 30);
  assert.equal(
    d.classify("Fix crash", [{ title: "Another crash", done: day, spent: 17 }])
      .min,
    20,
  );
});
test("Accept only an owner and a repository", () => {
  for (const name of [
    "a/..",
    "a/./",
    "a/x/commits",
    "a/./b",
    "a/b?token",
    "https://evil",
    "a/%20",
    "x/y#z",
  ])
    assert.ok(!d.valid(name));
  assert.ok(d.valid(repo));
});
const sample = {
  repository_url: "https://api.github.com/repos/" + repo,
  title: "Fix mobile regression",
  number: 77,
  labels: [{ name: "critical" }],
  milestone: { due_on: "2027-01-12T12:00:00Z" },
  body: "do not return",
  created_at: "2026-12-01T00:00:00Z",
};
const gateway = async () => "https://connector.test/v2";
test("Gateway reads only public issue summaries and drops PRs and other repositories", async () => {
  let seen = [];
  const report = await triage(gateway, async (url, opts) => {
    seen.push(url);
    assert.equal(opts.redirect, "error");
    assert.equal(opts.headers.authorization, undefined);
    return Response.json(
      seen.length === 1
        ? { full_name: repo, private: false, visibility: "public" }
        : [
            sample,
            { ...sample, pull_request: {} },
            { ...sample, repository_url: "https://example.com" },
          ],
    );
  });
  assert.equal(report.tasks.length, 1);
  assert.equal(report.tasks[0].rank, 3);
  assert.equal(report.tasks[0].number, 77);
  assert.equal(report.tasks[0].body, undefined);
  assert.deepEqual(seen, [
    "https://connector.test/v2/repos/" + repo,
    "https://connector.test/v2/repos/" +
      repo +
      "/issues?state=open&sort=updated&per_page=100",
  ]);
});
test("Discover the custom gateway by API hostname or its configured name", async () => {
  const calls = [];
  const base = "http://sprite.internal/v1/gateway/custom_api/example";
  const connected = { match: "connected", connector: { gateway_base_url: base + "/" } };
  const find = async (q) => {
    calls.push(q);
    return q === "github" ? connected : { match: "none" };
  };
  assert.equal(await githubGateway(find), base);
  assert.deepEqual(calls, ["api.github.com", "github"]);
  assert.equal(await githubGateway(async (q) => {
    assert.equal(q, "api.github.com");
    return connected;
  }), base);
});
test("A restricted or invalid connector cannot redirect issue requests", async () => {
  let checks = 0;
  await assert.rejects(githubGateway(async () => {
    checks++;
    return { match: "restricted" };
  }));
  assert.equal(checks, 1);
  await assert.rejects(githubGateway(async () => ({
    match: "connected",
    connector: { gateway_base_url: "https://gateway.example/?bad=query" },
  })));
});
test("No access to private or renamed repositories", async () => {
  for (const meta of [
    { private: true },
    { private: false, visibility: "public", full_name: "x/y" },
  ]) {
    let n = 0;
    await assert.rejects(
      triage(gateway, async () => {
        n++;
        return Response.json(meta);
      }),
    );
    assert.equal(n, 1);
  }
});
test("No hidden failures on gateway error", async () => {
  await assert.rejects(
    triage(gateway, async () => new Response("", { status: 403 })),
  );
});
test("Only bundled files are served. Unknown repository names cannot reach the gateway", async () => {
  let scans = 0;
  const server = application(async () => {
    scans++;
    return { tasks: [] };
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const get = (path, init) =>
    fetch("http://127.0.0.1:" + server.address().port + path, init);
  try {
    for (const path of [
      "/",
      "/style.css",
      "/imp.svg",
      "/knit.svg",
      "/winter.webp",
      "/engine.js",
      "/app.js",
      "/jersey.ttf",
    ]) {
      let r = await get(path);
      assert.equal(r.status, 200);
      await r.arrayBuffer();
    }
    for (const path of ["/server.mjs", "/.env", "/api/triage?repo=other/repo"])
      assert.equal((await get(path)).status, 404);
    assert.equal(
      (await get("/api/triage?repo=" + repo, { method: "POST" })).status,
      405,
    );
    assert.equal(scans, 0);
    await Promise.all([
      get("/api/triage?repo=" + repo),
      get("/api/triage?repo=" + repo),
    ]);
    assert.equal(scans, 1);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
