// Both studios' weeks and coordinates, typed out here on purpose from the facts register
// (private/research/business-facts.md), so that neither src/business.ts nor the
// code that words the hours can change one unnoticed.
import type { StudioSlug } from "../src/business";

/** Each day as the hours table would word it, then its window in 24-hour time. A closed day has none. */
export const schedules: Record<StudioSlug, [day: string, label: string, opens?: string, closes?: string][]> = {
  farmingdale: [
    ["Monday", "Closed"],
    ["Tuesday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Wednesday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Thursday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Friday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Saturday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Sunday", "9am to 7pm, by appointment", "09:00", "19:00"],
  ],
  wantagh: [
    ["Monday", "10am to 1:30pm, by appointment", "10:00", "13:30"],
    ["Tuesday", "10am to 2pm, by appointment", "10:00", "14:00"],
    ["Wednesday", "10am to 6pm, by appointment", "10:00", "18:00"],
    ["Thursday", "Closed"],
    ["Friday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Saturday", "9am to 7pm, by appointment", "09:00", "19:00"],
    ["Sunday", "9am to 7pm, by appointment", "09:00", "19:00"],
  ],
};

/** The same weeks as every page and /llms.txt word them, typed out for the same reason. */
export const hoursLines: Record<StudioSlug, string> = {
  farmingdale: "By appointment, Tuesday to Sunday, 9am to 7pm. Closed Mondays.",
  wantagh:
    "By appointment: Monday 10am to 1:30pm, Tuesday 10am to 2pm, Wednesday 10am to 6pm, Friday to Sunday 9am to 7pm. Closed Thursdays.",
};

/** Where each studio is, typed out for the same reason. */
export const coordinates: Record<StudioSlug, { latitude: number; longitude: number }> = {
  farmingdale: { latitude: 40.731319, longitude: -73.445288 },
  wantagh: { latitude: 40.6639649, longitude: -73.5156 },
};
