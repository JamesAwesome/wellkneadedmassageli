// /llms.txt, the plain-text summary of the business for AI assistants, in the
// format of llmstxt.org. Generated from the facts, never typed by hand.
import { business, canonicalUrl, path, studio, type Location } from "./business";
import type { ServiceEntry } from "./services";
import { serviceUrl } from "./structured-data";

const link = (name: string, url: string) => `- [${name}](${url})`;

function studioLine(l: Location): string {
  const address = `${l.streetAddress}, ${l.locality}, ${l.region} ${l.postalCode} (inside ${l.inside})`;
  return `${link(l.displayName, canonicalUrl(path(l.slug)))}: ${address}. Phone ${business.phone.display}. Book online: ${l.bookingUrl}`;
}

function serviceLine(entry: ServiceEntry): string {
  const towns = entry.studios.map((slug) => studio(slug).locality).join(" and ");
  const booking = entry.booking === "online" ? "book online" : `book by phone, ${business.phone.display}`;
  const notes = [entry.prose.summary, `Offered in ${towns}; ${booking}.`, entry.restriction];
  return `${link(entry.name, serviceUrl(entry))}: ${notes.filter(Boolean).join(" ")}`;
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
    link("Table Talk Society", canonicalUrl(path("table-talk-society"))),
    "",
  ].join("\n");
}
