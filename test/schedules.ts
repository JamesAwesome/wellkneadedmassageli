// Both studios' weeks, typed out here on purpose from the facts register
// (private/research/business-facts.md), so that neither src/business.ts nor the
// code that words the hours can change one unnoticed.
import type { StudioSlug } from "../src/business";

export const schedules: Record<StudioSlug, [day: string, label: string][]> = {
  farmingdale: [
    ["Monday", "Closed"],
    ["Tuesday", "By appointment"],
    ["Wednesday", "By appointment"],
    ["Thursday", "By appointment"],
    ["Friday", "By appointment"],
    ["Saturday", "By appointment"],
    ["Sunday", "By appointment"],
  ],
  wantagh: [
    ["Monday", "By appointment"],
    ["Tuesday", "By appointment"],
    ["Wednesday", "By appointment"],
    ["Thursday", "Closed"],
    ["Friday", "By appointment"],
    ["Saturday", "By appointment"],
    ["Sunday", "By appointment"],
  ],
};

/** The same weeks as every page and /llms.txt word them, typed out for the same reason. */
export const hoursLines: Record<StudioSlug, string> = {
  farmingdale: "By appointment, Tuesday to Sunday. Closed Monday.",
  wantagh: "By appointment, Friday to Wednesday. Closed Thursday.",
};
