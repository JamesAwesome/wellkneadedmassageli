// The business facts the site may state. Every value here traces to a row in
// private/research/business-facts.md (kept on the maintainer's machine). Add a fact there, with its source, before
// adding it here.

export interface Location {
  slug: "farmingdale" | "wantagh";
  name: string;
  streetAddress: string;
  locality: string;
  region: "NY";
  postalCode: string;
  inside: string;
  bookingUrl: string;
}

export const business = {
  name: "Well Kneaded Massage LI",
  url: "https://wellkneadedmassageli.com",
  tagline: "It’s Nice to be Kneaded",
  phone: { display: "(516) 749-8219", e164: "+15167498219" },
  locations: [
    {
      slug: "farmingdale",
      name: "Farmingdale",
      streetAddress: "337 Main Street, Suites 403 + 404",
      locality: "Farmingdale",
      region: "NY",
      postalCode: "11735",
      inside: "Salon Culture Suites",
      bookingUrl: "https://www.massagebook.com/biz/well-kneaded-massage-li",
    },
    {
      slug: "wantagh",
      name: "Wantagh",
      streetAddress: "3001 Merrick Road, Suite 102",
      locality: "Wantagh",
      region: "NY",
      postalCode: "11793",
      inside: "Salon Culture Suites",
      bookingUrl: "https://www.massagebook.com/therapists/WellKneadedMassageLI",
    },
  ],
} as const satisfies {
  name: string;
  url: string;
  tagline: string;
  phone: { display: string; e164: string };
  locations: readonly Location[];
};

/**
 * The canonical URL for a page, from its site path ("/table-talk-society") or
 * from the built file's path as Astro reports it ("/table-talk-society.html").
 */
export function canonicalUrl(path: string): string {
  if (!path.startsWith("/")) throw new Error(`path must start with "/": ${path}`);
  const clean = path
    .replace(/\.html$/, "")
    .replace(/\/index$/, "/")
    .replace(/(.)\/+$/, "$1");
  return business.url + clean;
}
