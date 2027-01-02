import { describe, expect, it } from "vitest";
import { business } from "../../src/business";
import { buildLlmsTxt } from "../../src/llms";
import { joinServices } from "../../src/services";
import { note } from "../prices";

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

  it("has its link sections in order, with only markdown link items inside every H2 section", () => {
    expect(lines.filter((line) => line.startsWith("## "))).toEqual(["## About", "## Studios", "## Services"]);
    const afterFirstH2 = lines.slice(lines.indexOf("## About"));
    for (const line of afterFirstH2) {
      if (line === "" || line.startsWith("## ")) continue;
      expect(line).toMatch(/^- \[.+\]\(https:\/\/[^)]+\)/);
    }
  });

  it("puts booking rules, studio booking links, pricing note and policies in the intro before the first H2", () => {
    const start = lines.indexOf("### How to book");
    const prices = lines.indexOf("### Prices");
    const policies = lines.indexOf("### Policies");
    const firstH2 = lines.indexOf("## About");
    expect(start).toBeGreaterThan(2);
    expect(start).toBeLessThan(prices);
    expect(prices).toBeLessThan(policies);
    expect(policies).toBeLessThan(firstH2);
    expect(lines.slice(start + 2, prices - 1)).toEqual([
      "- Online booking is preferred. The number, (516) 749-8219, takes calls and texts.",
      `- ${business.firstVisitOffer} To get it, book online through [Farmingdale’s offer page](https://www.massagebook.com/well-kneaded-massage-li/massage/deals/20-Off-First-Time-Clients/212021?ncf_source=friendly_url&src=external) or [Wantagh’s offer page](https://www.massagebook.com/WellKneadedMassageLI/massage/deals/20-Off-First-Time-Client/212017?ncf_source=friendly_url&src=external). If something is not listed on an offer page, call (516) 749-8219: the practice may be able to accommodate you. First-time clients can book online, like anyone else.`,
      "- Book Farmingdale online: https://www.massagebook.com/therapists/well-kneaded-massage-li?src=external",
      "- Book Wantagh online: https://www.massagebook.com/therapists/WellKneadedMassageLI?src=external",
      "- Manual Lymphatic Drainage: book the standard service online. Post-operative clients should call (516) 749-8219 first.",
      `- Couples Massage is offered in Farmingdale only. ${business.couplesTogether} Book by phone or text, (516) 749-8219.`,
    ]);
    expect(lines[prices + 2]).toBe(note);
    expect(text.split(note)).toHaveLength(2);
    expect(lines.slice(policies + 2, firstH2 - 1)).toEqual(Object.values(business.policies).map((p) => `- ${p}`));
    expect(text.split("First-time clients")).toHaveLength(2);
  });

  it("links to the About page with who founded the practice and what a client gets in its description", () => {
    const founderName = `${business.founder.givenName} ${business.founder.familyName}`;
    const start = lines.indexOf("## About");
    expect(lines[start + 2]).toBe(
      `- [About Well Kneaded Massage LI](https://wellkneadedmassageli.com/about): Founded in 2020 by ${founderName}, a licensed massage therapist. ${founderName} won the Massage Therapist category at the Long Island Beauty Awards in 2025, and 2024. Each session is tailored to you. Once you find a therapist you like, you can ask for them each time you book. A 60-minute massage is 60 minutes on the table.`,
    );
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

  it("gives each studio its rooms, its hours in a line and its parking", () => {
    expect(entry("Well Kneaded Massage Farmingdale")).toContain(
      " Two rooms, with a partition between them that opens for a couples massage. By appointment, Tuesday to Sunday, 9am to 7pm. Closed Mondays. Parking: The lot is metered from 5pm, Monday to Saturday. Head-in parking only. ",
    );
    expect(entry("Well Kneaded Massage Wantagh")).toContain(
      " One room. By appointment: Monday 10am to 1:30pm, Tuesday 10am to 2pm, Wednesday 10am to 6pm, Friday to Sunday 9am to 7pm. Closed Thursdays. Parking: Valet parking on Saturdays. ",
    );
  });

  it("says what else is in Farmingdale, and nothing of the kind for Wantagh", () => {
    expect(entry("Well Kneaded Massage Farmingdale")).toContain(
      " Bethpage State Park and its golf courses are also in Farmingdale. ",
    );
    expect(entry("Well Kneaded Massage Wantagh")).not.toMatch(/bethpage|undefined/i);
    expect(text).not.toMatch(/\bnear\b/i);
  });

  it("gives both policies", () => {
    for (const policy of Object.values(business.policies)) expect(lines).toContain(`- ${policy}`);
  });

  it("tells post-operative clients to call before a lymphatic drainage, and others to book online", () => {
    expect(entry("Manual Lymphatic Drainage")).toMatch(
      /; book the standard service online\. Post-operative clients should call \(516\) 749-8219 first\.$/,
    );
    expect(entry("Prenatal Massage")).toMatch(/; book online\.$/);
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

  it("gives each studio's lengths and prices with direct MassageBook booking links", () => {
    expect(entry("Swedish Massage")).toContain(
      ". Prices in Farmingdale: [30 min $80](https://www.massagebook.com/business/17499905/booking/?service_id=1569321&src=external), [60 min $140](https://www.massagebook.com/business/17499905/booking/?service_id=1569322&src=external), [80 min $170](https://www.massagebook.com/business/17499905/booking/?service_id=1569323&src=external), [100 min $200](https://www.massagebook.com/business/17499905/booking/?service_id=1569324&src=external). Prices in Wantagh: [30 min $80](https://www.massagebook.com/business/10600166/booking/?service_id=909480&src=external), [60 min $140](https://www.massagebook.com/business/10600166/booking/?service_id=821325&src=external), [80 min $170](https://www.massagebook.com/business/10600166/booking/?service_id=909479&src=external), [100 min $200](https://www.massagebook.com/business/10600166/booking/?service_id=1049862&src=external). Offered in ",
    );
    expect(entry("Pre-Sports Massage")).toContain(
      ". Prices in Farmingdale: [45 min $100](https://www.massagebook.com/business/17499905/booking/?service_id=1807981&src=external). Offered in ",
    );
  });

  it("gives each studio's different prices with its own booking links", () => {
    expect(entry("Hot Stone Massage")).toContain(
      ". Prices in Farmingdale: [60 min $150](https://www.massagebook.com/business/17499905/booking/?service_id=1569334&src=external), [80 min $180](https://www.massagebook.com/business/17499905/booking/?service_id=1569335&src=external), [100 min $205](https://www.massagebook.com/business/17499905/booking/?service_id=1569336&src=external). Prices in Wantagh: [60 min $145](https://www.massagebook.com/business/10600166/booking/?service_id=1215009&src=external), [80 min $175](https://www.massagebook.com/business/10600166/booking/?service_id=1215010&src=external), [100 min $205](https://www.massagebook.com/business/10600166/booking/?service_id=1215011&src=external). Offered in ",
    );
    expect(entry("Deep Tissue Massage")).toContain(
      ". Prices in Farmingdale: [30 min $95](https://www.massagebook.com/business/17499905/booking/?service_id=1569326&src=external), [60 min $150](https://www.massagebook.com/business/17499905/booking/?service_id=1569327&src=external), [80 min $180](https://www.massagebook.com/business/17499905/booking/?service_id=1569328&src=external), [100 min $210](https://www.massagebook.com/business/17499905/booking/?service_id=1569329&src=external). Prices in Wantagh: [60 min $150](https://www.massagebook.com/business/10600166/booking/?service_id=1215024&src=external), [80 min $180](https://www.massagebook.com/business/10600166/booking/?service_id=1215025&src=external), [100 min $210](https://www.massagebook.com/business/10600166/booking/?service_id=1215026&src=external). Offered in ",
    );
  });

  it("gives no price for couples massage, and does not mention one", () => {
    expect(entry("Couples Massage")).not.toMatch(/\$|price/i);
  });

  it("leaves a service's restriction to its summary, which carries it", () => {
    const { name, restriction } = business.services.find((s) => s.id === "prenatal")!;
    expect(restriction).toBeTruthy();
    expect(entry(name)).not.toContain(restriction);
  });

  it("contains no .html URL", () => {
    expect(text).not.toContain(".html");
  });
});
