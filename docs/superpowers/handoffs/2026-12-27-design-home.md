# Handoff: design system and home page

Written 2026-12-27, at the end of the second build step. Superseded as the starting point by `2026-12-27-studio-pages.md`. Since it was written, a photograph of the Wantagh room was found, so the panel described below as having none now has one.

## Start here

1. Read `AGENTS.md`, then `design.md`. It is the locked design system: every new page follows it. Tokens are in `src/styles/tokens.css`, base rules in `src/styles/base.css`.
2. Read the plan, `docs/superpowers/plans/2026-12-27-site-build.md`. Tasks 1 to 6 are done. Task 7 is next: the two studio pages.
3. The plan argues from the spec, `docs/superpowers/specs/2026-12-27-site-design.md`. Where they disagree, the spec wins.
4. On the maintainer's machine, also read the newest file in `private/handoffs/`.

## Do not tag a release yet

`/llms.txt` and the home page's structured data already name the two studio pages, `/services` and the two service pages. They do not exist until Tasks 7 and 8. Previews and the workers.dev address are marked noindex, so this is harmless there, but no release should be tagged until the services pull request has merged.

## Done

- The content model (see `2026-12-27-content-model.md`).
- `design.md`, the tokens and the base styles, including rules for pages not yet built: section rhythm, long-form prose, tables, jump links, linked run-in lists, the phone button, the restriction note and the action row.
- Self-hosted fonts: Young Serif and Instrument Sans.
- `src/layouts/Base.astro` with the header, the footer, the share image and a slot for structured data. `booking={false}` turns the booking links off; only Table Talk Society uses it.
- Components: `BookingAction` (it owns the rule that Farmingdale's button is solid and Wantagh's is outlined), `StudioPanel`, `Address`, `JsonLd`.
- The home page.

## Decided while building

- Both booking links are in the footer of every page. The header has the name and the phone only, so each page puts its own main action high in its content.
- Wantagh has no photograph. Its panel sets the address in display type between two gold lines where a photograph would go.
- On phones the service list is one name per line, and the home page's `h1` is smaller than the section headings below it, so it does not compete with the tagline.
- Every statement on the home page is read from `src/business.ts` or the services collection. Sentences that depend on a fact (couples massage by phone, which services are at one studio only) are generated from it.

## For the tasks ahead

- Task 7, the header: put the three navigation links on one row with the phone beneath. In the same change, cut the phone-width logo to 5rem and the top padding of `main` to `--space-lg`, then measure that a Farmingdale booking action is still visible without scrolling at 375 by 667 and at 320 by 568. Do not shrink the 44px link height.
- Task 7: the root clips sideways overflow, so check that no element crosses the right edge, not only that the page does not scroll. The hours table is the first real use of the table rules.
- Task 7: lists of services on a studio page come from `getServices()` filtered by studio. Add the country to the address markup, with the fact in `src/business.ts` first.
- Task 8: `getServices()` does not carry the Markdown body; the services component needs `getEntry("services", id)` and `render()`. The summaries already state towns, booking and restrictions, so decide whether the copy or the component states them, then remove the repetition in `/llms.txt`. The home page's service names become links by changing `<span>` to `<a href={s.path}>` in `src/pages/index.astro`. Use one word for "rooms" and "suites". The couples massage page needs the phone button.
- Task 9: a favicon, which no task owns yet. The share image should use Young Serif. Check that every link in `/llms.txt` and every URL in the structured data resolves to a built page.
- Task 10: check layout shift from font loading on Android and Windows fallbacks.

## Open

- The maintainer's approval of the home page on the preview, including the Wantagh panel and the heading sizes on phones.
- The owner's answers on wording, the couples massage description and how her name appears.
- The Cloudflare Web Analytics site needs the maintainer's approval when Task 11 is reached.
