# Design system

**Violet and gold line.** The locked look of the site, taken from the practice's logo. New pages follow it. To change it, change this file and `src/styles/tokens.css` in the same pull request.

- Audience: people on Long Island's South Shore looking for a massage, mostly on phones.
- Job: book at Farmingdale first, or at Wantagh.
- Tone: warm, plain, editorial, unmistakably a licensed therapeutic practice.

## Where things are

| | |
|---|---|
| `src/styles/tokens.css` | Every colour, font, size and space. The values below are copied from it; it wins. |
| `src/styles/base.css` | Bare elements (tables too), the page grid and its spacing, and the shared classes: `.link`, `.tel`, `.button`, `.actions`, `.jump`, `.run-in`, `.prose`, `.closing`. |
| `src/layouts/Base.astro` | Head, header, footer. Every page uses it. |
| `src/components/` | One file per component, with its own scoped styles, built from tokens. |

No raw colour, font or size outside `tokens.css`. If a value is missing, add a named token.

## Colour

| Token | Value | Use |
|---|---|---|
| `--color-paper` | `oklch(95.5% 0.01 305)` | Page background |
| `--color-paper-2` | `oklch(91.5% 0.016 305)` | Panels, footer |
| `--color-ink` | `oklch(23% 0.04 300)` | Text, headings, outline buttons |
| `--color-muted` | `oklch(42% 0.035 300)` | Secondary text |
| `--color-rule` | `oklch(82% 0.02 305)` | Hairlines between panels and table rows, outline button on hover |
| `--color-accent` | `oklch(40% 0.15 300)` | Business name, links, solid buttons, the offer banner |
| `--color-accent-deep` | `oklch(33% 0.14 300)` | Hover and press on those |
| `--color-accent-ink` | the paper colour | Text on a solid button |
| `--color-ornament` | `oklch(72% 0.12 85)` | Gold. Ornament only |
| `--color-focus` | `oklch(45% 0.2 300)` | Focus ring |

**Gold is ornament only**: the double rule under the header, a thin rule, the drawn underline beneath one word of a headline, the dot between run-in list items. Never text, never a button, never a fill. It does not meet contrast on the paper.

Text pairs meet WCAG AA (4.5:1). Check any new pair before using it.

## Type

Two families, self-hosted from Fontsource. There is no third.

- **Young Serif** 400 (`--font-display`): headings, the tagline, the business name, the run-in service list, the address in a studio panel that has no photograph.
- **Instrument Sans** 400 and 700 (`--font-body`): everything else.

| Token | Size | Use |
|---|---|---|
| `--text-display` | 40 to 80px | One line on the home page, the tagline |
| `--text-title` | 36 to 56px | `h1`, except on the home page, where it sits under the tagline at `--text-lg` (phone) or `--text-xl` |
| `--text-address` | 24 to 48px | The address in a studio panel that has no photograph |
| `--text-xl` | 32px | `h2` |
| `--text-lg` | 24px | `h3` |
| `--text-run-in` | 15 to 24px | Run-in lists |
| `--text-entry` | 15 to 18px | A linked name with its own text beneath or beside it: a service on a studio's page, a studio on a service's page |
| `--text-name` | 18 to 24px | Business name in the header |
| `--text-md` | 18px | Body |
| `--text-sm` | 15px | Buttons, header and footer, jump links, the links from a service's section and from a studio's panel to their pages |

Headings are upright, never italic, and sentence case. Emphasis in a heading is the accent colour or a drawn gold underline. Running text stays within `--measure` (65 characters). Numbers in phone numbers are tabular.

## Space

A 4px base: `--space-2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 24, `xl` 40, `2xl` 64, `3xl` 96. Use `gap` between siblings.

`base.css` spaces a page; a page adds its own only for a reason.

- **Sections.** A `section` directly under `main` has 56px between it and its neighbours (the grid's 16 and `--space-xl`), and so does a `bleed` above it. Do not pad it as well.
- **Headings.** After text, an `h2` has 40px above it and an `h3` 24px. Straight after the heading above it, 12px inside a section.
- **Text.** 12px between paragraphs in a short section. Long-form text, such as a service page, goes in a `section` with class `prose`: 16px between paragraphs, within the same 65 characters.

| Token | Value | Use |
|---|---|---|
| `--size-tap` | 44px | The least height of a link that stands alone |
| `--size-button` | 48px | Button height |
| `--size-table` | 384px | The most a two-column table widens to |
| `--size-mark` | 44px | The logo beside the name in the header |
| `--size-jump` | 17rem | The least width of a column of jump links, so the longest service name fits one line |
| `--size-price` | 6.75em | A session's length and its price on one line, "100 min $200". Two stand side by side at 320px |
| `--size-banner` | 3.25rem | The offer banner's height from the breakpoint up, and how far below the top of the window a jump link lands |
| `--size-studio` | 18.25em | The least width of a studio standing beside another, in the footer and in `StudioDetails`, so that its full name fits one line |
| `--crop-farmingdale`, `--crop-wantagh` | `68% 50%`, `50% 50%` | The point of each studio's photograph a crop keeps. A new photograph needs its own, named in `src/photographs.ts` |

## Page grid

`main` is a grid with a centred column (`--page-width`) and a gutter (`--page-gutter`). Its children sit in the column. Add class `bleed` to a direct child to run it the full width of the window.

## Opening an inner page

The `h1` comes first, at `--text-title`, with no logo, tagline or label above it. Under it, directly in `main`: one short paragraph in body type saying what the page is about, then the action row. On a page for one studio the `h1` is the service and the town, "Massage therapy in Farmingdale, NY", the paragraph names the studio, and the action row holds that studio's booking button, solid, and the phone button. Its `StudioPanel`, with `ownPage`, comes after the action row, its booking note and the jump links, in a `bleed`: the photograph or the address in display type, then a sentence for a well-known place in the same town, where the facts have one (`nearby`: a plain sentence, no link, distance or suggestion of a tie), then its hours, where they are one line, and how to park, and no booking button of its own; the page's second is under its services. `StudioPage` does all of this. A long page puts its jump links after the action row: the services page, and a studio's page, which links to its hours, services, couples massage where it has that section and "Before you book", in the order they stand on the page. "Before you book" is a list of questions as a client would ask them, each an `h3` with an answer from the facts: "Yes" where that is the answer, then one to three sentences; the questions take no `id`.

On a page for one service the `h1` is the service and every town that offers it, "Couples massage in Farmingdale, NY"; `townsOf` in `src/words.ts` writes the towns, here and on the services page. The paragraph is the service's summary, then `ServiceStudios` says where it is offered, then the action row. Where the service has prices, a section headed "Lengths and prices" follows. The longer description follows as `prose`, and holds the service's own "Before you book" questions, in the same form as a studio's; an answer about how to book comes from the facts, after the body. Then comes the same action row again at its end. `StudioDetails` comes next, under "Address, hours and parking": each studio that offers the service, by its full name linked to its page, then its address, its hours in a line and how to park, side by side where both names fit on a line, otherwise stacked. The page closes with links to its studios and to all services. `src/pages/services/[slug].astro` does this for every service with `ownPage`.

## The About page

It opens like any inner page, with both booking buttons and the phone button in its action row. How the practice started comes next, beside the team's photograph, which has no caption and names nobody. The therapists come after the story, under "Our therapists": a list with one entry for each therapist who has agreed to be shown, one to a row. The photograph (upright, 4:5) takes the left two fifths on a phone and the left third from the breakpoint up, with the name as an `h3` beside it and the role beneath the name in `--color-muted`. Anything more about a therapist, such as the owner's own statement (a `blockquote` in body type with a gold hairline down its left side and no quotation marks), then her recognition and its certificate, runs the full width beneath on a phone and under the name from the breakpoint up. A name is the form its owner approved: the owner's is her full name, with "Founder" before her role. No other title, no biography that the facts do not hold, and a licence number only once it is in the facts. What a client can expect is a list of `h3`s, each with a sentence or two: a `--color-rule` hairline above each, the heading in the left third and its text in the other two from the breakpoint up, stacked on a phone, as on the services page. The two studios stand side by side from the breakpoint up, each with a link to its page.

## The 404 page

The `h1`, one sentence with the phone number, then the home page, the services and both studios as a `run-in` list of links. The header and footer are as on every other page. It is served at any depth, so its links start from the root.

## The services page

The `h1` names both towns. One `ServiceSection` for each service, in the order of the facts, with a `--color-rule` hairline and 24px above its heading. From the breakpoint up the name stands in the left third and everything about it in the other two; on a phone they stack. Inside: the summary, where it is offered, its lengths and prices, the longer description (or a link, "More about couples massage", where the service has a page), and the action row. `ServiceStudios` says where a service is offered, here and on a service's own page, and adds "Call or text to book." where that is so; `ServiceActions` holds the buttons. The summary and body in `src/content/services/` do not state where a service is offered or how it is booked as facts; those lines come from `ServiceStudios`. A body may tell a reader with a specific need what to do, and may name a studio when describing its rooms. The body adds to the summary rather than repeating it: the two are read as one passage.

## Components

- **Buttons.** `.button` is solid violet; `.button.outline` is an ink outline. 48px tall, 3px corners, bold 15px label. For a studio's booking page use `BookingAction`. **Farmingdale's is solid and Wantagh's is outlined** where the two appear together, Farmingdale first; `BookingAction` applies that rule, so do not repeat it. The one exception is a studio's own page, where booking there is the page's main action: its action row passes `variant="solid"`, for Wantagh too. Labels are two or three words, plus the number on the call button, and never wrap: "Book Farmingdale".
- **Phone buttons.** Two, side by side, both from `PhoneActions`: "Call (516) 749-8219", a `tel:` link, then "Text us", an `sms:` link to the same number. One button that said "Call or text" could only call. The text button is always outlined and goes if the number stops taking texts. The call button is solid when calling is the only action in the page's `main` (the footer's booking links do not count). Outlined where `main` also offers booking. A service booked online that has a `restriction` gets both, outlined, after its booking buttons; `ServiceActions` decides that from the facts.
- **Booking preference.** Online booking is the preferred way, so wherever a page offers both, the booking button comes before the phone. `BookingPreference` says so in words, once, under "How do I book?" on a studio's page and in the opening paragraph of the services page.
- **Booking note.** `BookingNote`: one line in `--color-muted` at `--text-sm`, directly after the first row of booking buttons in a page's `main`, "Book on MassageBook’s website." It is a caption: `--space-xs` beneath the buttons, more space after it, and one line even on the narrowest phone. Once on a page, and not on a page whose service is booked by phone. Every link to MassageBook, and no other link, opens in a new tab (`target="_blank"`), and its `aria-label` is its visible text and then `newTab` from `src/words.ts`, " (opens in a new tab)". The banner's "20% off" gives the whole offer sentence there, so that the amount is never announced without its terms.
- **Action row.** Buttons sit in a `.actions` row, one or several, after the text they act on. They wrap onto a second row, never inside a label.
- **Links.** Violet and underlined in running text. A link standing alone, in the header, the footer, a jump list or a closing line, takes `.link`, which gives it a 44px touch height on one line. The phone takes `.tel` everywhere: underlined in running text, plain in the header and footer.
- **Jump links.** On a long page, a `nav` labelled "On this page" holding a `ul` with class `jump`, each link a `.link`, so 44px tall. They read as a contents list: the display face at `--text-sm`, violet and not underlined (underlined on hover), between `--color-rule` hairlines. On a phone they stand two to a row with a hairline over each row, and an odd one out takes the last row whole. From the breakpoint up they run in one line with a gold dot between. Where there are many of uneven length, as with the services, add `columns`: one to a line on a phone, and from the breakpoint up columns at least `--size-jump` wide, without dots. The target is the heading with the `id`; it stops 24px below the top of the window.
- **Focus ring.** 2px `--color-focus`, 3px away, on every link and button. It appears at once.
- **Header.** Centred business name, with the logo before it, one row of links and the phone, gold double rule. On a phone the links keep one row and the phone number sits beneath it. It scrolls with the page. Services comes first, then the studios, then About. Below 400px the four links share the row's width and the row reaches 8px into each gutter, which leaves 12px between links at 320px; from 400px they are centred with `--space-lg` between them. A fifth link does not fit. Navigation links go in the `links` list in `Header.astro`: ink and not underlined, except the page the reader is on, which has `aria-current="page"` and is violet and underlined. A page that is not in the list, such as one service's, marks none.
- **Footer.** Business name and phone, both studios with address and booking, each studio's name a `.link` to its page (side by side where both names fit on a line, otherwise stacked), then a gold hairline and the small links, About first.
- **Panels.** `--color-paper-2`, square corners, no shadow, no border but a `--color-rule` hairline between two that touch. A photograph fills one side, 55% of the width; text sits beside it on a wide screen and beneath it on a phone. At every window width it is drawn no wider and no taller than its own pixel size, in CSS pixels; where its side is larger, it is centred there on the panel colour. The second panel of a pair is mirrored. A studio with no photograph gets its address on that side instead, in display type between two gold hairlines; both studios have one now, so nothing uses this. Use `StudioPanel`: on the home page its action row holds the booking button and a link to the studio's page, "Farmingdale studio details". Never a panel inside a panel.
- **Rules.** Gold double (`--rule-double`) under the header only. Gold hairline or `--color-rule` hairline elsewhere, between things that need separating.
- **Lists.** Short names run in, as one paragraph of display type with a gold middle dot between, each name unbroken. On a phone they stand one to a line, without dots. Use class `run-in`; for services, `ServiceList`, where each name links to its page or its place on the services page. Names that link are violet and underlined, and each row is 44px tall on a phone. On a studio's own page `ServiceSummaries` is a menu: each service's name in the display face at `--text-entry`, violet, with that studio's prices beneath it on a phone and beside it from the breakpoint up, where the names share a column as wide as the longest so that none wraps, a `--color-rule` hairline above each and under the last. A service booked by phone shows "Call or text to book." where its prices would be. The name is the `summary` of a `details`, 44px tall, with a plus at its right end that turns to a minus: it opens the service's one-sentence summary under the name, in `--color-muted`, and under it a link at `--text-sm`, "More about swedish massage", to the service's own page or its place on the services page. All are closed at first but a service with a `restriction`, whose summary says who it is not for: that one starts open, so nobody books it without seeing that. The name itself never links away: only a reader who has opened a service and wants more is offered the way on. Under the list, one sentence says which services only one studio offers, then an action row with that studio's booking button, solid, and the phone button. Anything longer is a plain list with bullets. A list without bullets takes `role="list"`, or VoiceOver in Safari stops calling it a list. No icon tiles, no grid of cards.
- **Prices.** `PriceList` gives a service's session lengths and list prices as a `dl` in body type: the length in `--color-muted`, the price in ink after it, in columns `--size-price` wide so that they line up when they wrap. Where a list belongs to one studio and a direct MassageBook link exists for that length, the row is 44px tall and its price is a violet underlined link covering the whole row, so tapping a session opens MassageBook directly to that length; still no heading, box, fill, rule, bold price, "from" or "most popular". It comes after the summary and, where the page has it, the line saying where the service is offered. On a studio's page it gives that studio's prices only. Elsewhere it is one list where the studios agree; where any length or price differs, each studio has its own list under its name in bold. A service with no confirmed price shows nothing, and says nothing of it. Where any price on the page is a link, `priceLinkNote`, "Tap an underlined price to book it on MassageBook.", follows `priceNote`, and the link's `aria-label` says "on MassageBook". Every page with prices carries `priceNote` from `src/words.ts` once: under the services heading on a studio's page, after the action row on the services page, and under the list on a service's own page. The last two follow it with the first-visit offer, which a studio's page already has under its action row. Prices never come before a page's first booking button, and the home page shows none.
- **Hours.** A studio that works by appointment has its week in one line of body text, with the window appointments are offered in: "By appointment, Tuesday to Sunday, 9am to 7pm. Closed Mondays." Days with the same window go together, and where windows differ each follows its days: "By appointment: Monday 10am to 1:30pm, Tuesday 10am to 2pm…". `hoursSummary` in `src/words.ts` writes it, in the same words wherever hours appear. On the studio's own page it stands in the panel under an `h3`, just before "Parking", and "Before you book" is a section alone, in the page's column. Once any day has hours to walk in, all seven days go in a table (`Hours`) in a section beside "Before you book", and the panel shows none; neither studio has any today.
- **Tables.** For two columns such as days and hours. Left-aligned, a `--color-rule` hairline under each row, header cells bold, no fill and no outer border. Each day is a `th` with `scope="row"`, and `aria-labelledby` points at the heading above the table. It fits a 320px window; anything that would need a sideways scroll is not a table here.
- **Restriction.** Who a service is not for, as the facts word it, is part of the service's summary, word for word, and that wording appears once on the page, there. Inside the summary those words are in `--color-ink` with the drawn gold underline (`.restriction`; `Summary` marks them), so they are not read past beside a booking button. The body may tell the reader what to do about it, as the lymphatic drainage body does. No note of its own, warning colour, icon, box or bold.
- **Offer banner.** `OfferBanner`: the first-visit offer as one centred sentence of display type at `--text-md`, in `--color-accent-ink` on a full-width `--color-accent` band, above the header of every page. The amount, "20% off", is `--text-lg` with a gold drawn underline. After it, a `.link` for each studio's deal page, showing the town alone, "Farmingdale" then "Wantagh", with "Farmingdale offer" as its `aria-label` to tell it from the header's link to the studio's page. They are in body type at `--text-sm`, underlined; the band is violet, so its links and their focus ring are `--color-accent-ink`. A studio's own page has no town link: "20% off" is itself the link to that studio's deal, with the same gold underline, thicker on hover. Otherwise a service's page links only the deals that cover it, and a service booked by phone has none (`offer` on `Base`). From the breakpoint up the band is one line, links included, `--size-banner` tall and stays at the top of the window as the page scrolls, and `scroll-padding-top` on `html` keeps a jump link's target clear of it, so a change to its height changes the token too; on a phone the links stand beneath the sentence and it scrolls away. It has no button, icon or close control: a close that is remembered would need a script. The sentence comes from the facts and stands there once on the page as an announcement; an answer or a price note may still repeat it in passing.
- **Certificate.** The organiser's certificate for the latest year of the recognition, on the About page only, in the owner's entry under "Our therapists": beneath the sentence from the facts, no wider than `--size-table`. It is a white sheet, so it has a `--color-rule` hairline round it and no blend. It shows the owner's full name as the organiser printed it. Replace the file when a later year's arrives.
- **Closing line.** The last line of an inner page, class `closing`: one or more `.link`s to where a reader would go next, under a gold hairline.
- **Logo.** The file is a JPEG on white. Set `mix-blend-mode: multiply` so the paper shows through. It sits before the name in the header of every page, at `--size-mark`, inside the link home and with empty `alt` because the name beside it is the link's text. It appears nowhere else on a page.
- **Favicon.** `public/favicon.svg`: the W of the name in Young Serif, violet on the paper colour. It cannot read `tokens.css`, so it carries those two values in sRGB, and a test compares them. The share image, `public/share.jpg`, sets the whole name in the same face, from the outlines in `scripts/name.svg`.
- **Photographs.** Through Astro's `Image` or `Picture` with `alt`. Only photographs the owner has published or cleared; never one studio's room standing in for the other's. They are listed in `src/photographs.ts`. The structured data names copies at addresses that do not change, `public/studio-<slug>.jpg` and `public/logo.jpg`: replace a copy with its original. Wantagh's is a 620px copy: replace it when an original arrives. `SecondRoom` sets a studio's second photograph beside text: no wider than half the column, beside the text it belongs to, and never wider than its own pixels. `RoomPhotographs` follows it on the studio's own page with up to three more of the rooms, directly under that text and with no heading or caption: one row of equal height from the breakpoint up, each column as wide as its photograph's shape asks; on a phone the upright ones stand two side by side and a wide one takes the row. Upright ones come first in `roomPhotographs`. Crop out of a photograph anything a client should not read on the practice's site.

## Motion

None. Hover and press change colour only, and hover styles sit inside `@media (hover: hover)`.

## Responsive

Phone first, one breakpoint: `@media (min-width: 44rem)`. Check 320, 375, 414 and 768px wide.

- No sideways scroll, no fixed width over 272px (320 less the gutters).
- No button, navigation link or stand-alone link wraps to a second line. A link inside a running sentence may wrap with its sentence.
- Grid tracks are `minmax(0, 1fr)`, never bare `1fr`. Two exceptions: the names in `ServiceSummaries` take a `max-content` track, and studios side by side, in the footer and `StudioDetails`, take `repeat(auto-fit, minmax(min(100%, var(--size-studio)), 1fr))`. Columned jump links do the same with `--size-jump`.
- Farmingdale's booking action shows without scrolling at 375px on the home page.

## Do not

- Use gradients, shadows, glows, glass, emoji or icon sets.
- Label sections with small capitals or numbers above or beside a heading.
- Centre whole sections. Only the header is centred.
- Add a third typeface, another weight, or an italic heading.
- Load anything from another host, or any script.
