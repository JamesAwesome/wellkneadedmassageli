// /llms.txt, the plain-text summary of the business for AI assistants, in the
// format of llmstxt.org. Generated from the facts, never typed by hand.
import { addressLine, business, canonicalUrl, path, studio, tableTalkSociety, type Location } from "./business";
import { serviceUrl, type ServiceEntry } from "./services";

const link = (name: string, url: string) => `- [${name}](${url})`;

function studioLine(l: Location): string {
  const address = `${addressLine(l)} (inside ${l.inside})`;
  return `${link(l.displayName, canonicalUrl(path(l.slug)))}: ${address}. Phone ${business.phone.display}. Book online: ${l.bookingUrl}`;
}

function serviceLine(entry: ServiceEntry): string {
  const towns = entry.studios.map((slug) => studio(slug).locality).join(" and ");
  const booking = entry.booking === "online" ? "book online" : `book by phone, ${business.phone.display}`;
  // The summary carries the service's restriction, word for word; a test holds it to that.
  return `${link(entry.name, serviceUrl(entry))}: ${entry.prose.summary} Offered in ${towns}; ${booking}.`;
}

export function buildLlmsTxt(entries: readonly ServiceEntry[]): string {
  return [
    `# ${business.name}`,
    "",
    "> Massage therapy at two studios on Long Island, New York: Farmingdale and Wantagh.",
    "",
    "## Studios",
    "",
    ...business.locations.map(studioLine),
    "",
    "## Services",
    "",
    ...entries.map(serviceLine),
    "",
    "## Other",
    "",
    link(tableTalkSociety.name, canonicalUrl(tableTalkSociety.path)),
    "",
  ].join("\n");
}
