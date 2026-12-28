// Turns facts into the words a sentence needs.
import {
  business,
  DAYS,
  fullHours,
  servicesOnlyAt,
  studio,
  type Day,
  type DayHours,
  type Location,
  type NearbyPlace,
  type Price,
  type Service,
  type StudioSlug,
} from "./business";

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "one room", "two rooms". */
export function count(n: number, noun: string): string {
  return `${words[n] ?? n} ${noun}${n === 1 ? "" : "s"}`;
}

/** "A, B and C". */
export function list(names: readonly string[]): string {
  return new Intl.ListFormat("en-GB").format(names); // en-GB: no comma before "and"
}

/** "Couples Massage" as "Couples massage", for a heading; "two rooms" as "Two rooms". */
export function sentenceCase(name: string): string {
  return name[0].toUpperCase() + name.slice(1).toLowerCase();
}

/** The About page's heading, and its name wherever it is listed. */
export const aboutHeading = `About ${business.name}`;

const { acceptsText, display } = business.phone;

/** "call or text": what a client may do with the number. */
export const callOrText = acceptsText ? "call or text" : "call";

/** "Call or text (516) 749-8219", the phone button's label. */
export const phoneLabel = `${sentenceCase(callOrText)} ${display}`;

/** "by phone or text": how a service that is not booked online is booked. */
export const byPhone = acceptsText ? "by phone or text" : "by phone";

/** "Farmingdale and Wantagh, NY": the towns of these studios, for a heading. */
export function townsOf(slugs: readonly StudioSlug[]): string {
  const studios = slugs.map(studio);
  return `${list(studios.map((l) => l.locality))}, ${studios[0].region}`;
}

/**
 * "Swedish, deep tissue and couples massage", for a meta description. A name
 * that does not end in "Massage" follows the ones that do. Only the first
 * letter is a capital, so Swedish goes first.
 */
export function massageTypes(services: readonly Service[]): string {
  const names = services.map((s) => s.name.toLowerCase());
  const kinds = names.filter((n) => n.endsWith(" massage")).map((n) => n.replace(/ massage$/, ""));
  const others = names.filter((n) => !n.endsWith(" massage"));
  const text = [...(kinds.length > 0 ? [`${list(kinds)} massage`] : []), ...others].join(" and ");
  return text[0].toUpperCase() + text.slice(1);
}

/** "Pre-Sports Massage and Couples Massage are offered", for a sentence that goes on to say where. */
export function areOffered(services: readonly Service[]): string {
  return `${list(services.map((s) => s.name))} ${services.length === 1 ? "is" : "are"} offered`;
}

/** "Couples Massage is offered in Farmingdale only.", or undefined where nothing is. */
export function offeredOnlyAt(slug: StudioSlug): string | undefined {
  const only = servicesOnlyAt(slug);
  return only.length > 0 ? `${areOffered(only)} in ${studio(slug).name} only.` : undefined;
}

/** "Bethpage State Park and its golf courses are also in Farmingdale." */
export function alsoInTown({ name, has, locality }: NearbyPlace): string {
  return `${name} and its ${has} are also in ${locality}.`;
}

/** A session's length and its price, "60 min" and "$140", as every page writes them. */
export function priceLabels([minutes, dollars]: Price): { length: string; price: string } {
  return { length: `${minutes} min`, price: `$${dollars}` };
}

/** Beside any prices: how recent they are, and that booking has the last word. */
export const priceNote = `List prices as of ${business.pricesAsOf}. Current prices and availability are confirmed when you book.`;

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

/** "Monday to Wednesday and Friday". Three days or more in a row become a range. */
function dayRanges(days: readonly Day[]): string {
  if (days.length === DAYS.length) return "every day";
  const runs: Day[][] = [];
  for (const day of days) {
    const run = runs.at(-1);
    if (run && DAYS.indexOf(day) === DAYS.indexOf(run.at(-1)!) + 1) run.push(day);
    else runs.push([day]);
  }
  return list(
    runs.flatMap((run) =>
      run.length > 2 ? [`${dayName(run[0])} to ${dayName(run.at(-1)!)}`] : run.map((day) => dayName(day)),
    ),
  );
}

/** Whether any day has an opening and a closing time. */
const hasTimes = (hours: Record<Day, DayHours>) => DAYS.some((day) => typeof hours[day] === "object");

/**
 * A studio's hours in a line, "By appointment. Closed Mondays.", or undefined
 * unless all seven days are known. A week with clock times names its open days
 * too: "9am to 5pm, Tuesday to Sunday. Closed Monday."
 */
export function hoursSummary(l: Location): string | undefined {
  const hours = fullHours(l);
  if (!hours) return undefined;
  if (!hasTimes(hours)) {
    const closedDays = DAYS.filter((day) => hours[day] === "closed").map((day) => `${dayName(day)}s`);
    return closedDays.length > 0 ? `By appointment. Closed ${list(closedDays)}.` : "By appointment, seven days a week.";
  }
  const daysByLabel = Map.groupBy(DAYS, (day) => hoursLabel(hours[day]));
  const closed = daysByLabel.get("Closed");
  daysByLabel.delete("Closed");
  return [
    ...[...daysByLabel].map(([label, days]) => `${label}, ${dayRanges(days)}.`),
    ...(closed ? [`Closed ${dayRanges(closed)}.`] : []),
  ].join(" ");
}

/**
 * What a studio's page shows under "Hours". The table when any day has clock
 * times, or its booking page when a day is unknown, since a missing day would
 * read as closed: each in a section of its own. One line when no day has clock
 * times: in the studio's panel, beside how to park.
 */
export function hoursOrBooking(l: Location): { rows: HoursRow[] } | { summary: string } | { bookingUrl: string } {
  const hours = fullHours(l);
  if (!hours) return { bookingUrl: l.bookingUrl };
  return hasTimes(hours) ? { rows: hoursRows(l)! } : { summary: hoursSummary(l)! };
}
