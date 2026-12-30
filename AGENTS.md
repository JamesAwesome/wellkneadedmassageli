# Agent instructions

Well Kneaded Massage LI's marketing website: a mostly static site for a two-location massage practice (Farmingdale and Wantagh, NY), hosted on Cloudflare, updated now and then by AI coding agents. The maintainer looks after the site for the owner. Start with the newest file in `docs/superpowers/handoffs/`.

## Commands

- Install: `pnpm install` (pnpm only; Node version in `.nvmrc`)
- Develop: `pnpm dev`
- Everything CI runs: `pnpm lint && pnpm check && pnpm test`
- `pnpm test` runs unit tests, builds, then checks the built HTML (`test/site/pages.test.ts`) and how Wrangler serves it (`test/site/serve.test.ts`).
- Serve the build as Cloudflare will: `pnpm preview`

## How the site is put together

- Astro, built to plain HTML in `dist/`, served by Cloudflare Workers static assets (`wrangler.jsonc`). No Worker script and no client JavaScript.
- `src/business.ts` holds the business facts pages may state. A fact goes into `private/research/business-facts.md` with its source first, then there.
- Service facts (studios, booking method, restriction) live in `src/business.ts`. Each service's writing is one Markdown file in `src/content/services/`, named by the service id. `src/services.ts` joins the two, and the build fails if an id is missing on either side.
- Every page uses `src/layouts/Base.astro`, which writes the title, description and canonical link.
- URLs have no trailing slash and no `.html`. `/` existed on the old site and must keep answering 200 at exactly that path. The old site's `/table-talk-society` redirects to `/` (`public/_redirects`): the owner moved those events off the site.
- A new page needs no test of its own: the built-HTML tests run on every page in `dist/`.

## Changes go through pull requests

- Every change reaches `main` by a pull request. Never commit on `main` or push to it once the repository is on GitHub.
- One branch per piece of work, cut from an up-to-date `main`. Open the pull request with `gh pr create`.
- Merging to `main` deploys to production. An agent merges only with the maintainer's approval. Without it, opening the pull request is where an agent's work ends.

## Deploys and Cloudflare are the maintainer's call

- Never deploy by any other route, change DNS, or change Cloudflare zone or GitHub repository settings without the maintainer's approval for that action. Reading them is fine.
- The live domain serves a real business. Cutting it over from GoDaddy is a planned step with its own checklist, never a side effect.

## Business facts are never invented

- Every address, phone number, price, hour, service, credential, award, rating and review on the site must trace to a source the owner controls or confirmed. The record of what is confirmed is `private/research/business-facts.md`, on the maintainer's machine. Without access to it, add no new fact: ask the maintainer.
- If a fact is missing, leave it out and add it to that file's "Needed from the owner" list. No placeholder that could ship.
- No rating or review markup without a source the owner can show.
- Massage is a licensed health profession in New York. Make no medical claims beyond what the owner's own listings say.

## Private data

- `private/` is gitignored and exists only on the maintainer's machine. It holds search and booking exports, the research (`private/research/`) and the fuller handoffs (`private/handoffs/`). Never commit it, and never paste its contents into an issue, pull request, commit message or any file in this repository. This repository is public.
- Keep personal email addresses out of the repository.
- Keep people's names out of everything but the site itself. The owner, the maintainer, staff and clients are named by role ("the owner", "the maintainer") in code, comments, tests, docs, handoffs, commit messages, pull requests and issues. A name appears on a page only as a confirmed business fact, in the form the person approved.

## Design

- Every page design and redesign goes through the `hallmark` skill before it is shown or built.
- A change to how a page looks is shown to the maintainer as a mockup or a screenshot, on a phone and on a wide screen, before the request to merge it.
- Once `design.md` exists at the repository root it is the locked design system: new pages follow it rather than inventing their own look.

## Three models, three jobs

- **Claude Code** builds and coordinates.
- **Gemini Neon, through `agy`,** evaluates SEO and AI-search visibility and plans improvements. Brief: `docs/agents/seo-evaluator.md`. Run it with `scripts/seo-eval.sh`.
- **Codex** is the antagonist: it attacks the premises of a design or a change and reports what holds. Brief: `docs/agents/antagonist.md`. Run it with `scripts/antagonist.sh`.

Neither outside model writes to the repository. Their reports go into the fix loop before the next task starts. A report is testimony: check a claim before building on it.

## Handoffs

Work runs in phases. At the end of a section, update or add a handoff saying what is done, what is decided, what is open, and where to start. Anything about how the business is doing, its search data or its competitors goes in `private/handoffs/`; `docs/superpowers/handoffs/` gets only what is safe to publish. Designs live in `docs/superpowers/specs/`, plans in `docs/superpowers/plans/`.
