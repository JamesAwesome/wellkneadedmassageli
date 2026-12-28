import { describe, expect, it } from "vitest";
import { joinServices } from "../../src/services";

const facts = [{ id: "swedish", name: "Swedish Massage", studios: ["farmingdale"], booking: "online" }] as const;
const prose = { id: "swedish", title: "t".repeat(20), description: "d".repeat(60), summary: "s", ownPage: false };

describe("joinServices", () => {
  it("joins a service to its prose and gives it a path", () => {
    expect(joinServices(facts, [prose])[0]).toMatchObject({ id: "swedish", path: "/services#swedish", prose });
  });

  it("gives a service with its own page a page path", () => {
    expect(joinServices(facts, [{ ...prose, ownPage: true }])[0].path).toBe("/services/swedish");
  });

  it("names a prose file that matches no service", () => {
    expect(() => joinServices(facts, [prose, { ...prose, id: "sweedish" }])).toThrow(/sweedish/);
  });

  it("names a service that has no prose", () => {
    expect(() => joinServices(facts, [])).toThrow(/swedish/);
  });

  it("refuses the same id twice", () => {
    expect(() => joinServices(facts, [prose, prose])).toThrow(/swedish/);
    expect(() => joinServices([...facts, ...facts], [prose])).toThrow(/swedish/);
  });

  it("names every mismatch in one error", () => {
    const strays = [{ ...prose, id: "sweedish" }, { ...prose, id: "hot-stones" }];
    expect(() => joinServices(facts, strays)).toThrow(/swedish.*sweedish.*hot-stones/s);
  });

  it("refuses malformed prices, so that the build fails", () => {
    expect(() => joinServices([{ ...facts[0], prices: { farmingdale: [[60, 0]] } }], [prose])).toThrow(/swedish.*farmingdale/);
  });

  it("follows the order of the facts, not the files", () => {
    const two = [...facts, { id: "buccal", name: "Buccal Massage", studios: ["wantagh"], booking: "online" }] as const;
    const joined = joinServices(two, [{ ...prose, id: "buccal" }, prose]);
    expect(joined.map((s) => s.id)).toEqual(["swedish", "buccal"]);
  });
});
