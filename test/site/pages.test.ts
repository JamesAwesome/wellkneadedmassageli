// Checks on the built HTML in dist/. Run `pnpm build` first (`pnpm test` does).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import { describe, expect, it } from "vitest";

const dist = join(import.meta.dirname, "../../dist");
const origin = "https://wellkneadedmassageli.com";

const htmlFiles = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => f.endsWith(".html"));
const urlPath = (file: string) => (file === "index.html" ? "/" : "/" + file.replace(/\.html$/, ""));
const load = (file: string) => parseHTML(readFileSync(join(dist, file), "utf8")).document;
const indexable = htmlFiles.filter((f) => f !== "404.html");

describe("the build", () => {
  it("keeps the two URLs the old site had", () => {
    expect(htmlFiles).toContain("index.html");
    expect(htmlFiles).toContain("table-talk-society.html");
  });

  it("lists every indexable page in the sitemap, by its canonical URL, and nothing else", () => {
    const sitemap = readFileSync(join(dist, "sitemap-0.xml"), "utf8");
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    expect(listed).toEqual(indexable.map((f) => origin + urlPath(f)).sort());
  });

  it("points robots.txt at a sitemap that exists, over https", () => {
    const robots = readFileSync(join(dist, "robots.txt"), "utf8");
    const sitemapUrl = robots.match(/^Sitemap: (.+)$/m)?.[1];
    expect(sitemapUrl).toBe(`${origin}/sitemap-index.xml`);
    expect(readFileSync(join(dist, "sitemap-index.xml"), "utf8")).toContain(`${origin}/sitemap-0.xml`);
  });
});

describe.each(indexable)("%s", (file) => {
  const doc = load(file);

  it("has a title of sensible length, unique to the page", () => {
    const title = doc.querySelector("title")?.textContent ?? "";
    expect(title.length).toBeGreaterThan(10);
    expect(title.length).toBeLessThanOrEqual(65);
    const others = indexable.filter((f) => f !== file).map((f) => load(f).querySelector("title")?.textContent);
    expect(others).not.toContain(title);
  });

  it("has a meta description of sensible length", () => {
    const description = doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it("has a canonical link to its own https URL", () => {
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(origin + urlPath(file));
  });

  it("has exactly one h1", () => {
    expect(doc.querySelectorAll("h1").length).toBe(1);
  });

  it("is not marked noindex", () => {
    expect(doc.querySelector('meta[name="robots"]')).toBeNull();
  });

  it("ships no script, so the content is readable without JavaScript", () => {
    expect(doc.querySelectorAll("script:not([type='application/ld+json'])").length).toBe(0);
  });

  it("links only to internal pages that exist", () => {
    const paths = htmlFiles.map(urlPath);
    for (const a of doc.querySelectorAll("a[href^='/']")) {
      expect(paths, `broken link in ${file}`).toContain(a.getAttribute("href"));
    }
  });
});

describe("404.html", () => {
  it("is marked noindex and has no canonical", () => {
    const doc = load("404.html");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
