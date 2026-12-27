# Handoff: site design

Written 2026-12-27, at the end of the design section. Superseded by `2026-12-27-content-model.md`, which says what has been built since.

## Start here

1. Read `AGENTS.md`, then `docs/superpowers/specs/2026-12-27-site-design.md`. It is the approved design and marks each decision as the maintainer's or as a proposal he accepted.
2. On the maintainer's machine, also read `private/handoffs/2026-12-27-site-design.md`. It points to the evidence, the owner's listing text that the service copy is written from, and the open questions for the owner.
3. The next step is the implementation plan: use `superpowers:writing-plans` to produce `docs/superpowers/plans/<date>-site-build.md` from the spec's section 10, then build it step by step, one pull request per step.

## Done

- The design spec, reviewed by the SEO evaluator, the antagonist and a builder's read-through before approval.
- The visual direction: "Violet and gold line", chosen from Hallmark-reviewed mockups. Its palette and type are in the spec's section 8.
- `AGENTS.md` has a Design section: every design goes through the `hallmark` skill, and `design.md` is the locked system once it exists.

## Decided

See the spec. In short: seven pages; facts in `src/business.ts`, service prose in a Markdown collection, pages and structured data generated; `/llms.txt` generated from the same facts; Cloudflare Web Analytics added in its own pull request; Table Talk Society linked from the footer; booking stays on MassageBook.

## Open

- The implementation plan has not been written.
- `design.md` and the token stylesheet do not exist yet; the plan's second step creates them.
- There is no photograph of the Wantagh room. The design step builds a Wantagh panel that works without one.
- Creating the Cloudflare Web Analytics site needs the maintainer's approval when that step is reached.
- The domain move waits on the owner's approval of the copy, and has its own checklist.

## Tooling notes

- `codex exec` waits on standard input when run in the background. Redirect it: `codex exec ... < /dev/null`.
- The mockups were served by the brainstorming skill's visual companion from `.superpowers/`, which is gitignored.
