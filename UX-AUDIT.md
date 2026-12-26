# PawLevel English — UI/UX Audit & Revision

Date: 27 Dec 2026 · Reviewer role: 10-year UI/UX expert · Scope: every screen in `docs/index.html`
Method: heuristic review of the shipped DOM/CSS/JS (no headless browser available in this
environment — no Chromium/Playwright — so no screenshots; layout risks were checked by CSS
audit at 360px rules and by the VM click-through test suite). Product rules unchanged:
Free = Level check + Daily Quest, game Levels 1–3; Premium/trial = all modes + Levels 4–10;
placement = English estimate only; game climbs from Level 1; main button = Daily Quest with
level label, level-check action below it + share; Daily 5:00 timer + bonus; points
Easy +10 / Medium +15 / Hard +25, wrong −3/−5, hint = earn 4 fewer, fast +3; mascot Paw;
accounts launching soon; no fake checkout.

## Scores (0–10)

| Area | Before | After | Why |
|---|---:|---:|---|
| First-5-seconds clarity | 5 | 9 | Hero had 7 competing messages; now value → free line → 2 actions |
| Hierarchy | 4 | 9 | One primary (green) action per screen; secondary is outline, never a tiny link |
| Consistency | 4 | 9 | One token system; rainbow mode colours and 5 button colours removed |
| Typography / spacing / colour | 5 | 9 | Type + spacing scales, semantic colour only (action/success/error/locked/premium) |
| Mobile thumb reach | 6 | 9 | Primary actions full-width, 48px+ targets, CTA above the fold at 360px |
| Accessibility | 6 | 9 | AA contrast pairs, visible focus, aria-current/labels, state = colour + icon + words |
| State clarity (locked/done/due) | 5 | 9 | Locked cards state benefit + “See Premium”; done/due always labelled in words |
| Trust | 6 | 9 | Admin buttons removed, blurred teaser removed, preview/no-payment stated once, plainly |

## Top issues found (severity = user confusion caused)

### P0 — users ask “what do I tap / what does this mean?”
1. **Hero overload.** Tag, headline, two-level explainer, mix line, examples, goal chips,
   CTA, tiny links, points card and “How it works” all competed; on mobile the mascot
   pushed the CTA down. Users could not find the one job of the screen.
2. **Level check was a tiny text link** under the main button — the selling point looked
   like fine print, and “share” had equal weight to starting.
3. **Level shown in 4 places** (header pill, level card title, ring, progress view) and
   points in 3 (pill, KPI, weekly line) with different labels (“game score”, “rating”,
   “level points”, “answers counted”) — the exact confusion Ct reported.
4. **Free vs Premium repeated 6+ times** on home alone, yet locked cards still said
   “Play →” styling and hid half the modes behind “More Premium quests”.
5. **Hint said “−4 pts”** — reads as a penalty for answering correctly (Ct asked this).

### P1 — users hesitate or mistrust
6. **Rainbow design system:** 11 mode colours, 5 button colours, gradient progress,
   pink/gold premium badge. Nothing signalled “this is the main action”.
7. **Premium page had two competing primaries** (trial + waitlist), a blurred teaser
   question (looks like a trick), and admin-looking “Export waitlist / Delete my
   waitlist data” buttons in front of users.
8. **Play screen tag soup:** skill + level + question + points + fresh + timer banner
   every question; correct/wrong relied on colour; Quit discarded progress silently.
9. **Plan card duplicated modes** (Daily Challenge, challenge, install buttons) before
   the mode list, so home had two “choose what to do” sections.
10. **Jargon:** “fresh questions left”, “answers counted”, “stage 0/3”, “retired”,
    “evidence”, “game score 490” with no unit. Numbers without labels.

### P2 — polish / edge states
11. Targets 42–44px (below 48px guidance); bottom nav active state colour-only;
    no `aria-current`; mode cards were `section role=button` (screen-reader hostile).
12. Empty/locked notebook still showed reminder controls; league “Reward idea” column
    read as a promise; progress view mixed learning data with export/admin actions.
13. Banners could stack (challenge + trial + winback + backup) above the level card.
14. Dark mode reused light semantic backgrounds in places; muted text contrast borderline.
15. 360px risks: header pills wrap awkwardly, comparison table squeezes, skill bars
    indent 140px, bottom nav labels crowd.

## Revision applied (by screen)

- **Design system:** spacing scale 4/8/12/16/24/32, type scale, radius 16/24, one shadow,
  semantic tokens only — green = primary action/success, blue = secondary/info,
  amber-brown = Premium/locked, red = error, neutral surfaces. Emoji: max one per element.
- **Home order:** hero + 2 actions → your level summary → quests (Free, then Premium) →
  island map → points & how it works → account → questions. Duplicate feature cards,
  duplicate level/points displays and the second quest-picker (plan card buttons) removed;
  plan becomes one line inside the level summary (“Focus: … · Weekly goal …”).
- **Hero:** one headline, one free/premium line, full-width Daily Quest button with level,
  full-width outline “Check my level — 15 questions · 3 min”, share as quiet text action.
  Goal chips move below the actions and collapse to one line once chosen. Mascot shrinks
  on mobile so actions stay above the fold.
- **Level summary:** two labelled rows (🎯 Your English / 🐾 Your game level), one progress
  bar, one “Next step” sentence, actionable button only when a Level-up test/Premium step
  is actually available. Raw rating number removed from home (labelled in Progress).
- **Mode cards:** grouped “Free — start here” / “Premium — everything else”, all visible,
  real `<button>`s, benefit line + level label + “Start” or “🔒 See Premium”.
- **Play:** header = Quit (confirms if progress would be lost) · title · timer · session
  points. Tags reduced to Level · Question x/y · Correct = +N pts; skill is an eyebrow;
  repeat state labelled only when it matters. Options 56px, letter badge, after answering
  ✓/✕ + words, not colour alone. Feedback order: result → answer → why → 中文 → example →
  Next. Hint: “Hint — earn 4 fewer pts”.
- **Placement/result:** unchanged logic; result keeps two numbers + one primary next action.
- **Premium:** price line, one primary trial button, simple 6-row comparison, waitlist as
  secondary card, blurred teaser and admin export/delete buttons removed.
- **Notebook:** locked state = counts + one Premium action (no reminder controls);
  premium empty state points to Daily Quest.
- **Progress:** learning data first; export/import/reset/install moved into a collapsed
  “Your data & app” section. Skill rows show level + accuracy + answers, no raw rating.
- **League:** labelled “Preview — no real players yet”, rewards marked “planned”.
- **Navigation:** labelled bottom nav with `aria-current`, 56px targets; every view has a
  clear way back (Home / quit-with-confirm); toasts are status announcements.
- **Microcopy:** verb-first labels; “fresh questions” → “new questions”; every number
  carries its unit (Level / points / questions / minutes).
- **Accessibility/responsive:** AA contrast pairs, 48px minimum targets, visible focus ring,
  reduced-motion respected, dark-mode semantic parity, 360px no-overflow rules
  (table scrolls, header wraps cleanly, skill bars stack).

## Remaining honest limits

- No screenshot pass: no headless browser in this environment; verified by CSS/DOM audit
  + 473-test VM click-through suite. A real-device check is still worthwhile.
- Accounts remain “launching soon” (disabled Google button, explained in one line).
- Premium has no payment yet; trial + waitlist only, stated plainly on the page.
- Speaking/writing are not assessed for level; placement is an estimate, not an exam.
