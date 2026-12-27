# wellkneadedmassageli

The website for Well Kneaded Massage LI, a massage practice in Farmingdale and Wantagh, New York.

The site is being rebuilt on Astro and Cloudflare Workers. The live domain still points at the old host. Start with the newest file in `docs/superpowers/handoffs/`, and read `AGENTS.md` before changing anything.

## Where it runs

| | Address | How it gets there |
|---|---|---|
| Production | `wellkneadedmassageli.james-571.workers.dev` until the domain moves | An annotated `vX.Y.Z` tag on `main` |
| Pull request previews | `pr-<number>-wellkneadedmassageli-preview.james-571.workers.dev` | Automatically, on every push to a pull request; removed when it closes |

Both are marked `noindex` (`public/_headers`), so neither competes with the live site in search.

## Deploying

Merging to `main` does not deploy. A release is a deliberate tag, on an up-to-date `main`:

```
git tag -a vX.Y.Z -m "What this release is"
git push origin vX.Y.Z
```

CI runs the checks, then the `deploy` job refuses a tag that is lightweight, not plain `vX.Y.Z`, not on `main`, or not the newest, and deploys.

## What keeps deploys safe

- **Two Workers, two tokens.** Production is the Worker `wellkneadedmassageli`; previews go to `wellkneadedmassageli-preview`. Each GitHub environment holds a Cloudflare token scoped to its own Worker only.
- **The `production` environment deploys from `v*.*.*` tags only**, so a workflow on a branch cannot reach the production token.
- **The `preview` environment is reachable from pull request branches**, which is why its token must never be given power over the production Worker.
- **Rulesets**: "protect main" (pull requests only, the `site` check must pass, no force-push) and "protect release tags" (a `v*` tag cannot be moved or deleted). No bypass for admins.

Agents follow `AGENTS.md`: pull requests only, and no merges, tags, deploys or settings changes without the maintainer's approval.
