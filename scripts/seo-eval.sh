#!/usr/bin/env bash
# Run the Gemini Neon SEO evaluator on a question, with input files inlined.
# Usage: scripts/seo-eval.sh "question" [file ...]
# Headless agy cannot ask for shell permission, so the inputs are inlined in
# the prompt and it runs from an empty directory in plan mode.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
question=${1:?give the question to evaluate}
shift
prompt="$(cat "$root/docs/agents/seo-evaluator.md")

## Question

${question}"
for f in "$@"; do
  prompt+="

===== ${f}
$(cat "$f")"
done
work=$(mktemp -d)
cd "$work"
agy -p "$prompt" --model gemini-4-neon-high --mode plan --print-timeout 900s
