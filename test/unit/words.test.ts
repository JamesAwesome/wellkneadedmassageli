import { describe, expect, it } from "vitest";
import { count, list } from "../../src/words";

describe("count", () => {
  it("writes small numbers as words, with the noun to match", () => {
    expect(count(1, "room")).toBe("one room");
    expect(count(2, "studio")).toBe("two studios");
  });

  it("writes larger numbers as figures", () => {
    expect(count(12, "room")).toBe("12 rooms");
  });
});

describe("list", () => {
  it("joins names as a sentence does", () => {
    expect(list(["A"])).toBe("A");
    expect(list(["A", "B", "C"])).toBe("A, B and C");
  });
});
