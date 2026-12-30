// /llms.txt, the plain-text summary of the business for AI assistants, in the
// format of llmstxt.org. Generated from the facts, never typed by hand.
import {
  addressLine,
  business,
  canonicalUrl,
  path,
  priceGroups,
  studio,
  tableTalkSociety,
  type Location,
  type StudioSlug,
} from "./business";
import { serviceUrl, type ServiceEntry } from "./services";
import { aboutHeading, alsoInTown, byPhone, count, hoursSummary, list, priceLabels, priceNote, sentenceCase } from "./words";

const link = (name: string, url: string) => `- [${name}](${url})`;

const townNames = (slugs: readonly StudioSlug[]) => list(slugs.map((slug) => studio(slug).locality));

function studioLine(l: Location): string {
  const address = `${addressLine(l)} (inside ${l.inside})`;
  return [
    `${link(l.displayName, canonicalUrl(path(l.slug)))}: ${address}.`,
    `${sentenceCase(count(l.rooms, "room"))}.`,
    hoursSummary(l),
    `Parking: ${l.parking.join(" ")}`,
    ...(l.nearby ?? []).map(alsoInTown),
    `Phone ${business.phone.display}.`,
    `Book online: ${l.bookingUrl}`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** The practice began with its Wantagh studio. */
const founded = `- Founded in ${studio("wantagh").opened} by ${business.founder.givenName}, a ${business.founder.role}.`;
const recognised = `- ${business.founder.givenName} won the ${business.recognition.category} category at the ${business.recognition.event} in ${business.recognition.years.at(-1)}, and was also a winner in ${business.recognition.years.slice(0, -1).join(" and ")}.`;

/** How to book a service, for the end of "Offered in Farmingdale; ". */
function howToBook({ booking, callFirst }: ServiceEntry): string {
  const { display } = business.phone;
  if (booking === "phone") return `book ${byPhone}, ${display}.`;
  if (!callFirst) return "book online.";
  return `book the standard service online. ${sentenceCase(callFirst)} should call ${display} first.`;
}

/** "Prices in Wantagh: 60 min $145, 80 min $175. ", once for each studio where they differ. Empty where there are none. */
function pricesOf(entry: ServiceEntry): string {
  return priceGroups(entry, entry.studios)
    .map(({ studios, prices }) => {
      const each = prices.map(priceLabels).map(({ length, price }) => `${length} ${price}`);
      return `Prices in ${townNames(studios)}: ${each.join(", ")}. `;
    })
    .join("");
}

function serviceLine(entry: ServiceEntry): string {
  // The summary carries the service's restriction, word for word; a test holds it to that.
  return `${link(entry.name, serviceUrl(entry))}: ${entry.prose.summary} ${pricesOf(entry)}Offered in ${townNames(entry.studios)}; ${howToBook(entry)}`;
}

export function buildLlmsTxt(entries: readonly ServiceEntry[]): string {
  return [
    `# ${business.name}`,
    "",
    "> Massage therapy at two studios on Long Island, New York: Farmingdale and Wantagh.",
    "",
    `${sentenceCase(business.preferredBooking)} booking is preferred. The number, ${business.phone.display}, takes calls${business.phone.acceptsText ? " and texts" : ""}.`,
    "",
    `${business.firstVisitOffer} ${business.firstVisitBooking}`,
    "",
    "## About",
    "",
    link(aboutHeading, canonicalUrl(path("about"))),
    founded,
    recognised,
    ...[business.practice.tailored, business.practice.requestTherapist, business.practice.timeOnTable].map(
      (fact) => `- ${fact}`,
    ),
    "",
    "## Studios",
    "",
    ...business.locations.map(studioLine),
    "",
    "## Services",
    "",
    priceNote,
    "",
    ...entries.map(serviceLine),
    "",
    "## Policies",
    "",
    ...Object.values(business.policies).map((policy) => `- ${policy}`),
    "",
    "## Other",
    "",
    link(tableTalkSociety.name, canonicalUrl(tableTalkSociety.path)),
    "",
  ].join("\n");
}
