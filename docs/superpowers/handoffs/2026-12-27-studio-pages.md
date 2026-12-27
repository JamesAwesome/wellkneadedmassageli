# Handoff: studio pages

Written 2026-12-27, at the end of the third build step. Superseded as the starting point by `2026-12-27-services-and-site.md`. `/farmingdale` and `/wantagh` are built.

## Start here

1. Read `AGENTS.md`, then `design.md`, the locked design system.
2. Read the plan, `docs/superpowers/plans/2026-12-27-site-build.md`. Tasks 1 to 7 are done. Task 8 is next: `/services` and the two service pages. Task 9 follows in the same pull request: Table Talk Society, the 404 page and the whole-site tests.
3. The plan argues from the spec, `docs/superpowers/specs/2026-12-27-site-design.md`. Where they disagree, the spec wins.
4. On the maintainer's machine, also read the newest file in `private/handoffs/`.

## Do not tag a release yet

`/llms.txt` and the structured data name `/services` and the two service pages, which Task 8 builds. No release should be tagged until that pull request has merged.

## Done

- `src/components/StudioPage.astro` builds both studio pages from the facts: the booking and call buttons, the room photograph, address, parking, the services offered there, the hours table, the two policy answers and a link to the other studio. `src/pages/farmingdale.astro` and `src/pages/wantagh.astro` are thin wrappers.
- `Hours.astro` renders the seven-day table, and nothing when a studio's hours are not all known.
- `ServiceList.astro` and `CouplesByPhone.astro` are shared by the home page and the studio pages.
- The header has links to both studios, with `aria-current` on the current page.
- Photographs: the Wantagh room, on its page and in the home page's Wantagh panel; Farmingdale's second room, on its page. Both came from the owner's booking listing and are small, so they are never shown larger than their own pixels. `content/source-assets/README.md` says where each came from.
- Structured data for each studio, with the country.

## Decided while building

- A studio page's `h1` is "Massage therapy in <town>, NY", and on its own page a studio's booking button is solid, Wantagh's included.
- The Wantagh panel with no photograph, approved on the home page earlier the same day, was replaced once a photograph was found. The design for a panel without one stays in `design.md`.
- Hours are a seven-row table even though most days read "By appointment", so a search engine or an assistant can read each day.

## For the tasks ahead

- Task 8: the service names in `ServiceList.astro` become links in one place. Add `/services` to the header; the links wrap if they do not fit on one row, so measure that the Farmingdale booking button on the home page is still visible without scrolling at 375 by 667.
- Task 8: `getServices()` does not carry the Markdown body; the services component needs `getEntry("services", id)` and `render()`. The summaries already state towns, booking and restrictions, so decide whether the copy or the component states them, then remove the repetition in `/llms.txt`. Use one word for "rooms" and "suites". The couples massage page's only action is the phone button, solid. Move `serviceUrl` beside `servicePath`.
- Task 9: a favicon. The share image should use Young Serif. Check that every link in `/llms.txt` and every URL in the structured data resolves to a built page. The branch where a studio's hours are not all known has no test of the rendered page.
- Task 10: check layout shift from font loading on Android and Windows fallbacks, and how the small photographs look on a high-density screen.

## Open

- Full-size originals of the two photographs taken from the booking listing.
- The owner's answers on wording, the couples massage description and how her name appears.
- The Cloudflare Web Analytics site needs the maintainer's approval when Task 11 is reached.
