/* eslint-disable @typescript-eslint/no-explicit-any -- the builders return plain objects, read freely here */
import { describe, expect, it } from "vitest";
import { business, priceBookingUrl, servicesAt, studio, type Location, type ServiceId, type StudioSlug } from "../../src/business";
import { joinServices, type ServiceEntry } from "../../src/services";
import {
  aboutPageLd,
  breadcrumbLd,
  ORG_ID,
  openingHoursLd,
  organizationLd,
  serviceLd,
  servicesListLd,
  studioId,
  studioLd,
} from "../../src/structured-data";

const ownPages: readonly ServiceId[] = ["lymphatic-drainage", "couples-massage"];

function joinedFixture(id: ServiceId): ServiceEntry {
  const prose = business.services.map((s) => ({
    id: s.id,
    title: "t".repeat(20),
    description: "d".repeat(60),
    summary: `Summary of ${s.id}.`,
    ownPage: ownPages.includes(s.id),
  }));
  const found = joinServices(business.services, prose).find((s) => s.id === id);
  if (!found) throw new Error(`no service: ${id}`);
  return found;
}

const at = (slug: StudioSlug) => servicesAt(slug).map((s) => joinedFixture(s.id));

const farmingdaleNode = {
  "@type": "HealthAndBeautyBusiness",
  "@id": "https://wellkneadedmassageli.com/farmingdale#studio",
  name: "Well Kneaded Massage Farmingdale",
  url: "https://wellkneadedmassageli.com/farmingdale",
  address: {
    "@type": "PostalAddress",
    streetAddress: "337 Main Street, Suites 403 + 404",
    addressLocality: "Farmingdale",
    addressRegion: "NY",
    postalCode: "11735",
    addressCountry: "US",
  },
  geo: { "@type": "GeoCoordinates", latitude: 40.731319, longitude: -73.445288 },
  telephone: "+15167498219",
};

const wantaghNode = {
  "@type": "HealthAndBeautyBusiness",
  "@id": "https://wellkneadedmassageli.com/wantagh#studio",
  name: "Well Kneaded Massage Wantagh",
  url: "https://wellkneadedmassageli.com/wantagh",
  address: {
    "@type": "PostalAddress",
    streetAddress: "3001 Merrick Road, Suite 102",
    addressLocality: "Wantagh",
    addressRegion: "NY",
    postalCode: "11793",
    addressCountry: "US",
  },
  geo: { "@type": "GeoCoordinates", latitude: 40.6639649, longitude: -73.5156 },
  telephone: "+15167498219",
};

const days = (...names: string[]) => names.map((name) => `https://schema.org/${name}`);
const entry = (dayOfWeek: string[], opens: string, closes: string) => ({
  "@type": "OpeningHoursSpecification",
  dayOfWeek,
  opens,
  closes,
});
const farmingdaleHours = [entry(days("Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"), "09:00", "19:00")];
const wantaghHours = [
  entry(days("Monday"), "10:00", "13:30"),
  entry(days("Tuesday"), "10:00", "14:00"),
  entry(days("Wednesday"), "10:00", "18:00"),
  entry(days("Friday", "Saturday", "Sunday"), "09:00", "19:00"),
];

describe("organizationLd", () => {
  it("names the practice, its phone and its social profiles", () => {
    expect(ORG_ID).toBe("https://wellkneadedmassageli.com/#organization");
    expect(organizationLd()).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Well Kneaded Massage LI",
      url: "https://wellkneadedmassageli.com/",
      logo: "https://wellkneadedmassageli.com/logo.jpg",
      telephone: "+15167498219",
      sameAs: ["https://facebook.com/108946857553568", "https://instagram.com/well.kneaded.massage.li"],
      subOrganization: [
        { ...farmingdaleNode, image: "https://wellkneadedmassageli.com/studio-farmingdale.jpg" },
        { ...wantaghNode, image: "https://wellkneadedmassageli.com/studio-wantagh.jpg" },
      ],
    });
  });
});

describe("organizationLd with the founder", () => {
  it("adds the founder's name, role and organisation link", () => {
    expect(organizationLd({ founder: true })).toEqual({
      ...organizationLd(),
      founder: {
        "@type": "Person",
        name: `${business.founder.givenName} ${business.founder.familyName}`,
        givenName: business.founder.givenName,
        familyName: business.founder.familyName,
        jobTitle: `Founder, ${business.founder.role}`,
        worksFor: { "@id": ORG_ID },
      },
    });
  });
});

describe("organizationLd without pictures", () => {
  it("leaves out the logo and the studios' photographs, and nothing else", () => {
    const { logo, ...rest } = organizationLd() as any;
    expect(logo).toBeTruthy();
    expect(organizationLd({ pictures: false })).toEqual({ ...rest, subOrganization: [farmingdaleNode, wantaghNode] });
  });
});

describe("aboutPageLd", () => {
  it("points at the organisation by its id, and describes nothing itself", () => {
    expect(aboutPageLd()).toEqual({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Well Kneaded Massage LI",
      url: "https://wellkneadedmassageli.com/about",
      mainEntity: { "@id": ORG_ID },
    });
  });
});

describe("breadcrumbLd", () => {
  it("starts from the home page and numbers each step in order", () => {
    expect(
      breadcrumbLd([
        { name: "Services", path: "/services" },
        { name: "Couples Massage", path: "/services/couples-massage" },
      ]),
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Well Kneaded Massage LI", item: "https://wellkneadedmassageli.com/" },
        { "@type": "ListItem", position: 2, name: "Services", item: "https://wellkneadedmassageli.com/services" },
        {
          "@type": "ListItem",
          position: 3,
          name: "Couples Massage",
          item: "https://wellkneadedmassageli.com/services/couples-massage",
        },
      ],
    });
  });
});

describe("studioLd", () => {
  it("marks each studio up as its own business under the organisation", () => {
    const f = studioLd("farmingdale", at("farmingdale")) as any;
    expect(f["@type"]).toBe("HealthAndBeautyBusiness");
    expect(f.name).toBe("Well Kneaded Massage Farmingdale");
    expect(f.parentOrganization["@id"]).toBe(ORG_ID);
    expect(f.address.postalCode).toBe("11735");
    expect(f.telephone).toBe("+15167498219");
    expect(f.url).toBe("https://wellkneadedmassageli.com/farmingdale");
  });

  it("gives a studio its id, postal address and booking action", () => {
    expect(studioLd("wantagh", at("wantagh"))).toMatchObject({
      "@context": "https://schema.org",
      "@id": "https://wellkneadedmassageli.com/wantagh#studio",
      address: {
        "@type": "PostalAddress",
        streetAddress: "3001 Merrick Road, Suite 102",
        addressLocality: "Wantagh",
        addressRegion: "NY",
        postalCode: "11793",
        addressCountry: "US",
      },
      potentialAction: {
        "@type": "ReserveAction",
        target: "https://www.massagebook.com/therapists/WellKneadedMassageLI?src=external",
      },
    });
    expect(studioId("wantagh")).toBe("https://wellkneadedmassageli.com/wantagh#studio");
  });

  it("gives a studio its photograph, at an address that outlives a build", () => {
    expect(studioLd("wantagh", [])).toMatchObject({ image: "https://wellkneadedmassageli.com/studio-wantagh.jpg" });
  });

  it("links each studio to its own booking listing in sameAs", () => {
    expect(studioLd("farmingdale", [])).toMatchObject({
      sameAs: ["https://www.massagebook.com/therapists/well-kneaded-massage-li"],
    });
    expect(studioLd("wantagh", [])).toMatchObject({
      sameAs: ["https://www.massagebook.com/therapists/WellKneadedMassageLI"],
    });
  });

  it("lists the studio's services, each as its own entry says, but for the prices and the other studio", () => {
    const { hasOfferCatalog } = studioLd("wantagh", at("wantagh")) as any;
    expect(hasOfferCatalog["@type"]).toBe("OfferCatalog");
    expect(hasOfferCatalog.name).toBe("Massage services in Wantagh");
    const services = (servicesListLd(at("wantagh")) as any).itemListElement.map((e: any) => e.item);
    expect(services).toHaveLength(7);
    // The page speaks for this studio alone: its prices, and no other as provider or area.
    const here = { areaServed: ["Wantagh, NY"], provider: [{ "@id": "https://wellkneadedmassageli.com/wantagh#studio" }] };
    const withoutOffers = ({ offers, ...rest }: any) => (expect(offers).not.toEqual([]), rest);
    expect(hasOfferCatalog.itemListElement.map((o: any) => ({ ...o, itemOffered: withoutOffers(o.itemOffered) }))).toEqual(
      services.map((s: any) => ({ "@type": "Offer", itemOffered: { ...withoutOffers(s), ...here } })),
    );
  });

  it("gives this studio's prices for a service, and not the other's", () => {
    const { hasOfferCatalog } = studioLd("wantagh", at("wantagh")) as any;
    const hotStone = hasOfferCatalog.itemListElement.find((o: any) => o.itemOffered.name === "Hot Stone Massage");
    const offeredBy = [{ "@id": "https://wellkneadedmassageli.com/wantagh#studio" }];
    expect(hotStone.itemOffered.offers).toEqual([
      {
        "@type": "Offer",
        name: "60 min",
        price: 145,
        priceCurrency: "USD",
        url: "https://www.massagebook.com/business/10600166/booking/?service_id=1215009&src=external",
        offeredBy,
      },
      {
        "@type": "Offer",
        name: "80 min",
        price: 175,
        priceCurrency: "USD",
        url: "https://www.massagebook.com/business/10600166/booking/?service_id=1215010&src=external",
        offeredBy,
      },
      {
        "@type": "Offer",
        name: "100 min",
        price: 205,
        priceCurrency: "USD",
        url: "https://www.massagebook.com/business/10600166/booking/?service_id=1215011&src=external",
        offeredBy,
      },
    ]);
  });

  it("gives each studio its appointment windows and its place on a map", () => {
    expect(studioLd("farmingdale", [])).toMatchObject({ ...farmingdaleNode, openingHoursSpecification: farmingdaleHours });
    expect(studioLd("wantagh", [])).toMatchObject({ ...wantaghNode, openingHoursSpecification: wantaghHours });
  });
});

describe("openingHoursLd", () => {
  const open = { opens: "09:00", closes: "17:00" };
  const week = {
    monday: open,
    tuesday: open,
    wednesday: open,
    thursday: open,
    friday: open,
    saturday: open,
    sunday: { opens: "10:00", closes: "14:00" },
  };
  const at = (hours: Location["hours"]): Location => ({ ...studio("farmingdale"), hours });

  it("gives the days with the same times one entry", () => {
    expect(openingHoursLd(at(week))).toEqual([
      entry(days("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"), "09:00", "17:00"),
      entry(days("Sunday"), "10:00", "14:00"),
    ]);
  });

  it("leaves out a closed day", () => {
    const spec = openingHoursLd(at({ ...week, sunday: "closed" })) as any[];
    expect(spec.flatMap((s) => s.dayOfWeek)).toEqual(days("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"));
  });

  it("gives nothing when an open day has no times", () => {
    expect(openingHoursLd(at({ ...week, monday: "by-appointment" }))).toBeUndefined();
  });

  it("gives nothing when a day or all hours are unknown", () => {
    expect(openingHoursLd(at({ ...week, monday: undefined }))).toBeUndefined();
    expect(openingHoursLd(at(undefined))).toBeUndefined();
  });
});

describe("serviceLd", () => {
  it("describes only the studios that offer a service, in full", () => {
    expect((serviceLd(joinedFixture("couples-massage")) as any).provider).toEqual([
      { ...farmingdaleNode, openingHoursSpecification: farmingdaleHours },
    ]);
  });

  it("describes every studio that offers a service", () => {
    expect((serviceLd(joinedFixture("swedish")) as any).provider).toEqual([
      { ...farmingdaleNode, openingHoursSpecification: farmingdaleHours },
      { ...wantaghNode, openingHoursSpecification: wantaghHours },
    ]);
  });

  it("says what a service is and which towns it is offered in", () => {
    expect(serviceLd(joinedFixture("swedish"))).toMatchObject({
      description: "Summary of swedish.",
      areaServed: ["Farmingdale, NY", "Wantagh, NY"],
    });
    expect(serviceLd(joinedFixture("couples-massage"))).toMatchObject({ areaServed: ["Farmingdale, NY"] });
  });

  it("links a service with its own page to that page", () => {
    expect(serviceLd(joinedFixture("couples-massage"))).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Couples Massage",
      url: "https://wellkneadedmassageli.com/services/couples-massage",
    });
  });

  it("links a service without a page to its place on the services page", () => {
    expect((serviceLd(joinedFixture("swedish")) as any).url).toBe("https://wellkneadedmassageli.com/services#swedish");
  });
});

describe("servicesListLd", () => {
  it("lists the services in order, each as its own entry says", () => {
    const entries = business.services.map((s) => joinedFixture(s.id));
    const ld = servicesListLd(entries) as any;
    expect(ld).toMatchObject({ "@context": "https://schema.org", "@type": "ItemList" });
    expect(ld.itemListElement.map((e: any) => e.position)).toEqual(entries.map((_, i) => i + 1));
    ld.itemListElement.forEach((e: any, i: number) => {
      expect(e["@type"]).toBe("ListItem");
      // The list names each studio by its id alone; a service's own page describes it.
      expect(e.item.provider).toEqual(entries[i].studios.map((slug) => ({ "@id": studioId(slug) })));
      expect({ ...(serviceLd(entries[i]) as any), provider: e.item.provider }).toEqual({
        "@context": "https://schema.org",
        ...e.item,
      });
      expect(e.item).not.toHaveProperty("@context"); // the list's own covers it
    });
  });
});

describe("a service's offers", () => {
  const offersOf = (id: ServiceId) => (serviceLd(joinedFixture(id)) as any).offers;

  it("emit one offer per studio with that studio's direct booking URL", () => {
    const buccal = business.services.find((s) => s.id === "buccal")!;
    expect(offersOf("buccal")).toEqual([
      {
        "@type": "Offer",
        name: "70 min",
        price: 180,
        priceCurrency: "USD",
        url: priceBookingUrl("farmingdale", buccal.prices!.farmingdale![0]),
        offeredBy: [{ "@id": studioId("farmingdale") }],
      },
      {
        "@type": "Offer",
        name: "70 min",
        price: 180,
        priceCurrency: "USD",
        url: priceBookingUrl("wantagh", buccal.prices!.wantagh![0]),
        offeredBy: [{ "@id": studioId("wantagh") }],
      },
    ]);
  });

  it("are given for each studio where prices differ too", () => {
    expect(offersOf("hot-stone").map((o: any) => [o.offeredBy.map((s: any) => s["@id"]), o.price, o.url])).toEqual([
      [
        [studioId("farmingdale")],
        150,
        "https://www.massagebook.com/business/17499905/booking/?service_id=1569334&src=external",
      ],
      [
        [studioId("farmingdale")],
        180,
        "https://www.massagebook.com/business/17499905/booking/?service_id=1569335&src=external",
      ],
      [
        [studioId("farmingdale")],
        205,
        "https://www.massagebook.com/business/17499905/booking/?service_id=1569336&src=external",
      ],
      [
        [studioId("wantagh")],
        145,
        "https://www.massagebook.com/business/10600166/booking/?service_id=1215009&src=external",
      ],
      [
        [studioId("wantagh")],
        175,
        "https://www.massagebook.com/business/10600166/booking/?service_id=1215010&src=external",
      ],
      [
        [studioId("wantagh")],
        205,
        "https://www.massagebook.com/business/10600166/booking/?service_id=1215011&src=external",
      ],
    ]);
  });

  it("are left out where no price is confirmed", () => {
    expect(serviceLd(joinedFixture("couples-massage"))).not.toHaveProperty("offers");
  });
});

it("never emits a URL ending in .html, a rating or a price range", () => {
  const all = JSON.stringify([organizationLd(), studioLd("wantagh", at("wantagh")), servicesListLd([joinedFixture("swedish")])]);
  expect(all).not.toMatch(/\.html|aggregateRating|review|priceRange/i);
});
