# Handoff: project setup

Updated 2026-12-27. The Astro scaffold, tests and CI are in place. The pages are bare placeholders with confirmed facts only; there is no design yet. The live domain still points at the old host, and `wrangler.jsonc` has no route.

## Start here

1. Read `AGENTS.md`.
2. Research, the business facts register and the fuller handoff are kept out of this repository, in the maintainer's `private/` folder (`private/research/`, `private/handoffs/`). If you are working on his machine, read `private/handoffs/` next. If you are not, ask him for what you need; do not guess business facts.
3. The next phase is the site design: a spec in `docs/superpowers/specs/`, approved by the maintainer, then a plan in `docs/superpowers/plans/`.

## Decided

- Astro, built to plain HTML, on Cloudflare Workers static assets.
- `/` and `/table-talk-society` keep their URLs, with no trailing slash.
- Pull requests only; releases are annotated `v*.*.*` tags on `main`.
- Gemini Neon evaluates SEO; Codex is the antagonist.

## Not done

- GitHub settings the deploy job expects: the `production` environment limited to `v*.*.*` tags, the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets, and rulesets protecting `main` and release tags.
- The design, the real content, structured data, and the cutover from the old host.

## Tooling notes

- TypeScript is pinned to 6.0: typescript-eslint and Astro's checker do not accept 7 yet.
- With `build.format: "file"`, `Astro.url.pathname` ends in `.html`. `canonicalUrl()` strips it.
- `agy -p` in headless mode silently produces nothing if the model tries a shell command. `scripts/seo-eval.sh` inlines its inputs and tells it not to.
