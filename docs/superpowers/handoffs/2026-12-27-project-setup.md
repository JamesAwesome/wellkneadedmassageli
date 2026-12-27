# Handoff: project setup

Updated 2026-12-27. The Astro scaffold, tests, CI, production deploys and pull request previews are in place. The pages are bare placeholders with confirmed facts only; there is no design yet. The live domain still points at the old host; production is on a workers.dev address for now.

## Start here

1. Read `AGENTS.md`.
2. Research, the business facts register and the fuller handoff are kept out of this repository, in the maintainer's `private/` folder (`private/research/`, `private/handoffs/`). If you are working on his machine, read `private/handoffs/` next. If you are not, ask him for what you need; do not guess business facts.
3. The next phase is the site design: a spec in `docs/superpowers/specs/`, approved by the maintainer, then a plan in `docs/superpowers/plans/`.

## Decided

- Astro, built to plain HTML, on Cloudflare Workers static assets.
- `/` and `/table-talk-society` keep their URLs, with no trailing slash.
- Pull requests only; releases are annotated `v*.*.*` tags on `main`.
- Gemini Neon evaluates SEO; Codex is the antagonist.

## Deploys

See README, "Where it runs" and "Deploying". Both Workers exist and were first deployed from the maintainer's terminal on 2026-12-27; the rulesets and both GitHub environments are set up. No release tag has been pushed yet.

## Not done

- The design, the real content, structured data.
- The cutover from the old host. It needs the owner's explicit approval, a custom domain in `wrangler.jsonc`, and removal of the workers.dev noindex rule's effect on the real domain (it only matches workers.dev hosts, so nothing to change there).
- Optional: Cloudflare Access on previews, if they should not be public.

## Tooling notes

- TypeScript is pinned to 6.0: typescript-eslint and Astro's checker do not accept 7 yet. Dependabot is told to skip that major.
- `.nvmrc` pins an exact Node release and Dependabot does not update it. Check it when touching dependencies.
- With `build.format: "file"`, `Astro.url.pathname` ends in `.html`. `canonicalUrl()` strips it.
- `agy -p` in headless mode silently produces nothing if the model tries a shell command. `scripts/seo-eval.sh` inlines its inputs and tells it not to.
- Previews use `wrangler preview` (Worker Previews, open beta), aimed at the second Worker with `--worker-name`. Its JSON gives the URL at `.preview.urls[0]`; checked against a real deploy.
