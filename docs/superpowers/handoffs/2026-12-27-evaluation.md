# Handoff: outside review, and deploys on merge

Written 2026-12-27, at the end of the fifth build step. The built site has been reviewed by the two outside models and the findings that held are fixed.

## Start here

1. Read `AGENTS.md`, then `design.md`, the locked design system.
2. Read the plan, `docs/superpowers/plans/2026-12-27-site-build.md`. Tasks 1 to 10 are done, apart from the two steps of Task 10 that belong to people: a manual AI-visibility baseline, and the owner's reading of the copy. Task 11, the Cloudflare Web Analytics script, is put off to the domain move by the maintainer's decision, because analytics is set up per hostname. The build plan is otherwise complete; the next piece of work is the cutover checklist.
3. On the maintainer's machine, also read the newest file in `private/handoffs/`. It holds the two reports and what was declined.

## Merging to main now deploys

Release tags are gone. A push to `main` runs the checks and then deploys to production, and the production environment accepts deployments from `main` only. To roll back, revert the pull request. The `v0.1.0` and `v0.2.0` tags remain as history.

## Done

- The business number takes texts, and online booking is preferred: the phone button reads "Call or text", and each studio page says how to book.
- Each studio page lists every service with its one-line summary, says which services only the other studio offers, and has jump links.
- Each service page carries, in its own text, the studio's address, hours and parking.
- Titles and headings on the services pages name the towns.
- The home page's studio panels and the footer's studio names link to the studio pages.
- Structured data: every studio has its address, a photograph and a catalogue of its services; the organization has a logo; services have a description and the towns they are offered in.
- `/llms.txt` carries hours, parking, room counts, the two policies and how to book.
- The Farmingdale page, the two sports massage descriptions and `/llms.txt` say that Bethpage State Park is also in Farmingdale. The wording claims no connection with the park and gives no distance.
- Hours are one line while no studio has set times, shown with the studio's address and parking. The seven-row table returns for a studio that has clock times.

## Tests are now held to independent values

The outside review showed that a wrong hour, phone link, address or booking link could pass, because tests compared a page with the code that renders it. Now:

- both weekly schedules, both addresses, the phone number and both booking links are typed out in the tests;
- every phone link on every page is checked, destination and visible digits;
- `/llms.txt` and every structured-data node are compared with the facts studio by studio;
- prose, page text, titles and descriptions are checked for prices, discounts, "free", "best", awards, ratings and reviews;
- a studio closed all seven days cannot be listed.

## Decided, and declined

- No model of a studio closing, with retired pages. No studio is closing; build it when one does.
- Nothing checks the production address after a deploy. Worth a small task of its own.
- Table Talk Society stays as it is until the owner describes it.

## For the domain move

Belongs on the cutover checklist, not done here: create the Cloudflare Web Analytics site for the real hostname and add its script (plan Task 11), with the maintainer's approval; lift `noindex` on the real domain only; redirect `http`, `www` and trailing-slash forms to the canonical addresses; list every address of the old site that search engines know and redirect any that change; run the built pages through a rich-results validator; check in Safari, Firefox and on real phones.

## Since then: prices

- The maintainer decided that the site shows full prices for each service. They are in `src/business.ts`, per studio, and on the services page, the lymphatic drainage page, both studio pages and `/llms.txt`, with matching `offers` in the structured data.
- Couples massage has no listed price, so it shows none.
- When a price changes on the booking listings, change it in the facts register, `src/business.ts` and `test/prices.ts`, and bring `pricesAsOf` up to date. Nothing checks the site against the listings.
- The claims test now allows an amount only straight after its session length, and only on a page whose studio or service has that price.

## Open

- The owner's reading of the copy, her registered name, proof of the awards, what Table Talk Society is, and full-size originals of the two small photographs.
- A manual AI-visibility baseline before the domain moves.
- The About page is built, at `/about`. The footer of every page and the home page link to it. It is the fourth link in the header; below 400px the header's links share the row's width so that the four fit at 320px. The story of why the owner opened the practice came from the maintainer; the owner has yet to read it, with the rest of the copy.

## Since the evaluation (2026-12-27, later)

Done and deployed to the production workers.dev address:

- An About page, with the founder's story and what a client can expect; About is in the header.
- The logo sits in the header on every page and appears nowhere else.
- The founder's recognition and the first-visit offer are stated from `src/business.ts`; the claims test allows only those two sentences as the facts word them.
- List prices per service and studio (`PriceList`), from the owner's booking listings as read on 2026-12-27. Nothing checks them against the listings: a price change there needs a change in `src/business.ts`, including `pricesAsOf`.
- Question-and-answer copy on the studio pages and on the two services with their own pages.
- Merging to `main` deploys to production; there are no release tags.

Open:

- The cutover: `docs/superpowers/plans/2026-12-27-cutover-checklist.md`. It needs the owner's go-ahead.
- Named therapists with credentials on the About page: needs each person's consent and details.
- Web Analytics is set up as part of the cutover.
- Off-site work (business profiles, booking listing text, directories, reviews) is tracked outside this repository by the maintainer.

Start with the cutover checklist's "Before the day" list.
