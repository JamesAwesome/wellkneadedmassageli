#!/usr/bin/env bash
# Run the Codex antagonist, read-only, on a target.
# Usage: scripts/antagonist.sh "what to attack, e.g. docs/superpowers/specs/2027-01-05-site-design.md"
set -euo pipefail
cd "$(dirname "$0")/.."
target=${1:?say what to attack: a file, a design, or a commit range}
codex exec -s read-only "$(cat docs/agents/antagonist.md)

## Dispatch

Attack this: ${target}"
