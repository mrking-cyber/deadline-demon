// Sprites 2 transport. Only two fixed public GitHub GETs use the connector.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { pathToFileURL } from "node:url";
import Demon from "./public/engine.js";

export const repo = "expressjs/express";
const exec = promisify(execFile);
async function findConnector(query) {
  const { stdout } = await exec(
    "sprite-env",
    ["connectors", "find", query],
    { timeout: 5000, maxBuffer: 512000 },
  );
  return JSON.parse(stdout);
}
export async function githubGateway(find = findConnector) {
  // Discover by API host so a public Custom API connection works without OAuth.
  let r = await find("api.github.com");
  if (r.match === "available" || r.match === "none")
    r = await find("github");
  if (r.match !== "connected" || !r.connector?.gateway_base_url)
    throw Error("Connect GitHub for this Sprite first");
  const url = new URL(r.connector.gateway_base_url);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw Error("Invalid gateway");
  return url.href.replace(/\/$/, "");
}
export async function triage(gateway = githubGateway, request = fetch) {
  const base = (await gateway()) + "/repos/" + repo;
  async function read(path) {
    const r = await request(base + path, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "Deadline-Demon",
      },
      redirect: "error",
      signal: AbortSignal.timeout(7500),
    });
    if (!r.ok) throw Error("Check connector policy and repository");
    return r.json();
  }
  const meta = await read("");
  if (
    meta.private !== false ||
    meta.visibility !== "public" ||
    meta.full_name.toLowerCase() !== repo
  )
    throw Error("Repository must be public");
  const issues = await read("/issues?state=open&sort=updated&per_page=100");
  const tasks = issues
    .filter(
      (x) =>
        !x.pull_request &&
        x.repository_url === "https://api.github.com/repos/" + meta.full_name &&
        Number.isSafeInteger(x.number) &&
        typeof x.title === "string" &&
        x.title.trim(),
    )
    .map((x) => Demon.issue(x, repo));
  return {
    repo,
    tasks: Demon.order(tasks),
    checked: new Date().toISOString(),
    source: "GitHub via Fly Sprite",
  };
}
const files = {
  "/": "text/html",
  "/index.html": "text/html",
  "/app.js": "text/javascript",
  "/engine.js": "text/javascript",
  "/style.css": "text/css",
  "/knit.svg": "image/svg+xml",
  "/imp.svg": "image/svg+xml",
  "/winter.webp": "image/webp",
  "/jersey.ttf": "font/ttf",
  "/400Regular.ttf": "font/ttf",
  "/700Bold.ttf": "font/ttf",
  "/space-license.txt": "text/plain",
  "/jersey-license.txt": "text/plain",
};
export function application(scan = triage) {
  let next = 0,
    job = null;
  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://api.github.com; form-action 'none'",
    );
    const send = (status, type, data) => {
      res.writeHead(status, { "Content-Type": type });
      res.end(data);
    };
    try {
      if (req.method !== "GET") return send(405, "text/plain", "GET only");
      const u = new URL(req.url, "http://localhost");
      if (u.pathname === "/api/triage") {
        if (u.searchParams.get("repo")?.toLowerCase() !== repo)
          return send(404, "application/json", "{}");
        if (!job || Date.now() >= next) {
          next = Date.now() + 180000;
          job = scan().catch(() => {
            next = Date.now() + 15000;
            return null;
          });
        }
        const report = await job;
        return send(
          report ? 200 : 503,
          "application/json",
          JSON.stringify(
            report || { error: "Sprite GitHub connector unavailable" },
          ),
        );
      }
      if (!Object.hasOwn(files, u.pathname))
        return send(404, "text/plain", "Not found");
      const html = files[u.pathname] === "text/html";
      let data = await readFile(
        new URL(
          "./public" + (html ? "/index.html" : u.pathname),
          import.meta.url,
        ),
      );
      if (html && process.env.SPRITE_MODE === "1")
        data = data
          .toString()
          .replace(
            "</head>",
            '<meta name="sprite-api" content="enabled"></head>',
          );
      send(200, files[u.pathname], data);
    } catch {
      send(500, "text/plain", "Request failed");
    }
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  application().listen(Number(process.env.PORT || 8080), "0.0.0.0", () =>
    console.log(
      "Deadline Demon listening. Sprite mode:",
      process.env.SPRITE_MODE === "1",
    ),
  );
}
