#!/bin/sh
# Check the Git index so unrelated working tree edits stay out of the result.
set -eu
cd "$(git rev-parse --show-toplevel)"
if git diff --cached --quiet; then
    echo 'No staged changes. Use git add to select files to check.' >&2
    exit 1
fi
git diff --cached --check
suspect=$(git diff --cached --no-renames --name-only --diff-filter=AMT -- \
    '.env' '.env.*' '*.pem' '*.key' ':(glob)**/.env' ':(glob)**/.env.*' \
    ':(exclude,glob)**/.env.example')
if [ -n "$suspect" ]; then
    printf 'Unstage and inspect these files for possible secrets:\n%s\n' "$suspect" >&2
    exit 1
fi
echo 'Staged checks passed.'
