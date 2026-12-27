# Handoff: content model

Written 2026-12-27, at the end of the first build step. Superseded as the starting point by `2026-12-27-design-home.md`; kept for what the content model contains.

## Start here

1. Read `AGENTS.md`, then the plan, `docs/superpowers/plans/2026-12-27-site-build.md`. It has eleven tasks in six pull requests. Tasks 1 to 4 are done. Task 5 is next: the design system, the base layout, the header and the footer.
2. The plan argues from the spec, `docs/superpowers/specs/2026-12-27-site-design.md`. Where they disagree, the spec wins.
3. On the maintainer's machine, also read the newest file in `private/handoffs/`.

## Do not tag a release yet

`/llms.txt` already lists the two studio pages, `/services` and the two service pages. They do not exist until Tasks 7 and 8. Previews and the workers.dev address are marked noindex, so this is harmless there, but no release should be tagged until the services pull request has merged.

## Done

- `src/business.ts`: studios with display name, opening date, rooms, parking and hours; ten services with their studios, booking method and restriction; helpers `studio`, `fullHours`, `servicesAt`, `path`, `servicePath`.
- `src/content/services/`: one Markdown file per service, named by its id. `src/services.ts` joins them to the facts, and the build stops if an id is missing on either side.
- `src/structured-data.ts`: JSON-LD for the organisation (naming both studios), a studio and a service.
- `/llms.txt`, generated from the same facts.
- Tests: the join, the hours rule, the structured data, and that phone numbers in `llms.txt` and in the service copy match the facts.

## Decided while building

- The home page's organisation markup names both studios as `subOrganization`. The plan's first shape left them out; the spec asks for them.
- A restriction on a service applies at every studio that offers it.
- Hours markup is emitted only when every day has real opening and closing times. Both studios are "by appointment", so none is emitted today.
- The couples massage page is short on purpose. Only what the owner has confirmed is written.

## For the tasks ahead

- Tasks 5 to 7: the one-line address format exists only inside `src/llms.ts`. Share a helper with the footer and the studio pages.
- Task 7: lists of services on a studio page should come from `getServices()` filtered by studio, since `servicesAt()` has no page path. Add the country to the address markup, with the fact in `src/business.ts` first.
- Task 8: `getServices()` does not carry the Markdown body. The services component needs `getEntry("services", id)` and `render()`. The summaries already state towns, booking and restrictions, so decide whether the copy or the component states them, then remove the repetition in `/llms.txt`. Move `serviceUrl` beside `servicePath`.
- Task 9: check that every link in `/llms.txt` resolves to a built page and every anchor exists; pin its content type in `test/site/serve.test.ts`.
- When a studio gets real opening times: a closed day should not stop the other days' hours from being marked up.

## Open

- The owner's answers on wording, the couples massage description and how her name appears.
- No photograph of the Wantagh room. Task 6 builds a panel that works without one.
- The Cloudflare Web Analytics site needs the maintainer's approval when Task 11 is reached.
