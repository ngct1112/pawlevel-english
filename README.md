# 🐾 PawLevel English

**Level up your English, one paw at a time.**

A cartoon English-learning quest that **remembers your mistakes** and finds your **true level** — built for Hong Kong / Cantonese-speaking learners, usable globally. Original mascot Ng (white dog, blue collar, blue cape); no copied characters or branding from any existing app.

**Live demo:** https://ngct1112.github.io/pawlevel-english/ (GitHub Pages, served from `docs/`)

**Status:** v1 MVP for validation. Free to run on GitHub Pages. No keys in this repo; accounts, real leaderboard and payments are preview/not integrated and labelled in-app.

## Try it in 60 seconds

Open `docs/index.html` in a browser, or:

```bash
cd docs && python3 -m http.server 8000
# visit http://localhost:8000
```

Tap **🎯 Find my level** (15 adaptive questions) or **▶ Daily Quest**. Get one wrong on purpose, then open **📓 Mistakes** and tap **⏩ Simulate tomorrow** to see spaced review work.

## The core system

### 10 big levels = true level, not fake XP

| Level | Name | CEFR approx | Points gate |
|---|---|---|---|
| 1 | 🌱 Sprout | A1 | 0 |
| 2 | 🧭 Explorer | A1+ | 300 |
| 3 | 🗺️ Pathfinder | A2 | 800 |
| 4 | 🏕️ Ranger | A2+ | 1,600 |
| 5 | 🛡️ Knight | B1 | 2,800 |
| 6 | 🏆 Champion | B1+ | 4,500 |
| 7 | 🪄 Wizard | B2 | 6,800 |
| 8 | 🐉 Dragon Rider | B2+ | 9,800 |
| 9 | 🦉 Sage | C1 | 13,800 |
| 10 | 👑 Grandmaster | C2 | 19,000 |

Level-up needs **all three**: score threshold **+** mastery (≥70% accuracy over ≥20 questions near your level) **+** passing a Level Checkpoint quiz (≥70%). Farming easy questions cannot unlock islands — this is tested.

### Scoring (transparent in-app)

- Correct: **+10** (L1–3) / **+15** (L4–6) / **+25** (L7–10)
- Combo bonus: +2 per 3-answer streak, capped +10 · Fast bonus: +3 (≤8s) / +1 (≤15s)
- Hint: earn 4 fewer points on a correct answer (button reads “💡 Hint (earn 4 fewer pts)”); no extra penalty if still wrong
- Wrong: **−3 / −5**, but never below your current level floor and never negative
- Lifetime score and weekly score tracked separately; weekly tiers Bronze → Diamond

### What makes it better than a generic quiz app

1. **Mistake Notebook** — every error saved by concept, resurfaces same-session then day 1/3/7, retires after 2 consecutive correct reviews, relapse resets it.
2. **Adaptive engine** — per-skill Elo ratings; sessions mix weak skills, due reviews and new material near your ability.
3. **382 original questions** across Vocabulary (90), Grammar (60), Spelling/word forms (38), Listening (30, browser TTS), Idioms (30), Business (30), Conversation (30), Prepositions/articles (30), Sentence Building (24), Reading (20). Every question has EN explanation, Traditional Chinese note, example and concept tag.
4. **HK pain points** taught explicitly: *discuss about* ❌, *marry with* ❌, articles, uncountables (*advice, furniture, progress*), since/for, preposition collocations.
5. **Rich feedback** — why correct, why your choice was wrong, memory trick, hear-the-example TTS, hint button.
6. **Progress you can understand** — level ring, CEFR can-do statements, skill profile, score-history chart, streak calendar/goal, achievements, shareable PNG report card, export/import JSON.
7. **Cartoon UX** — animated sky/clouds, 10-island world map, original SVG Ng mascot with reactions, confetti, WebAudio bleeps with mute, dark mode, chunky rounded cards, mobile-first bottom nav. No external images, fonts or audio.

### Modes

Daily Quest (10) · Quick 5 · Weak-Spot Training · Mistake Review · Level Checkpoint · Listening Sprint · Business English · Placement Test (15 adaptive).

### Ranking — honest preview

Weekly tiers and percentile bands are **estimates from your own score**. There are no fake competitors. Real leagues need accounts (roadmap).

### Monetisation: free up to Level 3, Premium unlocks 4–10

Ct's chosen model. **Free plan:** Levels 1–3 fully playable — placement test, Daily Quest, Mistake Notebook and all modes, with normal-session questions capped at Level ≤3 difficulty (placement itself uses all levels so the estimate stays honest: a strong learner is told “Your English looks like Level 6!”, never faked down). Islands 4–10 show a 🔒 Premium badge; tapping one (or a checkpoint past Level 3) opens the Premium page with “You've reached the free summit! Premium unlocks Levels 4–10”.

**Score keeps banking:** free users keep accumulating lifetime points past the Level 3 gate — displayed level caps at “Level 3 · Pathfinder — Free summit reached 🏔️” with banked points shown, and upgrading counts them instantly. Nothing is deleted. Logic: `FREE_LEVEL_CAP = 3`, `isLevelLocked(level, premium)`, `levelForPlan(score, premium)` in `docs/logic.js`; old saves without a `premium` field default to free.

**Premium (planned HK$58/month or HK$398/year):** Levels 4–10, unlimited quests, AI speaking/writing feedback (roadmap), real leagues (with accounts). The in-app Premium page shows a Free vs Premium comparison table and is a **validation preview** — no checkout, no payment taken. A clearly labelled “👀 Preview Premium unlock (demo only — no payment)” button flips a local `S.premium` demo switch on-device (toggle off in the same view) so Ct/users can preview Levels 4–10. Waitlist is stored only on-device/exportable.

## Architecture (free to run)

```
Cloudflare Pages (free)  ── serves docs/ static files, runs no code
  docs/index.html          app UI + session engine
  docs/logic.js            shared pure logic (levels, scoring, Elo, SRS) — browser + Node
  docs/questions.js        382-question original bank
Browser localStorage       progress, mistakes, streaks (v1; accounts/sync later via D1)
Cloudflare Worker (opt.)   worker/worker.js — future AI writing feedback endpoint
  └─ DEEPSEEK_API_KEY      server-side secret only, pasted by owner, never in repo/chat
```

- **Wired, not active:** the Worker. It activates only after the owner deploys it and sets the secret. The front end works fully without it.
- **Active + verified locally:** the whole offline app, tests, local serving.
- **Not integrated:** accounts, real leaderboard, payments, speech recognition, cloud sync — all labelled honestly in-app.
- Azure equivalent if preferred: Static Web Apps (page) + Functions (endpoint) + Key Vault (secret).

### Deploy free (when Ct decides)

1. Create a GitHub repo, upload this folder (Ct uploads manually; complete zip provided).
2. Cloudflare Pages → connect repo → build output directory `docs` → deploy. Free tier is ample for validation.
3. Optional AI: Cloudflare Workers → create Worker → paste `worker/worker.js` → add secret `DEEPSEEK_API_KEY` yourself → set `ALLOWED_ORIGIN` to the Pages domain.
4. Choose a real waitlist destination (form service / D1 table) before public launch.

## Tests

```bash
node tests/run-tests.mjs   # 87 tests
```

Covers scoring (+/−/floor/combo/fast/hint), free-cap model (free score 5,000 → Level 3, Premium → higher, Levels 4–10 locked free / unlocked Premium, free questions capped ≤L3, placement estimate uncapped, old-save migration), level thresholds + mastery/checkpoint gates + anti-farming, Elo, placement estimation/adaptation, adaptive selection (daily mix, listening-only, due-review priority), SRS retire/relapse, streak logic, tiers/achievements, and full question-bank integrity (counts by skill/level, 4 unique options, valid answers, build-question consistency, explanation/zh/example present, no duplicate prompts). Syntax-checked: `logic.js`, `questions.js`, inline app script, `worker.js`. Served locally: index/logic/questions all HTTP 200. Secret scan clean. No headless-browser click-through was run — UI logic is covered via shared-logic tests + syntax checks.

## Validation plan (before building payments)

1. Post the free app + placement test where HK learners are: LinkedIn, Instagram/Threads, HK study/parent groups, Reddit r/EnglishLearning. Short Ng videos (one mistake trap per video) as distribution.
2. **Build signal:** 30+ waitlist sign-ups or 5 people willing to prepay Premium, plus Day-7 returners using Mistake Review.
3. **Kill/pivot signal:** lots of one-time plays, nobody returns, “Duolingo is enough” with no waitlist.
4. Only then: accounts + D1 sync, real leagues, payments, AI speaking assessment.

Profitability is **not guaranteed** — English learning is competitive (free incumbents are strong). The wedge is mistake memory + true level + HK-learner explanations + Ng character; distribution and retention decide.

## Roadmap to enterprise

Accounts + cross-device sync (D1) · real weekly leagues with anti-cheat · speech recognition pronunciation scoring · AI writing feedback (Worker ready) · content pipeline with teacher review + A/B difficulty calibration from real answer data · parent/teacher dashboards · offline PWA packs · accessibility audit · analytics with consent.

## Files

- `docs/index.html` — app (UI, sessions, dashboard, notebook, league, premium preview)
- `docs/logic.js` — shared pure logic
- `docs/questions.js` — 382 original questions
- `worker/worker.js` — optional AI feedback endpoint (wired, not active)
- `tests/run-tests.mjs` — 87 automated tests
- `README.md` — this file
