#!/usr/bin/env bash
# Copies the helper scripts each skill references into that skill's own scripts/ folder.
# Re-run after editing anything in _shared/.  Usage: bash .claude/skills/_shared/sync_helpers.sh
cd "$(dirname "$0")/.." || exit 1
for d in */; do
  n="${d%/}"; [ "$n" = "_shared" ] && continue; f="$n/SKILL.md"; [ -f "$f" ] || continue
  mkdir -p "$n/scripts"
  for h in render_frames.js make_stills.sh whatsapp_copy.sh align_words.py beats.py transcribe.py; do
    grep -q "scripts/$h" "$f" && cp "_shared/$h" "$n/scripts/$h"
  done
  rmdir "$n/scripts" 2>/dev/null
done
