import { describe, expect, it } from "vitest";
import {
  addressLine,
  business,
  canonicalUrl,
  couplesByPhone,
  DAYS,
  fullHours,
  path,
  priceBookingUrl,
  priceGroups,
  priceProblems,
  serviceBookingUrl,
  servicePath,
  servicesAt,
  servicesMissingAt,
  servicesOnlyAt,
  studio,
  type Location,
  type Prices,
  type Service,
} from "../../src/business";
import { dayName, hoursRows, priceLabels } from "../../src/words";
import { bookingIds, businessIds, deepLink, differing, prices } from "../prices";
import { coordinates, schedules } from "../schedules";

describe("canonicalUrl", () => {
  it("gives the https apex with a slash for the home page", () => {
    expect(canonicalUrl("/")).toBe("https://wellkneadedmassageli.com/");
  });

  it("gives inner pages no trailing slash", () => {
    expect(canonicalUrl("/about")).toBe("https://wellkneadedmassageli.com/about");
    expect(canonicalUrl("/about/")).toBe("https://wellkneadedmassageli.com/about");
  });

  it("drops the file name Astro reports for a built page", () => {
    expect(canonicalUrl("/index.html")).toBe("https://wellkneadedmassageli.com/");
    expect(canonicalUrl("/about.html")).toBe("https://wellkneadedmassageli.com/about");
    expect(canonicalUrl("/services/index.html")).toBe("https://wellkneadedmassageli.com/services");
  });

  it("refuses a path that is not rooted", () => {
    expect(() => canonicalUrl("about")).toThrow();
  });
});

// These values are typed out again here on purpose, from the facts register
// (private/research/business-facts.md), so a slip in src/business.ts fails.
describe("business facts", () => {
  it("has the phone number in both forms", () => {
    expect(business.phone).toEqual({ display: "(516) 749-8219", e164: "+15167498219", acceptsText: true });
  });

  it("takes texts at that number, and prefers online booking", () => {
    expect(business.phone.acceptsText).toBe(true);
    expect(business.preferredBooking).toBe("online");
  });

  it("sends each location to its own MassageBook listing with external attribution", () => {
    const booking = Object.fromEntries(business.locations.map((l) => [l.slug, l.bookingUrl]));
    expect(booking).toEqual({
      farmingdale: "https://www.massagebook.com/therapists/well-kneaded-massage-li?src=external",
      wantagh: "https://www.massagebook.com/therapists/WellKneadedMassageLI?src=external",
    });
  });

  // MassageBook's other listing addresses forward by script, which traps the browser's Back button.
  it("links to the listing itself, not an address that forwards to it", () => {
    for (const l of business.locations) expect(new URL(l.bookingUrl).pathname).toMatch(/^\/therapists\/[^/]+$/);
  });

  it("sends each location's first-visit offer to its own MassageBook deal page", () => {
    const deals = Object.fromEntries(business.locations.map((l) => [l.slug, l.firstVisitDeal.url]));
    expect(deals).toEqual({
      farmingdale:
        "https://www.massagebook.com/well-kneaded-massage-li/massage/deals/20-Off-First-Time-Clients/212021?ncf_source=friendly_url&src=external",
      wantagh:
        "https://www.massagebook.com/WellKneadedMassageLI/massage/deals/20-Off-First-Time-Client/212017?ncf_source=friendly_url&src=external",
    });
  });

  it("has each location's town and ZIP", () => {
    const where = Object.fromEntries(business.locations.map((l) => [l.slug, `${l.locality} ${l.postalCode}`]));
    expect(where).toEqual({ farmingdale: "Farmingdale 11735", wantagh: "Wantagh 11793" });
  });

  it("puts both locations in the United States, and leaves that out of the written address", () => {
    for (const l of business.locations) {
      expect(l.country).toBe("US");
      expect(addressLine(l)).not.toContain("US");
    }
  });

  it("calls the practitioners licensed massage therapists", () => {
    expect(business.practitioners).toBe("licensed massage therapists");
  });

  it("is an independent practice", () => {
    expect(business.ownership).toBe("independent");
  });

  it("says what a client gets: a tailored session, a therapist you know and the full time", () => {
    expect(business.practice).toEqual({
      tailored: "Each session is tailored to you.",
      requestTherapist: "Once you find a therapist you like, you can ask for them each time you book.",
      requestTherapistShort: "You can ask for a therapist you like.",
      timeOnTable: "A 60-minute massage is 60 minutes on the table.",
    });
  });

  it("has the founder's name and role", () => {
    expect(business.founder).toEqual({
      givenName: expect.stringMatching(/^[A-Z][a-z]+$/),
      familyName: expect.stringMatching(/^[A-Z][a-z]+$/),
      statement: expect.stringMatching(/^Using my hands .* for any information\.$/),
      role: "licensed massage therapist",
    });
  });

  it("gives an area served for Wantagh only", () => {
    expect(studio("wantagh").areaServed).toBe("Long Island’s South Shore");
    expect(studio("farmingdale").areaServed).toBeUndefined();
  });
});

describe("addressLine", () => {
  it("writes each studio's address on one line, as on its listing", () => {
    expect(business.locations.map(addressLine)).toEqual([
      "337 Main Street, Suites 403 + 404, Farmingdale, NY 11735",
      "3001 Merrick Road, Suite 102, Wantagh, NY 11793",
    ]);
  });
});

describe("services and hours", () => {
  it("lists ten services, each offered somewhere and booked one way", () => {
    expect(business.services).toHaveLength(10);
    for (const s of business.services) {
      expect(s.studios.length).toBeGreaterThan(0);
      expect(["online", "phone"]).toContain(s.booking);
    }
  });

  it("offers couples massage at Farmingdale only, by phone", () => {
    const c = business.services.find((s) => s.id === "couples-massage")!;
    expect(c.studios).toEqual(["farmingdale"]);
    expect(c.booking).toBe("phone");
    expect(couplesByPhone("farmingdale")).toBe(c);
    expect(couplesByPhone("wantagh")).toBeUndefined();
  });

  it("has a partition between Farmingdale's two rooms, and none at Wantagh", () => {
    expect(studio("farmingdale")).toMatchObject({ rooms: 2, partition: true });
    expect(studio("wantagh").partition).toBeUndefined();
  });

  it("offers the two sports services at Farmingdale only", () => {
    expect(servicesAt("wantagh").map((s) => s.id)).not.toContain("pre-sports");
    expect(servicesAt("farmingdale").map((s) => s.id)).toEqual(expect.arrayContaining(["pre-sports", "sports"]));
  });

  it("lists what one studio offers and the other does not", () => {
    expect(servicesOnlyAt("farmingdale").map((s) => s.id)).toEqual(["pre-sports", "sports", "couples-massage"]);
    expect(servicesOnlyAt("wantagh")).toEqual([]);
    expect(servicesMissingAt("wantagh", "farmingdale")).toEqual(servicesOnlyAt("farmingdale"));
    expect(servicesMissingAt("farmingdale", "wantagh")).toEqual([]);
  });

  it("says who lymphatic drainage and prenatal massage are not for", () => {
    for (const id of ["lymphatic-drainage", "prenatal"] as const)
      expect(business.services.find((s) => s.id === id)!.restriction).toBeTruthy();
  });

  it("names who should call first in the words of the restriction", () => {
    const callFirst = business.services.filter((s) => s.callFirst);
    expect(callFirst.map((s) => s.id)).toEqual(["lymphatic-drainage"]);
    for (const s of callFirst) expect(s.restriction).toContain(s.callFirst);
  });

  it.each(business.locations)("has the confirmed week for $name, all seven days", (l) => {
    const week = schedules[l.slug];
    expect(week.map(([day]) => day)).toEqual(DAYS.map(dayName));
    expect(DAYS.map((day) => l.hours?.[day])).toEqual(
      week.map(([, , opens, closes]) => (opens ? { opens, closes, byAppointment: true } : "closed")),
    );
    expect(hoursRows(l)!.map(({ day, label }) => [day, label])).toEqual(week.map(([day, label]) => [day, label]));
  });

  it.each(business.locations)("has the confirmed coordinates for $name", (l) => {
    expect(l.coordinates).toEqual(coordinates[l.slug]);
  });

  // The site offers bookings at every studio it lists, so one that never opens should not be listed.
  it.each(business.locations)("lists $name only while it opens on some day", (l) => {
    if (l.hours) expect(DAYS.some((day) => l.hours![day] !== "closed")).toBe(true);
  });

  it("gives full hours only when all seven days are known", () => {
    expect(fullHours(studio("farmingdale"))!.monday).toBe("closed");
    expect(fullHours(studio("wantagh"))!.thursday).toBe("closed");
    const partial = { ...studio("wantagh"), hours: { monday: "by-appointment" as const } };
    expect(fullHours(partial)).toBeUndefined();
    expect(fullHours({ ...studio("wantagh"), hours: undefined })).toBeUndefined();
  });

  it("builds service links with no trailing slash", () => {
    const s = business.services[0];
    expect(servicePath(s, true)).toBe(`/services/${s.id}`);
    expect(servicePath(s, false)).toBe(`/services#${s.id}`);
  });

  it("builds page links with no trailing slash", () => {
    expect(path("home")).toBe("/");
    expect(path("farmingdale")).toBe("/farmingdale");
    expect(path("about")).toBe("/about");
    expect(path("services")).toBe("/services");
  });
});

describe("prices", () => {
  it.each(business.locations)("are the confirmed ones for every service at $name", ({ slug }) => {
    const shown = servicesAt(slug).flatMap((s: Service) => {
      const list = s.prices?.[slug];
      return list ? [[s.id, list.map(priceLabels).map(({ length, price }) => [length, price])]] : [];
    });
    expect(Object.fromEntries(shown)).toEqual(prices[slug]);
  });

  it.each(business.locations)("has the confirmed MassageBook service_ids for $name", ({ slug, massageBookId }) => {
    expect(massageBookId).toBe(businessIds[slug]);
    const ids = servicesAt(slug).flatMap((s: Service) => {
      const list = s.prices?.[slug];
      return list ? [[s.id, list.map(([, , id]) => id)]] : [];
    });
    expect(Object.fromEntries(ids)).toEqual(bookingIds[slug]);
  });

  it("builds direct MassageBook links per length and for single-duration services", () => {
    const swedish = business.services.find((s) => s.id === "swedish")!;
    const buccal = business.services.find((s) => s.id === "buccal")!;
    const direct = priceBookingUrl("farmingdale", swedish.prices!.farmingdale![1])!;
    expect(direct).toBe(deepLink("farmingdale", 1569322));
    expect(new URL(direct).searchParams.get("src")).toBe("external");
    expect(priceBookingUrl("wantagh", [60, 140])).toBeUndefined();
    expect(serviceBookingUrl(swedish, "farmingdale")).toBe(studio("farmingdale").bookingUrl);
    expect(serviceBookingUrl(buccal, "farmingdale")).toBe(deepLink("farmingdale", 1569378));
    expect(serviceBookingUrl(buccal, "wantagh")).toBe(deepLink("wantagh", 1558416));
  });

  it("are well formed for every service, and missing for couples massage alone", () => {
    expect(business.services.flatMap(priceProblems)).toEqual([]);
    expect(business.services.filter((s) => !s.prices).map((s) => s.id)).toEqual(["couples-massage"]);
  });

  const hotStone = business.services.find((s) => s.id === "hot-stone")!;
  const good: Prices = { farmingdale: [[60, 1]], wantagh: [[60, 1]] };

  it.each<[string, Prices, RegExp]>([
    ["a studio with no list", { farmingdale: [[60, 1]] }, /no prices for wantagh/],
    ["an empty list", { ...good, wantagh: [] }, /no prices for wantagh/],
    ["a length given twice", { ...good, wantagh: [[60, 1], [60, 2]] }, /malformed.*wantagh/],
    ["lengths out of order", { ...good, wantagh: [[80, 2], [60, 1]] }, /malformed.*wantagh/],
    ["a price of nothing", { ...good, wantagh: [[60, 0]] }, /malformed.*wantagh/],
    ["a price that is not a number", { ...good, wantagh: [[60, NaN]] }, /malformed.*wantagh/],
    ["a length in part minutes", { ...good, wantagh: [[60.5, 1]] }, /malformed.*wantagh/],
    ["a non-integer booking id", { ...good, wantagh: [[60, 1, 1.5]] }, /malformed.*wantagh/],
    ["a zero booking id", { ...good, wantagh: [[60, 1, 0]] }, /malformed.*wantagh/],
  ])("are refused with %s", (_, list, problem) => {
    expect(priceProblems({ ...hotStone, prices: good })).toEqual([]);
    expect(priceProblems({ ...hotStone, prices: list }).join()).toMatch(problem);
  });

  it("are refused for a studio that does not offer the service", () => {
    expect(priceProblems({ ...hotStone, studios: ["farmingdale"], prices: good }).join()).toMatch(/wantagh.*not offer/);
  });

  it("come in one group where the studios agree, and one for each where they do not", () => {
    for (const s of business.services.filter((s) => s.prices && s.studios.length > 1)) {
      const expected = differing.includes(s.id) ? s.studios.map((slug) => [slug]) : [s.studios];
      expect(priceGroups(s, s.studios).map((g) => g.studios), s.id).toEqual(expected);
    }
    expect(priceGroups(hotStone, ["wantagh"])).toEqual([{ studios: ["wantagh"], prices: hotStone.prices!.wantagh }]);
    expect(priceGroups(business.services.find((s) => s.id === "couples-massage")!, ["farmingdale"])).toEqual([]);
  });
});

describe("what is near a studio", () => {
  it("is in the studio's own town, as the sentences about it say", () => {
    const places = business.locations.flatMap((l: Location) => (l.nearby ?? []).map((place) => ({ l, place })));
    expect(places.map(({ place }) => place.name)).toEqual(["Bethpage State Park"]);
    for (const { l, place } of places) expect(place.locality).toBe(l.locality);
  });
});
