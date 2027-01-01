import { describe, expect, it } from "vitest";
import { business, DAYS, studio, type Day, type DayHours } from "../../src/business";
import {
  byPhone,
  callLabel,
  count,
  dayName,
  hoursOrBooking,
  hoursRows,
  hoursSummary,
  list,
  massageTypes,
  offeredOnlyAt,
  sentenceCase,
  textLabel,
  townsOf,
} from "../../src/words";
import { hoursLines } from "../schedules";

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
    expect(callLabel).toBe("Call (516) 749-8219");
    expect(textLabel).toBe("Text us");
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
      "Pre-Sports Massage, Sports Massage and Couples Massage are offered in Farmingdale only.",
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
      friday: { opens: "10:00", closes: "13:30", byAppointment: true },
    } as const;
    expect(hoursRows({ ...wantagh, hours })!.slice(0, 5)).toEqual([
      { day: "Monday", label: "9am to 5:30pm" },
      { day: "Tuesday", label: "12am to 12pm" },
      { day: "Wednesday", label: "By appointment" },
      { day: "Thursday", label: "Closed" },
      { day: "Friday", label: "10am to 1:30pm, by appointment" },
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
  const window = { ...open, byAppointment: true } as const;
  const everyDay = <T>(hours: T) => Object.fromEntries(DAYS.map((day) => [day, hours])) as Record<Day, T>;

  it("puts each studio's week in a line", () => {
    for (const l of business.locations) expect(hoursSummary(l)).toBe(hoursLines[l.slug]);
  });

  it("says that a week with the same appointment window every day is by appointment, every day", () => {
    expect(hoursSummary({ ...wantagh, hours: everyDay(window) })).toBe("By appointment, every day, 9am to 5pm.");
  });

  it("puts days apart from each other together when their windows match", () => {
    const hours = { ...everyDay(window), tuesday: "closed", thursday: { ...window, closes: "12:30" } } as const;
    expect(hoursSummary({ ...wantagh, hours })).toBe(
      "By appointment: Monday, Wednesday and Friday to Sunday 9am to 5pm, Thursday 9am to 12:30pm. Closed Tuesdays.",
    );
  });

  it("keeps hours to walk in apart from an appointment window with the same times", () => {
    const hours = { ...everyDay<DayHours>(open), monday: "closed", tuesday: window } as const;
    expect(hoursSummary({ ...wantagh, hours })).toBe(
      "9am to 5pm, by appointment, Tuesday. 9am to 5pm, Wednesday to Sunday. Closed Monday.",
    );
  });

  it("groups the days of a week with clock times, and names two in a row one by one", () => {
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

  it("names every closed day of a week by appointment", () => {
    const hours = { ...everyDay<DayHours>("by-appointment"), monday: "closed", thursday: "closed" } as const;
    expect(hoursSummary({ ...wantagh, hours })).toBe("By appointment. Closed Mondays and Thursdays.");
  });

  it("says so where no day is closed", () => {
    expect(hoursSummary({ ...wantagh, hours: everyDay("by-appointment") })).toBe("By appointment, seven days a week.");
  });

  it("gives nothing when a day is unknown", () => {
    expect(hoursSummary({ ...wantagh, hours: { ...wantagh.hours, friday: undefined } })).toBeUndefined();
  });
});

describe("hoursOrBooking", () => {
  const wantagh = studio("wantagh");
  const { hours, bookingUrl } = wantagh;

  it("gives one line, and no table, for a studio that works by appointment", () => {
    expect(hoursOrBooking(wantagh)).toEqual({ summary: hoursSummary(wantagh) });
    expect(hoursOrBooking(studio("farmingdale"))).toEqual({ summary: hoursSummary(studio("farmingdale")) });
    const untimed = Object.fromEntries(DAYS.map((day) => [day, "by-appointment" as const]));
    expect(hoursOrBooking({ ...wantagh, hours: untimed })).toEqual({ summary: "By appointment, seven days a week." });
  });

  // No studio is in either of the next two states, so no built page shows them.
  it("gives the table of all seven days when any day has hours to walk in", () => {
    const l = { ...wantagh, hours: { ...hours, saturday: { opens: "09:00", closes: "17:00" } } };
    expect(hoursOrBooking(l)).toEqual({ rows: hoursRows(l) });
    expect(hoursRows(l)).toHaveLength(7);
  });

  it("gives the booking page, and no table, when a day or all hours are unknown", () => {
    expect(hoursOrBooking({ ...wantagh, hours: { ...hours, friday: undefined } })).toEqual({ bookingUrl });
    expect(hoursOrBooking({ ...wantagh, hours: undefined })).toEqual({ bookingUrl });
    const clock = { opens: "09:00", closes: "17:00" };
    expect(hoursOrBooking({ ...wantagh, hours: { saturday: clock } })).toEqual({ bookingUrl });
  });
});
