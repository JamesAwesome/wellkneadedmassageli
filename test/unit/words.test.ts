import { describe, expect, it } from "vitest";
import { business, DAYS, studio } from "../../src/business";
import {
  byPhone,
  count,
  dayName,
  hoursOrBooking,
  hoursRows,
  hoursSummary,
  list,
  massageTypes,
  offeredOnlyAt,
  phoneLabel,
  sentenceCase,
  townsOf,
} from "../../src/words";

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
  it("capitalises the first letter and no other", () => {
    expect(sentenceCase("two rooms")).toBe("Two rooms");
    expect(sentenceCase("Manual Lymphatic Drainage")).toBe("Manual lymphatic drainage");
  });
});

describe("the phone's words", () => {
  it("say that the number takes calls and texts", () => {
    expect(phoneLabel).toBe("Call or text (516) 749-8219");
    expect(byPhone).toBe("by phone or text");
  });
});

describe("townsOf", () => {
  it("names the towns and their state", () => {
    expect(townsOf(["farmingdale"])).toBe("Farmingdale, NY");
    expect(townsOf(["farmingdale", "wantagh"])).toBe("Farmingdale and Wantagh, NY");
  });
});

describe("massageTypes", () => {
  const of = (...ids: string[]) => massageTypes(business.services.filter((s) => ids.includes(s.id)));

  it("says massage once, after the kinds of it", () => {
    expect(of("swedish")).toBe("Swedish massage");
    expect(of("swedish", "deep-tissue", "couples-massage")).toBe("Swedish, deep tissue and couples massage");
  });

  it("puts a service that is not named as a massage last", () => {
    expect(of("swedish", "lymphatic-drainage", "prenatal")).toBe(
      "Swedish and prenatal massage and manual lymphatic drainage",
    );
  });
});

describe("offeredOnlyAt", () => {
  it("names what one studio offers and the other does not", () => {
    expect(offeredOnlyAt("farmingdale")).toBe(
      "Pre-Sports Massage, Post-Sports Massage and Couples Massage are offered in Farmingdale only.",
    );
    expect(offeredOnlyAt("wantagh")).toBeUndefined();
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

describe("hoursSummary", () => {
  const wantagh = studio("wantagh");
  const open = { opens: "09:00", closes: "17:00" };

  it("puts each studio's week in a line", () => {
    expect(hoursSummary(studio("farmingdale"))).toBe("By appointment, Tuesday to Sunday. Closed Monday.");
    expect(hoursSummary(wantagh)).toBe(
      "By appointment, Monday to Wednesday and Friday to Sunday. Closed Thursday.",
    );
  });

  it("groups the days of a mixed week, and names two in a row one by one", () => {
    const hours = {
      monday: "closed",
      tuesday: open,
      wednesday: open,
      thursday: open,
      friday: "by-appointment",
      saturday: "by-appointment",
      sunday: "closed",
    } as const;
    expect(hoursSummary({ ...wantagh, hours })).toBe(
      "9am to 5pm, Tuesday to Thursday. By appointment, Friday and Saturday. Closed Monday and Sunday.",
    );
  });

  it("says every day where all seven are the same", () => {
    const hours = Object.fromEntries(DAYS.map((day) => [day, "by-appointment" as const]));
    expect(hoursSummary({ ...wantagh, hours })).toBe("By appointment, every day.");
  });

  it("gives nothing when a day is unknown", () => {
    expect(hoursSummary({ ...wantagh, hours: { ...wantagh.hours, friday: undefined } })).toBeUndefined();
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
