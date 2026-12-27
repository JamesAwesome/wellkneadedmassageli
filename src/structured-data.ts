// schema.org JSON-LD, generated from the facts. Pages never type it by hand.
import { business, canonicalUrl, DAYS, fullHours, path, studio, type Location, type StudioSlug } from "./business";
import type { ServiceEntry } from "./services";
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

/** A service's full URL: its own page, or its place on the services page. */
export function serviceUrl(entry: ServiceEntry): string {
  // entry.path is a page, or an anchor on one; canonicalUrl takes only the page.
  const [page, anchor] = entry.path.split("#");
  return anchor ? `${canonicalUrl(page)}#${anchor}` : canonicalUrl(page);
}

export function serviceLd(entry: ServiceEntry): object {
  return {
    "@context": context,
    "@type": "Service",
    name: entry.name,
    url: serviceUrl(entry),
    provider: entry.studios.map((slug) => ({ "@id": studioId(slug) })),
  };
}
