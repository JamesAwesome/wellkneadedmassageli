// /llms.txt, the plain-text summary of the business for AI assistants, in the
// format of llmstxt.org. Generated from the facts, never typed by hand.
import {
  addressLine,
  business,
  canonicalUrl,
  firstVisitDeals,
  path,
  priceBookingUrl,
  studio,
  type Location,
  type StudioSlug,
} from "./business";
import { serviceUrl, type ServiceEntry } from "./services";
import { aboutHeading, alsoInTown, byPhone, count, hoursSummary, list, priceLabels, priceNote, sentenceCase } from "./words";

const link = (name: string, url: string) => `- [${name}](${url})`;

const townNames = (slugs: readonly StudioSlug[]) => list(slugs.map((slug) => studio(slug).locality));

function studioLine(l: Location): string {
  const address = `${addressLine(l)} (inside ${l.inside})`;
  const rooms = `${sentenceCase(count(l.rooms, "room"))}${l.partition ? ", with a partition between them that opens for a couples massage" : ""}.`;
  return [
    `${link(l.displayName, canonicalUrl(path(l.slug)))}: ${address}.`,
    rooms,
    hoursSummary(l),
    `Parking: ${l.parking.join(" ")}`,
    ...(l.nearby ?? []).map(alsoInTown),
    `Phone ${business.phone.display}.`,
    `Book online: ${l.bookingUrl}`,
  ]
    .filter(Boolean)
    .join(" ");
}

const founderName = `${business.founder.givenName} ${business.founder.familyName}`;
/** The practice began with its Wantagh studio. */
const aboutDetails = [
  `Founded in ${studio("wantagh").opened} by ${founderName}, a ${business.founder.role}.`,
  `${founderName} won the ${business.recognition.category} category at the ${business.recognition.event} in ${[...business.recognition.years].reverse().join(", and ")}.`,
  business.practice.tailored,
  business.practice.requestTherapist,
  business.practice.timeOnTable,
].join(" ");

/** How to book a service, for the end of "Offered in Farmingdale; ". */
function howToBook({ booking, callFirst }: ServiceEntry): string {
  const { display } = business.phone;
  if (booking === "phone") return `book ${byPhone}, ${display}.`;
  if (!callFirst) return "book online.";
  return `book the standard service online. ${sentenceCase(callFirst)} should call ${display} first.`;
}

/** Booking guidance for AI assistants, gathered in one place from the facts. */
function bookingNotes(entries: readonly ServiceEntry[]): string[] {
  const deals = firstVisitDeals(business.locations.map((l) => l.slug)).map(({ label, url }) => `[${label}](${url})`);
  const { display, acceptsText } = business.phone;
  const special = entries.flatMap((entry) => {
    if (entry.booking === "phone") {
      const only = entry.studios.length === 1 ? " only" : "";
      const setup = entry.id === "couples-massage" ? ` ${business.couplesTogether}` : "";
      return [`- ${entry.name} is offered in ${townNames(entry.studios)}${only}.${setup} Book ${byPhone}, ${display}.`];
    }
    if (entry.callFirst) {
      return [`- ${entry.name}: ${howToBook(entry)}`];
    }
    return [];
  });
  return [
    `- ${sentenceCase(business.preferredBooking)} booking is preferred. The number, ${display}, takes calls${acceptsText ? " and texts" : ""}.`,
    `- ${business.firstVisitOffer} To get it, book online through ${deals.join(" or ")}. If something is not listed on an offer page, call ${display}: ${business.firstVisitOfferUnlisted}. ${business.firstVisitBooking}`,
    ...business.locations.map((l) => `- Book ${l.name} online: ${l.bookingUrl}`),
    ...special,
  ];
}

/** "Prices in Farmingdale: [60 min $140](url), ... ", once per studio, with direct booking links where confirmed. */
function pricesOf(entry: ServiceEntry): string {
  return entry.studios
    .flatMap((slug) => {
      const list = entry.prices?.[slug];
      if (!list?.length) return [];
      const each = list.map((row) => {
        const { length, price } = priceLabels(row);
        const url = priceBookingUrl(slug, row);
        return url ? `[${length} ${price}](${url})` : `${length} ${price}`;
      });
      return [`Prices in ${studio(slug).locality}: ${each.join(", ")}. `];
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
    "### How to book",
    "",
    ...bookingNotes(entries),
    "",
    "### Prices",
    "",
    priceNote,
    "",
    "### Policies",
    "",
    ...Object.values(business.policies).map((policy) => `- ${policy}`),
    "",
    "## About",
    "",
    `${link(aboutHeading, canonicalUrl(path("about")))}: ${aboutDetails}`,
    "",
    "## Studios",
    "",
    ...business.locations.map(studioLine),
    "",
    "## Services",
    "",
    ...entries.map(serviceLine),
    "",
  ].join("\n");
}
