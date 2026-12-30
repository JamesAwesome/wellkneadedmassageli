# Handoff: the maintainer's feedback round, 2026-12-30

## Done, each in its own pull request

- **Table Talk Society removed.** The owner moved it off the site. Its old address redirects to the home page; `AGENTS.md` and `design.md` no longer carry its exceptions.
- **Photographs and the owner's entry.** Four more of the Farmingdale rooms on that studio's page (`RoomPhotographs`, and a new second photograph), and an "Our therapists" list on the About page. The owner's entry has her headshot, her full name, "Founder" before her role, her own account of herself from her booking profile as a quotation, and her recognition with its certificate, which no longer has a section of its own. The recognition now says which category she won and in which year.
- **Studio pages.** The jump links are a contents list between hairlines (`.jump` in `base.css`, so the services page has it too). A studio's services are a menu: name and prices on a row, the summary behind the name in a `details`, and a booking row under the list. The list no longer links to the services page.

## Decided

- A tester found a long list that led to another long list a poor experience, so a studio's page keeps its reader there: prices in view, descriptions one tap away, booking under the list.
- Photographs are cropped where they show something a client should not read on the practice's site.
- A therapist appears by name only with their own permission, in the form they approve. Nothing is shown for a fact not yet in the record.

## Open

- The owner's licence number, to stand in her entry once supplied.
- Permission, names and headshots for the other therapists.
- Camera originals of the new photographs: the copies in the repository are 2000px on the long side.
- The SEO evaluator's and the antagonist's reports on the studio pages, with the service summaries behind a `details` and no link to the services page from the list, go into the fix loop before the studio pages merge.

## Where to start

The three pull requests wait for the maintainer's review of the screenshots. Merge them in this order: Table Talk, photographs, studio pages. The first and the last both edit the paragraph of `design.md` on opening an inner page, so the last needs `main` merged in before it goes.
