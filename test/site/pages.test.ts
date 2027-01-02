// Checks on the built HTML in dist/. Run `pnpm build` first (`pnpm test` does).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hex } from "../../scripts/token-colors";
import { addressLine, business, path, priceBookingUrl, serviceBookingUrl, servicePath, servicesAt, studio } from "../../src/business";
import { bookingNote, newTab, priceLinkNote } from "../../src/words";
import { hoursLines } from "../schedules";
import { clean, dist, entriesOf, htmlFiles, jsonLd, load, origin, spaced, urlPath } from "./dist";

const indexable = htmlFiles.filter((f) => f !== "404.html");
const paths = htmlFiles.map(urlPath);

/** Fails unless a URL on this site is a built page, and its #anchor, if it has one, a place on that page. */
function expectBuilt(url: URL, where: string, { anchor = true } = {}) {
  expect(url.origin, where).toBe(origin);
  expect(paths, `no page for "${url}" in ${where}`).toContain(url.pathname);
  if (!anchor || !url.hash) return;
  const page = load(htmlFiles[paths.indexOf(url.pathname)]);
  expect(page.getElementById(url.hash.slice(1)), `no place for "${url}" in ${where}`).not.toBeNull();
}

/** Every address a stylesheet, or a style attribute, asks the browser to fetch. */
const cssUrls = (css: string) =>
  [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)|@import\s+["']([^"']+)["']/g)].map((m) => m[1] ?? m[2]);

/** Every address a page asks the browser to fetch. Links the reader follows are not among them. */
function requestedBy(doc: Document): string[] {
  const attributes = ["src", "poster", "data"].flatMap((name) =>
    [...doc.querySelectorAll(`[${name}]`)].map((e) => e.getAttribute(name)!),
  );
  const links = [...doc.querySelectorAll("link[href]")].map((e) => e.getAttribute("href")!);
  const sets = [...doc.querySelectorAll("[srcset], [imagesrcset]")].flatMap((e) =>
    (e.getAttribute("srcset") ?? e.getAttribute("imagesrcset")!).split(/,\s+/).map((c) => c.trim().split(/\s+/)[0]),
  );
  const styles = [
    ...[...doc.querySelectorAll("[style]")].map((e) => e.getAttribute("style")!),
    ...[...doc.querySelectorAll("style")].map((e) => e.textContent!),
  ].flatMap(cssUrls);
  // What an inline drawing refers to: a picture, a reused shape, a filter's image.
  const drawn = [...doc.querySelectorAll("svg image, svg use, svg feImage")].flatMap((e) =>
    ["href", "xlink:href"].flatMap((name) => e.getAttribute(name) ?? []),
  );
  return [...attributes, ...links, ...sets, ...styles, ...drawn];
}

/** Fails if an address, as written in the file at this URL, is on another host. "//host" counts as one. */
function expectOwnHost(address: string, fileUrl: string) {
  if (address.startsWith("data:")) return;
  expect(new URL(address, fileUrl).origin, `"${address}" in ${fileUrl}`).toBe(origin);
}

const phoneNumbers = (text: string) => text.match(/\(\d{3}\) \d{3}-\d{4}/g) ?? [];

describe("the build", () => {
  it("builds exactly the seven pages and the 404", () => {
    expect([...htmlFiles].sort()).toEqual(
      [
        "404.html",
        "about.html",
        "farmingdale.html",
        "index.html",
        "services.html",
        "services/couples-massage.html",
        "services/lymphatic-drainage.html",
        "wantagh.html",
      ].sort(),
    );
  });

  it("hosts its own fonts: no stylesheet asks another host for anything", () => {
    const sheets = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => f.endsWith(".css"));
    expect(sheets.length).toBeGreaterThan(0);
    const urls = sheets.flatMap((f) =>
      cssUrls(readFileSync(join(dist, f), "utf8")).map((url) => ({ url, sheet: `${origin}/${f}` })),
    );
    expect(urls.filter(({ url }) => url.includes(".woff2")).length).toBeGreaterThan(0);
    for (const { url, sheet } of urls) {
      expectOwnHost(url, sheet);
      if (!url.startsWith("data:")) expect(existsSync(join(dist, new URL(url, sheet).pathname)), url).toBe(true);
    }
  });

  it("draws the favicon in the design's own colours", () => {
    const fills = [...readFileSync(join(dist, "favicon.svg"), "utf8").matchAll(/fill="([^"]+)"/g)].map((m) => m[1]);
    expect(fills).toEqual([hex("paper"), hex("accent")]);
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
    expect(text).toContain("https://www.massagebook.com/therapists/well-kneaded-massage-li?src=external");
    expect(text).toContain("https://www.massagebook.com/therapists/WellKneadedMassageLI?src=external");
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

  it("links only to pages, and places on them, that exist", () => {
    const urls = text.match(/https:\/\/wellkneadedmassageli\.com[^\s)]*/g) ?? [];
    expect(urls.length).toBeGreaterThan(business.services.length);
    for (const url of urls) expectBuilt(new URL(url), "llms.txt");
  });

  it("says nothing twice about a service", () => {
    const section = text.split("## Services")[1].split("## ")[0];
    const lines = section.split("\n").filter((line) => line.startsWith("- "));
    expect(lines).toHaveLength(business.services.length);
    for (const line of lines) {
      const sentences = line
        .replace(/^- \[.*?\]\(.*?\): /, "")
        .split(/(?<=[.?!]) /)
        .map((sentence) => sentence.toLowerCase());
      expect(sentences.length).toBeGreaterThan(1);
      expect(sentences).toEqual([...new Set(sentences)]);
    }
  });
});

describe("Bethpage State Park", () => {
  it.each(htmlFiles)("stays out of the title, h1 and structured data of %s", (file) => {
    for (const e of load(file).querySelectorAll('title, h1, script[type="application/ld+json"]')) {
      expect(e.textContent).not.toContain("Bethpage");
    }
  });

  it.each(["pre-sports", "sports"])("is named in one sentence of %s, with no tie, distance or outcome", (id) => {
    const text = readFileSync(join(import.meta.dirname, `../../src/content/services/${id}.md`), "utf8");
    const sentences = text.split(/(?<=\.)\s+/).filter((s) => /bethpage/i.test(s));
    expect(sentences).toHaveLength(1);
    expect(sentences[0]).toContain("Bethpage State Park");
    expect(sentences[0]).not.toMatch(/partner|official|minutes|miles|improve|performance/i);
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

  // The pages and llms.txt print the summary and no separate restriction, so the summary must carry it.
  it.each(business.services.filter((s) => s.restriction))("$id's summary states its restriction word for word", (s) => {
    const summary = readFileSync(join(services, `${s.id}.md`), "utf8").match(/^summary: "(.*)"$/m)?.[1];
    expect(summary).toContain(s.restriction);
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

// Every page, the 404 included.
describe.each(htmlFiles)("%s, like every page,", (file) => {
  const doc = load(file);
  const pageUrl = origin + urlPath(file);

  it("ships no script, so the content is readable without JavaScript", () => {
    expect(doc.querySelectorAll("script:not([type='application/ld+json'])").length).toBe(0);
  });

  it("hides no script in an attribute", () => {
    for (const e of doc.querySelectorAll("*")) {
      for (const { name, value } of e.attributes) {
        expect(name, `<${e.localName}>`).not.toMatch(/^on/i);
        expect(value.trim(), `<${e.localName} ${name}>`).not.toMatch(/^(javascript|vbscript|data:text\/html)/i);
      }
    }
  });

  it("has the logo in the header, inside the link home, with the name as the link's text", () => {
    const home = doc.querySelector('header a[href="/"]')!;
    const marks = [...doc.querySelectorAll("header img")];
    expect(marks).toHaveLength(1);
    expect(home.contains(marks[0])).toBe(true);
    expect(marks[0].getAttribute("alt")).toBe("");
    expect(marks[0].getAttribute("loading")).toBe("eager");
    expect(clean(home)).toBe(business.name);
  });

  it("gives every image alt text and dimensions", () => {
    for (const img of doc.querySelectorAll("img")) {
      expect(img.hasAttribute("alt")).toBe(true);
      expect(img.getAttribute("width")).toBeTruthy();
      expect(img.getAttribute("height")).toBeTruthy();
    }
  });

  it("requests nothing from another host", () => {
    const requested = requestedBy(doc);
    expect(requested.length).toBeGreaterThan(0);
    for (const address of requested) expectOwnHost(address, pageUrl);
  });

  it("links the favicon, which is in the build", () => {
    const icons = [...doc.querySelectorAll('link[rel="icon"]')].map((l) => l.getAttribute("href"));
    expect(icons).toEqual(["/favicon.svg"]);
    expect(existsSync(join(dist, "favicon.svg"))).toBe(true);
  });

  it("links only to internal pages, and places on them, that exist", () => {
    let internal = 0;
    for (const a of doc.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href")!;
      const target = new URL(href, pageUrl);
      if (target.origin !== origin) continue; // tel:, mailto: and other sites
      internal++;
      // From the root, so that it also works on the 404 page, which is served at any depth.
      expect(href).toMatch(/^[/#]/);
      expect(target.pathname).not.toMatch(/\.html$|.\/$/);
      expectBuilt(target, file);
    }
    expect(internal).toBeGreaterThan(0);
  });

  it("has no placeholder wording or empty section", () => {
    // Tags become spaces: textContent runs neighbouring blocks together, "studioComing soon".
    expect(doc.body.innerHTML.replace(/<[^>]+>/g, " ")).not.toMatch(/\b(TBD|TODO|lorem|coming\s+soon|placeholder)\b/i);
    for (const el of doc.querySelectorAll("section, ul, ol, li, table")) expect(el.textContent!.trim()).not.toBe("");
  });

  it("has structured data that parses and uses the facts' values", () => {
    for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
      const text = s.textContent!;
      expect(() => JSON.parse(text)).not.toThrow();
      expect(text).not.toMatch(/\.html/);
      for (const m of text.matchAll(/"telephone":"([^"]+)"/g)) expect(m[1]).toBe(business.phone.e164);
    }
  });

  it("names only built pages of this site in its structured data", () => {
    for (const [key, value] of jsonLd(doc).flatMap(entriesOf)) {
      if (typeof value !== "string" || !URL.canParse(value) || new URL(value).origin !== origin) continue;
      if (key === "image" || key === "logo") {
        expect(existsSync(join(dist, new URL(value).pathname)), value).toBe(true);
        expect(value, "a resized image's address changes with the build").not.toContain("/_astro/");
        continue;
      }
      // An @id's fragment names a thing, not a place on the page.
      expectBuilt(new URL(value), `${file}, ${key}`, { anchor: key !== "@id" });
    }
  });

  it("follows every call button with one that opens a text to the same number", () => {
    const calls = [...doc.querySelectorAll("a.button.tel")];
    for (const a of calls) {
      expect(a.textContent!.trim()).toBe("Call (516) 749-8219");
      expect(a.getAttribute("href")).toBe("tel:+15167498219");
      const text = a.nextElementSibling;
      expect(text?.textContent?.trim()).toBe("Text us");
      expect(text?.getAttribute("href")).toBe("sms:+15167498219");
      expect(text?.getAttribute("aria-label")).toBe("Text us at (516) 749-8219");
      expect(text?.classList.contains("outline")).toBe(true);
    }
    expect(doc.querySelectorAll('a[href^="sms:"]').length).toBe(calls.length);
  });

  it("links to the About page in the footer, and marks it only there as the current page", () => {
    const links = [...doc.querySelectorAll('footer .links a[href="/about"]')];
    expect(links.map(clean)).toEqual(["About"]);
    expect(links[0].getAttribute("aria-current")).toBe(file === "about.html" ? "page" : null);
  });

  it("includes the visible text inside every link's aria-label", () => {
    for (const a of doc.querySelectorAll("a[aria-label]")) {
      const visible = clean(a);
      if (!visible) continue;
      expect(a.getAttribute("aria-label")!.toLowerCase(), visible).toContain(visible.toLowerCase());
    }
  });

  it("claims no rating, review or price range in its structured data, and no price unless it shows prices", () => {
    const keys = jsonLd(doc).flatMap(entriesOf).map(([key]) => key);
    for (const key of ["aggregateRating", "review", "priceRange"]) expect(keys).not.toContain(key);
    const priced = doc.querySelector("main dl") !== null;
    for (const key of ["price", "offers"]) expect(keys.includes(key), key).toBe(priced);
  });
});

it("names the founder in structured data only on a page whose text does", () => {
  const { givenName } = business.founder;
  const naming = htmlFiles.filter((f) => jsonLd(load(f)).flatMap(entriesOf).some(([key]) => key === "founder"));
  expect(naming.sort()).toEqual(["about.html"]);
  for (const file of naming) {
    expect(clean(load(file).querySelector("main")), file).toContain(givenName);
  }
});

it("puts structured data, with this site's own URLs in it, on every page about the business", () => {
  const without = htmlFiles.filter((f) => !jsonLd(load(f)).flatMap(entriesOf).some(([key]) => key === "url"));
  expect(without.sort()).toEqual(["404.html"]);
});

it("gives every inner indexable page a BreadcrumbList from home to itself", () => {
  for (const file of indexable) {
    const lists = jsonLd(load(file)).filter((n) => (n as Record<string, unknown>)["@type"] === "BreadcrumbList") as {
      itemListElement: { position: number; name: string; item: string }[];
    }[];
    if (file === "index.html") {
      expect(lists).toEqual([]);
      continue;
    }
    expect(lists, file).toHaveLength(1);
    const items = lists[0].itemListElement;
    expect(items[0], file).toEqual({ "@type": "ListItem", position: 1, name: business.name, item: `${origin}/` });
    expect(items.at(-1)!.item, file).toBe(origin + urlPath(file));
  }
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

  it("announces the first-visit offer above the header", () => {
    const banner = load(file).querySelector("body > .offer");
    expect(clean(banner!.querySelector("p")!)).toBe(business.firstVisitOffer);
    expect(banner!.nextElementSibling?.tagName).toBe("HEADER");
  });

  it("offers both booking pages and the phone, site-wide", () => {
    const hrefs = [...doc.querySelectorAll("header a, footer a")].map((a) => a.getAttribute("href"));
    for (const l of business.locations) expect(hrefs).toContain(l.bookingUrl);
    expect(hrefs).toContain(`tel:${business.phone.e164}`);
  });

  it("links each studio's name in the footer to its page", () => {
    const links = [...doc.querySelectorAll("footer .studio a")];
    expect(links.map((a) => [clean(a), a.getAttribute("href")])).toEqual(
      business.locations.map((l) => [l.displayName, `/${l.slug}`]),
    );
    const current = links.filter((a) => a.hasAttribute("aria-current")).map((a) => a.getAttribute("href"));
    expect(current).toEqual(business.locations.map((l) => `/${l.slug}`).filter((href) => href === urlPath(file)));
  });

  it("has a share image that is in the build", () => {
    const image = new URL(doc.querySelector('meta[property="og:image"]')!.getAttribute("content")!);
    expect(image.origin).toBe(origin);
    expect(existsSync(join(dist, image.pathname)), image.href).toBe(true);
  });

  it("lists Services, Farmingdale, Wantagh and About in the header, and marks only the current page", () => {
    const links = [...doc.querySelectorAll("header nav a")];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/services", "/farmingdale", "/wantagh", "/about"]);
    expect(links.map((a) => a.textContent?.trim())).toEqual(["Services", "Farmingdale", "Wantagh", "About"]);
    // A page that is not in the list, such as one service's, marks none.
    const current = links.filter((a) => a.hasAttribute("aria-current")).map((a) => a.getAttribute("href"));
    expect(current).toEqual(links.map((a) => a.getAttribute("href")).filter((href) => href === urlPath(file)));
  });

});

describe("the home page", () => {
  const doc = load("index.html");
  const text = (selector: string) => (doc.querySelector(selector)?.textContent ?? "").replace(/\s+/g, " ").trim();

  it("leads with Farmingdale's booking page, then Wantagh's", () => {
    const main = [...doc.querySelectorAll("main a")].map((a) => a.getAttribute("href"));
    const [f, w] = business.locations.map((l) => main.indexOf(l.bookingUrl));
    expect(f).toBeGreaterThanOrEqual(0);
    expect(w).toBeGreaterThan(f);
  });

  it("makes Farmingdale's booking buttons solid and Wantagh's outlined, footer included", () => {
    for (const l of business.locations) {
      const buttons = [...doc.querySelectorAll("a.button")].filter((a) => a.getAttribute("href") === l.bookingUrl);
      expect(buttons.length).toBeGreaterThan(1);
      for (const b of buttons) expect(b.classList.contains("outline")).toBe(l.slug === "wantagh");
    }
  });

  it("uses the descriptive line as its h1, not the tagline", () => {
    expect(text("h1")).toBe("Massage therapy in Farmingdale and Wantagh");
    expect(text("main")).toContain(business.tagline);
  });

  it("gives both studios' addresses as the facts write them", () => {
    for (const l of business.locations) expect(text("main")).toContain(addressLine(l));
  });

  it("gives the phone number as a link", () => {
    expect(text(`main a[href="tel:${business.phone.e164}"]`)).toBe(business.phone.display);
  });

  it("names every service", () => {
    for (const { name } of business.services) expect(text("main")).toContain(name);
  });

  const panel = (town: string) =>
    [...doc.querySelectorAll("main .panel")].find((p) => p.querySelector("h2")?.textContent === town)!;

  it("links each studio's panel to its page, after the booking button", () => {
    for (const l of business.locations) {
      const links = [...panel(l.name).querySelectorAll(".actions a")];
      expect(links.map((a) => [clean(a), a.getAttribute("href")])).toEqual([
        [`Book ${l.name}`, l.bookingUrl],
        [`${l.name} studio details`, `/${l.slug}`],
      ]);
    }
  });

  it("offers couples massage by phone in Farmingdale's panel, and not in Wantagh's", () => {
    const couples = business.services.find((s) => s.id === "couples-massage")!.name.toLowerCase();
    const farmingdale = panel("Farmingdale");
    expect(farmingdale.textContent?.toLowerCase()).toContain(couples);
    expect(farmingdale.querySelector(`a[href="tel:${business.phone.e164}"]`)).not.toBeNull();
    expect(panel("Wantagh").textContent?.toLowerCase()).not.toContain("couples");
  });

  it("gives the area served in Wantagh's panel only", () => {
    const area = studio("wantagh").areaServed;
    expect(area).toBeDefined();
    expect(panel("Wantagh").textContent).toContain(area);
    expect(panel("Farmingdale").textContent).not.toContain(area);
  });

  it("describes the therapists as the facts do", () => {
    expect(business.practitioners).toBeTruthy();
    expect(text("main")).toContain(business.practitioners);
  });

  it("links to the About page, after the booking buttons", () => {
    const hrefs = [...doc.querySelectorAll("main .hero a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([...business.locations.map((l) => l.bookingUrl), "/about"]);
    expect(clean(doc.querySelector('main a[href="/about"]'))).toBe("our story");
  });

  it("says which services only one studio offers", () => {
    const line = [...doc.querySelectorAll("main .services p")].map((p) => p.textContent ?? "").join(" ");
    expect(line).toContain("Farmingdale only");
    for (const s of business.services) {
      if (s.studios.length === 1) expect(line).toContain(s.name);
      else expect(line).not.toContain(s.name);
    }
  });

  it("shows each studio's own room, with alt text naming the town", () => {
    const sources = business.locations.map((l) => {
      const images = [...panel(l.name).querySelectorAll("img")];
      expect(images.length).toBe(1);
      expect(images[0].getAttribute("alt")).toContain(l.name);
      return images[0].getAttribute("src");
    });
    expect(new Set(sources).size).toBe(business.locations.length);
  });

  it("lazy-loads only the second studio's photograph", () => {
    const loading = [...doc.querySelectorAll("main img")].map((img) => img.getAttribute("loading"));
    expect(loading).toEqual(["eager", "lazy"]);
  });

  it("carries the organisation's structured data, matching the facts", () => {
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(JSON.stringify(ld)).toContain(business.phone.e164);
  });

  it("describes both towns and main services in its meta description", () => {
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "Swedish and deep tissue massage and manual lymphatic drainage in Farmingdale and Wantagh, NY; sports and couples (by phone) in Farmingdale. Call (516) 749-8219.",
    );
  });
});

describe.each(business.locations)("the $name page", (l) => {
  const doc = load(`${l.slug}.html`);
  const other = business.locations.find((o) => o.slug !== l.slug)!;
  const text = (selector: string) => clean(doc.querySelector(selector));
  const hrefs = (selector: string) => [...doc.querySelectorAll(selector)].map((a) => a.getAttribute("href"));

  it("names its town in the title and the h1", () => {
    expect(text("title")).toBe(`Massage Therapy in ${l.locality}, NY | Well Kneaded Massage LI`);
    expect(text("h1")).toBe(`Massage therapy in ${l.locality}, NY`);
  });

  it("leads with its own booking page, in a solid button, and offers no other studio's", () => {
    const first = doc.querySelector("main a[href^='https://www.massagebook.com']");
    expect(first?.getAttribute("href")).toBe(l.bookingUrl);
    expect(first?.classList.contains("button")).toBe(true);
    expect(first?.classList.contains("outline")).toBe(false);
    expect(hrefs("main a")).not.toContain(other.bookingUrl);
  });

  it("offers the phone in an outlined button beside it", () => {
    const call = doc.querySelector(`main .actions a[href="tel:${business.phone.e164}"]`);
    expect(clean(call)).toBe(`Call ${business.phone.display}`);
    expect(call?.classList.contains("outline")).toBe(true);
  });

  const servicesSection = doc.querySelector("main #services")?.closest("section") ?? doc.createElement("section");

  it("shows the address exactly as the facts have it", () => {
    expect(text("main")).toContain(l.streetAddress);
    expect(text("main")).toContain(`${l.locality}, ${l.region} ${l.postalCode}`);
  });

  it("says where it is, when it opened, how to park and which area it serves", () => {
    expect(text("main")).toContain(l.displayName);
    expect(text("main")).toContain(l.inside);
    expect(text("main")).toContain(l.opened);
    for (const sentence of l.parking) expect(text("main")).toContain(sentence);
    if (l.areaServed) expect(text("main")).toContain(l.areaServed);
    else {
      const area = studio("wantagh").areaServed;
      expect(area).toBeDefined();
      expect(text("main")).not.toContain(area);
    }
  });

  it("says what is near it in the studio section, or nothing at all", () => {
    const sentence = "Bethpage State Park and its golf courses are also in Farmingdale.";
    const inPanel = [...doc.querySelectorAll("main .panel p")].map(clean);
    if (l.slug === "farmingdale") expect(inPanel).toContain(sentence);
    else expect(clean(doc.documentElement)).not.toContain("Bethpage");
    expect([...doc.querySelectorAll("main p")].filter((p) => clean(p) === "")).toEqual([]);
  });

  it("shows its own rooms only, each named in its alt text, the first at once", () => {
    const images = [...doc.querySelectorAll("main img")];
    expect(images.map((img) => img.getAttribute("loading"))).toEqual(
      l.slug === "farmingdale" ? ["eager", "lazy", "lazy", "lazy", "lazy"] : ["eager"],
    );
    for (const img of images) {
      expect(img.getAttribute("alt")).toContain(l.displayName);
      expect(img.getAttribute("alt")).not.toContain(other.name);
    }
  });

  it("links to the other studio by its short name, with the standalone link class", () => {
    const link = [...doc.querySelectorAll("main .closing a")].find((a) => a.getAttribute("href") === `/${other.slug}`);
    expect(clean(link!)).toBe(`See our ${other.name} studio`);
    expect(link!.classList.contains("link")).toBe(true);
    // The link is the whole line.
    expect(clean(link!.closest(".closing"))).toBe(`See our ${other.name} studio`);
  });

  it("has jump links after the action row and its booking note, one for each place, in the order of the page", () => {
    const nav = doc.querySelector('main nav[aria-label="On this page"]')!;
    const note = nav.previousElementSibling;
    expect(clean(note)).toBe(bookingNote);
    expect(note?.previousElementSibling?.classList.contains("actions")).toBe(true);
    const links = [...nav.querySelectorAll("a.link")].map((a) => [clean(a), a.getAttribute("href")]);
    expect(links).toEqual([
      ["Hours", "#hours"],
      ["Services", "#services"],
      ...(l.slug === "farmingdale" ? [["Couples massage", "#couples-massage"]] : []),
      ["Before you book", "#before-you-book"],
    ]);
    expect(links.map(([, href]) => href)).toEqual([...doc.querySelectorAll("main :is(h2, h3)[id]")].map((h) => `#${h.id}`));
  });

  it("lists exactly the services offered there", () => {
    const names = [...servicesSection.querySelectorAll("li summary")].map(clean);
    expect(names).toEqual(servicesAt(l.slug).map((s) => s.name));
  });

  it("opens each service's summary, in its own words, under its name: closed at first, unless it says who the service is not for", () => {
    for (const li of servicesSection.querySelectorAll("li")) {
      const s = business.services.find((x) => x.name === clean(li.querySelector("summary")))!;
      const file = readFileSync(join(import.meta.dirname, `../../src/content/services/${s.id}.md`), "utf8");
      expect(li.querySelector("details")!.hasAttribute("open")).toBe(Boolean(s.restriction));
      expect(clean(li.querySelector("details p"))).toBe(file.match(/^summary: "(.*)"$/m)![1]);
    }
  });

  it("shows each service's prices there, or how it is booked, without opening anything", () => {
    for (const li of servicesSection.querySelectorAll("li")) {
      const s = business.services.find((x) => x.name === clean(li.querySelector("summary")))!;
      const shown = li.querySelector(":scope > .prices, :scope > p");
      expect(shown, s.name).not.toBeNull();
      if (s.booking === "phone") expect(clean(shown)).toBe("Call or text to book.");
    }
  });

  it("links to each service's fuller description from inside what its name opens, and deep-links every price to MassageBook", () => {
    const moreLinks = [...servicesSection.querySelectorAll("li details a")];
    expect(moreLinks.map((a) => [clean(a), a.getAttribute("href")])).toEqual(
      servicesAt(l.slug).map((s) => [
        `More about ${s.name.toLowerCase()}`,
        servicePath(s, existsSync(join(dist, `services/${s.id}.html`))),
      ]),
    );
    expect(servicesSection.querySelector("summary a")).toBeNull();
    const priceLinks = [...servicesSection.querySelectorAll("li .prices a")];
    const expectedPriceLinks = servicesAt(l.slug).flatMap((s) =>
      (s.prices?.[l.slug] ?? []).map((row) => [
        `Book ${row[0]} min $${row[1]} ${s.name} in ${l.name} on MassageBook${newTab}`,
        priceBookingUrl(l.slug, row),
      ]),
    );
    expect(priceLinks.map((a) => [a.getAttribute("aria-label"), a.getAttribute("href")])).toEqual(expectedPriceLinks);
  });

  it("marks who a service is not for, inside its summary, in the facts' words", () => {
    const marked = [...servicesSection.querySelectorAll("details p .restriction")].map(clean);
    expect(marked).toEqual(servicesAt(l.slug).flatMap((s) => (s.restriction ? [s.restriction] : [])));
  });

  it("offers booking there and the phone straight after its list", () => {
    const hrefs = [...servicesSection.querySelectorAll(".actions a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([l.bookingUrl, `tel:${business.phone.e164}`, `sms:${business.phone.e164}`]);
  });

  it("says which services only one studio offers, and sends Wantagh's readers to it for them", () => {
    const only = "Pre-Sports Massage, Sports Massage and Couples Massage are offered";
    const sentences = [...doc.querySelectorAll("main p")].filter((p) => clean(p).startsWith(only));
    expect(sentences.map(clean)).toEqual([
      l.slug === "farmingdale" ? `${only} in Farmingdale only.` : `${only} at our Farmingdale studio.`,
    ]);
    if (l.slug === "farmingdale") return;
    expect(sentences[0].querySelector("a")?.getAttribute("href")).toBe("/farmingdale");
    // Nothing else on the page suggests that they are offered here.
    expect(text("main").replace(clean(sentences[0]), "")).not.toMatch(/sports|couples/i);
  });

  it("heads its couples massage section with the town, and links to the couples page", () => {
    const heading = [...doc.querySelectorAll("main h2")].find((h) => /couples/i.test(clean(h)));
    const offered = servicesAt(l.slug).some((s) => s.id === "couples-massage");
    expect(clean(heading)).toBe(offered ? `Couples massage in ${l.locality}` : "");
    if (offered) {
      const links = [...heading!.parentElement!.querySelectorAll("a")].map((a) => a.getAttribute("href"));
      expect(links).toEqual([`tel:${business.phone.e164}`, "/services/couples-massage"]);
    }
  });

  it("describes itself by services offered there, its address and its phone", () => {
    const description = doc.querySelector('meta[name="description"]')!.getAttribute("content")!;
    expect(description).toBe(
      l.slug === "farmingdale"
        ? "Swedish, deep tissue, prenatal and sports massage at 337 Main Street, Suites 403 + 404, Farmingdale, NY 11735. Book online; couples by phone: (516) 749-8219."
        : "Swedish, deep tissue and prenatal massage and manual lymphatic drainage at 3001 Merrick Road, Suite 102, Wantagh, NY 11793. Book online or call (516) 749-8219.",
    );
  });

  it("gives couples massage by phone where it is offered", () => {
    const offered = servicesAt(l.slug).some((s) => s.id === "couples-massage");
    const sentences = [...doc.querySelectorAll("main p")].filter((p) => /couples massage by phone or text/.test(clean(p)));
    expect(sentences.length).toBe(offered ? 1 : 0);
    for (const p of sentences) expect(p.querySelector("a")?.getAttribute("href")).toBe(`tel:${business.phone.e164}`);
  });

  it("says that a partition between its rooms opens for couples massage, where one does", () => {
    const sentence = "with a partition between them, which opens for a couples massage.";
    expect(text("main").includes(sentence)).toBe(Boolean(l.partition));
  });

  it("gives this studio's hours in one line in the studio's panel, just before how to park, and nowhere else", () => {
    const heading = doc.querySelector("main .panel h3#hours");
    const after = [heading, heading?.nextElementSibling, heading?.nextElementSibling?.nextElementSibling];
    expect(after.map((e) => [e?.tagName, clean(e)])).toEqual([
      ["H3", "Hours"],
      ["P", hoursLines[l.slug]],
      ["H3", "Parking"],
    ]);
    expect([...doc.querySelectorAll("main :is(h2, h3)")].filter((h) => clean(h) === "Hours")).toHaveLength(1);
    expect(text("main").split(hoursLines[l.slug])).toHaveLength(2);
    expect(doc.querySelector("table")).toBeNull();
  });

  it("skips no level of heading", () => {
    const levels = [...doc.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) => Number(h.tagName[1]));
    expect(levels[0]).toBe(1);
    levels.slice(1).forEach((level, i) => expect(level - levels[i]).toBeLessThanOrEqual(1));
  });

  // Typed out here on purpose, so that a slip in src/business.ts fails.
  it("answers each question before booking, in the facts' words", () => {
    const heading = doc.querySelector("main h2#before-you-book")!;
    const questions = [...heading.parentElement!.querySelectorAll("h3")];
    expect(questions.map((h) => [clean(h), clean(h.nextElementSibling)])).toEqual([
      ["How do I book?", "We prefer online booking. You can also call or text (516) 749-8219."],
      [
        "Can I book my first visit online?",
        `Yes. First-time clients can book online, like anyone else. You can also call or text us. ${business.firstVisitOffer} To get it, book online through ${l.name}’s offer page.`,
      ],
      ["Is a 60-minute massage a full 60 minutes?", "Yes. A 60-minute massage is 60 minutes on the table."],
      [
        "Can I ask for the same therapist?",
        "Yes. Once you find a therapist you like, you can ask for them each time you book.",
      ],
      ...(l.slug === "farmingdale"
        ? [
            [
              "Are couples massages in the same room?",
              "Yes. The two of you are side by side in one room, each with your own massage therapist, and each of you chooses your own massage. Call or text to book.",
            ],
          ]
        : []),
      ["Can minors have a massage?", business.policies.minors],
      ["Do you sell gift certificates?", business.policies.giftCertificates],
    ]);
  });

  it("answers the policy questions in the facts' words", () => {
    for (const answer of Object.values(business.policies)) expect(text("main")).toContain(answer);
  });

  it("marks its own link in the header as the current page, and no other", () => {
    expect(hrefs("header nav a")).toEqual(expect.arrayContaining(business.locations.map((s) => `/${s.slug}`)));
    expect(hrefs('header a[aria-current="page"]')).toEqual([`/${l.slug}`]);
  });

  it("has structured data whose address and phone are also on the page", () => {
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld.name).toBe(l.displayName);
    expect(ld.address.streetAddress).toBe(l.streetAddress);
    expect(ld.address.postalCode).toBe(l.postalCode);
    expect(text("body")).toContain(ld.address.streetAddress);
    expect(ld.address.addressCountry).toBe(l.country);
    expect(ld.telephone).toBe(business.phone.e164);
    expect(text("body")).toContain(business.phone.display);
    expect(ld.url).toBe(`${origin}/${l.slug}`);
  });
});

it.each(["services.html", ...business.locations.map((l) => `${l.slug}.html`)])("%s says that online booking is preferred", (file) => {
  const text = load(file).querySelector("main")!.textContent!.replace(/\s+/g, " ");
  const sentence = `We prefer online booking. You can also call or text ${business.phone.display}.`;
  expect(text.split(sentence)).toHaveLength(2);
});

describe("the service lists", () => {
  it.each(["index.html"])("%s links every name it lists", (file) => {
    const items = [...load(file).querySelectorAll("main section li")]; // the jump links are in a nav
    expect(items.length).toBeGreaterThan(0);
    for (const li of items) {
      const service = business.services.find((s) => s.name === clean(li.querySelector("a")))!;
      const own = existsSync(join(dist, `services/${service.id}.html`));
      expect(li.querySelector("a")?.getAttribute("href")).toBe(servicePath(service, own));
    }
  });
});

// Each page is loaded inside its tests, so that a missing one fails them and not the whole file.
describe("the services page", () => {
  const page = () => load("services.html");
  const ids = business.services.map((s) => s.id);

  it("names both towns in its title, h1 and description, and the main services in the last", () => {
    expect(page().querySelector("title")?.textContent).toBe(
      "Massage Services: Farmingdale & Wantagh | Well Kneaded Massage LI",
    );
    expect(page().querySelector("h1")?.textContent).toBe("Massage services in Farmingdale and Wantagh, NY");
    expect(page().querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "Swedish, deep tissue, prenatal and buccal massage and manual lymphatic drainage in Farmingdale and Wantagh, NY; sports and couples (by phone) in Farmingdale.",
    );
  });

  it("has one h2 for each service, in the order of the facts, each an anchor", () => {
    const headings = [...page().querySelectorAll("main h2")];
    expect(headings.map((h) => h.id)).toEqual(ids);
    expect(headings.map((h) => h.textContent)).toEqual(business.services.map((s) => s.name));
  });

  it("opens with a jump link to every service, on the page itself", () => {
    const links = [...page().querySelectorAll('main nav[aria-label="On this page"] a')];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(ids.map((id) => `#${id}`));
    for (const id of ids) expect(page().getElementById(id)).not.toBeNull();
  });

  it("offers Farmingdale's booking page first, then Wantagh's", () => {
    const hrefs = [...page().querySelectorAll("main > .actions a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(business.locations.map((l) => l.bookingUrl));
  });

  it("lists every service in its structured data", () => {
    const ld = JSON.parse(page().querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld["@type"]).toBe("ItemList");
    expect(ld.itemListElement).toHaveLength(ids.length);
  });
});

describe("the first-visit offer", () => {
  const deals = (file: string) =>
    [...load(file).querySelectorAll('main a[href*="/massage/deals/"]')].map((a) => a.getAttribute("href"));
  const banner = (file: string) =>
    [...load(file).querySelectorAll(".offer a")].map((a) => [clean(a), a.getAttribute("aria-label"), a.getAttribute("href")]);
  const [farmingdale, wantagh] = business.locations.map((l) => l.firstVisitDeal.url);

  it("links each studio's page to that studio's deal only", () => {
    expect(deals("farmingdale.html")).toEqual([farmingdale]);
    expect(deals("wantagh.html")).toEqual([wantagh]);
  });

  it("links the services page to both deals, Farmingdale first", () => {
    expect(deals("services.html")).toEqual([farmingdale, wantagh]);
  });

  it("links the banner to both deals, Farmingdale first, on a page about neither one studio nor one service", () => {
    for (const file of ["index.html", "services.html", "about.html", "404.html"]) {
      expect(banner(file), file).toEqual([
        ["Farmingdale", `Farmingdale offer${newTab}`, farmingdale],
        ["Wantagh", `Wantagh offer${newTab}`, wantagh],
      ]);
    }
  });

  it("makes the amount in a studio page's banner the link, to that studio's deal only", () => {
    expect(banner("farmingdale.html")).toEqual([["20% off", `${business.firstVisitOffer}${newTab}`, farmingdale]]);
    expect(banner("wantagh.html")).toEqual([["20% off", `${business.firstVisitOffer}${newTab}`, wantagh]]);
  });

  it("links a service page's banner only to a deal that covers the service", () => {
    expect(banner("services/lymphatic-drainage.html")).toEqual([["Wantagh", `Wantagh offer${newTab}`, wantagh]]);
    expect(banner("services/couples-massage.html")).toEqual([]); // booked by phone
  });

  // Farmingdale's deal page does not list it.
  it("links lymphatic drainage to Wantagh's deal only", () => {
    expect(deals("services/lymphatic-drainage.html")).toEqual([wantagh]);
  });
});

describe.each(htmlFiles)("booking links on %s", (file) => {
  const main = load(file).querySelector("main")!;
  const row = [...main.querySelectorAll(".actions")].find((r) => r.querySelector('a[href*="massagebook.com"]'));

  it("says once, right after the first booking buttons, that booking is on another website", () => {
    expect([...main.querySelectorAll("p")].filter((p) => clean(p) === bookingNote)).toHaveLength(row ? 1 : 0);
    if (row) expect(clean(row.nextElementSibling)).toBe(bookingNote);
  });

  it("says once what an underlined price does, where there is one", () => {
    expect(clean(main).split(priceLinkNote)).toHaveLength(main.querySelector(".prices a") ? 2 : 1);
  });

  it("open in a new tab and say so, and no other link does", () => {
    for (const a of load(file).querySelectorAll("a[href]")) {
      const external = a.getAttribute("href")!.includes("massagebook.com");
      expect(a.getAttribute("target"), clean(a)).toBe(external ? "_blank" : null);
      const label = a.getAttribute("aria-label") ?? "";
      expect(label.endsWith(newTab), clean(a)).toBe(external);
      if (external) expect(label).toContain(clean(a)); // what is seen is part of what is said
    }
  });
});

describe.each(business.services)("service $id", (s) => {
  const ownFile = `services/${s.id}.html`;
  const own = existsSync(join(dist, ownFile));
  const section = () => load("services.html").getElementById(s.id)!.closest("section")!;
  // Its section on /services, and its own page where it has one.
  const scopes = () => (own ? [section(), load(ownFile).querySelector("main")!] : [section()]);
  const hrefs = (scope: Element) => [...scope.querySelectorAll("a")].map((a) => a.getAttribute("href"));

  it("offers the right way to book and no other", () => {
    for (const scope of scopes()) {
      const actionLinks = [...scope.querySelectorAll(".actions a")].map((a) => a.getAttribute("href"));
      const shown = actionLinks.filter((h) => h?.includes("massagebook.com"));
      if (s.booking === "phone") {
        expect(actionLinks).toContain(`tel:${business.phone.e164}`);
        expect(shown).toEqual([]);
      } else {
        const offered = business.locations.filter((l) => s.studios.includes(l.slug)).map((l) => serviceBookingUrl(s, l.slug));
        expect([...new Set(shown)]).toEqual(offered); // Farmingdale first
      }
    }
  });

  it.runIf(s.booking === "phone")("says in words that it is booked by phone, and gives the number", () => {
    for (const scope of scopes()) {
      expect(clean(scope)).toMatch(/Call or text to book\.|by phone or text/);
      expect(clean(scope)).toContain(business.phone.display);
    }
  });

  it.skipIf(s.booking === "phone")("offers the call beside online booking only where it has a restriction", () => {
    for (const scope of scopes()) {
      const rows = [...scope.querySelectorAll(".actions")];
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        const buttons = [...row.querySelectorAll("a")];
        const calls = buttons.filter((a) => a.getAttribute("href") === `tel:${business.phone.e164}`);
        expect(calls).toHaveLength(s.restriction ? 1 : 0);
        if (!s.restriction) continue;
        expect(buttons.at(-2)).toBe(calls[0]); // after the booking buttons, before the text button
        expect(clean(calls[0])).toBe(`Call ${business.phone.display}`);
        expect(calls[0].classList.contains("outline")).toBe(true);
      }
    }
  });

  it.runIf(s.restriction)("states its restriction once", () => {
    for (const scope of scopes()) expect(clean(scope).split(s.restriction!)).toHaveLength(2);
  });

  it.skipIf(own)("gives its whole description on the services page", () => {
    const file = readFileSync(join(import.meta.dirname, `../../src/content/services/${s.id}.md`), "utf8");
    const paragraphs = file.split(/^---$/m)[2].trim().split(/\n\n+/);
    expect(paragraphs[0].length).toBeGreaterThan(0);
    const shown = [...section().querySelectorAll("p")].map(clean);
    for (const p of paragraphs) expect(shown).toContain(p.replace(/'/g, "’").replace(/\s+/g, " "));
  });

  it("says where it is offered, once, with a link to each studio", () => {
    const towns = s.studios.map((slug) => studio(slug).locality);
    const where = `Offered in ${towns.join(" and ")}${towns.length === 1 ? " only" : ""}.${s.booking === "phone" ? " Call or text to book." : ""}`;
    for (const scope of scopes()) {
      const lines = [...scope.querySelectorAll("p")].filter((p) => clean(p).startsWith("Offered in "));
      expect(lines.map(clean)).toEqual([where]);
      expect(hrefs(lines[0])).toEqual(s.studios.map((slug) => `/${slug}`));
    }
  });

  it("links to its own page, or gives its whole description, on the services page", () => {
    expect(hrefs(section()).includes(`/services/${s.id}`)).toBe(own);
  });

  it.runIf(own)("has its own page, naming it in the h1 and linking to its studios and all services", () => {
    const doc = load(ownFile);
    expect(clean(doc.querySelector("h1")).toLowerCase()).toContain(s.name.toLowerCase());
    expect(hrefs(doc.querySelector("main .closing")!)).toEqual([...s.studios.map((slug) => `/${slug}`), "/services"]);
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld).toMatchObject({ "@type": "Service", name: s.name, url: `${origin}/services/${s.id}` });
  });

  it.runIf(own)("names on its own page, in the title too, the towns that offer it and no other", () => {
    const title = clean(load(ownFile).querySelector("title"));
    for (const l of business.locations) expect(title.includes(l.locality), title).toBe(s.studios.includes(l.slug));
  });

  it.runIf(own)("gives on its own page the address, hours and parking of each studio that offers it", () => {
    const heading = [...load(ownFile).querySelectorAll("main h2")].find((h) => clean(h) === "Address, hours and parking");
    const items = [...heading!.closest("section")!.querySelectorAll("li")];
    expect(items.map((li) => [...li.children].map(clean))).toEqual(
      s.studios.map(studio).map((l) => [l.displayName, addressLine(l), hoursLines[l.slug], l.parking.join(" ")]),
    );
    expect(items.map((li) => li.querySelector("a")?.getAttribute("href"))).toEqual(s.studios.map((slug) => `/${slug}`));
  });
});

it("gives exactly the two services their own page", () => {
  expect(htmlFiles.filter((f) => f.startsWith("services/")).sort()).toEqual([
    "services/couples-massage.html",
    "services/lymphatic-drainage.html",
  ]);
});

describe("the two service pages", () => {
  const h1 = (file: string) => load(file).querySelector("h1")?.textContent;

  it("name every town that offers the service in the h1", () => {
    expect(h1("services/couples-massage.html")).toBe("Couples massage in Farmingdale, NY");
    expect(h1("services/lymphatic-drainage.html")).toBe("Manual lymphatic drainage in Farmingdale and Wantagh, NY");
  });

  it("link the kinds of massage that couples may choose to their descriptions", () => {
    const links = [...load("services/couples-massage.html").querySelectorAll("main .prose p a")];
    expect(links.map((a) => [clean(a), a.getAttribute("href")])).toEqual([
      ["our massage services", "/services"],
      ["Swedish massage", "/services#swedish"],
      ["deep tissue massage", "/services#deep-tissue"],
      [business.phone.display, `tel:${business.phone.e164}`], // how to book, after them
    ]);
  });

  /** Each question under "Before you book", with its answer. */
  const answers = (file: string) => {
    const heading = [...load(file).querySelectorAll("main h2")].find((h) => clean(h) === "Before you book")!;
    return [...heading.parentElement!.querySelectorAll("h3")].map((h) => [clean(h), clean(h.nextElementSibling)]);
  };

  it("answer a couple's questions: one room, two choices, any two people, by phone", () => {
    expect(answers("services/couples-massage.html")).toEqual([
      ["Are we in the same room or separate rooms?", expect.stringMatching(/^The same room\. .*partition between them, which we open for a couples massage/)],
      ["Can we choose different massages?", expect.stringMatching(/^Yes\. Each of you chooses your own massage/)],
      ["Who is couples massage for?", "Any two people: partners, friends or family."],
      ["How do we book?", "Book couples massage by phone or text at (516) 749-8219."],
    ]);
  });

  it("answer questions about lymphatic drainage, and send its prices to the list on the page", () => {
    const file = "services/lymphatic-drainage.html";
    expect(answers(file)).toEqual([
      [
        "Can I book after surgery?",
        "Not the standard service, which is not for people recovering from surgery. Please call us first instead of booking online.",
      ],
      ["What if I have a medical condition?", expect.stringContaining("ask us about contraindications")],
      ["Which part of the body do you work on?", expect.stringMatching(/^Each session is for a targeted area of the body\./)],
      [
        "How long is a session, and what does it cost?",
        "You choose the length. Each one is listed with its price under Lengths and prices.",
      ],
    ]);
    const list = load(file).getElementById("lengths-and-prices")!;
    expect(clean(list)).toBe("Lengths and prices");
    expect(list.closest("section")!.querySelector("dl")).not.toBeNull();
    expect(load(file).querySelector('main .prose a[href="#lengths-and-prices"]')).not.toBeNull();
  });

  it("say that couples share one room, here and wherever couples massage is mentioned", () => {
    expect(load("services/couples-massage.html").querySelector("main")!.textContent).toContain("same room");
    for (const file of [...htmlFiles, "llms.txt"]) {
      expect(readFileSync(join(dist, file), "utf8")).not.toMatch(/massages? in two rooms/i);
    }
  });

  it("outline the couples call button on the services page, which also offers booking", () => {
    const section = load("services.html").getElementById("couples-massage")!.closest("section")!;
    const buttons = [...section.querySelectorAll(".button")];
    expect(buttons.map((b) => b.getAttribute("href"))).toEqual([
      `tel:${business.phone.e164}`,
      `sms:${business.phone.e164}`,
    ]);
    expect(buttons[0].classList.contains("outline")).toBe(true);
  });

  it("make the phone the couples page's only action, the call in a solid button", () => {
    const buttons = [...load("services/couples-massage.html").querySelectorAll("main .button")];
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) {
      const calls = b.getAttribute("href") === `tel:${business.phone.e164}`;
      expect(b.textContent?.trim()).toBe(calls ? `Call ${business.phone.display}` : "Text us");
      expect(b.classList.contains("outline")).toBe(!calls);
    }
  });
});

describe("the About page", () => {
  const page = () => load("about.html");
  const main = () => page().querySelector("main")!;

  it("names the practice in its h1, and both towns in its title", () => {
    expect(clean(main().querySelector("h1"))).toBe("About Well Kneaded Massage LI");
    expect(clean(page().querySelector("title"))).toBe("About Well Kneaded Massage LI | Massage in Farmingdale & Wantagh");
  });

  // Typed out here on purpose, so that a slip in src/business.ts fails.
  it.each([
    "Each session is tailored to you.",
    "Once you find a therapist you like, you can ask for them each time you book.",
    "A 60-minute massage is 60 minutes on the table.",
  ])("states: %s", (fact) => {
    expect(clean(main())).toContain(fact);
  });

  it("describes the practice by its towns, a therapist you know and the full time", () => {
    expect(page().querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      "An independent massage practice in Farmingdale and Wantagh, NY. You can ask for a therapist you like. A 60-minute massage is 60 minutes on the table.",
    );
  });

  it("offers Farmingdale's booking page, then Wantagh's, then the phone", () => {
    const buttons = [...page().querySelectorAll("main > .actions a")];
    expect(buttons.map((a) => a.getAttribute("href"))).toEqual([
      ...business.locations.map((l) => l.bookingUrl),
      `tel:${business.phone.e164}`,
      `sms:${business.phone.e164}`,
    ]);
    expect(buttons.map((a) => a.classList.contains("outline"))).toEqual([false, true, true, true]);
  });

  it.each([
    ["Wantagh", "/wantagh", ["Long Island’s South Shore", "since 2020", "one room"]],
    ["Farmingdale", "/farmingdale", ["August 2024", "two rooms"]],
  ])("gives %s's own opening and rooms under its name, and links to its page", (town, href, facts) => {
    const block = [...main().querySelectorAll("h3")].find((h) => clean(h) === town)!.parentElement!;
    for (const fact of facts) expect(clean(block)).toContain(fact);
    expect([...block.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual([href]);
  });

  it("closes with one link, to the services, after the practice's goal", () => {
    const closing = main().querySelector(".closing")!;
    expect(clean(closing)).toBe("See all massage services");
    expect(closing.querySelector("a.link")?.getAttribute("href")).toBe("/services");
    expect(clean(closing.previousElementSibling)).toBe(
      "Our goal is simple: to help every client feel better, move better and live better.",
    );
  });

  it("calls its therapists licensed, and the practice independent", () => {
    const item = [...main().querySelectorAll("h3")].find((h) => clean(h) === "Licensed and independent");
    expect(clean(item?.nextElementSibling)).toBe("We are an independent practice of licensed massage therapists.");
  });

  it("shows the team in one photograph, loaded at once, with no caption", () => {
    const images = [...main().querySelectorAll("img")];
    expect(images).toHaveLength(3);
    expect(images.map((i) => i.getAttribute("loading"))).toEqual(["eager", "lazy", "lazy"]);
    expect(images[0].getAttribute("alt")).toMatch(/^The massage therapists of Well Kneaded Massage LI, in black uniforms/);
    expect(main().querySelector("figcaption, figure")).toBeNull();
  });

  it("shows the founder among the therapists, by the name and role in the facts, and nobody else", () => {
    const { givenName, familyName, role } = business.founder;
    const heading = [...main().querySelectorAll("h2")].find((h) => clean(h) === "Our therapists");
    const people = [...heading!.closest("section")!.querySelectorAll("li")];
    expect(people.map((li) => [...li.querySelectorAll(".who > *")].map(clean))).toEqual([
      [`${givenName} ${familyName}`, `Founder, ${role}`],
    ]);
    expect(people[0].querySelector("img")!.getAttribute("alt")).toContain(`${givenName} ${familyName}`);
    // Her own account of herself, as a quotation and nowhere else on the page.
    expect(clean(people[0].querySelector("blockquote"))).toBe(business.founder.statement);
    expect(clean(main()).split(business.founder.statement)).toHaveLength(2);
  });

  it("states the recognition on record, with its event, years and category from the facts", () => {
    const { event, years, category } = business.recognition;
    const line = [...main().querySelectorAll("p")].map(clean).find((p) => p.includes(event));
    expect(line).toBe(
      `${business.founder.givenName} won the ${category} category at the ${event} in ${[...years].reverse().join(", and ")}.`,
    );
  });

  it("links the event's name, in the sentence, to the organiser's page", () => {
    const { event, url } = business.recognition;
    const link = [...main().querySelectorAll("p a")].find((a) => clean(a) === event);
    expect(link?.getAttribute("href")).toBe(url);
  });

  it("shows the certificate for the latest year beside it, described by the facts", () => {
    const { event, years, category } = business.recognition;
    const section = [...main().querySelectorAll("h2")].find((h) => clean(h) === "Our therapists")!.closest("section")!;
    const images = [...section.querySelectorAll(".more img")];
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute("alt")).toBe(
      `Certificate from the ${event}: winner, ${years.at(-1)}, Wellness, ${category}.`,
    );
  });

  it("tells how the practice started: the founder's name from the facts, the year and the town", () => {
    const { givenName } = business.founder;
    const { opened } = studio("wantagh");
    const heading = [...main().querySelectorAll("h2")].find((h) => clean(h) === "How we started");
    expect(givenName).toBeTruthy();
    expect([...heading!.closest("section")!.querySelectorAll("p")].map(clean)).toEqual([
      `${givenName} started Well Kneaded Massage LI in Wantagh in ${opened}, after working as a massage therapist at high-end day spas. She wanted to practice differently: in a small studio, with clients she knows, giving each session the time and attention it deserves.`,
      "That idea still shapes the practice. Massage is our whole focus, with a full range of styles to choose from, and the time you book is yours.",
    ]);
    // Before the therapists, the founder's recognition among them, then what to expect.
    expect([...main().querySelectorAll("h2")].map(clean).slice(0, 3)).toEqual([
      "How we started",
      "Our therapists",
      "What you can expect",
    ]);
  });

  it("says nothing of the pandemic", () => {
    expect(readFileSync(join(dist, "about.html"), "utf8")).not.toMatch(/covid|pandemic/i);
  });

  it("does not say who anyone in the photograph is", () => {
    expect(main().querySelector("img")!.getAttribute("alt")).not.toContain(business.founder.givenName);
  });

  it("uses no honorific for anyone, calls nobody but the founder by a title, and compares the practice with no other", () => {
    const texts = [spaced(main()), ...[...main().querySelectorAll("img")].map((img) => img.getAttribute("alt")!)];
    expect(texts.length).toBeGreaterThan(1);
    for (const text of texts) {
      expect(text.replace(`Founder, ${business.founder.role}`, "")).not.toMatch(/\b(mr|mrs|ms|miss|mx|dr|owners?|founders?|lmt)\b/i);
      expect(text).not.toMatch(/franchise|chain|membership|competitor/i);
    }
  });

  it("is an AboutPage about the organisation, which it also describes", () => {
    const [about, organization, breadcrumb, ...rest] = jsonLd(page()) as Record<string, unknown>[];
    expect(rest).toEqual([]);
    expect(about).toEqual({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Well Kneaded Massage LI",
      url: `${origin}/about`,
      mainEntity: { "@id": `${origin}/#organization` },
    });
    expect(breadcrumb).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: business.name, item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${origin}/about` },
      ],
    });
    // The home page's node, less the pictures that this page does not show.
    const { logo, subOrganization, ...home } = jsonLd(load("index.html"))[0] as Record<string, unknown>;
    expect(logo).toBeTruthy();
    const studios = (subOrganization as Record<string, unknown>[]).map(({ image, ...rest }) => {
      expect(image).toBeTruthy();
      return rest;
    });
    const { founder, ...withoutFounder } = organization;
    expect(founder).toBeTruthy();
    expect(withoutFounder).toEqual({ ...home, subOrganization: studios });
    const keys = entriesOf(organization).map(([key]) => key);
    for (const key of ["logo", "image"]) expect(keys).not.toContain(key);
  });
});

describe("404.html", () => {
  it("is marked noindex and has no canonical", () => {
    const doc = load("404.html");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex");
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it("offers the home page, the services, both studios and the phone", () => {
    const hrefs = [...load("404.html").querySelectorAll("main a")].map((a) => a.getAttribute("href"));
    expect(hrefs.sort()).toEqual(
      [`tel:${business.phone.e164}`, path("home"), path("services"), ...business.locations.map((l) => path(l.slug))].sort(),
    );
  });
});
