# Handoff: the maintainer's feedback round, 2026-12-30

## Done, each in its own pull request

- **Table Talk Society removed.** The owner moved it off the site. Its old address redirects to the home page; `AGENTS.md` and `design.md` no longer carry its exceptions.
- **Photographs and the owner's entry.** Four more of the Farmingdale rooms on that studio's page (`RoomPhotographs`, and a new second photograph), and an "Our therapists" list on the About page. The owner's entry has her headshot, her full name, "Founder" before her role, her own account of herself from her booking profile as a quotation, and her recognition with its certificate, which no longer has a section of its own. The recognition now says which category she won and in which year.
- **Studio pages.** The jump links are a contents list between hairlines (`.jump` in `base.css`, so the services page has it too). A studio's services are a menu: name and prices on a row, the summary behind the name in a `details`, and a booking row under the list. The list no longer links to the services page.
- **The first-visit offer is booked online (2026-12-31).** The site no longer says it is applied at checkout. Wherever the offer is explained it links to each studio's MassageBook deal page (`firstVisitDeal` in `src/business.ts`). Farmingdale's deal page does not list lymphatic drainage, so that service's page links only to Wantagh's. `llms.txt` also says to call about anything an offer page does not list. The banner links to the deal pages too: both studios' on general pages, one studio's on its own page, where "20% off" is the link, only the deals that cover the service on a service's page, and none on couples massage, which is booked by phone.
- **Booking says where it goes (2027-01-02).** A visitor did not realise MassageBook is another website. `BookingNote` says so in one line under each page's first booking buttons. Where prices are links, one sentence beside `priceNote` says what tapping one does.

## Decided

- Booking links stay in the same tab, so the Back button returns here. A new tab would leave Back with nowhere to go.
- A tester found a long list that led to another long list a poor experience, so a studio's page keeps its reader there: prices in view, descriptions one tap away, booking under the list.
- Photographs are cropped where they show something a client should not read on the practice's site.
- A therapist appears by name only with their own permission, in the form they approve. Nothing is shown for a fact not yet in the record.

## Open

- The owner's licence number, to stand in her entry once supplied.
- Permission, names and headshots for the other therapists.
- Camera originals of the new photographs: the copies in the repository are 2000px on the long side.
- Both outside models read the studio pages. Taken from their reports: a service whose summary says who it is not for starts open, and two labels that overflowed at narrow widths now fit. Both also wanted a route from the menu to each service's fuller description: a link under each opened summary now gives it, while the name itself still only opens and closes.
- The SEO evaluator also found that a studio page's structured data named both studios as provider and area for services they share. Fixed in a follow-up.

## Where to start

The three pull requests wait for the maintainer's review of the screenshots. Merge them in this order: Table Talk, photographs, studio pages. The first and the last both edit the paragraph of `design.md` on opening an inner page, so the last needs `main` merged in before it goes.
