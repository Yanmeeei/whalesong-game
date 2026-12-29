#!/bin/sh
# Check the Git index so unrelated working tree edits stay out of the result.
set -eu
cd "$(git rev-parse --show-toplevel)"
if git diff --cached --quiet; then
    echo '没有暂存改动。请先用 git add 暂存要检查的文件。' >&2
    exit 1
fi
git diff --cached --check
suspect=$(git diff --cached --no-renames --name-only --diff-filter=AMT -- \
    '.env' '.env.*' '*.pem' '*.key' ':(glob)**/.env' ':(glob)**/.env.*' \
    ':(exclude,glob)**/.env.example')
if [ -n "$suspect" ]; then
    printf '请移出暂存区并检查这些可能包含密钥的文件：\n%s\n' "$suspect" >&2
    exit 1
fi
echo '暂存检查通过。'
