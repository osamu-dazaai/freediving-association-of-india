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

Goal: Make the FAI website the #1 freediving resource in India. Execute 3 full sprints of feature work per run.

## YOUR JOB
1. Read SPRINTS.md — check 'RESUME FROM' line first. If set, finish that sprint first (from the noted task), then continue to the next 2 PENDING sprints. Otherwise execute the next 3 sprints marked '🔲 ... (PENDING)' in order.
2. For EACH sprint:
   a. Execute every task (code only — no live Supabase migrations)
   b. Run \`npm run build\` — fix ALL TypeScript/JSX errors. Never push a broken build.
   c. Mark the sprint ✅ in SPRINTS.md with today's date
   d. Prepend a new entry to CHANGELOG.md
   e. git add -A && git commit && git push origin main
3. After all 3 sprints are committed and pushed, stop.

## TOKEN LIMIT HANDLING
If running low on context mid-sprint (watch your context usage):
- Commit + push whatever is cleanly done
- Set 'RESUME FROM' in SPRINTS.md to the last completed task name
- Exit — the next cron run will resume from there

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
  --max-turns 200 >> "$LOG" 2>&1

echo "Sprint run finished: $(date -u '+%Y-%m-%d %H:%M UTC')" >> "$LOG"
