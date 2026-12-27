/* eslint-disable @typescript-eslint/no-explicit-any -- the builders return plain objects, read freely here */
import { describe, expect, it } from "vitest";
import { business, studio, type Location, type ServiceId } from "../../src/business";
import { joinServices, type ServiceEntry } from "../../src/services";
import {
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
    summary: "s",
    ownPage: ownPages.includes(s.id),
  }));
  const found = joinServices(business.services, prose).find((s) => s.id === id);
  if (!found) throw new Error(`no service: ${id}`);
  return found;
}

describe("organizationLd", () => {
  it("names the practice, its phone and its social profiles", () => {
    expect(ORG_ID).toBe("https://wellkneadedmassageli.com/#organization");
    expect(organizationLd()).toEqual({
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Well Kneaded Massage LI",
      url: "https://wellkneadedmassageli.com/",
      telephone: "+15167498219",
      sameAs: ["https://facebook.com/108946857553568", "https://instagram.com/well.kneaded.massage.li"],
      subOrganization: [
        {
          "@type": "HealthAndBeautyBusiness",
          "@id": "https://wellkneadedmassageli.com/farmingdale#studio",
          name: "Well Kneaded Massage Farmingdale",
          url: "https://wellkneadedmassageli.com/farmingdale",
        },
        {
          "@type": "HealthAndBeautyBusiness",
          "@id": "https://wellkneadedmassageli.com/wantagh#studio",
          name: "Well Kneaded Massage Wantagh",
          url: "https://wellkneadedmassageli.com/wantagh",
        },
      ],
    });
  });
});

describe("studioLd", () => {
  it("marks each studio up as its own business under the organisation", () => {
    const f = studioLd("farmingdale") as any;
    expect(f["@type"]).toBe("HealthAndBeautyBusiness");
    expect(f.name).toBe("Well Kneaded Massage Farmingdale");
    expect(f.parentOrganization["@id"]).toBe(ORG_ID);
    expect(f.address.postalCode).toBe("11735");
    expect(f.telephone).toBe("+15167498219");
    expect(f.url).toBe("https://wellkneadedmassageli.com/farmingdale");
  });

  it("gives a studio its id, postal address and booking action", () => {
    expect(studioLd("wantagh")).toMatchObject({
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
        target: "https://www.massagebook.com/therapists/WellKneadedMassageLI",
      },
    });
    expect(studioId("wantagh")).toBe("https://wellkneadedmassageli.com/wantagh#studio");
  });

  it("leaves hours out when they are by appointment", () => {
    expect(studioLd("farmingdale")).not.toHaveProperty("openingHoursSpecification");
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

  it("gives each day its times when all seven have them", () => {
    const spec = openingHoursLd(at(week)) as any[];
    expect(spec).toHaveLength(7);
    expect(spec[6]).toEqual({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "https://schema.org/Sunday",
      opens: "10:00",
      closes: "14:00",
    });
  });

  it.each(["closed", "by-appointment"] as const)("gives nothing when a day is %s", (day) => {
    expect(openingHoursLd(at({ ...week, monday: day }))).toBeUndefined();
  });

  it("gives nothing when a day or all hours are unknown", () => {
    expect(openingHoursLd(at({ ...week, monday: undefined }))).toBeUndefined();
    expect(openingHoursLd(at(undefined))).toBeUndefined();
  });
});

describe("serviceLd", () => {
  it("names only the studios that offer a service", () => {
    const couples = joinedFixture("couples-massage");
    expect((serviceLd(couples) as any).provider).toEqual([{ "@id": studioId("farmingdale") }]);
  });

  it("names every studio that offers a service", () => {
    expect((serviceLd(joinedFixture("swedish")) as any).provider).toEqual([
      { "@id": studioId("farmingdale") },
      { "@id": studioId("wantagh") },
    ]);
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
      expect({ "@context": "https://schema.org", ...e.item }).toEqual(serviceLd(entries[i]));
      expect(e.item).not.toHaveProperty("@context"); // the list's own covers it
    });
  });
});

it("never emits a URL ending in .html, a rating or a price", () => {
  const all = JSON.stringify([organizationLd(), studioLd("wantagh"), servicesListLd([joinedFixture("swedish")])]);
  expect(all).not.toMatch(/\.html|aggregateRating|review|price/i);
});
