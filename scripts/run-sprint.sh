#!/usr/bin/env bash
# Autonomous sprint runner — called by crontab every 2.5 hours
set -e

REPO="/home/clawd/projects/fai-website"
LOG="/home/clawd/projects/fai-website/logs/sprint.log"
CLAUDE="/home/clawd/.local/bin/claude"

mkdir -p "$REPO/logs"
cd "$REPO"

echo "" >> "$LOG"
echo "========================================" >> "$LOG"
echo "Sprint run started: $(date -u '+%Y-%m-%d %H:%M UTC')" >> "$LOG"
echo "========================================" >> "$LOG"

# Pull latest before starting
git pull --ff-only origin main >> "$LOG" 2>&1 || true

PROMPT="You are an autonomous build agent for the Freediving Association of India (FAI) website — freedivingindia.org.
Repo is already cloned at: /home/clawd/projects/fai-website
Working directory: /home/clawd/projects/fai-website

Goal: Make the FAI website the #1 freediving resource in India. Execute one full sprint of feature work.

## YOUR JOB
1. Read SPRINTS.md — check 'RESUME FROM' line first. If set, continue that sprint from the noted task. Otherwise pick the first sprint marked '🔲 ... (PENDING)'.
2. Execute every task in that sprint (code only — no live Supabase migrations).
3. Run \`npm run build\` — fix ALL TypeScript/JSX errors before committing. Never push a broken build.
4. Mark the sprint ✅ in SPRINTS.md with today's date. Clear 'RESUME FROM'.
5. Prepend a new entry to CHANGELOG.md.
6. git add -A && git commit && git push origin main

## TOKEN LIMIT HANDLING
If running low on context mid-sprint:
- Commit whatever compiles cleanly
- Set 'RESUME FROM' in SPRINTS.md to the last completed task name
- Push before exiting

## HARD RULES
- Read every file before editing it
- No \`any\` TypeScript types
- No hardcoded secrets or API keys
- Files under 500 lines — split into components
- All Supabase calls guarded: if (!isSupabaseConfigured) return;
- Server components by default — 'use client' only for useState/useEffect
- npm run build must pass before every commit

## DESIGN TOKENS
Background: #060e1b | Primary: #00F0FF | Secondary text: #a3abbd | Error: #ff716c
Fonts: font-headline (Space Grotesk) | font-body (Manrope) | font-label
Classes: glass, neon-border, fai-btn, fai-btn-ghost, fai-input

## COMMIT FORMAT
feat: [description]
- bullet list of changes
Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>

Now: read SPRINTS.md and begin."

echo "$PROMPT" | $CLAUDE \
  --print \
  --allowedTools "Bash,Read,Write,Edit,Glob,Grep" \
  --max-turns 80 >> "$LOG" 2>&1

echo "Sprint run finished: $(date -u '+%Y-%m-%d %H:%M UTC')" >> "$LOG"
