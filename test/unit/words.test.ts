import { describe, expect, it } from "vitest";
import { business, DAYS, studio } from "../../src/business";
import { byPhone, count, dayName, hoursOrBooking, hoursRows, list, phoneLabel, sentenceCase } from "../../src/words";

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

  it("joins two names with no comma", () => {
    expect(list(["A", "B"])).toBe("A and B");
  });
});

describe("sentenceCase", () => {
  it("keeps only the first capital", () => {
    expect(sentenceCase("Manual Lymphatic Drainage")).toBe("Manual lymphatic drainage");
  });
});

describe("the phone's words", () => {
  it("say that the number takes calls and texts", () => {
    expect(phoneLabel).toBe("Call or text (516) 749-8219");
    expect(byPhone).toBe("by phone or text");
  });
});

describe("dayName", () => {
  it("capitalises a day", () => {
    expect(dayName("monday")).toBe("Monday");
  });
});

describe("hoursRows", () => {
  const wantagh = studio("wantagh");

  it("gives every studio a row for each day, in order", () => {
    for (const l of business.locations) {
      expect(hoursRows(l)!.map((r) => r.day)).toEqual(DAYS.map(dayName));
    }
  });

  it("puts each kind of hours into words", () => {
    const hours = {
      ...wantagh.hours,
      monday: { opens: "09:00", closes: "17:30" },
      tuesday: { opens: "00:00", closes: "12:00" },
      wednesday: "by-appointment",
      thursday: "closed",
    } as const;
    expect(hoursRows({ ...wantagh, hours })!.slice(0, 4)).toEqual([
      { day: "Monday", label: "9am to 5:30pm" },
      { day: "Tuesday", label: "12am to 12pm" },
      { day: "Wednesday", label: "By appointment" },
      { day: "Thursday", label: "Closed" },
    ]);
  });

  it("gives nothing when a day or all hours are unknown", () => {
    expect(hoursRows({ ...wantagh, hours: { ...wantagh.hours, friday: undefined } })).toBeUndefined();
    expect(hoursRows({ ...wantagh, hours: undefined })).toBeUndefined();
  });
});

describe("hoursOrBooking", () => {
  const wantagh = studio("wantagh");
  const { hours, bookingUrl } = wantagh;

  it("gives the table when all seven days are known, and no booking page", () => {
    expect(hoursOrBooking(wantagh)).toEqual({ rows: hoursRows(wantagh) });
  });

  // No studio is in this state, so no built page shows it.
  it("gives the booking page, and no table, when a day or all hours are unknown", () => {
    expect(hoursOrBooking({ ...wantagh, hours: { ...hours, friday: undefined } })).toEqual({ bookingUrl });
    expect(hoursOrBooking({ ...wantagh, hours: undefined })).toEqual({ bookingUrl });
  });
});
