// Checks on the built HTML in dist/. Run `pnpm build` first (`pnpm test` does).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import { describe, expect, it } from "vitest";
import { business } from "../../src/business";

const dist = join(import.meta.dirname, "../../dist");
const origin = "https://wellkneadedmassageli.com";

const htmlFiles = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => f.endsWith(".html"));
const urlPath = (file: string) => (file === "index.html" ? "/" : "/" + file.replace(/\.html$/, ""));
const load = (file: string) => parseHTML(readFileSync(join(dist, file), "utf8")).document;
const indexable = htmlFiles.filter((f) => f !== "404.html");
const phoneNumbers = (text: string) => text.match(/\(\d{3}\) \d{3}-\d{4}/g) ?? [];

describe("the build", () => {
  it("keeps the two URLs the old site had", () => {
    expect(htmlFiles).toContain("index.html");
    expect(htmlFiles).toContain("table-talk-society.html");
  });

  it("lists every indexable page in the sitemap, by its canonical URL, and nothing else", () => {
    const sitemap = readFileSync(join(dist, "sitemap-0.xml"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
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

describe("llms.txt", () => {
  const text = readFileSync(join(dist, "llms.txt"), "utf8");

  it("is built, with both booking links", () => {
    expect(text).toContain("https://www.massagebook.com/biz/well-kneaded-massage-li");
    expect(text).toContain("https://www.massagebook.com/therapists/WellKneadedMassageLI");
  });

  it("names every service", () => {
    for (const { name } of business.services) expect(text).toContain(name);
  });

  it("states no phone number but the business's", () => {
    const numbers = phoneNumbers(text);
    expect(numbers.length).toBeGreaterThan(0);
    for (const number of numbers) expect(number).toBe(business.phone.display);
  });

  it("links to the site's URLs without .html or a trailing slash", () => {
    expect(text).not.toContain(".html");
    const urls = text.match(/https:\/\/wellkneadedmassageli\.com[^\s)]*/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls.filter((u) => u !== `${origin}/`)) expect(url).not.toMatch(/\/$/);
  });
});

describe("service copy", () => {
  const services = join(import.meta.dirname, "../../src/content/services");
  const files = readdirSync(services).filter((f) => f.endsWith(".md"));

  it.each(files)("%s states no phone number but the business's", (file) => {
    for (const number of phoneNumbers(readFileSync(join(services, file), "utf8"))) {
      expect(number).toBe(business.phone.display);
    }
  });
});

describe("_headers", () => {
  const headers = readFileSync(join(dist, "_headers"), "utf8");
  const rules = headers
    .split(/\n(?=\S)/)
    .filter((block) => !block.startsWith("#"))
    .map((block) => block.replace(/^#.*\n/gm, ""));

  it("marks workers.dev hosts noindex", () => {
    const rule = rules.find((r) => r.startsWith("https://:worker.:account.workers.dev/*"));
    expect(rule).toMatch(/X-Robots-Tag: noindex/);
  });

  it("puts noindex on no other host or path", () => {
    for (const rule of rules.filter((r) => /noindex/i.test(r))) {
      expect(rule.split("\n")[0]).toMatch(/\.workers\.dev\/\*$/);
    }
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

  it("has exactly one canonical link, to its own https URL", () => {
    const canonicals = [...doc.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute("href"));
    expect(canonicals).toEqual([origin + urlPath(file)]);
  });

  it("has exactly one h1, with text in it", () => {
    const headings = [...doc.querySelectorAll("h1")];
    expect(headings.length).toBe(1);
    expect(headings[0].textContent?.trim().length).toBeGreaterThan(0);
  });

  it("carries no robots directive for any crawler", () => {
    const names = [...doc.querySelectorAll("meta[name]")].map((m) => m.getAttribute("name")!.toLowerCase());
    expect(names.filter((n) => n === "robots" || n.endsWith("bot"))).toEqual([]);
  });

  it("ships no script, so the content is readable without JavaScript", () => {
    expect(doc.querySelectorAll("script:not([type='application/ld+json'])").length).toBe(0);
  });

  it("links only to internal pages that exist", () => {
    const paths = htmlFiles.map(urlPath);
    const pageUrl = origin + urlPath(file);
    for (const a of doc.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href")!;
      const target = new URL(href, pageUrl);
      if (target.origin !== origin) continue; // tel:, mailto: and other sites
      expect(paths, `broken link "${href}" in ${file}`).toContain(target.pathname);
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
