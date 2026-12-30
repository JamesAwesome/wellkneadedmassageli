// schema.org JSON-LD, generated from the facts. Pages never type it by hand, and
// everything in it is also in the page's text. The two exceptions are
// addressCountry, which the written address leaves out, and geo, the point on a
// map that the address stands for.
import {
  business,
  canonicalUrl,
  daysByHours,
  fullHours,
  path,
  priceBookingUrl,
  studio,
  type Location,
  type StudioSlug,
} from "./business";
import { serviceUrl, type ServiceEntry } from "./services";
import { aboutHeading, dayName, priceLabels, townsOf } from "./words";

const context = "https://schema.org";

export const ORG_ID = `${canonicalUrl(path("home"))}#organization`;

export function studioId(slug: StudioSlug): string {
  return `${canonicalUrl(path(slug))}#studio`;
}

/** A file in public/: its address stays the same from one build to the next, unlike an image Astro resizes. */
const file = (name: string) => canonicalUrl(`/${name}`);

/** A studio as any page names it: what it is called, and how to find and call it. */
function studioNode(l: Location): object {
  return {
    "@type": "HealthAndBeautyBusiness",
    "@id": studioId(l.slug),
    name: l.displayName,
    url: canonicalUrl(path(l.slug)),
    address: {
      "@type": "PostalAddress",
      streetAddress: l.streetAddress,
      addressLocality: l.locality,
      addressRegion: l.region,
      postalCode: l.postalCode,
      addressCountry: l.country,
    },
    geo: { "@type": "GeoCoordinates", ...l.coordinates },
    telephone: business.phone.e164,
  };
}

/**
 * When a studio takes appointments, an entry for the days that share the same
 * times. A closed day has none, which reads as closed, so there are no entries
 * at all unless every day is known and every open day has its times.
 */
export function openingHoursLd(l: Location): object[] | undefined {
  const week = fullHours(l);
  if (!week) return undefined;
  const spec: object[] = [];
  for (const { hours, days } of daysByHours(week)) {
    if (hours === "closed") continue;
    if (hours === "by-appointment") return undefined;
    spec.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days.map((day) => `${context}/${dayName(day)}`),
      opens: hours.opens,
      closes: hours.closes,
    });
  }
  return spec;
}

/** A studio with its hours, for the pages whose text gives them: its own, and those of its services. */
function studioWithHours(l: Location): object {
  const openingHours = openingHoursLd(l);
  return { ...studioNode(l), ...(openingHours && { openingHoursSpecification: openingHours }) };
}

/** The studio's photograph, for the pages that show it. */
const studioImage = (l: Location) => ({ image: file(`studio-${l.slug}.jpg`) });

/**
 * The practice. `pictures: false` is for a page that shows neither the logo nor
 * the studios; `founder: true` is for a page whose text names the founder.
 */
export function organizationLd({ pictures = true, founder = false } = {}): object {
  return {
    "@context": context,
    "@type": "Organization",
    "@id": ORG_ID,
    name: business.name,
    url: canonicalUrl(path("home")),
    ...(pictures && { logo: file("logo.jpg") }),
    telephone: business.phone.e164,
    sameAs: [business.social.facebook, business.social.instagram],
    ...(founder && { founder: {
      "@type": "Person",
      name: `${business.founder.givenName} ${business.founder.familyName}`,
      givenName: business.founder.givenName,
      familyName: business.founder.familyName,
      jobTitle: `Founder, ${business.founder.role}`,
      worksFor: { "@id": ORG_ID },
    } }),
    subOrganization: business.locations.map((l) => ({ ...studioNode(l), ...(pictures && studioImage(l)) })),
  };
}

/** The About page. The organisation it is about is a node of its own beside it. */
export function aboutPageLd(): object {
  return {
    "@context": context,
    "@type": "AboutPage",
    name: aboutHeading,
    url: canonicalUrl(path("about")),
    mainEntity: { "@id": ORG_ID },
  };
}

/** Breadcrumb navigation for inner pages, matching the site hierarchy. */
export function breadcrumbLd(trail: readonly { name: string; path: string }[]): object {
  const items = [{ name: business.name, path: path("home") }, ...trail];
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path: pagePath }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: canonicalUrl(pagePath),
    })),
  };
}

/** Strip tracking query parameters from an external profile URL for schema.org sameAs. */
function canonicalProfileUrl(href: string): string {
  const url = new URL(href);
  url.search = "";
  return url.href;
}

/** A studio, for its own page, with the services that page describes. */
export function studioLd(slug: StudioSlug, services: readonly ServiceEntry[]): object {
  const l = studio(slug);
  return {
    "@context": context,
    ...studioWithHours(l),
    ...studioImage(l),
    sameAs: [canonicalProfileUrl(l.bookingUrl)],
    parentOrganization: { "@id": ORG_ID },
    potentialAction: { "@type": "ReserveAction", target: l.bookingUrl },
    // schema.org lists what a business offers as Offers. Each of these says what
    // the service is; the service itself carries this studio's prices.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Massage services in ${l.name}`,
      itemListElement: services.map((entry) => ({ "@type": "Offer", itemOffered: service(entry, [slug]) })),
    },
  };
}

/** An Offer for each length and price at each studio, with its direct booking link when confirmed. */
function priceOffers(entry: ServiceEntry, at: readonly StudioSlug[]): object[] {
  return at.flatMap((slug) =>
    (entry.prices?.[slug] ?? []).map((price) => {
      const url = priceBookingUrl(slug, price);
      return {
        "@type": "Offer",
        name: priceLabels(price).length,
        price: price[1],
        priceCurrency: "USD",
        ...(url && { url }),
        offeredBy: [{ "@id": studioId(slug) }],
      };
    }),
  );
}

/**
 * A service as the page shows it: at these studios, with their prices. A
 * studio's own page speaks for that studio alone, so it names no other as the
 * provider or the area.
 */
function service(entry: ServiceEntry, at: readonly StudioSlug[] = entry.studios): object {
  const offers = priceOffers(entry, at);
  return {
    "@type": "Service",
    name: entry.name,
    url: serviceUrl(entry),
    description: entry.prose.summary,
    areaServed: at.map((slug) => townsOf([slug])),
    provider: at.map((slug) => ({ "@id": studioId(slug) })),
    ...(offers.length > 0 && { offers }),
  };
}

/** One service, for its own page, which gives each studio's name, address, hours and phone too. */
export function serviceLd(entry: ServiceEntry): object {
  return { "@context": context, ...service(entry), provider: entry.studios.map((slug) => studioWithHours(studio(slug))) };
}

/** Every service, for the page that lists them all. */
export function servicesListLd(entries: readonly ServiceEntry[]): object {
  return {
    "@context": context,
    "@type": "ItemList",
    itemListElement: entries.map((entry, i) => ({ "@type": "ListItem", position: i + 1, item: service(entry) })),
  };
}
