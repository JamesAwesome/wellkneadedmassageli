import { describe, expect, it } from "vitest";
import { business, canonicalUrl } from "../../src/business";

describe("canonicalUrl", () => {
  it("gives the https apex with a slash for the home page", () => {
    expect(canonicalUrl("/")).toBe("https://wellkneadedmassageli.com/");
  });

  it("gives inner pages no trailing slash", () => {
    expect(canonicalUrl("/table-talk-society")).toBe("https://wellkneadedmassageli.com/table-talk-society");
    expect(canonicalUrl("/table-talk-society/")).toBe("https://wellkneadedmassageli.com/table-talk-society");
  });

  it("drops the file name Astro reports for a built page", () => {
    expect(canonicalUrl("/index.html")).toBe("https://wellkneadedmassageli.com/");
    expect(canonicalUrl("/table-talk-society.html")).toBe("https://wellkneadedmassageli.com/table-talk-society");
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
    expect(business.phone).toEqual({ display: "(516) 749-8219", e164: "+15167498219" });
  });

  it("sends each location to its own MassageBook listing", () => {
    const booking = Object.fromEntries(business.locations.map((l) => [l.slug, l.bookingUrl]));
    expect(booking).toEqual({
      farmingdale: "https://www.massagebook.com/biz/well-kneaded-massage-li",
      wantagh: "https://www.massagebook.com/therapists/WellKneadedMassageLI",
    });
  });

  it("has each location's town and ZIP", () => {
    const where = Object.fromEntries(business.locations.map((l) => [l.slug, `${l.locality} ${l.postalCode}`]));
    expect(where).toEqual({ farmingdale: "Farmingdale 11735", wantagh: "Wantagh 11793" });
  });
});
