# Handoff: services pages and the whole site

Written 2026-12-27, at the end of the fourth build step. Superseded as the starting point by `2026-12-27-evaluation.md`; releases are no longer tagged, merging to `main` deploys. All seven pages and the 404 page are built in the locked design.

## Start here

1. Read `AGENTS.md`, then `design.md`, the locked design system.
2. Read the plan, `docs/superpowers/plans/2026-12-27-site-build.md`. Tasks 1 to 9 are done. Task 10 is next: the evaluation step (`scripts/seo-eval.sh`, `scripts/antagonist.sh`, an AI-visibility baseline, and the owner's approval of the copy). Task 11, the Cloudflare Web Analytics script, follows and needs the maintainer's approval to create the analytics site.
3. The plan argues from the spec, `docs/superpowers/specs/2026-12-27-site-design.md`. Where they disagree, the spec wins.
4. On the maintainer's machine, also read the newest file in `private/handoffs/`.

## A release can now be tagged

Every page that `/llms.txt` and the structured data name now exists, so the earlier hold on tagging is lifted. Tagging is still the maintainer's call.

## Done

- `/services`: a section for each of the ten services, with jump links. `/services/lymphatic-drainage` and `/services/couples-massage` are the two services with their own pages.
- `ServiceSection.astro` and its parts state where a service is offered and how it is booked, from the facts. The prose files state neither. A restriction's wording appears once, in the service's summary, and a test holds the prose to the fact.
- `ServiceList.astro` links every service name on the home page and both studio pages.
- The header lists Services, Farmingdale and Wantagh.
- Table Talk Society and the 404 page are in the new design. Table Talk Society shows its three events and the two schedules, and carries no booking buttons.
- A favicon, and a share image that sets the name in the heading typeface. `scripts/share-image.ts` records how both were drawn.
- Whole-site tests: the exact list of built pages; no placeholder wording or empty element; every internal link and anchor, every URL in `/llms.txt` and every URL in the structured data resolves to a built page; nothing loads from another host; no rating, review or price in the structured data; how Wrangler serves each path, including a 404 for a path with no page.

## Decided while building

- Couples massage is described as the maintainer confirmed it: two people side by side in one room, each with their own therapist and table, each choosing their own massage. An earlier draft that said "in two rooms" was wrong and is gone.
- A service whose restriction asks the reader to call shows a call button beside its booking buttons.
- Table Talk Society is described only as the previous site described it: "presented by" the business, with no account of what the society is.
- The service descriptions were trimmed so a description does not repeat its summary. Nothing was added to them.

## For the tasks ahead

- Task 10: check layout shift from font loading on Android and Windows fallbacks, and the two small photographs on a high-density screen. Rendering has only been checked in headless Chromium, not in Safari or on a phone.
- Task 10: on the smallest phones (320 by 568) the first action on the two service pages is below the first screen.
- Where a service is offered is worded in two places, `ServiceStudios.astro` and `src/llms.ts`. They agree today; a third use should share one function.
- The couples massage page chooses its photograph by the service's id. A second service page with a photograph should move that to the data.
- A closed day stops opening hours from reaching the structured data. Revisit when a studio has real opening times.

## Open

- Full-size originals of the two photographs taken from the booking listing.
- The owner's reading of the copy before the domain moves, her registered name, and proof of the awards.
- What Table Talk Society is, in the owner's words.
- The Cloudflare Web Analytics site needs the maintainer's approval when Task 11 is reached.
