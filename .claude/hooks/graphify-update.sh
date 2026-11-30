#!/usr/bin/env bash
# PostToolUse hook: refresh the graphify code graph after Claude edits a file.
# AST-only (`graphify update`, no LLM), runs async. Docs/images still need `/graphify . --update`.
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0
[ -f graphify-out/.graphify_python ] || exit 0
PY="$(tr -d '\r\n' < graphify-out/.graphify_python)"
[ -x "$PY" ] || exit 0

# One update at a time; a stale lock (>10 min) from a killed run is cleared.
LOCK=graphify-out/.hook-update.lock
if ! mkdir "$LOCK" 2>/dev/null; then
  [ -n "$(find "$LOCK" -maxdepth 0 -mmin +10 2>/dev/null)" ] && rmdir "$LOCK" 2>/dev/null
  mkdir "$LOCK" 2>/dev/null || exit 0
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT

"$PY" -m graphify update . > graphify-out/.hook-update.log 2>&1
exit 0
