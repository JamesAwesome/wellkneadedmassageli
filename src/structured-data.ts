// schema.org JSON-LD, generated from the facts. Pages never type it by hand.
import { business, canonicalUrl, DAYS, fullHours, path, studio, type Location, type StudioSlug } from "./business";
import { serviceUrl, type ServiceEntry } from "./services";
import { dayName } from "./words";

const context = "https://schema.org";

export const ORG_ID = `${canonicalUrl(path("home"))}#organization`;

export function studioId(slug: StudioSlug): string {
  return `${canonicalUrl(path(slug))}#studio`;
}

export function organizationLd(): object {
  return {
    "@context": context,
    "@type": "Organization",
    "@id": ORG_ID,
    name: business.name,
    url: canonicalUrl(path("home")),
    telephone: business.phone.e164,
    sameAs: [business.social.facebook, business.social.instagram],
    subOrganization: business.locations.map((l) => ({
      "@type": "HealthAndBeautyBusiness",
      "@id": studioId(l.slug),
      name: l.displayName,
      url: canonicalUrl(path(l.slug)),
    })),
  };
}

/**
 * Undefined unless all seven days have opening and closing times: markup with a
 * missing time reads as closed.
 */
export function openingHoursLd(l: Location): object[] | undefined {
  const hours = fullHours(l);
  if (!hours) return undefined;
  const spec: object[] = [];
  for (const day of DAYS) {
    const times = hours[day];
    if (typeof times === "string") return undefined;
    spec.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `${context}/${dayName(day)}`,
      opens: times.opens,
      closes: times.closes,
    });
  }
  return spec;
}

export function studioLd(slug: StudioSlug): object {
  const l = studio(slug);
  const openingHours = openingHoursLd(l);
  return {
    "@context": context,
    "@type": "HealthAndBeautyBusiness",
    "@id": studioId(slug),
    name: l.displayName,
    url: canonicalUrl(path(slug)),
    parentOrganization: { "@id": ORG_ID },
    address: {
      "@type": "PostalAddress",
      streetAddress: l.streetAddress,
      addressLocality: l.locality,
      addressRegion: l.region,
      postalCode: l.postalCode,
      addressCountry: l.country,
    },
    telephone: business.phone.e164,
    potentialAction: { "@type": "ReserveAction", target: l.bookingUrl },
    ...(openingHours && { openingHoursSpecification: openingHours }),
  };
}

function service(entry: ServiceEntry): object {
  return {
    "@type": "Service",
    name: entry.name,
    url: serviceUrl(entry),
    provider: entry.studios.map((slug) => ({ "@id": studioId(slug) })),
  };
}

export function serviceLd(entry: ServiceEntry): object {
  return { "@context": context, ...service(entry) };
}

/** Every service, for the page that lists them all. */
export function servicesListLd(entries: readonly ServiceEntry[]): object {
  return {
    "@context": context,
    "@type": "ItemList",
    itemListElement: entries.map((entry, i) => ({ "@type": "ListItem", position: i + 1, item: service(entry) })),
  };
}
