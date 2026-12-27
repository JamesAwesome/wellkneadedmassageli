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

describe("business facts", () => {
  it("has one phone number in both forms", () => {
    expect(business.phone.e164).toBe("+1" + business.phone.display.replace(/\D/g, ""));
  });

  it("sends each location to its own MassageBook listing", () => {
    const urls = business.locations.map((l) => l.bookingUrl);
    expect(new Set(urls).size).toBe(business.locations.length);
    for (const url of urls) expect(new URL(url).hostname).toBe("www.massagebook.com");
  });
});
