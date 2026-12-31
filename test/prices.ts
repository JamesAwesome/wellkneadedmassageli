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
    "sports": sports,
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

export const businessIds: Record<StudioSlug, number> = {
  farmingdale: 17499905,
  wantagh: 10600166,
};

/** Confirmed MassageBook service_id per studio, service and length (same order as prices above). */
export const bookingIds: Record<StudioSlug, Partial<Record<ServiceId, readonly number[]>>> = {
  farmingdale: {
    swedish: [1569321, 1569322, 1569323, 1569324],
    "deep-tissue": [1569326, 1569327, 1569328, 1569329],
    "hot-stone": [1569334, 1569335, 1569336],
    "lymphatic-drainage": [1569344, 1569345, 1569346],
    prenatal: [1569353, 1569354, 1569355],
    buccal: [1569378],
    "head-or-foot": [1861928],
    "pre-sports": [1807981],
    sports: [1807982],
  },
  wantagh: {
    swedish: [909480, 821325, 909479, 1049862],
    "deep-tissue": [1215024, 1215025, 1215026],
    "hot-stone": [1215009, 1215010, 1215011],
    "lymphatic-drainage": [900598, 1093404, 1093405],
    prenatal: [909482, 909481, 821337],
    buccal: [1558416],
    "head-or-foot": [1828657],
  },
};

export const deepLink = (slug: StudioSlug, serviceId: number) =>
  `https://www.massagebook.com/business/${businessIds[slug]}/booking/?service_id=${serviceId}&src=external`;

/** The services whose prices differ from one studio to the other, so that a page showing both labels each. */
export const differing: readonly ServiceId[] = ["deep-tissue", "hot-stone"];

/** The line beside the prices, on every page that shows any and in /llms.txt. */
export const note = "List prices as of December 2026. Current prices and availability are confirmed when you book.";
