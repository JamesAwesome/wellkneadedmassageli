// Every price the site shows, typed out here on purpose from the facts register
// (private/research/business-facts.md), so that neither src/business.ts nor the
// code that words the prices can change one unnoticed.
import type { ServiceId, StudioSlug } from "../src/business";

export type Row = [length: string, price: string];

const swedish: Row[] = [["30 min", "$80"], ["60 min", "$140"], ["80 min", "$170"], ["100 min", "$200"]];
const prenatal: Row[] = [["30 min", "$80"], ["60 min", "$140"], ["80 min", "$170"]];
const lymphatic: Row[] = [["45 min", "$110"], ["60 min", "$140"], ["80 min", "$170"]];
const buccal: Row[] = [["70 min", "$180"]];
const headOrFoot: Row[] = [["30 min", "$90"]];
const sports: Row[] = [["45 min", "$100"]];

export const prices: Record<StudioSlug, Partial<Record<ServiceId, Row[]>>> = {
  farmingdale: {
    swedish,
    "deep-tissue": [["30 min", "$95"], ["60 min", "$150"], ["80 min", "$180"], ["100 min", "$210"]],
    "hot-stone": [["60 min", "$150"], ["80 min", "$180"], ["100 min", "$205"]],
    "lymphatic-drainage": lymphatic,
    prenatal,
    buccal,
    "head-or-foot": headOrFoot,
    "pre-sports": sports,
    "post-sports": sports,
  },
  wantagh: {
    swedish,
    "deep-tissue": [["60 min", "$150"], ["80 min", "$180"], ["100 min", "$210"]],
    "hot-stone": [["60 min", "$145"], ["80 min", "$175"], ["100 min", "$205"]],
    "lymphatic-drainage": lymphatic,
    prenatal,
    buccal,
    "head-or-foot": headOrFoot,
  },
};

/** The services whose prices differ from one studio to the other, so that a page showing both labels each. */
export const differing: readonly ServiceId[] = ["deep-tissue", "hot-stone"];

/** The line beside the prices, on every page that shows any and in /llms.txt. */
export const note = "List prices as of December 2026. Current prices and availability are confirmed when you book.";
