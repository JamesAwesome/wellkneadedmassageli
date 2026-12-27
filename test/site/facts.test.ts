// Holds every address, phone number, booking link, hour and claim in the built
// site to the facts, one at a time. Run `pnpm build` first (`pnpm test` does).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import { describe, expect, it } from "vitest";
import { addressLine, business, servicePath, servicesAt, studio, type Location } from "../../src/business";
import { hoursLines, schedules } from "../schedules";
import { clean, dist, entriesOf, htmlFiles, jsonLd, load, origin, spaced, urlPath } from "./dist";

const { locations, phone, services } = business;
const digits = (text: string) => text.replace(/\D/g, "");
const phoneDigits = digits(phone.display);

/** The studios a text names, by display name or by town. */
const named = (text: string) => locations.filter((l) => text.includes(l.name));

/** Ten digits written as a phone number, in any of the usual ways, with or without the country code. */
const anyPhone = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
const expectOnlyOurPhone = (text: string) => {
  for (const [number] of text.matchAll(anyPhone)) expect(digits(number).replace(/^1/, ""), number).toBe(phoneDigits);
};

/** A body in which one element follows another with no space between them, as the build writes them. */
const bodyOf = (html: string) => parseHTML(`<!doctype html><html><body>${html}</body></html>`).document.body;

describe("the search for other phone numbers", () => {
  it.each([
    "<p>Call (516) 555-0100</p><p>2 rooms</p>",
    "<p>Call (516) 555-0100</p><p>Book online</p>",
    "<p>Suite 102</p><p>516-555-0100</p>",
  ])("would catch the one in %s", (html) => {
    expect(() => expectOnlyOurPhone(spaced(bodyOf(html)))).toThrow("555");
  });
});

describe.each(htmlFiles)("%s", (file) => {
  const doc = load(file);

  it("links every phone number to the business's own, and shows that number", () => {
    const links = [...doc.querySelectorAll('a[href^="tel:" i]')];
    expect(links.length).toBeGreaterThan(0);
    for (const a of links) {
      expect(a.getAttribute("href"), clean(a)).toBe(`tel:${phone.e164}`);
      expect(digits(clean(a))).toBe(phoneDigits);
    }
  });

  it("writes no other phone number, in its text or its description", () => {
    expectOnlyOurPhone(spaced(doc.body));
    for (const m of doc.querySelectorAll("meta[content]")) expectOnlyOurPhone(m.getAttribute("content")!);
  });

  it("sends every booking link to the studio it names", () => {
    for (const a of doc.querySelectorAll('a[href*="massagebook"]')) {
      expect(named(clean(a)).map((l) => l.bookingUrl), clean(a)).toEqual([a.getAttribute("href")]);
    }
  });

  it("writes every address as the facts do, under its own studio's name", () => {
    const addresses = [...doc.querySelectorAll("address")];
    expect(addresses.length).toBeGreaterThanOrEqual(locations.length); // the footer has them all
    for (const address of addresses) {
      const l = locations.find((s) => addressLine(s) === clean(address));
      expect(l, clean(address)).toBeDefined();
      // The studio's name is the heading or line just before its address.
      expect(named(clean(address.previousElementSibling))).toEqual([l]);
    }
  });
});

describe.each(locations)("$name", (l) => {
  it("words its confirmed hours the same way on its page, on its services' pages and in llms.txt", () => {
    const line = hoursLines[l.slug];
    const own = services.filter((s) => s.studios.includes(l.slug)).map((s) => `services/${s.id}.html`);
    for (const file of [`${l.slug}.html`, ...own.filter((f) => htmlFiles.includes(f))]) {
      expect([...load(file).querySelectorAll("main p")].map(clean), file).toContain(line);
    }
    const entry = readFileSync(join(dist, "llms.txt"), "utf8").split("\n").find((s) => s.startsWith(`- [${l.displayName}]`));
    expect(entry).toContain(` ${line} `);
  });
});

describe("llms.txt", () => {
  const text = readFileSync(join(dist, "llms.txt"), "utf8");
  const blocks = text.split("## Studios")[1].split("\n## ")[0].trim().split(/\n(?=- )/);

  it("has one entry for each studio", () => {
    expect(blocks).toHaveLength(locations.length);
  });

  it.each(locations.map((l, i) => ({ l, i })))("gives $l.name its own page, address, phone and booking page", ({ l, i }) => {
    const block = blocks[i];
    expect(block.startsWith(`- [${l.displayName}](${origin}/${l.slug}): ${addressLine(l)} `)).toBe(true);
    expect([...block.matchAll(anyPhone)].map(([n]) => digits(n))).toEqual([phoneDigits]);
    expect(block.match(/https:\/\/www\.massagebook\.com\S+/g)).toEqual([l.bookingUrl]);
  });

  it("states no phone number but the business's, however it is written", () => {
    expect([...text.matchAll(anyPhone)].length).toBeGreaterThan(locations.length);
    expectOnlyOurPhone(text);
  });
});

type Node = Record<string, unknown>;

describe.each(htmlFiles)("structured data in %s", (file) => {
  const doc = load(file);
  const nodes = [...jsonLd(doc), ...jsonLd(doc).flatMap(entriesOf).map(([, v]) => v)].filter(
    (v): v is Node => typeof v === "object" && v !== null && !Array.isArray(v),
  );
  const ofType = (type: string) => nodes.filter((n) => n["@type"] === type);
  const idOf = (l: Location) => `${origin}/${l.slug}#studio`;

  it("describes each studio as the facts do", () => {
    for (const node of ofType("HealthAndBeautyBusiness")) {
      const l = locations.find((s) => idOf(s) === node["@id"])!;
      expect(l, String(node["@id"])).toBeDefined();
      const facts: Node = {
        name: l.displayName,
        url: `${origin}/${l.slug}`,
        telephone: phone.e164,
        address: {
          "@type": "PostalAddress",
          streetAddress: l.streetAddress,
          addressLocality: l.locality,
          addressRegion: l.region,
          postalCode: l.postalCode,
          addressCountry: "US",
        },
        potentialAction: { "@type": "ReserveAction", target: l.bookingUrl },
      };
      // Only a studio's own page is about booking there.
      const { potentialAction, ...always } = facts;
      expect(node).toMatchObject(always);
      expect(node.potentialAction).toEqual(file === `${l.slug}.html` ? potentialAction : undefined);
    }
    const own = locations.find((l) => file === `${l.slug}.html`);
    if (own) expect(ofType("HealthAndBeautyBusiness").map((n) => n["@id"])).toEqual([idOf(own)]);
    if (file === "index.html") expect(ofType("HealthAndBeautyBusiness").map((n) => n["@id"])).toEqual(locations.map(idOf));
  });

  it("gives no opening times: both studios work by appointment", () => {
    expect(Object.values(schedules).flat().every(([, label]) => /^(Closed|By appointment)$/.test(label))).toBe(true);
    for (const node of nodes) {
      expect(node).not.toHaveProperty("openingHoursSpecification");
      expect(node).not.toHaveProperty("openingHours");
    }
  });

  it("gives each service its own name, address on the site and studios", () => {
    for (const node of ofType("Service")) {
      const s = services.find((x) => x.name === node.name)!;
      expect(s, String(node.name)).toBeDefined();
      const own = htmlFiles.includes(`services/${s.id}.html`);
      expect(node.url).toBe(origin + servicePath(s, own));
      const providers = [node.provider].flat() as Node[];
      expect(providers.map((p) => p["@id"])).toEqual(s.studios.map((slug) => idOf(studio(slug))));
      expect(node.areaServed).toEqual(s.studios.map((slug) => `${studio(slug).locality}, NY`));
      // On its own page a service describes its studios, rather than pointing to them.
      if (file.startsWith("services/")) expect(providers.map((p) => p.name)).toEqual(s.studios.map((slug) => studio(slug).displayName));
    }
    if (file === "services.html") expect(ofType("Service").map((n) => n.name)).toEqual(services.map((s) => s.name));
    if (file.startsWith("services/")) expect(ofType("Service").map((n) => n.url)).toEqual([origin + urlPath(file)]);
    const own = locations.find((l) => file === `${l.slug}.html`);
    if (own) expect(ofType("Service").map((n) => n.name)).toEqual(servicesAt(own.slug).map((s) => s.name));
  });

  it("offers a service and says nothing else of the offer", () => {
    for (const node of ofType("Offer")) expect(Object.keys(node).sort()).toEqual(["@type", "itemOffered"]);
  });

  it("says nothing that the page does not", () => {
    // Case aside: a heading has "Couples massage" where the facts have "Couples Massage".
    const text = clean(doc.body).toLowerCase();
    const visible = ["name", "description", "streetAddress", "addressLocality", "postalCode", "areaServed"];
    for (const [key, value] of nodes.flatMap(Object.entries).filter(([key]) => visible.includes(key))) {
      for (const words of [value].flat()) expect(text, key).toContain(String(words).toLowerCase());
    }
    for (const { sameAs = [] } of nodes) {
      for (const url of sameAs as string[]) expect(doc.querySelector(`a[href="${url}"]`), url).not.toBeNull();
    }
  });
});

// Claims the owner has not confirmed, or that New York's advertising rules bar:
// prices, offers, awards, superlatives, ratings and reviews.
const barred: [what: string, pattern: RegExp][] = [
  ["a currency amount", /[$€£]\s*\d|\b\d+(\.\d+)?\s*(dollars?|bucks|usd)\b/i],
  ["a percentage", /\d\s*(%|percent\b)|\bhalf[\s-](off|price)\b/i],
  ["a free offer", /\bfree\b|\bcomplimentary\b/i],
  ["a discount", /\bdiscount(s|ed)?\b/i],
  ["an award", /\baward(s|ed)?\b/i],
  ["a superlative", /\bbest\b/i],
  ["a star rating", /[★⭐]|\b(\d(\.\d)?|one|two|three|four|five)[\s-]stars?\b|\brat(ed|ings?)\b/i],
  ["reviews", /\breviews?\b/i],
];
// Two confirmed facts carry barred wording: the recognition's event name and
// the first-visit offer. Each is allowed only as the facts state it.
const claimsIn = (text: string) => {
  const rest = text.replaceAll(business.recognition.event, "").replaceAll(business.firstVisitOffer, "");
  return barred.flatMap(([what, pattern]) => (pattern.test(rest) ? [what] : []));
};

describe("claims", () => {
  const prose = join(import.meta.dirname, "../../src/content/services");

  it.each([
    ["Sessions cost $999.", "a currency amount"],
    ["Only 7 dollars", "a currency amount"],
    ["7% off", "a percentage"],
    ["Free hot stones", "a free offer"],
    ["Ask about discounts", "a discount"],
    ["Winner of an award", "an award"],
    ["The BEST massage", "a superlative"],
    ["Rated 1.0", "a star rating"],
    ["five-star care", "a star rating"],
    ["7 reviews", "reviews"],
  ])("would catch %j", (text, what) => {
    expect(claimsIn(text)).toContain(what);
  });

  it.each([
    ["<h3>Our reviews</h3><p>How do I book?</p>", "reviews"],
    ["<p>Book the best</p><p>Hours</p>", "a superlative"],
    ["<p>Our award</p><p>Hours</p>", "an award"],
    ["<p>First visit free</p><p>Hours</p>", "a free offer"],
    ["<p>Hours</p><a>Free visit</a>", "a free offer"],
  ])("would catch the one in %s", (html, what) => {
    expect(claimsIn(spaced(bodyOf(html)))).toContain(what);
  });

  it.each(readdirSync(prose))("%s makes none that is barred", (file) => {
    expect(claimsIn(readFileSync(join(prose, file), "utf8"))).toEqual([]);
  });

  it.each(htmlFiles)("%s makes none that is barred, in its text, title, metadata or labels", (file) => {
    const doc = load(file);
    const attributes = ["content", "alt", "title", "aria-label"].flatMap((name) =>
      [...doc.querySelectorAll(`[${name}]`)].map((e) => e.getAttribute(name)!),
    );
    const data = jsonLd(doc).flatMap(entriesOf).map(([, v]) => v);
    for (const text of [spaced(doc.body), clean(doc.querySelector("title")), ...attributes, ...data.map(String)]) {
      expect(claimsIn(text), text).toEqual([]);
    }
  });

  it("llms.txt makes none that is barred", () => {
    expect(claimsIn(readFileSync(join(dist, "llms.txt"), "utf8"))).toEqual([]);
  });
});

// Addresses that have been published, in llms.txt and in links others may have
// kept. One that goes needs a redirect, or its id kept on the page, not only a
// change to this list.
describe("published addresses", () => {
  it.each([
    "/",
    "/farmingdale",
    "/wantagh",
    "/about",
    "/table-talk-society",
    "/services",
    "/services/couples-massage",
    "/services/lymphatic-drainage",
    "/services#swedish",
    "/services#deep-tissue",
    "/services#hot-stone",
    "/services#lymphatic-drainage",
    "/services#prenatal",
    "/services#buccal",
    "/services#head-or-foot",
    "/services#pre-sports",
    "/services#post-sports",
    "/services#couples-massage",
  ])("%s still leads somewhere", (address) => {
    const [path, anchor] = address.split("#");
    const file = htmlFiles.find((f) => urlPath(f) === path);
    expect(file).toBeDefined();
    if (anchor) expect(load(file!).getElementById(anchor)).not.toBeNull();
  });
});
