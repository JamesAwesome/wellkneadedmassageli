# Site design

**Status: approved by the maintainer, 2026-12-27.** The next step is the implementation plan in `docs/superpowers/plans/`.

Each decision is marked with who made it: **[maintainer]** decided by the maintainer, **[proposed]** the drafting agent's call, open to correction. The evidence behind the search-related choices is in `private/research/` on the maintainer's machine and is not repeated here.

## 1. Intent

Replace the two-page GoDaddy site with one that says plainly what the old one does not: who the practice is, where each studio is, what it offers, and how to book. A person, a search engine or an AI assistant should be able to get those answers without running JavaScript.

Farmingdale is the newer studio and the one the site works hardest for. Wantagh gets a page that is accurate and complete, without the same push.

## 2. Goals, non-goals, anti-goals

**Goals**

- Someone searching for massage in Farmingdale can land on a page that answers their questions and reach that studio's booking page in one tap.
- Every fact a searcher or assistant needs (name, address, phone, hours, services, where each is offered, how to book) is visible text in the HTML, stated once, consistently, on the page where it belongs.
- An agent can update a fact or a paragraph by editing one data or content file, and CI tells it if it broke something.
- The site reads unmistakably as licensed therapeutic massage.

**Non-goals**

- Booking on the site. It stays on MassageBook, one listing per studio. **[proposed]**
- Letting AI agents book appointments. The design leaves room for it (section 7) and does nothing more.
- A blog, a contact form, town-by-town landing pages, or review and rating markup. **[proposed]**
- Moving the domain. The cutover from GoDaddy has its own checklist and needs the owner's approval.

**Anti-goals** (the site has failed if any of these happen, even if it ranks)

- A page states something about the business that the owner has not confirmed.
- A page makes a health claim beyond what the owner's own listings say.
- A placeholder, a guessed price or an empty heading reaches production.
- Thin pages that exist to catch a search phrase.

## 3. Approaches

How content gets from the owner's facts to a page. **[proposed]**: B.

| | What it is | Trade-off |
|---|---|---|
| A. Hand-written pages | Each page is an `.astro` file with its copy and facts inline. | Quickest to start. Facts get repeated across pages and drift; an agent changing the phone number or an hour has to find every copy. |
| **B. Typed facts, Markdown prose, generated pages** | Facts live in typed data (`src/business.ts`). Each service's prose is a Markdown file with checked frontmatter. Pages and structured data are generated from both. | A little more structure up front. One place per fact; the build fails on a malformed entry; promoting a service to its own page is a one-line change. |
| C. A hosted CMS | The owner edits in a web interface. | Adds a service, an account and a cost for a site that changes a few times a year and is maintained through agents and pull requests. |

## 4. Pages

Eight pages at launch **[maintainer]**. URL shapes are **[proposed]**.

| Path | Purpose | Must have at launch |
|---|---|---|
| `/` | Says what the practice is and sends people to the right studio. People who search for the practice by name land here. | Both studios with address and booking link, Farmingdale first; the service list. |
| `/farmingdale` | The page for anyone looking for massage in or near Farmingdale. | Address with suite and building, parking, what is offered here, two rooms and couples massage, booking link, phone. |
| `/wantagh` | The same for Wantagh. | Address with suite and building, parking, what is offered here, booking link, phone. |
| `/services` | Every service, each as its own section. | Per service: a heading, an anchor, a self-contained description of what it is, which studio offers it, and the booking action. |
| `/services/lymphatic-drainage` | A service with enough to say, and enough people asking, to stand alone. | What it is in the owner's words, who the standard service is and is not for, where it is offered, booking. |
| `/services/couples-massage` | Farmingdale only, and booked differently from everything else. | That it is two people side by side in one room **[maintainer, 2026-12-27]**, Farmingdale only, booked by phone or text. |
| `/about` | What a client gets from the practice, in the owner's words **[maintainer, 2026-12-27]**. It also tells how the practice started and names the owner by first name, by the maintainer's decision. Main action: booking, Farmingdale first. | The session tailored to the client, the same therapist each visit, the full time on the table; both studios; the team photograph, with nobody singled out in it. |
| `/table-talk-society` | The owner's networking group. Existing URL, kept. | Whatever the owner confirms about the group. Until then, the event names the old page listed and the two schedules the maintainer confirmed are current, and nothing else: no stock image, no form. It is the one page allowed to be this short, because its address must keep working. **[proposed]** |

Rules that hold across pages:

- `/` and `/table-talk-society` keep answering 200 at exactly those paths **[maintainer]**.
- FAQ and contact details live inside the pages above rather than on pages of their own **[maintainer]**. About has a page **[maintainer, 2026-12-27]**, linked from the header and footer of every page and from the home page. "Must have at launch" lists only what is confirmed today. Anything else (the owner's name, hours, directions inside the building) joins its page when confirmed; no page waits for it. Questions people ask (parking, minors, gift certificates) are answered under plain headings on the page they relate to.
- Each page's `h1` says what the page is about in a searcher's words, town included where there is one. On the home page the tagline "It's Nice to be Kneaded" is the largest line on screen, and the descriptive line beneath it is the `h1`. **[maintainer]**
- Booking has two layers, and they are kept apart. **[proposed]**
  - *Site-wide:* the header or footer of every page except Table Talk Society offers both studios' booking pages and the phone number as a `tel:` link.
  - *The page's main action*, inside the page's main content, follows what the page is about. Home and `/services`: Farmingdale's booking page first, then Wantagh's. `/farmingdale` and `/wantagh`: that studio's own. A service: whatever its data says, so couples massage leads with the phone number and Farmingdale only, and its main content has no online booking link. The site-wide links in the header or footer are still there.
- Pages link to each other where a reader would want to go next: each studio page to the services it offers, couples massage to and from `/farmingdale`, lymphatic drainage to and from the studios that offer it. Internal links are root-relative with no trailing slash. **[proposed]**
- Table Talk Society is linked from the footer of every page, not the main navigation: it serves a different audience. **[maintainer]**
- Addresses are written exactly as on the MassageBook listings **[maintainer]**, the same way everywhere.

### Adding a page later

Buccal massage is the first candidate **[maintainer]**. Ninety days after launch, review Search Console and the owner's booking enquiries. A service earns its own page when it draws steady searches that the services page is not answering well **and** the owner can supply material that is different from the other pages. The threshold for "steady" is a prompt to look, not a rule. **[proposed]**

## 5. Content model

**Facts.** `src/business.ts` stays the single source for anything a page states about the business: name, phone, each studio's display name, address, hours, parking, rooms and booking URL; and for each service its id, name, which studios offer it, how it is booked (online or by phone), and any restriction on who it is for. A fact is added to `private/research/business-facts.md` with its source first, then here (existing rule in `AGENTS.md`).

**Hours.** A studio's hours are shown only when all seven days are confirmed: in one line for a studio that works by appointment, with its appointment windows, and in a table of all seven days when any day has hours to walk in. Until then the studio page shows no hours and points to the booking page for availability; a partial table would read as closed on the missing days. **[proposed]**

**Missing facts follow one of two rules.**

- *Optional facts render nothing when absent.* The field is optional in the type and the component omits the whole line or section. No "TBD", no "call for pricing" unless the owner says so. Every page must be complete and sensible without: a service's prices, the owner's surname and licence number, staff names, awards, and the first-time offer. Each appears when it is confirmed and added, with no page rewrite.
- *Required facts fail the build when absent.* A service cannot be published without its studios and its booking method, and a service whose listing limits who it is for cannot be published without that limit. Lymphatic drainage states who the standard service is not for in its summary as well as its full description, because the summary is what appears on `/services`.

**Page metadata.** Every page and every service entry supplies its own title and meta description. The two studio pages and `/services` build theirs from the facts, naming the main services; the rest are written by hand. There is one site-wide social-share image, made from the logo and the practice's name, which a page may override when a cleared photograph exists. **[proposed]** The existing tests check their length and uniqueness.

**Prose.** One Markdown file per service in an Astro content collection, holding only what is writing: a summary (one or two sentences that stand alone), the longer description, the page metadata, and `ownPage` (true for the two services with their own page). It is joined to the service's facts by id. The build fails if a service has facts and no prose, prose and no facts, or a duplicated id. `/services` renders every entry; an entry with `ownPage` also gets `/services/<slug>`, and its section on `/services` shows the summary and links to it.

**Where the copy comes from.** Both MassageBook listings were re-read in full on 2026-12-27, with the maintainer's say-so, recording for each service its exact name, which studio offers it, how it is booked, and the owner's own description. That record, in `private/research/`, settles the list of services and each one's required facts. Each service's summary and description are then drafted from her wording alone. Where her listing says too little to describe a session, the gap goes to her as a question rather than being filled in. The maintainer reviews the copy in the pull request; the owner approves it before the domain moves. **[proposed]**

**Copy rules.**

- Describe what happens in a session and the practical details, from the owner's listings or her answers. Benefits are stated only in words her own listings use.
- Lymphatic drainage copy follows the owner's listing, including who the standard service is not for. Re-check that wording against the listing before it ships.
- People are named, and their credentials stated, only with the owner's confirmation and their consent.
- Photographs of people are used only with their written consent, held by the owner.

**New York's rules on advertising by licensed professionals** (8 NYCRR Part 29, sections 29.1(b)(12) and 29.13, read 2026-12-27) apply to this site. The licence is the owner's, so where a rule needs judgement the judgement is hers. What follows is the rules' wording turned into rules for the site, not legal advice.

- **Photographs.** No "pictures depicting an unclad or undraped human form". A photograph of a session needs the client's written authorisation. A new photograph of a session is confirmed against both by the owner before it is used.
- **Names.** A therapist is not advertised under "any proper name under which the licensee is not registered"; the business name is always allowed. On this site a therapist is named as she is registered or not at all, and a first name alone is not used. **[proposed reading]** The owner is the exception: the site gives her first name **[maintainer, 2026-12-27]**.
- **"LMT"** and the names of areas of practice within massage therapy's scope may be used.
- **Claims.** Nothing "false, fraudulent, deceptive or misleading", no guarantees, and no claim about services, prices or professional superiority that the licensee cannot substantiate. An award is shown only with proof the owner can produce, and copy never says "best".
- **Offers.** Only "a discount or reduction in an established fee"; no free add-ons or gifts.
- **Testimonials** need the client's written authorisation, and fictional ones are forbidden. The site quotes no reviews at launch.
- **Prices.** The rule on advertised prices (stating any extra charge, and how long a price holds) is written for print and broadcast, and whether it reaches a website is not clear from the text. The site shows full list prices for each service **[maintainer, 2026-12-27]**, taken from the owner's booking listings. Each page that shows them gives the length of session each price is for, the month the prices were last read, and that the current price is confirmed when booking. A service with no listed price, as couples massage has none, shows nothing.
- **Keeping copies.** The licensee must keep an exact copy of each advertisement for a year after it last appears. Every published version of the site stays retrievable from its release tag.

## 6. Structured data

JSON-LD generated by one module from `src/business.ts`, never typed by hand in a page. **[proposed]**

- Home: the organisation, with a stable `@id`, its social profiles as `sameAs`, and its two locations. The About page carries that node beside its own `AboutPage`, with the founder, whom it names, and without the logo and the studio photographs, which it does not show.
- Each studio page: that studio as its own `HealthAndBeautyBusiness` with a stable `@id`, `parentOrganization` pointing at the organisation, its full display name (the practice's name with the town, not the town alone), address, phone, the page's own URL, and the booking URL as the way to reach the service. The two studios are separate businesses in the markup, not departments of one.
- Service pages: a `Service` entry whose provider is each studio that offers it (Farmingdale alone for couples massage), described in full on the service's own page and by its `@id` elsewhere.
- Each studio page also lists its services as an `OfferCatalog`. Each `Service` in it carries `offers`: that studio's price, in USD, for each length of session.
- Every URL in the markup comes from `canonicalUrl()`, so none ends in `.html`. A price is included only when the same price is visible on the page, so a studio's page has that studio's alone, and the home page has none.
- Hours go into the markup only as real times: the windows in which each studio takes appointments, one entry for the days that share the same times, a closed day left out. They are there only where the page's text gives the same windows: a studio's page and a service's own page, not home or About. If a day is unknown, or open with no times, none go in, because markup with a missing time reads as closed.
- Each studio carries its coordinates (`geo`) wherever it is described.
- No rating, review or award markup (the one confirmed recognition is stated in text on `/about` and in `/llms.txt`, from `business.recognition`). No markup for anything not visible on the page. Two exceptions: `addressCountry` is `US`, which the written address leaves out, and `geo` is the point on a map that the address stands for.

## 7. Search and AI assistants

- All content is server-rendered HTML; nothing on a page depends on JavaScript **[maintainer, from the setup phase]**.
- One topic per page, descriptive headings, each section able to stand alone when quoted out of context: this is what lets a search engine rank a section and an assistant cite it.
- Crawlers are not blocked, AI crawlers included. `robots.txt` and the sitemap are already in place.
- `/llms.txt` is published **[maintainer]**. It is generated at build time from `src/business.ts` and the services collection, never written by hand, so it cannot disagree with the pages. Nothing documents that any assistant reads it; it is cheap and cannot hurt.
- Room for agent booking later: booking URLs and phone numbers are in the structured data as well as the text, so a future step (for example Reserve with Google, which is the owner's decision) has stable facts to build on.

**Measuring.** Cloudflare Web Analytics is added **[maintainer]**. It needs one script on every page, which changes two existing rules:

- "No client JavaScript" becomes "no client JavaScript except the Cloudflare Web Analytics beacon". The test that forbids scripts is narrowed to allow exactly that one script and JSON-LD, nothing else.
- All content must still be readable with JavaScript off; the beacon only counts.

The beacon is written into the layout rather than injected by Cloudflare at the edge, so the built-HTML tests can see it **[proposed]**. After cutover, a real page load is checked in a browser to confirm the beacon reports. Web Analytics sets no cookies; whether that settles the question of a consent notice is the maintainer's to judge, not something this design asserts.

Creating the Web Analytics site and its token is a Cloudflare settings change and needs the maintainer's approval when the time comes.

Web Analytics counts page views and referrers and has no custom events, so it cannot count taps on the booking buttons. That is not measured at launch. Whether to tag the booking links so MassageBook can report which page sent a client (it is not known whether MassageBook reports this) is left to the plan. **[proposed]** Search Console (web and generative-AI reports), the two Google Business Profiles and MassageBook's booking-source report remain the main measures.

## 8. Visual design

**Direction: "Violet and gold line" [maintainer, 2026-12-27].** Chosen from two Hallmark reworks of the warm, editorial direction. It is built from the logo, so the site matches what the practice already shows everywhere else.

| | Choice |
|---|---|
| Paper | Pale lilac-grey, `oklch(95.5% 0.010 305)`; a second, slightly deeper tone for panels, `oklch(91.5% 0.016 305)` |
| Text | Dark aubergine, `oklch(23% 0.04 300)`; muted `oklch(42% 0.035 300)` |
| Accent | The logo's violet, `oklch(40% 0.15 300)`, for the business name, links and buttons |
| Ornament | The logo's gold, `oklch(72% 0.12 85)`, as thin rules only. Never as text or a button fill: it does not meet contrast on the paper |
| Display type | Young Serif, upright. No italic headings |
| Body type | Instrument Sans, 400 and 700 |
| Home page shape | A centred masthead; the logo beside the headline; Farmingdale first, as a panel with a photograph; Wantagh beneath it as a matching panel, mirrored, with its own photograph **[maintainer: a slim, photo-less Wantagh row looked broken]**. Farmingdale's booking button is solid violet; Wantagh's is outlined, so Farmingdale's stays the main action **[maintainer]**; services as a run-in list |

These values are the starting point for `design.md`, which becomes the authority once it exists. The mockup the maintainer chose from is kept in `private/research/` for reference; its copy is not approved copy.

The Farmingdale panel uses the existing photograph of the Farmingdale room. The maintainer confirmed on 2026-12-27 that the owner's published photographs meet the rules in section 5. The Wantagh panel uses a photograph of the Wantagh room taken from the owner's own booking listing, and the Farmingdale page shows its second room the same way **[maintainer, 2026-12-27]**. Both are the listing's small copies, shown no larger than their own pixels until originals arrive. A studio's photograph is never used to stand in for the other's. The panel design without a photograph, which the maintainer approved on the home page before the photograph was found, stays in `design.md` for a studio that has none.

Still to settle in the first build step **[proposed]**: on a phone the first booking button in the mockup sits near the bottom of a small screen. The built page must show a booking action for Farmingdale without scrolling at 375 pixels wide.

What is settled about process:

- Every design goes through the `hallmark` skill before it is shown or built **[maintainer]**.
- The direction is locked into a `design.md` at the repository root and a token stylesheet. Every page after that follows the locked system, so the eight pages look like one site. **[proposed]**
- The palette and type come from the practice's own material (the logo, the Farmingdale room) rather than a stock theme. **[proposed]**
- Designed phone-first; checked at 320, 375, 414 and 768 pixels wide.
- Fonts are self-hosted from the repository; no requests to third-party hosts. Images go through Astro's image pipeline with explicit dimensions and modern formats. **[proposed]**
- Text contrast meets WCAG AA.

## 9. Tests

The built-HTML tests already run on every page in `dist/`, so new pages are covered without tests of their own. This design adds, in `test/site/`: **[proposed]**

- The eight paths in section 4 are listed in a test, and each exists in the build. (Today the tests check whatever pages happen to exist.)
- Every page except Table Talk Society and the 404 offers both booking URLs and a `tel:` link site-wide.
- Each service's main action matches its data: the right studio's booking URL for a service booked online; for one booked by phone, a `tel:` link and no booking URL anywhere inside the page's main content.
- Every image has `alt`, `width` and `height`.
- Every JSON-LD block parses, and every address, phone number and URL in it equals the value in `src/business.ts` (phone numbers compared in normalised form), and every address and phone number in it also appears in the page's visible text.
- No page contains placeholder wording or an empty section.
- Each studio page's title and `h1` include its town.
- `/services` and both pages beneath it are each served at 200 with no redirect and with different content, and each service's anchor on `/services` exists.
- No page requests anything from a third-party host and no page carries a script. Step 6 narrows this to allow exactly the Cloudflare Web Analytics beacon.
- `/llms.txt` exists, and every address, phone number and URL in it equals the value in `src/business.ts`.

## 10. Order of work

Each step ends in a pull request that passes on its own, and a handoff. A navigation link, and any test that depends on a page, arrives in the same pull request as the page it points to.

1. Content model: the extended `business.ts`, the services collection with real copy from confirmed facts, the structured-data module and `llms.txt`, each with unit tests. No new pages yet, so nothing here depends on the look.
2. Design system and the home page, built against that real content: tokens, `design.md`, the base layout, header and footer.
3. The two studio pages.
4. `/services` and the two service pages, then Table Talk Society in the new design. The test listing every path lands here; `/about` joined it after the evaluation.
5. Evaluation: the SEO evaluator and the antagonist on the built site; fixes.
6. The analytics beacon, in a pull request of its own once the maintainer has approved creating the Web Analytics site: the script in the layout and the narrowed test together. Until then the site ships no script.
7. Cutover, on its own checklist, with the owner's approval. The checklist includes: confirming with the owner how her name appears before the domain moves; deciding whether Farmingdale's Google profile should link to `/farmingdale`; and finding out whether the old site's contact form brings real enquiries before it is dropped.

## 11. Waiting on the owner

One thing gates the domain move: the owner's approval of the copy. The site can launch without any of the rest; each one fills a gap when it arrives.

- A price for couples massage, if there is a set one. The other services' prices are shown **[maintainer, 2026-12-27]**.
- Her name and licence number as she wants them shown **[maintainer: show the licence number]**, and the same for anyone who works with her.
- Confirmation of the awards and of the first-time offer.
- Any service she offers that is not on her listings.
- What Table Talk Society is, when and where it meets, and how to join.
- Camera-original photographs and a transparent or vector logo.
