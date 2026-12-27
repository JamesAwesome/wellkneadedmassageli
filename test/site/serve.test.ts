// Serves dist/ through Wrangler exactly as Cloudflare will, and checks the
// URL behaviour that search rankings depend on. Run `pnpm build` first.
import { type ChildProcess, spawn } from "node:child_process";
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
  it.each(["/", "/table-talk-society"])("answers 200 at %s with no redirect", async (path) => {
    const response = await get(path);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(response.headers.get("x-robots-tag")).toBeNull();
  });

  it.each([
    ["/table-talk-society/", "/table-talk-society"],
    ["/table-talk-society.html", "/table-talk-society"],
    ["/index.html", "/"],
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

  it("answers 404 with the not-found page for an unknown path", async () => {
    const response = await get("/no-such-page");
    expect(response.status).toBe(404);
    expect(await response.text()).toContain("Page not found");
  });

  it("sends the security headers", async () => {
    const response = await get("/");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
  });
});
