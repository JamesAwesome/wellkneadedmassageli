# wellkneadedmassageli

The website for Well Kneaded Massage LI, a massage practice in Farmingdale and Wantagh, New York.

The site is being rebuilt on Astro and Cloudflare Workers. The live domain still points at the old host. Start with the newest file in `docs/superpowers/handoffs/`, and read `AGENTS.md` before changing anything.

## Where it runs

| | Address | How it gets there |
|---|---|---|
| Production | `wellkneadedmassageli.james-571.workers.dev` until the domain moves | Automatically, on every merge to `main` |
| Pull request previews | `pr-<number>-wellkneadedmassageli-preview.james-571.workers.dev` | Automatically, on every push to a pull request; removed when it closes |

Both are marked `noindex` (`public/_headers`), so neither competes with the live site in search.

## Deploying

Merging a pull request to `main` deploys it. CI runs the checks on `main`, then the `deploy` job publishes the build. To roll back, revert the pull request.

## What keeps deploys safe

- **Two Workers, two tokens.** Production is the Worker `wellkneadedmassageli`; previews go to `wellkneadedmassageli-preview`. Each GitHub environment holds a Cloudflare token scoped to its own Worker only.
- **The `production` environment deploys from `main` only**, so a workflow on another branch cannot reach the production token.
- **The `preview` environment is reachable from pull request branches**, which is why its token must never be given power over the production Worker.
- **Rulesets**: "protect main" (pull requests only, the `site` check must pass, no force-push) and "protect release tags" (the `v*` tags from before deploys moved to `main` cannot be moved or deleted). No bypass for admins.

Agents follow `AGENTS.md`: pull requests only, and no merges or settings changes without the maintainer's approval.
