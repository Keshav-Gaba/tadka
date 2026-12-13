#!/usr/bin/env bash
# Fails if anything that looks like an API key is staged or anywhere in git history.
set -euo pipefail
PATTERN='sk-or-v1-[A-Za-z0-9]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}'
fail=0
if git diff --cached -U0 | grep -E -q "$PATTERN"; then
  echo "BLOCKED: a key-like string is staged."; fail=1
fi
if git rev-list --all | xargs -r -n 50 git grep -E -I -l "$PATTERN" 2>/dev/null | grep -q .; then
  echo "BLOCKED: a key-like string exists in git history. Rewrite history before pushing."; fail=1
fi
if git ls-files | grep -E -i '\.pdf$|(^|/)\.env($|\.)' | grep -v -x '.env.example' | grep -q .; then
  echo "BLOCKED: a PDF or .env file is tracked."; fail=1
fi
if [ -d ai-logs ] && grep -R -E -l "$PATTERN" ai-logs >/dev/null 2>&1; then
  echo "BLOCKED: a key-like string is in ai-logs/. Redact it before committing."; fail=1
fi
[ $fail -eq 0 ] && echo "check-secrets: clean"
exit $fail
