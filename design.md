# Design system

**Violet and gold line.** The locked look of the site, taken from the practice's logo. New pages follow it. To change it, change this file and `src/styles/tokens.css` in the same pull request.

- Audience: people on Long Island's South Shore looking for a massage, mostly on phones.
- Job: book at Farmingdale first, or at Wantagh.
- Tone: warm, plain, editorial, unmistakably a licensed therapeutic practice.

## Where things are

| | |
|---|---|
| `src/styles/tokens.css` | Every colour, font, size and space. The values below are copied from it; it wins. |
| `src/styles/base.css` | Bare elements, the page grid, `.link`, `.tel`, `.button`. |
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
| `--color-rule` | `oklch(82% 0.02 305)` | Hairlines between panels, outline button on hover |
| `--color-accent` | `oklch(40% 0.15 300)` | Business name, links, solid buttons |
| `--color-accent-deep` | `oklch(33% 0.14 300)` | Hover and press on those |
| `--color-accent-ink` | the paper colour | Text on a solid button |
| `--color-ornament` | `oklch(72% 0.12 85)` | Gold. Ornament only |
| `--color-focus` | `oklch(45% 0.2 300)` | Focus ring |

**Gold is ornament only**: the double rule under the header, a thin rule, the drawn underline beneath one word of a headline, the dot between run-in list items. Never text, never a button, never a fill. It does not meet contrast on the paper.

Text pairs meet WCAG AA (4.5:1). Check any new pair before using it.

## Type

Two families, self-hosted from Fontsource. There is no third.

- **Young Serif** 400 (`--font-display`): headings, the business name, the run-in service list.
- **Instrument Sans** 400 and 700 (`--font-body`): everything else.

| Token | Size | Use |
|---|---|---|
| `--text-display` | 40 to 80px | One line on the home page, the tagline |
| `--text-title` | 36 to 56px | `h1`, except on the home page, where it sits under the tagline at `--text-lg` (phone) or `--text-xl` |
| `--text-address` | 24 to 48px | The address in a studio panel that has no photograph |
| `--text-xl` | 32px | `h2` |
| `--text-lg` | 24px | `h3` |
| `--text-run-in` | 15 to 24px | Run-in lists |
| `--text-name` | 18 to 24px | Business name in the header |
| `--text-md` | 18px | Body |
| `--text-sm` | 15px | Buttons, header and footer |

Headings are upright, never italic, and sentence case. Emphasis in a heading is the accent colour or a drawn gold underline. Running text stays within `--measure` (65 characters). Numbers in phone numbers are tabular.

## Space

A 4px base: `--space-2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 24, `xl` 40, `2xl` 64, `3xl` 96. Use `gap` between siblings. Vary the space between sections; do not pad every one the same.

## Page grid

`main` is a grid with a centred column (`--page-width`) and a gutter (`--page-gutter`). Its children sit in the column. Add class `bleed` to a direct child to run it the full width of the window.

## Components

- **Buttons.** `.button` is solid violet; `.button.outline` is an ink outline. 48px tall, 3px corners, bold 15px label. For a studio's booking page use `BookingAction`. **Farmingdale's is solid and Wantagh's is outlined** where the two appear together, Farmingdale first; `BookingAction` applies that rule, so do not repeat it. Labels are two or three words and never wrap: "Book Farmingdale".
- **Links.** Violet and underlined in running text. A link standing alone in the header or footer takes `.link`, which gives it a 44px touch height on one line. The phone takes `.tel` as well.
- **Focus ring.** 2px `--color-focus`, 3px away, on every link and button. It appears at once.
- **Header.** Centred business name, one row of links and the phone, gold double rule. It scrolls with the page. Navigation links go in the `links` list in `Header.astro`.
- **Footer.** Business name and phone, both studios with address and booking, then a gold hairline and the small links. `booking={false}` on `Base` drops the booking links, for Table Talk Society only.
- **Panels.** `--color-paper-2`, square corners, no shadow, no border but a `--color-rule` hairline between two that touch. A photograph fills one side; text sits beside it on a wide screen and beneath it on a phone. The second panel of a pair is mirrored. A studio with no photograph gets its address on that side instead, in display type between gold hairlines. Use `StudioPanel`. Never a panel inside a panel.
- **Rules.** Gold double (`--rule-double`) under the header only. Gold hairline or `--color-rule` hairline elsewhere, between things that need separating.
- **Lists.** Short names run in, as one paragraph of display type with a gold middle dot between, each name unbroken. On a phone they stand one to a line, without dots. Anything longer is a plain list with bullets. No icon tiles, no grid of cards.
- **Logo.** The file is a JPEG on white. Set `mix-blend-mode: multiply` so the paper shows through, and give it real `alt` text.
- **Photographs.** Through Astro's `Image` or `Picture` with `alt`. Only photographs the owner has published or cleared; never a Farmingdale room standing in for Wantagh's.

## Motion

None. Hover and press change colour only, and hover styles sit inside `@media (hover: hover)`.

## Responsive

Phone first, one breakpoint: `@media (min-width: 44rem)`. Check 320, 375, 414 and 768px wide.

- No sideways scroll, no fixed width over 272px (320 less the gutters).
- Nothing clickable wraps to a second line.
- Grid tracks are `minmax(0, 1fr)`, never bare `1fr`.
- Farmingdale's booking action shows without scrolling at 375px on the home page.

## Do not

- Use gradients, shadows, glows, glass, emoji or icon sets.
- Label sections with small capitals or numbers above or beside a heading.
- Centre whole sections. Only the header is centred.
- Add a third typeface, another weight, or an italic heading.
- Load anything from another host, or any script.
