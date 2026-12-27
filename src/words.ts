// Turns facts into the words a sentence needs.
import { business, DAYS, fullHours, type Day, type DayHours, type Location } from "./business";

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "one room", "two rooms". */
export function count(n: number, noun: string): string {
  return `${words[n] ?? n} ${noun}${n === 1 ? "" : "s"}`;
}

/** "A, B and C". */
export function list(names: readonly string[]): string {
  return new Intl.ListFormat("en-GB").format(names); // en-GB: no comma before "and"
}

/** "Couples Massage" as "Couples massage", for a heading. */
export function sentenceCase(name: string): string {
  return name[0] + name.slice(1).toLowerCase();
}

const { acceptsText, display } = business.phone;

/** "Call or text (516) 749-8219", the phone button's label. */
export const phoneLabel = `${acceptsText ? "Call or text" : "Call"} ${display}`;

/** "by phone or text": how a service that is not booked online is booked. */
export const byPhone = acceptsText ? "by phone or text" : "by phone";

/** "Monday". */
export function dayName(day: Day): string {
  return day[0].toUpperCase() + day.slice(1);
}

/** "17:00" as "5pm", "09:30" as "9:30am". */
function clock(time: string): string {
  const [hour, minute] = time.split(":");
  const h = Number(hour);
  return `${h % 12 || 12}${minute === "00" ? "" : `:${minute}`}${h < 12 ? "am" : "pm"}`;
}

function hoursLabel(hours: DayHours): string {
  if (hours === "closed") return "Closed";
  if (hours === "by-appointment") return "By appointment";
  return `${clock(hours.opens)} to ${clock(hours.closes)}`;
}

/** One row of a studio's hours table. */
export interface HoursRow {
  day: string;
  label: string;
}

/** The rows of a studio's hours table, or undefined unless all seven days are known. */
export function hoursRows(l: Location): HoursRow[] | undefined {
  const hours = fullHours(l);
  return hours && DAYS.map((day) => ({ day: dayName(day), label: hoursLabel(hours[day]) }));
}

/**
 * What a studio's page shows under "Hours": the table, or its booking page when
 * a day is unknown, since a missing day would read as closed.
 */
export function hoursOrBooking(l: Location): { rows: HoursRow[] } | { bookingUrl: string } {
  const rows = hoursRows(l);
  return rows ? { rows } : { bookingUrl: l.bookingUrl };
}
