// Holds every address, phone number, booking link, hour and claim in the built
// site to the facts, one at a time. Run `pnpm build` first (`pnpm test` does).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseHTML } from "linkedom";
import { describe, expect, it } from "vitest";
import {
  addressLine,
  business,
  servicePath,
  servicesAt,
  studio,
  type Location,
  type Service,
  type StudioSlug,
} from "../../src/business";
import { bookingIds, deepLink, differing, note, prices, type Row } from "../prices";
import { coordinates, hoursLines, schedules } from "../schedules";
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
    const allowedUrls = (slug: StudioSlug) => [
      studio(slug).bookingUrl,
      studio(slug).firstVisitDeal.url,
      ...Object.values(bookingIds[slug]).flat().map((id) => deepLink(slug, id!)),
    ];
    const own = business.locations.find((l) => urlPath(file) === `/${l.slug}`);
    for (const a of doc.querySelectorAll('a[href*="massagebook"]')) {
      // The amount in a studio page's banner is a link inside the offer's sentence: the page names the studio.
      if (own && a.matches(".offer p a")) {
        expect(a.getAttribute("href")).toBe(own.firstVisitDeal.url);
        continue;
      }
      const label = a.getAttribute("aria-label") || clean(a);
      const studios = named(label);
      expect(studios, label).toHaveLength(1);
      expect(allowedUrls(studios[0].slug), label).toContain(a.getAttribute("href"));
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

  it("gives each studio's exact booking link in How to book", () => {
    const intro = text.split("## About")[0];
    for (const l of locations) expect(intro).toContain(`- Book ${l.name} online: ${l.bookingUrl}`);
  });

  it.each(services)("gives $id every confirmed studio price and exact deep link in llms.txt", (s) => {
    const section = text.split("## Services")[1].trim().split("\n");
    const line = section.find((entry) => entry.startsWith(`- [${s.name}](`))!;
    expect(line, s.id).toBeDefined();
    const expectedUrls = s.studios.flatMap((slug) =>
      (bookingIds[slug][s.id] ?? []).map((id) => deepLink(slug, id)),
    );
    const expectedPrices = s.studios
      .flatMap((slug) => {
        const list = prices[slug][s.id];
        if (!list?.length) return [];
        const links = list.map(
          ([length, price], i) => `[${length} ${price}](${deepLink(slug, bookingIds[slug][s.id]![i])})`,
        );
        return [`Prices in ${studio(slug).locality}: ${links.join(", ")}. `];
      })
      .join("");
    expect(line.match(/https?:\/\/(?:[^\s/)@]*\.)?massagebook\.com[^\s)]*/gi) ?? []).toEqual(expectedUrls);
    if (expectedPrices) {
      expect(line).toContain(` ${expectedPrices}Offered in `);
    } else {
      expect(line).not.toMatch(/Prices in |massagebook\.com/i);
    }
  });
});

describe("MassageBook booking links", () => {
  const anyMassageBookUrl = /https?:\/\/(?:[^\s/)@]*\.)?massagebook\.com[^\s)]*/gi;

  it("carry src=external everywhere they appear, while keeping sameAs canonical", () => {
    const htmlUrls = htmlFiles.flatMap((file) =>
      [...load(file).querySelectorAll('a[href*="massagebook.com" i]')].map((a) => a.getAttribute("href")!),
    );
    const ldBookingUrls: string[] = [];
    const ldSameAsUrls: string[] = [];
    const walkLd = (value: unknown, prop?: string): void => {
      if (typeof value === "string") {
        if (!/massagebook\.com/i.test(value)) return;
        if (prop === "sameAs") ldSameAsUrls.push(value);
        else ldBookingUrls.push(value);
        return;
      }
      if (Array.isArray(value)) {
        for (const item of value) walkLd(item, prop);
      } else if (typeof value === "object" && value !== null) {
        for (const [key, nested] of Object.entries(value)) walkLd(nested, key);
      }
    };
    for (const file of htmlFiles) walkLd(jsonLd(load(file)));
    const llmsUrls = readFileSync(join(dist, "llms.txt"), "utf8").match(anyMassageBookUrl) ?? [];
    const expectedLlmsUrls = [
      ...locations.map((l) => l.firstVisitDeal.url),
      ...locations.map((l) => l.bookingUrl),
      ...locations.map((l) => l.bookingUrl),
      ...services.flatMap((s) => s.studios.flatMap((slug) => (bookingIds[slug][s.id] ?? []).map((id) => deepLink(slug, id)))),
    ];
    expect(llmsUrls).toEqual(expectedLlmsUrls);

    for (const group of [htmlUrls, ldBookingUrls, llmsUrls]) {
      expect(group.length).toBeGreaterThan(0);
      for (const href of group) {
        const url = new URL(href);
        expect(url.searchParams.get("src"), href).toBe("external");
        if (/^\/business\/\d+\/booking\//.test(url.pathname)) {
          expect(url.searchParams.get("service_id"), href).toMatch(/^\d+$/);
        }
      }
    }

    expect(ldSameAsUrls.length).toBe(locations.length);
    for (const href of ldSameAsUrls) {
      expect(new URL(href).search, href).toBe("");
    }
  });
});

/** A service's typed-out prices at these studios, in the groups a page shows them in. */
const pricesOf = (s: Service, at: readonly StudioSlug[]): { studios: readonly StudioSlug[]; rows: Row[] }[] => {
  const each = at.flatMap((slug) => (prices[slug][s.id] ? [{ studios: [slug], rows: prices[slug][s.id]! }] : []));
  return each.length > 1 && !differing.includes(s.id) ? [{ studios: at, rows: each[0].rows }] : each;
};

/** The prices an element shows: for each list, the studio named above it, if any, and its lengths and prices. */
const shownIn = (e: Element) =>
  [...e.querySelectorAll("dl")].map((dl) => ({
    label: clean(dl.previousElementSibling),
    rows: [...dl.children].map((row) => [...row.children].map(clean)),
  }));

/** Every clickable price link inside an element: its length, price, aria-label and direct MassageBook URL. */
const priceLinksIn = (e: Element) =>
  [...e.querySelectorAll(".prices a")].map((a) => {
    const row = a.closest("div")!;
    return [clean(row.querySelector("dt")), clean(a), a.getAttribute("aria-label"), a.getAttribute("href")];
  });

/** The exact clickable price links expected for a service across these studios, from test/prices.ts. */
const expectedPriceLinks = (s: Service, at: readonly StudioSlug[]) =>
  pricesOf(s, at).flatMap(({ studios, rows }) => {
    if (studios.length !== 1) return [];
    const slug = studios[0];
    return rows.map(([length, price], i) => [
      length,
      price,
      `Book ${length} ${price} ${s.name} in ${studio(slug).name} on MassageBook (opens in a new tab)`,
      deepLink(slug, bookingIds[slug][s.id]![i]),
    ]);
  });

const pricedFiles = ["farmingdale.html", "services.html", "services/lymphatic-drainage.html", "wantagh.html"];

describe("prices", () => {
  /** What a page showing both studios has: a label only where they differ. */
  const everywhere = (s: Service) =>
    pricesOf(s, s.studios).map(({ studios, rows }, _, { length }) => ({
      label: length > 1 ? studio(studios[0]).name : "",
      rows,
    }));

  it.each(locations)("on $name's page are that studio's, beside each service it offers, with exact deep links", ({ slug }) => {
    const items = [...load(`${slug}.html`).getElementById("services")!.closest("section")!.querySelectorAll("li")];
    expect(items.map((li) => [clean(li.querySelector("summary")), shownIn(li).map(({ rows }) => rows)])).toEqual(
      servicesAt(slug).map((s) => [s.name, prices[slug][s.id] ? [prices[slug][s.id]] : []]),
    );
    expect(items.map((li) => [clean(li.querySelector("summary")), priceLinksIn(li)])).toEqual(
      servicesAt(slug).map((s) => [s.name, expectedPriceLinks(s, [slug])]),
    );
  });

  it.each(services)("of $id on the services page are the facts', with exact deep links per studio row and single-duration button", (s) => {
    const section = load("services.html").getElementById(s.id)!.closest("section")!;
    expect(shownIn(section)).toEqual(everywhere(s));
    expect(priceLinksIn(section)).toEqual(expectedPriceLinks(s, s.studios));
    const actionHrefs = [...section.querySelectorAll('.actions a[href*="massagebook.com"]')].map((a) =>
      a.getAttribute("href"),
    );
    const expectedActions =
      s.booking === "phone"
        ? []
        : s.studios.map((slug) => {
            const ids = bookingIds[slug][s.id];
            return ids?.length === 1 ? deepLink(slug, ids[0]) : studio(slug).bookingUrl;
          });
    expect(actionHrefs).toEqual(expectedActions);
  });

  it.each(services.filter((s) => htmlFiles.includes(`services/${s.id}.html`)))("of $id on its own page are the facts'", (s) => {
    const main = load(`services/${s.id}.html`).querySelector("main")!;
    expect(shownIn(main).map(({ rows }) => rows)).toEqual(everywhere(s).map(({ rows }) => rows));
    expect(priceLinksIn(main)).toEqual(expectedPriceLinks(s, s.studios));
  });

  it("are on these pages alone, each of which says once how recent they are", () => {
    expect(htmlFiles.filter((f) => load(f).querySelector("dl")).sort()).toEqual(pricedFiles);
    for (const file of htmlFiles) {
      expect(clean(load(file).body).split(note), file).toHaveLength(pricedFiles.includes(file) ? 2 : 1);
    }
  });

  it("come after the first booking button", () => {
    for (const file of pricedFiles) {
      const all = [...load(file).querySelectorAll("main a.button, main dl")];
      expect(all[0].tagName, file).toBe("A");
    }
  });
});

it("marks up hours on the studios' pages and their services' own, and there alone", () => {
  const marked = htmlFiles.filter((f) => jsonLd(load(f)).flatMap(entriesOf).some(([key]) => key === "openingHoursSpecification"));
  expect(marked.sort()).toEqual([
    "farmingdale.html",
    "services/couples-massage.html",
    "services/lymphatic-drainage.html",
    "wantagh.html",
  ]);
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
      const canonicalListing = new URL(l.bookingUrl);
      canonicalListing.search = "";
      expect(node).toMatchObject(always);
      expect(node.potentialAction).toEqual(file === `${l.slug}.html` ? potentialAction : undefined);
      expect(node.sameAs).toEqual(file === `${l.slug}.html` ? [canonicalListing.href] : undefined);
    }
    const own = locations.find((l) => file === `${l.slug}.html`);
    if (own) expect(ofType("HealthAndBeautyBusiness").map((n) => n["@id"])).toEqual([idOf(own)]);
    if (file === "index.html") expect(ofType("HealthAndBeautyBusiness").map((n) => n["@id"])).toEqual(locations.map(idOf));
  });

  it("gives a studio's appointment windows, as its line of hours does, where the page shows that line and nowhere else", () => {
    const shown = [...doc.querySelectorAll("main p")].map(clean);
    for (const node of ofType("HealthAndBeautyBusiness")) {
      const { slug } = locations.find((s) => idOf(s) === node["@id"])!;
      const spec = node.openingHoursSpecification as { dayOfWeek: string[]; opens: string; closes: string }[] | undefined;
      expect(spec !== undefined, slug).toBe(shown.includes(hoursLines[slug]));
      if (!spec) continue;
      const windows = spec.flatMap(({ dayOfWeek, opens, closes }) => dayOfWeek.map((day) => [day, opens, closes]));
      const open = schedules[slug].flatMap(([day, , opens, closes]) => (opens ? [[`https://schema.org/${day}`, opens, closes]] : []));
      expect(windows).toEqual(open);
    }
    const holders = nodes.filter((n) => "openingHoursSpecification" in n).map((n) => n["@type"]);
    expect(holders.every((type) => type === "HealthAndBeautyBusiness")).toBe(true);
    for (const node of nodes) expect(node).not.toHaveProperty("openingHours");
  });

  // No page's text has coordinates: they stand for the address, which it does have.
  it("puts each studio it describes on the map, and nothing else", () => {
    for (const node of nodes.filter((n) => "geo" in n || n["@type"] === "HealthAndBeautyBusiness")) {
      const { slug } = locations.find((s) => idOf(s) === node["@id"])!;
      expect(node.geo).toEqual({ "@type": "GeoCoordinates", ...coordinates[slug] });
    }
  });

  it("gives each service its own name, address on the site and studios", () => {
    for (const node of ofType("Service")) {
      const s = services.find((x) => x.name === node.name)!;
      expect(s, String(node.name)).toBeDefined();
      const own = htmlFiles.includes(`services/${s.id}.html`);
      expect(node.url).toBe(origin + servicePath(s, own));
      const providers = [node.provider].flat() as Node[];
      // A studio's own page shows the service there only, and says no more than that.
      const here = locations.find((l) => file === `${l.slug}.html`);
      const shown = here ? [here.slug] : s.studios;
      expect(providers.map((p) => p["@id"])).toEqual(shown.map((slug) => idOf(studio(slug))));
      expect(node.areaServed).toEqual(shown.map((slug) => `${studio(slug).locality}, NY`));
      // On its own page a service describes its studios, rather than pointing to them.
      if (file.startsWith("services/")) expect(providers.map((p) => p.name)).toEqual(s.studios.map((slug) => studio(slug).displayName));
    }
    if (file === "services.html") expect(ofType("Service").map((n) => n.name)).toEqual(services.map((s) => s.name));
    if (file.startsWith("services/")) expect(ofType("Service").map((n) => n.url)).toEqual([origin + urlPath(file)]);
    const own = locations.find((l) => file === `${l.slug}.html`);
    if (own) expect(ofType("Service").map((n) => n.name)).toEqual(servicesAt(own.slug).map((s) => s.name));
  });

  it("offers a service, or a session at a price with its direct booking link, and says nothing else of the offer", () => {
    for (const node of ofType("Offer")) {
      const keys =
        "itemOffered" in node ? ["@type", "itemOffered"] : ["@type", "name", "offeredBy", "price", "priceCurrency", "url"];
      expect(Object.keys(node).sort()).toEqual(keys);
    }
  });

  it("prices each service as the page shows it, in dollars, with each studio's direct booking URL", () => {
    const own = locations.find((l) => file === `${l.slug}.html`);
    for (const node of ofType("Service")) {
      const s = services.find((x) => x.name === node.name)!;
      const offers = (node.offers ?? []) as Node[];
      for (const offer of offers) expect(offer.priceCurrency).toBe("USD");
      const given = offers.map((o) => [(o.offeredBy as Node[]).map((by) => by["@id"]), o.name, `$${o.price}`, o.url]);
      const at = own ? [own.slug] : s.studios;
      const expected = at.flatMap((slug) =>
        (prices[slug][s.id] ?? []).map((row, i) => [
          [idOf(studio(slug))],
          ...row,
          deepLink(slug, bookingIds[slug][s.id]![i]),
        ]),
      );
      expect(given, s.id).toEqual(expected);
    }
  });

  it("says nothing that the page does not", () => {
    // Case aside: a heading has "Couples massage" where the facts have "Couples Massage".
    const text = clean(doc.body).toLowerCase();
    const visible = ["name", "description", "streetAddress", "addressLocality", "postalCode", "areaServed"];
    for (const [key, value] of nodes.flatMap(Object.entries).filter(([key]) => visible.includes(key))) {
      for (const words of [value].flat()) expect(text, key).toContain(String(words).toLowerCase());
    }
    const sameProfile = (href: string, target: string) => {
      if (href === target) return true;
      if (!URL.canParse(href) || !URL.canParse(target)) return false;
      const a = new URL(href);
      const b = new URL(target);
      return a.origin === b.origin && a.pathname === b.pathname && b.search === "" && a.search === "?src=external";
    };
    const pageHrefs = [...doc.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!);
    for (const { sameAs = [] } of nodes) {
      for (const url of sameAs as string[]) expect(pageHrefs.some((href) => sameProfile(href, url)), url).toBe(true);
    }
  });
});

// Claims the owner has not confirmed, or that New York's advertising rules bar:
// offers, awards, superlatives, ratings and reviews. A price is confirmed only
// for its length, service and studio, so it is barred everywhere else.
const barred: [what: string, pattern: RegExp][] = [
  ["a currency amount", /[$€£]\s*\d|\b\d+(\.\d+)?\s*(dollars?|bucks|usd)\b/i],
  ["a percentage", /\d\s*(%|percent\b)|\bhalf[\s-](off|price)\b/i],
  // "Feel free to" is an invitation, not an offer.
  ["a free offer", /(?<!\bfeel )\bfree\b|\bcomplimentary\b/i],
  ["a discount", /\bdiscount(s|ed)?\b/i],
  ["an award", /\baward(s|ed)?\b/i],
  ["a superlative", /\bbest\b/i],
  ["a star rating", /[★⭐]|\b(\d(\.\d)?|one|two|three|four|five)[\s-]stars?\b|\brat(ed|ings?)\b/i],
  ["reviews", /\breviews?\b/i],
];
// Two confirmed facts carry barred wording: the recognition's event name and
// the first-visit offer. Each is allowed only as the facts state it. A price is
// allowed only straight after its length, whole, and where the caller expects it.
const claimsIn = (text: string, allowed: readonly Row[] = []) => {
  let rest = text.replaceAll(business.recognition.event, "").replaceAll(business.firstVisitOffer, "");
  for (const [length, price] of allowed) {
    rest = rest.replace(new RegExp(`(?<![\\d.,])${length} \\${price}(?![.,]?\\d)`, "g"), "");
  }
  return barred.flatMap(([what, pattern]) => (pattern.test(rest) ? [what] : []));
};

/** The prices a page may state: its studio's, its service's, or on the services page all of them. */
const allowedIn = (file: string): Row[] => {
  const at = locations.filter((l) => file === `${l.slug}.html`);
  if (at.length > 0) return at.flatMap((l) => Object.values(prices[l.slug]).flat());
  return services
    .filter((s) => file === "services.html" || file === `services/${s.id}.html`)
    .flatMap((s) => pricesOf(s, s.studios).flatMap(({ rows }) => rows));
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
    ["60 min $999", "a price that is not in the facts"],
    ["60 min $1400", "a longer number that starts with a price"],
    ["60 min $140.50", "a price with cents"],
    ["160 min $140", "a longer number that ends with a length"],
    ["Sessions from $140", "a price with no length"],
    ["30 min $140", "another length's price"],
    ["30 min $95", "the other studio's price"],
    ["60 min $140, was $180", "a second amount beside a price"],
  ])("would catch %j on Wantagh's page: %s", (text) => {
    expect(claimsIn(text, allowedIn("wantagh.html"))).toContain("a currency amount");
  });

  it("does not take an invitation for a free offer", () => {
    expect(claimsIn("Feel free to make an appointment.")).toEqual([]);
    expect(claimsIn("Feel free: the first visit is free.")).toEqual(["a free offer"]);
  });

  it("allows a price only on the pages it is confirmed for", () => {
    expect(claimsIn("30 min $95", allowedIn("farmingdale.html"))).toEqual([]);
    expect(claimsIn("60 min $140, 80 min $170.", allowedIn("wantagh.html"))).toEqual([]);
    expect(htmlFiles.filter((f) => allowedIn(f).length > 0).sort()).toEqual(pricedFiles);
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
    const attributes = ["content", "alt", "title"].flatMap((name) =>
      [...doc.querySelectorAll(`[${name}]`)].map((e) => e.getAttribute(name)!),
    );
    const ariaLabels = [...doc.querySelectorAll("[aria-label]")].map((e) => e.getAttribute("aria-label")!);
    const data = jsonLd(doc).flatMap(entriesOf).map(([, v]) => v);
    expect(claimsIn(spaced(doc.body), allowedIn(file))).toEqual([]);
    for (const label of ariaLabels) {
      expect(claimsIn(label, allowedIn(file)), label).toEqual([]);
    }
    for (const text of [clean(doc.querySelector("title")), ...attributes, ...data.map(String)]) {
      expect(claimsIn(text), text).toEqual([]);
    }
  });

  it("llms.txt makes none that is barred", () => {
    const everyPrice = Object.values(prices).flatMap((at) => Object.values(at).flat());
    expect(claimsIn(readFileSync(join(dist, "llms.txt"), "utf8"), everyPrice)).toEqual([]);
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
    "/services#sports",
    "/services#couples-massage",
  ])("%s still leads somewhere", (address) => {
    const [path, anchor] = address.split("#");
    const file = htmlFiles.find((f) => urlPath(f) === path);
    expect(file).toBeDefined();
    if (anchor) expect(load(file!).getElementById(anchor)).not.toBeNull();
  });
});
