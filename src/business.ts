// The business facts the site may state. Every value here traces to a row in
// private/research/business-facts.md (kept on the maintainer's machine). Add a fact there, with its source, before
// adding it here.

export type StudioSlug = "farmingdale" | "wantagh";

export type Day = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

/** With `byAppointment`, the times are the window appointments are offered in, not hours to walk in. */
export type DayHours = "closed" | "by-appointment" | { opens: string; closes: string; byAppointment?: true }; // "09:00"

/** A well-known place in the studio's own town. The business has no tie to it. */
export interface NearbyPlace {
  name: string;
  has: string; // what people go there for, in the plural: "golf courses"
  locality: string;
}

export interface Location {
  slug: StudioSlug;
  name: string;
  displayName: string;
  streetAddress: string;
  locality: string;
  region: "NY";
  postalCode: string;
  country: "US"; // for structured data; the written address leaves it out
  inside: string;
  bookingUrl: string;
  massageBookId: number;
  firstVisitDeal: { url: string; notFor?: readonly ServiceId[] }; // where the first-visit offer is booked
  opened: string;
  rooms: number;
  partition?: true; // between its rooms; it opens to make one room for a couples massage
  parking: readonly string[];
  areaServed?: string;
  coordinates: { latitude: number; longitude: number };
  nearby?: readonly NearbyPlace[];
  hours?: Partial<Record<Day, DayHours>>;
}

export type ServiceId =
  | "swedish"
  | "deep-tissue"
  | "hot-stone"
  | "lymphatic-drainage"
  | "prenatal"
  | "buccal"
  | "head-or-foot"
  | "pre-sports"
  | "sports"
  | "couples-massage";

export interface Service {
  id: ServiceId;
  name: string; // as the owner lists it
  studios: readonly StudioSlug[]; // at least one
  booking: "online" | "phone";
  restriction?: string; // who it is not for, in one sentence
  callFirst?: string; // who the restriction asks to call, in its own words
  prices?: Prices; // absent where no price is confirmed, and then nothing is shown
}

/** A session's length in minutes, list price in dollars, and MassageBook service_id when bookable online. */
export type Price = readonly [minutes: number, dollars: number, bookingId?: number];

/** The prices at each studio that offers the service, the shortest session first. */
export type Prices = Partial<Record<StudioSlug, readonly Price[]>>;

export const DAYS: readonly Day[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

const both: readonly StudioSlug[] = ["farmingdale", "wantagh"];
const farmingdaleOnly: readonly StudioSlug[] = ["farmingdale"];

// Source for prices and MassageBook service_ids: the owner's two booking listings, read 2026-12-27 and
// 2026-12-30; the maintainer approved showing prices and deep links. When prices change, change pricesAsOf below too.
// Couples massage is on neither listing's menu, so it has none.
const services: readonly Service[] = [
  {
    id: "swedish",
    name: "Swedish Massage",
    studios: both,
    booking: "online",
    prices: {
      farmingdale: [
        [30, 80, 1569321],
        [60, 140, 1569322],
        [80, 170, 1569323],
        [100, 200, 1569324],
      ],
      wantagh: [
        [30, 80, 909480],
        [60, 140, 821325],
        [80, 170, 909479],
        [100, 200, 1049862],
      ],
    },
  },
  {
    id: "deep-tissue",
    name: "Deep Tissue Massage",
    studios: both,
    booking: "online",
    prices: {
      farmingdale: [
        [30, 95, 1569326],
        [60, 150, 1569327],
        [80, 180, 1569328],
        [100, 210, 1569329],
      ],
      wantagh: [
        [60, 150, 1215024],
        [80, 180, 1215025],
        [100, 210, 1215026],
      ],
    },
  },
  {
    id: "hot-stone",
    name: "Hot Stone Massage",
    studios: both,
    booking: "online",
    prices: {
      farmingdale: [
        [60, 150, 1569334],
        [80, 180, 1569335],
        [100, 205, 1569336],
      ],
      wantagh: [
        [60, 145, 1215009],
        [80, 175, 1215010],
        [100, 205, 1215011],
      ],
    },
  },
  {
    id: "lymphatic-drainage",
    name: "Manual Lymphatic Drainage",
    studios: both,
    booking: "online",
    restriction: "The standard service is not for post-operative clients. Please call first.",
    callFirst: "post-operative clients",
    prices: {
      farmingdale: [
        [45, 110, 1569344],
        [60, 140, 1569345],
        [80, 170, 1569346],
      ],
      wantagh: [
        [45, 110, 900598],
        [60, 140, 1093404],
        [80, 170, 1093405],
      ],
    },
  },
  {
    id: "prenatal",
    name: "Prenatal Massage",
    studios: both,
    booking: "online",
    restriction: "Not available for high-risk pregnancies.",
    prices: {
      farmingdale: [
        [30, 80, 1569353],
        [60, 140, 1569354],
        [80, 170, 1569355],
      ],
      wantagh: [
        [30, 80, 909482],
        [60, 140, 909481],
        [80, 170, 821337],
      ],
    },
  },
  {
    id: "buccal",
    name: "Buccal Massage",
    studios: both,
    booking: "online",
    prices: {
      farmingdale: [[70, 180, 1569378]],
      wantagh: [[70, 180, 1558416]],
    },
  },
  {
    id: "head-or-foot",
    name: "Therapeutic Head or Foot Massage",
    studios: both,
    booking: "online",
    prices: {
      farmingdale: [[30, 90, 1861928]],
      wantagh: [[30, 90, 1828657]],
    },
  },
  {
    id: "pre-sports",
    name: "Pre-Sports Massage",
    studios: farmingdaleOnly,
    booking: "online",
    prices: {
      farmingdale: [[45, 100, 1807981]],
    },
  },
  {
    id: "sports",
    name: "Sports Massage",
    studios: farmingdaleOnly,
    booking: "online",
    prices: {
      farmingdale: [[45, 100, 1807982]],
    },
  },
  { id: "couples-massage", name: "Couples Massage", studios: farmingdaleOnly, booking: "phone" },
];

/** A day's appointment window. */
const appointments = (opens: string, closes: string): DayHours => ({ opens, closes, byAppointment: true });

// Source for each studio's coordinates and hours: the studio's booking listing, read 2026-12-27.
const locations: readonly Location[] = [
  {
    slug: "farmingdale",
    name: "Farmingdale",
    displayName: "Well Kneaded Massage Farmingdale",
    streetAddress: "337 Main Street, Suites 403 + 404",
    locality: "Farmingdale",
    region: "NY",
    postalCode: "11735",
    country: "US",
    inside: "Salon Culture Suites",
    // Not the shorter /biz/ address: MassageBook forwards that here by script, and the browser's Back button then
    // returns to the forwarding page, which sends the visitor to MassageBook again instead of back to this site.
    bookingUrl: "https://www.massagebook.com/therapists/well-kneaded-massage-li?src=external",
    massageBookId: 17499905,
    // Source: maintainer, 2026-12-31. The deal page, read that day, does not list lymphatic drainage.
    firstVisitDeal: {
      url: "https://www.massagebook.com/well-kneaded-massage-li/massage/deals/20-Off-First-Time-Clients/212021?ncf_source=friendly_url&src=external",
      notFor: ["lymphatic-drainage"],
    },
    opened: "August 2024",
    rooms: 2,
    partition: true,
    parking: ["The lot is metered from 5pm, Monday to Saturday.", "Head-in parking only."],
    coordinates: { latitude: 40.731319, longitude: -73.445288 },
    // Source: New York State Parks, https://parks.ny.gov/parks/108 (99 Quaker Meeting House Road, Farmingdale, NY 11735).
    nearby: [{ name: "Bethpage State Park", has: "golf courses", locality: "Farmingdale" }],
    hours: {
      monday: "closed",
      tuesday: appointments("09:00", "19:00"),
      wednesday: appointments("09:00", "19:00"),
      thursday: appointments("09:00", "19:00"),
      friday: appointments("09:00", "19:00"),
      saturday: appointments("09:00", "19:00"),
      sunday: appointments("09:00", "19:00"),
    },
  },
  {
    slug: "wantagh",
    name: "Wantagh",
    displayName: "Well Kneaded Massage Wantagh",
    streetAddress: "3001 Merrick Road, Suite 102",
    locality: "Wantagh",
    region: "NY",
    postalCode: "11793",
    country: "US",
    inside: "Salon Culture Suites",
    bookingUrl: "https://www.massagebook.com/therapists/WellKneadedMassageLI?src=external",
    massageBookId: 10600166,
    // Source: maintainer, 2026-12-31.
    firstVisitDeal: {
      url: "https://www.massagebook.com/WellKneadedMassageLI/massage/deals/20-Off-First-Time-Client/212017?ncf_source=friendly_url&src=external",
    },
    opened: "2020",
    rooms: 1,
    parking: ["Valet parking on Saturdays."],
    areaServed: "Long Island’s South Shore",
    coordinates: { latitude: 40.6639649, longitude: -73.5156 },
    hours: {
      monday: appointments("10:00", "13:30"),
      tuesday: appointments("10:00", "14:00"),
      wednesday: appointments("10:00", "18:00"),
      thursday: "closed",
      friday: appointments("09:00", "19:00"),
      saturday: appointments("09:00", "19:00"),
      sunday: appointments("09:00", "19:00"),
    },
  },
];

export const business = {
  name: "Well Kneaded Massage LI",
  legalName: "Well Kneaded Massage LI, LLC",
  url: "https://wellkneadedmassageli.com",
  tagline: "It’s Nice to be Kneaded",
  practitioners: "licensed massage therapists",
  // Source for acceptsText and preferredBooking: maintainer, 2026-12-27.
  phone: { display: "(516) 749-8219", e164: "+15167498219", acceptsText: true },
  preferredBooking: "online",
  social: {
    facebook: "https://facebook.com/108946857553568",
    instagram: "https://instagram.com/well.kneaded.massage.li",
  },
  policies: {
    minors:
      "Clients aged 13 to 17 must be female, with a parent or guardian in the room and a signed consent form.",
    giftCertificates: "Gift certificates are sold through MassageBook and are non-refundable.",
  },
  // Source: maintainer, 2026-12-27.
  founder: {
    givenName: "Allison",
    familyName: "Morelli",
    role: "licensed massage therapist",
    // Source: the owner's own account of herself on her booking profile, supplied by the maintainer on 2026-12-30.
    // Her words, printed as hers; "and or maybe" tidied to "or maybe".
    statement:
      "Using my hands as well as my heart, I help my clients relax and bring them back to a world where life is manageable. If you’re looking for a break from reality or maybe need some relief from medical issues, I can help. You’ll find me to be friendly, respectful and professional. I love what I do and I hope to share that with the world. Feel free to make an appointment or contact me for any information.",
  },
  // Source: the organiser's winners page for 2025; the owner for 2024, and the
  // maintainer, on 2026-12-30, that the category was the same in both years.
  recognition: {
    event: "Long Island Beauty Awards",
    url: "https://beautyaffairli.com/beauty-awards",
    years: [2024, 2025],
    category: "Massage Therapist",
  },
  // Source: maintainer, 2026-12-27; also on both booking listings.
  firstVisitOffer: "New clients get 20% off their first appointment.",
  // Source: maintainer, 2026-12-31. Follows "call <number>" in llms.txt.
  firstVisitOfferUnlisted: "the practice may be able to accommodate you",
  // Source: maintainer, 2026-12-27.
  firstVisitBooking: "First-time clients can book online, like anyone else.",
  // Source: maintainer, 2026-12-27.
  couplesTogether:
    "The two of you are side by side in one room, each with your own massage therapist, and each of you chooses your own massage.",
  // The month the prices were last read from the booking listings.
  pricesAsOf: "December 2026",
  // Source: maintainer, 2026-12-27.
  ownership: "independent",
  // What a client gets. Source: maintainer, 2026-12-27.
  practice: {
    tailored: "Each session is tailored to you.",
    requestTherapist: "Once you find a therapist you like, you can ask for them each time you book.",
    // The same fact, short enough for a search description.
    requestTherapistShort: "You can ask for a therapist you like.",
    timeOnTable: "A 60-minute massage is 60 minutes on the table.",
  },
  locations,
  services,
} as const satisfies {
  name: string;
  legalName: string;
  url: string;
  tagline: string;
  practitioners: string;
  phone: { display: string; e164: string; acceptsText: boolean };
  preferredBooking: "online";
  social: { facebook: string; instagram: string };
  policies: { minors: string; giftCertificates: string };
  founder: { givenName: string; familyName: string; role: string; statement: string };
  recognition: { event: string; url: string; years: number[]; category: string };
  firstVisitOffer: string;
  firstVisitOfferUnlisted: string;
  firstVisitBooking: string;
  couplesTogether: string;
  pricesAsOf: string;
  ownership: "independent";
  practice: { tailored: string; requestTherapist: string; requestTherapistShort: string; timeOnTable: string };
  locations: readonly Location[];
  services: readonly Service[];
};

export function studio(slug: StudioSlug): Location {
  const found = locations.find((l) => l.slug === slug);
  if (!found) throw new Error(`no studio: ${slug}`);
  return found;
}

/** Where the first-visit offer is booked at these studios, leaving out a studio whose deal does not cover the service. */
export function firstVisitDeals(slugs: readonly StudioSlug[], service?: ServiceId): { name: string; label: string; url: string }[] {
  return slugs
    .map(studio)
    .filter(({ firstVisitDeal }) => !service || !firstVisitDeal.notFor?.includes(service))
    .map(({ name, firstVisitDeal }) => ({ name, label: `${name}’s offer page`, url: firstVisitDeal.url }));
}

/** A studio's address on one line, written the same way everywhere. */
export function addressLine(l: Location): string {
  return `${l.streetAddress}, ${l.locality}, ${l.region} ${l.postalCode}`;
}

/** A studio's hours, or undefined unless all seven days are known. */
export function fullHours(l: Location): Record<Day, DayHours> | undefined {
  const { hours } = l;
  if (!hours || !DAYS.every((day) => hours[day])) return undefined;
  return hours as Record<Day, DayHours>;
}

/** The days of a week that have the same hours, together, in the order each first comes. */
export function daysByHours(week: Record<Day, DayHours>): { hours: DayHours; days: Day[] }[] {
  const groups = Map.groupBy(DAYS, (day) => JSON.stringify(week[day]));
  return [...groups.values()].map((days) => ({ hours: week[days[0]], days }));
}

export function servicesAt(slug: StudioSlug): readonly Service[] {
  return services.filter((s) => s.studios.includes(slug));
}

/** The studios that offer a service at the same lengths and prices, with those prices. */
export interface PriceGroup {
  studios: readonly StudioSlug[];
  prices: readonly Price[];
}

/** Whether PriceList links any of a service's prices at these studios: only a list that is one studio's does. */
export function hasPriceLinks(service: Service, studios: readonly StudioSlug[]): boolean {
  return priceGroups(service, studios).some(
    (g) => g.studios.length === 1 && g.prices.some((row) => priceBookingUrl(g.studios[0], row)),
  );
}

/** Direct MassageBook booking link for one session length at a studio. */
export function priceBookingUrl(slug: StudioSlug, [, , bookingId]: Price): string | undefined {
  if (!bookingId) return undefined;
  return `https://www.massagebook.com/business/${studio(slug).massageBookId}/booking/?service_id=${bookingId}&src=external`;
}

/** Direct booking link for a service with a single duration at this studio, or the studio's booking page. */
export function serviceBookingUrl(service: Service, slug: StudioSlug): string {
  const list = service.prices?.[slug];
  if (list?.length === 1) return priceBookingUrl(slug, list[0]) ?? studio(slug).bookingUrl;
  return studio(slug).bookingUrl;
}

/**
 * A service's prices at these studios. One group where lengths and prices agree,
 * one for each studio where any differs, and none where no price is confirmed.
 */
export function priceGroups({ prices }: Service, at: readonly StudioSlug[]): PriceGroup[] {
  const each = at.flatMap((slug) => (prices?.[slug] ? [{ studios: [slug], prices: prices[slug] }] : []));
  const amounts = (list: readonly Price[]) => list.map(([minutes, dollars]) => [minutes, dollars]);
  const same = new Set(each.map((group) => JSON.stringify(amounts(group.prices)))).size === 1;
  return same ? [{ studios: each.flatMap((group) => group.studios), prices: each[0].prices }] : each;
}

/**
 * What is wrong with a service's prices, if it has any: every studio that offers
 * it needs a list, no other may have one, and each list runs from the shortest
 * session to the longest in whole minutes and dollars (with an optional positive
 * integer MassageBook service_id).
 */
export function priceProblems({ id, studios, prices }: Service): string[] {
  if (!prices) return [];
  const whole = (n: number) => Number.isInteger(n) && n > 0;
  const validPrice = (price: Price) =>
    (price.length === 2 || price.length === 3) &&
    whole(price[0]) &&
    whole(price[1]) &&
    (price[2] === undefined || whole(price[2]));
  const priced = Object.keys(prices) as StudioSlug[];
  return [
    ...studios.filter((slug) => !prices[slug]?.length).map((slug) => `"${id}" has no prices for ${slug}`),
    ...priced.filter((slug) => !studios.includes(slug)).map((slug) => `"${id}" has prices for ${slug}, which does not offer it`),
    ...priced.flatMap((slug) => {
      const list = prices[slug] ?? [];
      const inOrder = list.every(([minutes], i) => i === 0 || minutes > list[i - 1][0]);
      return inOrder && list.every(validPrice)
        ? []
        : [`"${id}" has a malformed price list for ${slug}`];
    }),
  ];
}

/** What the other studio offers and this one does not. */
export function servicesMissingAt(slug: StudioSlug, other: StudioSlug): readonly Service[] {
  return servicesAt(other).filter((s) => !s.studios.includes(slug));
}

/** What this studio offers and no other studio does. */
export function servicesOnlyAt(slug: StudioSlug): readonly Service[] {
  return servicesAt(slug).filter((s) => s.studios.length === 1);
}

/** Couples massage at a studio that offers it, while it is booked by phone. */
export function couplesByPhone(slug: StudioSlug): Service | undefined {
  return servicesAt(slug).find((s) => s.id === "couples-massage" && s.booking === "phone");
}

export function path(page: "home" | StudioSlug | "about" | "services"): string {
  return page === "home" ? "/" : `/${page}`;
}

export function servicePath(s: Service, ownPage: boolean): string {
  return `${path("services")}${ownPage ? "/" : "#"}${s.id}`;
}

/**
 * The canonical URL for a page, from its site path ("/about") or
 * from the built file's path as Astro reports it ("/about.html").
 */
export function canonicalUrl(path: string): string {
  if (!path.startsWith("/")) throw new Error(`path must start with "/": ${path}`);
  const clean = path
    .replace(/\.html$/, "")
    .replace(/\/index$/, "/")
    .replace(/(.)\/+$/, "$1");
  return business.url + clean;
}
