// Serves dist/ through Wrangler exactly as Cloudflare will, and checks the
// URL behaviour that search rankings depend on. Run `pnpm build` first.
import { type ChildProcess, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const port = 8799;
const base = `http://127.0.0.1:${port}`;
let server: ChildProcess;

const get = (path: string) => fetch(base + path, { redirect: "manual" });

beforeAll(async () => {
  server = spawn("pnpm", ["exec", "wrangler", "dev", "--port", String(port), "--ip", "127.0.0.1"], {
    stdio: "ignore",
    detached: true,
  });
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    try {
      if ((await get("/robots.txt")).ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("wrangler dev did not start");
}, 70_000);

afterAll(() => {
  if (server?.pid) process.kill(-server.pid);
});

describe("serving", () => {
  it.each([
    "/",
    "/table-talk-society",
    "/farmingdale",
    "/wantagh",
    "/about",
    "/services",
    "/services/lymphatic-drainage",
    "/services/couples-massage",
  ])("answers 200 at %s with no redirect", async (path) => {
    const response = await get(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("x-robots-tag")).toBeNull();
  });

  it.each([
    ["/table-talk-society/", "/table-talk-society"],
    ["/table-talk-society.html", "/table-talk-society"],
    ["/index.html", "/"],
    ["/farmingdale/", "/farmingdale"],
    ["/services/", "/services"],
    ["/about/", "/about"],
  ])("redirects %s to %s", async (from, to) => {
    const response = await get(from);
    expect([301, 307, 308]).toContain(response.status);
    expect(new URL(response.headers.get("location")!, base).pathname).toBe(to);
  });

  it("redirects the old sitemap path permanently", async () => {
    const response = await get("/sitemap.xml");
    expect(response.status).toBe(301);
    expect(new URL(response.headers.get("location")!, base).pathname).toBe("/sitemap-index.xml");
  });

  it("gives the services page and the two beneath it different content", async () => {
    const pages = ["/services", "/services/lymphatic-drainage", "/services/couples-massage"];
    const bodies = await Promise.all(pages.map(async (path) => (await get(path)).text()));
    expect(new Set(bodies).size).toBe(pages.length);
  });

  it("serves llms.txt as plain text", async () => {
    const response = await get("/llms.txt");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
  });

  it.each(["/nope", "/services/swedish"])("answers 404 with the not-found page at %s", async (path) => {
    const response = await get(path);
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(await response.text()).toBe(readFileSync(join(import.meta.dirname, "../../dist/404.html"), "utf8"));
  });

  it("sends the security headers", async () => {
    const response = await get("/");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
  });
});
