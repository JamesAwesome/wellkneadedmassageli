import { describe, expect, it } from "vitest";
import { business } from "../../src/business";
import { buildLlmsTxt } from "../../src/llms";
import { joinServices } from "../../src/services";

const prose = business.services.map(({ id }) => ({
  id,
  title: "t".repeat(20),
  description: "d".repeat(60),
  summary: `Fixture summary for ${id}.`,
  ownPage: id === "couples-massage",
}));
const text = buildLlmsTxt(joinServices(business.services, prose));
const lines = text.split("\n");
const entry = (name: string) => lines.find((line) => line.startsWith(`- [${name}](`)) ?? "";

describe("buildLlmsTxt", () => {
  it("opens with the name and a one-sentence summary", () => {
    expect(lines.slice(0, 3)).toEqual([
      "# Well Kneaded Massage LI",
      "",
      "> Massage therapy at two studios on Long Island, New York: Farmingdale and Wantagh.",
    ]);
  });

  it("has its sections in order", () => {
    expect(lines.filter((line) => line.startsWith("## "))).toEqual(["## Studios", "## Services", "## Other"]);
  });

  it("gives each studio its address, phone, booking URL and page URL", () => {
    for (const l of business.locations) {
      const line = entry(l.displayName);
      expect(line).toContain(`](${business.url}/${l.slug})`);
      expect(line).toContain(`${l.streetAddress}, ${l.locality}, ${l.region} ${l.postalCode}`);
      expect(line).toContain("(516) 749-8219");
      expect(line).toContain(l.bookingUrl);
    }
  });

  it("says that online booking is preferred, and that the number takes calls and texts", () => {
    expect(lines[4]).toBe("Online booking is preferred. The number, (516) 749-8219, takes calls and texts.");
  });

  it("lists all ten services, each with its summary", () => {
    expect(business.services).toHaveLength(10);
    for (const s of business.services) {
      expect(entry(s.name)).toContain(`Fixture summary for ${s.id}.`);
    }
  });

  it("links a service to its own page, or to its place on the services page", () => {
    expect(entry("Couples Massage")).toContain(`](${business.url}/services/couples-massage)`);
    expect(entry("Swedish Massage")).toContain(`](${business.url}/services#swedish)`);
  });

  it("says where a service is offered and how it is booked", () => {
    expect(entry("Swedish Massage")).toContain("Offered in Farmingdale and Wantagh; book online.");
    expect(entry("Couples Massage")).toContain("Offered in Farmingdale; book by phone or text, (516) 749-8219.");
  });

  it("leaves a service's restriction to its summary, which carries it", () => {
    const { name, restriction } = business.services.find((s) => s.id === "prenatal")!;
    expect(restriction).toBeTruthy();
    expect(entry(name)).not.toContain(restriction);
  });

  it("links to the Table Talk Society", () => {
    expect(text).toContain(`](${business.url}/table-talk-society)`);
  });

  it("contains no .html URL", () => {
    expect(text).not.toContain(".html");
  });
});
