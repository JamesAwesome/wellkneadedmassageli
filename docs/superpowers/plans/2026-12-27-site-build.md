# Site Build Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the seven-page site in the approved design, generated from typed facts and Markdown prose, ready for the owner to review on the workers.dev address.

**Architecture:** `src/business.ts` holds every fact. A content collection holds each service's prose, joined to its facts by id in `src/services.ts`. Pages, JSON-LD (`src/structured-data.ts`) and `/llms.txt` (`src/llms.ts`) are all generated from those two sources. The look is locked in `design.md` and `src/styles/tokens.css`.

**Tech Stack:** Astro 7 (static, `build.format: "file"`), Cloudflare Workers static assets, Vitest, linkedom, pnpm 12, Node 26.

**Spec:** `docs/superpowers/specs/2026-12-27-site-design.md`. Read it first; section numbers below refer to it.

## Global Constraints

- pnpm only. Before adding any dependency, check it is the latest release (`npm view <pkg> version`, run from outside the project) and say so in the pull request.
- Every change reaches `main` by pull request. One pull request per group below. An agent does not merge, deploy or tag without the maintainer's approval.
- No business fact that is not in `private/research/business-facts.md`. Service wording comes from `private/research/2026-12-27-massagebook-listings.md`, softened as `private/research/2026-12-27-health-claims-comps.md` suggests. Nothing from `private/` is pasted into the repository except the facts and copy the site itself publishes.
- Not on the site until the owner says so: prices, any individual's name, the awards, the first-time offer, Ultrasound for Pain Relief.
- A missing optional fact renders nothing. A missing required fact fails the build. (Section 5.)
- No client JavaScript and no request to a third-party host. (Task 11 later allows exactly one script.)
- Internal links are root-relative with no trailing slash and no `.html`.
- Every design goes through the `hallmark` skill. After Task 5, `design.md` is the authority.
- Checked at 320, 375, 414 and 768 pixels wide. Text contrast meets WCAG AA.
- `pnpm lint && pnpm check && pnpm test` passes before every commit.

## Review Focus

Each line is pinned by a test in the task named.

1. A service prose file whose id matches no fact (a typo, a renamed service): the build must stop with a message naming the id, not publish a page with no booking method. (Task 2)
2. A studio with only some days' hours known: the page must show no hours table at all, not a table that reads as closed on the missing days. (Tasks 1 and 7)
3. A service booked by phone: its page must not offer an online booking link inside the main content, however the shared components are reused. (Task 8)
4. A value in JSON-LD or `llms.txt` that has drifted from the page (an old phone number, a URL ending `.html`): must fail a test, since no person will notice it. (Tasks 3, 4 and 9)
5. A phone 320 pixels wide: a button label or the long word "Farmingdale" in display type must not wrap to two lines or push the page sideways. (Task 6)

## File Structure

| File | Responsibility |
|---|---|
| `src/business.ts` (modify) | Every fact: business, studios, hours, services. Pure helpers over them. |
| `src/content.config.ts` (create) | The `services` collection and its schema. |
| `src/content/services/<id>.md` (create, 10) | One service's prose and page metadata. |
| `src/services.ts` (create) | Joins service facts to prose; fails on a mismatch. |
| `src/structured-data.ts` (create) | JSON-LD objects for the organisation, a studio, a service. |
| `src/llms.ts`, `src/pages/llms.txt.ts` (create) | The text of `/llms.txt`, and the endpoint that serves it. |
| `design.md`, `src/styles/tokens.css`, `src/styles/base.css` (create) | The locked design system. |
| `src/components/*.astro` (create) | `Header`, `Footer`, `BookingAction`, `StudioPanel`, `Hours`, `ServiceSection`, `JsonLd`. |
| `src/layouts/Base.astro` (modify) | Head, header, footer, share image, JSON-LD slot. |
| `src/pages/*.astro` (create/modify) | `index`, `farmingdale`, `wantagh`, `services`, `services/[slug]`, `table-talk-society`, `404`. |
| `src/assets/` (create) | Images the pages use, processed by Astro. |
| `test/unit/*.test.ts`, `test/site/*.test.ts` | Unit tests per module; built-HTML and serving tests. |

---

## Pull request 1: content model (spec step 1)

Branch `content-model`. No new pages; nothing here depends on the look.

### Task 1: Facts

**Files:** Modify `src/business.ts`, `test/unit/business.test.ts`.

**Interfaces (produces):**

```ts
export type StudioSlug = "farmingdale" | "wantagh";
export type Day = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
export type DayHours = "closed" | "by-appointment" | { opens: string; closes: string }; // "09:00"
export interface Location {
  slug: StudioSlug;
  name: string;          // the town: "Farmingdale"
  displayName: string;   // "Well Kneaded Massage Farmingdale"
  streetAddress: string; locality: string; region: "NY"; postalCode: string;
  inside: string; bookingUrl: string;
  opened: string;        // "August 2024", "2020"
  rooms: number;
  parking: readonly string[];
  hours?: Partial<Record<Day, DayHours>>;
}
export type ServiceId = "swedish" | "deep-tissue" | "hot-stone" | "lymphatic-drainage" | "prenatal"
  | "buccal" | "head-or-foot" | "pre-sports" | "post-sports" | "couples-massage";
export interface Service {
  id: ServiceId;
  name: string;                       // as the owner lists it, e.g. "Manual Lymphatic Drainage"
  studios: readonly StudioSlug[];     // at least one
  booking: "online" | "phone";
  restriction?: string;               // who it is not for, in one sentence
}
export const DAYS: readonly Day[];
export function studio(slug: StudioSlug): Location;
export function fullHours(l: Location): Record<Day, DayHours> | undefined; // undefined unless all seven days are set
export function servicesAt(slug: StudioSlug): readonly Service[];
export function path(page: "home" | StudioSlug | "services" | "table-talk-society"): string;
export function servicePath(s: Service, ownPage: boolean): string; // "/services/<id>" or "/services#<id>"
```

`business` also gains `legalName`, `social: { facebook, instagram }`, `policies: { minors, giftCertificates }` (one sentence each) and `services: readonly Service[]`. Values come from the facts register: its service table gives each service's studios and booking method; Farmingdale's hours are Monday closed and the rest by appointment; Wantagh's are Thursday closed and the rest by appointment; both studios therefore have full hours.

- [ ] **Step 1: Write the failing tests** in `test/unit/business.test.ts`:

```ts
it("lists ten services, each offered somewhere and booked one way", () => {
  expect(business.services).toHaveLength(10);
  for (const s of business.services) {
    expect(s.studios.length).toBeGreaterThan(0);
    expect(["online", "phone"]).toContain(s.booking);
  }
});
it("offers couples massage at Farmingdale only, by phone", () => {
  const c = business.services.find((s) => s.id === "couples-massage")!;
  expect(c.studios).toEqual(["farmingdale"]);
  expect(c.booking).toBe("phone");
});
it("offers the two sports services at Farmingdale only", () => {
  expect(servicesAt("wantagh").map((s) => s.id)).not.toContain("pre-sports");
  expect(servicesAt("farmingdale").map((s) => s.id)).toEqual(expect.arrayContaining(["pre-sports", "post-sports"]));
});
it("says who lymphatic drainage and prenatal massage are not for", () => {
  for (const id of ["lymphatic-drainage", "prenatal"] as const)
    expect(business.services.find((s) => s.id === id)!.restriction).toBeTruthy();
});
it("gives full hours only when all seven days are known", () => {
  expect(fullHours(studio("farmingdale"))!.monday).toBe("closed");
  expect(fullHours(studio("wantagh"))!.thursday).toBe("closed");
  const partial = { ...studio("wantagh"), hours: { monday: "by-appointment" as const } };
  expect(fullHours(partial)).toBeUndefined();
  expect(fullHours({ ...studio("wantagh"), hours: undefined })).toBeUndefined();
});
it("builds service links with no trailing slash", () => {
  const s = business.services[0];
  expect(servicePath(s, true)).toBe(`/services/${s.id}`);
  expect(servicePath(s, false)).toBe(`/services#${s.id}`);
});
```

- [ ] **Step 2:** Run `pnpm test:unit`. Expected: FAIL, `servicesAt` is not exported.
- [ ] **Step 3:** Extend `src/business.ts` to the interfaces above. Keep `canonicalUrl` unchanged.
- [ ] **Step 4:** Run `pnpm lint && pnpm check && pnpm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `Extend the business facts with hours, parking and services`.

### Task 2: Service prose, joined to facts

**Files:** Create `src/content.config.ts`, `src/content/services/<id>.md` × 10, `src/services.ts`, `test/unit/services.test.ts`.

**Interfaces:**
- Consumes: `Service`, `ServiceId`, `business.services`.
- Produces:

```ts
export interface ServiceProse { id: string; title: string; description: string; summary: string; ownPage: boolean; }
export interface ServiceEntry extends Service { prose: ServiceProse; path: string; }
/** Pure. Throws an Error naming every id that has facts and no prose, prose and no facts, or appears twice. */
export function joinServices(facts: readonly Service[], prose: readonly ServiceProse[]): ServiceEntry[];
/** Reads the collection and joins it. Order follows business.services. */
export async function getServices(): Promise<ServiceEntry[]>;
```

Frontmatter schema: `title` (10 to 65 characters), `description` (50 to 160), `summary` (non-empty), `ownPage` (boolean, default false). The file name is the id. `ownPage` is true for `lymphatic-drainage` and `couples-massage` only. The Markdown body is the longer description.

- [ ] **Step 1: Write the failing tests** in `test/unit/services.test.ts`:

```ts
const facts = [{ id: "swedish", name: "Swedish Massage", studios: ["farmingdale"], booking: "online" }] as const;
const prose = { id: "swedish", title: "t".repeat(20), description: "d".repeat(60), summary: "s", ownPage: false };
it("joins a service to its prose and gives it a path", () => {
  expect(joinServices(facts, [prose])[0]).toMatchObject({ id: "swedish", path: "/services#swedish", prose });
});
it("names a prose file that matches no service", () => {
  expect(() => joinServices(facts, [prose, { ...prose, id: "sweedish" }])).toThrow(/sweedish/);
});
it("names a service that has no prose", () => {
  expect(() => joinServices(facts, [])).toThrow(/swedish/);
});
it("refuses the same id twice", () => {
  expect(() => joinServices(facts, [prose, prose])).toThrow(/swedish/);
});
```

- [ ] **Step 2:** Run `pnpm test:unit`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement `joinServices` and `getServices`; define the collection with Astro's `glob` loader.
- [ ] **Step 4: Write the ten prose files.** Source and rules are in Global Constraints. For each: a summary of one or two sentences that stands alone, then what happens in a session and the practical details (clothed or not, targeted or full-body, what to tell the therapist). A service with a `restriction` states it in the summary as well as the body. Where the two listings differ, write what is true of both. No prices.
- [ ] **Step 5:** Nothing calls `getServices()` until Task 4's endpoint does, at build time; from then on a mismatch between the files and the facts stops `pnpm build`. Task 4's site test (all ten service names in `dist/llms.txt`) is what proves the ten files join cleanly.
- [ ] **Step 6:** Run `pnpm lint && pnpm check && pnpm test`. Expected: PASS.
- [ ] **Step 7:** Commit: `Add the services collection and join it to the facts`.

### Task 3: Structured data

**Files:** Create `src/structured-data.ts`, `test/unit/structured-data.test.ts`.

**Interfaces:**
- Consumes: `business`, `studio`, `canonicalUrl`, `ServiceEntry`.
- Produces: `organizationLd(): object`, `studioLd(slug: StudioSlug): object`, `serviceLd(entry: ServiceEntry): object`, and `ORG_ID`, `studioId(slug)`.

Shapes (section 6): the organisation is `Organization` with `@id` `https://wellkneadedmassageli.com/#organization`, `name`, `url`, `telephone` (E.164), `sameAs` (the two social URLs). A studio is `HealthAndBeautyBusiness` with `@id` `<canonical studio URL>#studio`, `name` = `displayName`, `parentOrganization: { "@id": ORG_ID }`, `address` as `PostalAddress`, `telephone`, `url`, and `potentialAction` a `ReserveAction` whose `target` is the booking URL. No `openingHoursSpecification` unless every day is an `{ opens, closes }` pair. A service is `Service` with `name`, `url`, and `provider` an array of `{ "@id": studioId(slug) }` for each studio offering it. No ratings, reviews, awards or prices.

- [ ] **Step 1: Write the failing tests:**

```ts
it("marks each studio up as its own business under the organisation", () => {
  const f = studioLd("farmingdale") as any;
  expect(f["@type"]).toBe("HealthAndBeautyBusiness");
  expect(f.name).toBe("Well Kneaded Massage Farmingdale");
  expect(f.parentOrganization["@id"]).toBe(ORG_ID);
  expect(f.address.postalCode).toBe("11735");
  expect(f.telephone).toBe("+15167498219");
  expect(f.url).toBe("https://wellkneadedmassageli.com/farmingdale");
});
it("leaves hours out when they are by appointment", () => {
  expect(studioLd("farmingdale")).not.toHaveProperty("openingHoursSpecification");
});
it("names only the studios that offer a service", () => {
  const couples = joinedFixture("couples-massage");
  expect((serviceLd(couples) as any).provider).toEqual([{ "@id": studioId("farmingdale") }]);
});
it("never emits a URL ending in .html, a rating or a price", () => {
  const all = JSON.stringify([organizationLd(), studioLd("wantagh"), serviceLd(joinedFixture("swedish"))]);
  expect(all).not.toMatch(/\.html|aggregateRating|review|price/i);
});
```

- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement. **Step 4:** Run all checks. Expected: PASS.
- [ ] **Step 5:** Commit: `Generate structured data from the facts`.

### Task 4: llms.txt

**Files:** Create `src/llms.ts`, `src/pages/llms.txt.ts`, `test/unit/llms.test.ts`; modify `test/site/pages.test.ts`.

**Interfaces:** Produces `buildLlmsTxt(entries: readonly ServiceEntry[]): string`. Format follows llmstxt.org: an `# ` title with the business name, a `> ` one-sentence summary, then `## Studios` (each: display name, full address, phone, booking URL, page URL), `## Services` (each: name, page URL, the summary, where offered, how booked), `## Other` (Table Talk Society URL). Every URL is from `canonicalUrl`.

- [ ] **Step 1: Write the failing tests:** the output starts with `# Well Kneaded Massage LI`; contains both street addresses, `(516) 749-8219` and both booking URLs exactly as in `business`; lists all ten service names; contains no `.html`; for couples massage says it is booked by phone.
- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement both files; the endpoint returns `text/plain; charset=utf-8`.
- [ ] **Step 4:** Add to `test/site/pages.test.ts`: `dist/llms.txt` exists and contains both booking URLs.
- [ ] **Step 5:** Run all checks. Expected: PASS. Commit: `Generate llms.txt from the facts`.
- [ ] **Step 6:** Open the pull request. Update the handoff.

---

## Pull request 2: design system and home page (spec step 2)

Branch `design-home`.

### Task 5: Design system, layout, header and footer

**Files:** Create `design.md`, `src/styles/tokens.css`, `src/styles/base.css`, `src/components/Header.astro`, `Footer.astro`, `BookingAction.astro`, `JsonLd.astro`, `src/assets/` (the three images from `content/source-assets/`), `public/share.jpg`; modify `src/layouts/Base.astro`, `package.json`, `test/site/pages.test.ts`.

**Interfaces (produces):**
- `Base.astro` props: `title`, `description`, `noindex?`, `jsonLd?: object | object[]`, `shareImage?: string` (defaults to `/share.jpg`).
- `BookingAction.astro` props: `studio: StudioSlug`, `variant: "solid" | "outline"`, `label?: string` (default `Book <town>`). Renders a link to that studio's booking URL.
- Header: the business name linking to `/`; links to `/services`, `/farmingdale`, `/wantagh`; the phone as a `tel:` link. A navigation link is added only when its page exists, so this task ships the header with the home link and phone, and Tasks 7 and 8 add theirs.
- Footer: both studios' names, addresses and booking links; the phone; the social links; `/table-talk-society`.

- [ ] **Step 1:** Invoke the `hallmark` skill with the spec's section 8 as the brief: theme route custom, already chosen; the tokens in that section are the starting values. Produce `design.md` (palette, type scale, spacing scale, component voice for buttons, panels, rules and lists, the no-italic-headings and gold-is-ornament-only rules) and `src/styles/tokens.css`.
- [ ] **Step 2:** Add the fonts as dependencies, self-hosted: Young Serif and Instrument Sans (400 and 700) from Fontsource. Check each is the latest release first. Declare `@font-face` through the packages' CSS, `font-display: swap`.
- [ ] **Step 3: Write the failing tests** in `test/site/pages.test.ts`, for every indexable page:

```ts
it("offers both booking pages and the phone, site-wide", () => {
  const hrefs = [...doc.querySelectorAll("header a, footer a")].map((a) => a.getAttribute("href"));
  for (const l of business.locations) expect(hrefs).toContain(l.bookingUrl);
  expect(hrefs).toContain(`tel:${business.phone.e164}`);
});
it("gives every image alt text and dimensions", () => {
  for (const img of doc.querySelectorAll("img")) {
    expect(img.hasAttribute("alt")).toBe(true);
    expect(img.getAttribute("width")).toBeTruthy();
    expect(img.getAttribute("height")).toBeTruthy();
  }
});
it("requests nothing from another host", () => {
  const urls = [...doc.querySelectorAll("link[href], img[src], script[src], source[srcset]")]
    .map((e) => e.getAttribute("href") ?? e.getAttribute("src") ?? e.getAttribute("srcset") ?? "");
  for (const u of urls.filter((u) => /^https?:/.test(u))) expect(u.startsWith(origin)).toBe(true);
});
it("has a share image", () => {
  expect(doc.querySelector('meta[property="og:image"]')?.getAttribute("content")).toMatch(/^https:\/\/wellkneadedmassageli\.com\//);
});
it("uses no internal link with a trailing slash or .html", () => {
  for (const a of doc.querySelectorAll('a[href^="/"]')) expect(a.getAttribute("href")).toMatch(/^\/$|^\/[^.]*[^/.]$|^\/[^.]*#/);
});
```

  Table Talk Society is exempt from the first test (section 4): skip it for `table-talk-society.html`.
- [ ] **Step 4:** Run `pnpm test`. Expected: FAIL on the first and fourth.
- [ ] **Step 5:** Build the layout, header, footer, `BookingAction` and `JsonLd`. Make `public/share.jpg` (1200 × 630, the logo and the business name on the paper colour) with a one-off script using `sharp`, and commit the image and the script in `scripts/`.
- [ ] **Step 6:** Run all checks. Expected: PASS. Commit: `Add the design system and the base layout`.

### Task 6: Home page

**Files:** Modify `src/pages/index.astro`; create `src/components/StudioPanel.astro`.

**Interfaces:** `StudioPanel.astro` props: `studio: StudioSlug`, `variant: "solid" | "outline"`, `image?: ImageMetadata`, `imageAlt?: string`, `mirror?: boolean`. With no `image` it renders a panel that looks finished without one.

**Content (section 4 and 8):** title `Well Kneaded Massage LI | Massage in Farmingdale & Wantagh, NY`; the tagline as the largest line; `h1` `Massage therapy in Farmingdale and Wantagh`; the Farmingdale panel first with the room photograph and a solid button; the Wantagh panel beneath, mirrored, no photograph, outline button; the service list as a run-in list, each name linking to `servicePath`; JSON-LD `organizationLd()`.

- [ ] **Step 1: Write the failing test** in `test/site/pages.test.ts`:

```ts
describe("the home page", () => {
  const doc = load("index.html");
  it("leads with Farmingdale's booking page, then Wantagh's", () => {
    const main = [...doc.querySelectorAll("main a")].map((a) => a.getAttribute("href"));
    const [f, w] = business.locations.map((l) => main.indexOf(l.bookingUrl));
    expect(f).toBeGreaterThanOrEqual(0);
    expect(w).toBeGreaterThan(f);
  });
  it("uses the descriptive line as its h1, not the tagline", () => {
    expect(doc.querySelector("h1")?.textContent).toMatch(/Farmingdale and Wantagh/);
  });
  it("carries the organisation's structured data, matching the facts", () => {
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(JSON.stringify(ld)).toContain(business.phone.e164);
  });
});
```

- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Build the page. Link each service only once its page exists: until Task 8 the list is plain text.
- [ ] **Step 4:** Run all checks. Expected: PASS.
- [ ] **Step 5: Check it by eye.** Run `pnpm preview`; at 320, 375, 414 and 768 pixels wide confirm: no sideways scroll; no button label on two lines; "Farmingdale" in display type on one line; at 375 a Farmingdale booking action is visible without scrolling. Run `hallmark audit` on the built page and fix what it finds.
- [ ] **Step 6:** Commit: `Build the home page`. Open the pull request; its preview URL is what the maintainer approves, including the photo-less Wantagh panel. Update the handoff.

---

## Pull request 3: the two studio pages (spec step 3)

Branch `studio-pages`.

### Task 7: `/farmingdale` and `/wantagh`

**Files:** Create `src/pages/farmingdale.astro`, `src/pages/wantagh.astro`, `src/components/Hours.astro`; modify `Header.astro`, `test/site/pages.test.ts`.

**Interfaces:** `Hours.astro` props: `location: Location`. Renders a seven-row table from `fullHours(location)`; renders nothing when that is `undefined`, and the page then shows one line pointing to the booking page for availability.

**Content:** titles `Massage Therapy in Farmingdale, NY | Well Kneaded Massage LI` and `Massage Therapy in Wantagh, NY | Well Kneaded Massage LI`; `h1` `Massage therapy in Farmingdale, NY` / `Massage therapy in Wantagh, NY`. Each page: that studio's booking action first; the address with suite and building; when it opened and how many rooms; hours; parking; the services offered there, from `servicesAt`; on Farmingdale, couples massage with the phone number; the questions people ask (minors, gift certificates) under plain headings; JSON-LD `studioLd(slug)`. The header gains both links.

- [ ] **Step 1: Write the failing tests**, for each studio page:

```ts
it("names its town in the title and the h1", () => { /* both match the town */ });
it("leads with its own booking page", () => {
  expect(doc.querySelector("main a[href^='https://www.massagebook.com']")?.getAttribute("href")).toBe(l.bookingUrl);
});
it("shows the address exactly as the facts have it", () => {
  expect(doc.querySelector("main")!.textContent).toContain(l.streetAddress);
  expect(doc.querySelector("main")!.textContent).toContain(`${l.locality}, ${l.region} ${l.postalCode}`);
});
it("lists exactly the services offered there", () => { /* every servicesAt(slug) name present; on wantagh, no "Sports" and no "Couples" */ });
it("has structured data whose address and phone are also on the page", () => {
  const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
  const text = doc.body.textContent!;
  expect(text).toContain(ld.address.streetAddress);
  expect(text).toContain(business.phone.display);
  expect(ld.url).toBe(`${origin}/${l.slug}`);
});
```

- [ ] **Step 2:** Run. Expected: FAIL, files missing. **Step 3:** Build both pages and `Hours`.
- [ ] **Step 4:** Add a unit test for the partial-hours rule on the component's input: already covered by `fullHours` in Task 1; here assert the built Farmingdale page contains "Monday" and "Closed" in a table.
- [ ] **Step 5:** Run all checks; check both pages by eye at the four widths; `hallmark audit` against `design.md`.
- [ ] **Step 6:** Commit: `Build the studio pages`. Open the pull request. Update the handoff.

---

## Pull request 4: services and Table Talk Society (spec step 4)

Branch `service-pages`.

### Task 8: `/services` and the two service pages

**Files:** Create `src/pages/services.astro`, `src/pages/services/[slug].astro`, `src/components/ServiceSection.astro`; modify `Header.astro`, `index.astro` (link the list), the studio pages (link their lists), `test/site/pages.test.ts`.

**Interfaces:** `ServiceSection.astro` props: `entry: ServiceEntry`, `full: boolean`. It renders the heading with `id={entry.id}`, the summary, the restriction if any, where it is offered, and the action: for `booking: "online"` a `BookingAction` per studio that offers it, Farmingdale first; for `booking: "phone"` the phone link and no booking URL. With `full` it also renders the body.

**Content:** `/services` title `Massage Services & What to Expect | Well Kneaded Massage LI`, `h1` `Massage services`; a short list of jump links, then a `ServiceSection` per entry (`full` unless `ownPage`, in which case the summary and a link to its page). `/services/[slug]` from `getStaticPaths` over entries with `ownPage`; title and description from the prose frontmatter; `h1` the service name with the town where there is one (`Couples massage in Farmingdale`); the full section; links to and from the studios that offer it; JSON-LD `serviceLd(entry)`.

- [ ] **Step 1: Write the failing tests:**

```ts
describe("the services page", () => {
  const doc = load("services.html");
  it("has an anchor for every service", () => {
    for (const s of business.services) expect(doc.getElementById(s.id)).toBeTruthy();
  });
});
describe.each(business.services)("service $id", (s) => {
  const own = existsSync(join(dist, `services/${s.id}.html`));
  const scope = own ? load(`services/${s.id}.html`).querySelector("main")! : load("services.html").getElementById(s.id)!.closest("section")!;
  const hrefs = [...scope.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  it("offers the right way to book and no other", () => {
    if (s.booking === "phone") {
      expect(hrefs).toContain(`tel:${business.phone.e164}`);
      expect(hrefs.some((h) => h?.includes("massagebook.com"))).toBe(false);
    } else {
      const offered = business.locations.filter((l) => s.studios.includes(l.slug)).map((l) => l.bookingUrl);
      const shown = hrefs.filter((h) => h?.includes("massagebook.com"));
      expect([...new Set(shown)].sort()).toEqual([...offered].sort());
    }
  });
  it("states its restriction where there is one", () => {
    if (s.restriction) expect(scope.textContent).toContain(s.restriction);
  });
});
it("gives exactly the two services their own page", () => {
  expect(htmlFiles.filter((f) => f.startsWith("services/")).sort()).toEqual(["services/couples-massage.html", "services/lymphatic-drainage.html"]);
});
```

- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Build the component and both pages; add `/services` to the header; turn the service lists on the home and studio pages into links.
- [ ] **Step 4:** Run all checks; check by eye at the four widths; `hallmark audit`.
- [ ] **Step 5:** Commit: `Build the services pages`.

### Task 9: Table Talk Society, and the whole-site tests

**Files:** Modify `src/pages/table-talk-society.astro`, `src/pages/404.astro`, `test/site/pages.test.ts`, `test/site/serve.test.ts`.

**Content:** Table Talk Society in the new design: the existing title and `h1`, the three event names the old page listed and the two schedules it gave, which the maintainer confirmed are current (in `private/old-site/tts.html`), nothing else. The 404 page in the new design with links home and to both studios.

- [ ] **Step 1: Write the failing tests.** In `pages.test.ts`:

```ts
it("builds exactly the seven pages and the 404", () => {
  expect(htmlFiles.sort()).toEqual(["404.html", "farmingdale.html", "index.html", "services.html",
    "services/couples-massage.html", "services/lymphatic-drainage.html", "table-talk-society.html", "wantagh.html"].sort());
});
it.each(indexable)("%s has no placeholder wording or empty section", (file) => {
  const doc = load(file);
  expect(doc.body.textContent).not.toMatch(/\b(TBD|TODO|lorem|coming soon|placeholder)\b/i);
  for (const el of doc.querySelectorAll("section, ul, ol, table")) expect(el.textContent!.trim()).not.toBe("");
});
it.each(indexable)("%s has structured data that parses and uses the facts' values", (file) => {
  for (const s of load(file).querySelectorAll('script[type="application/ld+json"]')) {
    const text = s.textContent!;
    expect(() => JSON.parse(text)).not.toThrow();
    expect(text).not.toMatch(/\.html/);
    for (const m of text.matchAll(/"telephone":"([^"]+)"/g)) expect(m[1]).toBe(business.phone.e164);
  }
});
```

  In `serve.test.ts`: `/services`, `/services/lymphatic-drainage` and `/services/couples-massage` each answer 200 with no redirect, and the three bodies differ; `/services/` answers a redirect to `/services`; `/llms.txt` answers 200 as `text/plain`.
- [ ] **Step 2:** Run. Expected: FAIL on the seven-pages list until the page work is in; the rest may pass.
- [ ] **Step 3:** Restyle the two pages. **Step 4:** Run all checks; check by eye; `hallmark audit`.
- [ ] **Step 5:** Commit: `Restyle Table Talk Society and the 404; test the whole site`. Open the pull request. Update the handoff.

---

## Pull request 5: evaluation (spec step 5)

### Task 10: Outside review of the built site

- [ ] **Step 1:** Run `scripts/seo-eval.sh` against the built pages and `scripts/antagonist.sh` against the branch, each with a brief naming this plan and the spec. Save both reports in `private/research/`.
- [ ] **Step 2:** Check each claim before acting on it. Fix what holds, with a test where one is possible; record what was declined and why in the private handoff.
- [ ] **Step 3:** Take the manual AI-visibility baseline the private handoff describes, so there is something to compare after launch.
- [ ] **Step 4:** Ask the maintainer to send the workers.dev address to the owner for her approval of the copy. Add her answers to the facts register, then to `src/business.ts` and the prose.

## Pull request 6: analytics (spec step 6)

> Put off to the domain move by the maintainer on 2026-12-27: Web Analytics is set up per hostname, so it is created for the real domain at cutover.

### Task 11: The Cloudflare Web Analytics beacon

Blocked until the maintainer approves creating the Web Analytics site and supplies its token.

- [ ] **Step 1:** Change the test "ships no script" to allow exactly one `script[src="https://static.cloudflareinsights.com/beacon.min.js"]` carrying a `data-cf-beacon` attribute, plus JSON-LD; and the "requests nothing from another host" test to allow that one URL. Run. Expected: PASS (nothing uses the allowance yet), then add an assertion that every page has the beacon. Expected: FAIL.
- [ ] **Step 2:** Add the script to `Base.astro`, with `defer`. Update `AGENTS.md`'s "no client JavaScript" line to name the exception.
- [ ] **Step 3:** Run all checks. Commit, open the pull request.
- [ ] **Step 4:** After the next release, load the production address in a browser and confirm a request to the beacon's reporting endpoint.

## Not in this plan

Cutover from GoDaddy (spec step 7). It needs the owner's approval of the copy and has its own checklist, to be written when Task 10 is done.
