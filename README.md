# 🐾 PawLevel English

**Level up your English, one paw at a time.**

**Built for Hong Kong: fix the English mistakes HK people make every day — and master phrasal verbs natives actually use.** A cartoon English-learning quest that **remembers your mistakes** and finds your **true level**, made for Hong Kong / Cantonese-speaking learners and usable globally. Original mascot Paw (white dog, blue collar, blue cape); no copied characters or branding from any existing app.

**Live demo:** https://ngct1112.github.io/pawlevel-english/ (GitHub Pages, served from `docs/`)

**Status:** v1 MVP for validation. Free to run on GitHub Pages + Cloudflare free tier. No keys in this repo. Google accounts + progress sync are built (Phase 1) and switch on once Ct deploys the Worker and We set `WORKER_ENDPOINT`; until then the app honestly shows “Accounts launching soon”. Premium/payment is **not** opened — trial/free logic unchanged, no checkout.

## Try it in 60 seconds

Open `docs/index.html` in a browser, or:

```bash
cd docs && python3 -m http.server 8000
# visit http://localhost:8000
```

Tap **🎯 Find my level** first: 15 questions, about 3 minutes. It starts at Level 5 and adapts — hard when you do well, easier when you struggle — so strong and weak learners both get a real answer, not 15 easy questions. Get one wrong on purpose, then open **📓 Mistakes** and tap **⏩ Simulate tomorrow** to see spaced review work.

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

### True Level Rating — you can't luck your way up

Two numbers, kept separate everywhere in the UI:

- **⭐ Paw Points** show **effort**. They accumulate (+10/+15/+25 by difficulty, combo/fast bonuses, hint = earn 4 fewer, wrong = −3/−5) and **never decide your level**.
- **🎯 True Level Rating** shows **ability**: an Elo/IRT-style estimate on a **400–2400 scale, 180 points per level band** (L1 400–579 · L2 580–759 · L3 760–939 · L4 940–1119 · L5 1120–1299 · L6 1300–1479 · L7 1480–1659 · L8 1660–1839 · L9 1840–2019 · L10 2020–2400), mapped to Levels 1–10 / CEFR A1–C2. It moves **up and down** with difficulty-weighted first-attempt performance, using a 3PL-style expected score with a 25% guessing floor.

**Anti-luck / anti-guessing rules (implemented + simulation-tested):**

- Only **first attempts** count toward rating. Repeats and Mistake Notebook reviews earn Paw Points and fix mistakes, but **zero rating credit**.
- **Hint used = no rating gain** (wrong with hint = half loss). **Too-fast answers (<1.5s) earn no rating credit** — flagged gently as possible guessing.
- Correct on a hard question gains a lot; wrong on an easy question loses a lot; questions more than 1 level below your rating give **no gain** (anti-farming), though getting them wrong still counts as evidence.
- **Guessing simulation:** a 25%-correct guesser answering 200 adaptive questions falls from rating 940 to ~420 (**Level 1**) — random luck mathematically drives rating to the true level. A consistent 80%-at-level user rises multiple levels over 200 questions. **Farming simulation:** 300 correct Level-1 answers stall below the Level 4 gate (rating <940).
- **Evidence gates:** level is **Provisional** until ≥40 rated first attempts across ≥4 skills (confidence Low → Medium); **Confirmed** only after ≥100 rated + a passed checkpoint (confidence High). Dashboard shows rating, confidence, rated count and the next-gate checklist.
- **Skill-balance gate:** no core skill (HK Mistake Fixer, Phrasal Verbs, Vocabulary, Grammar, Listening, Reading, Business, Conversation) with ≥5 rated questions may sit more than ~1.5 levels below overall; the weakest blocking skill is named. One-skill farming cannot confirm a level.
- **Island map follows true level** (`islandStates`): levels below your true level show **✅ Reached** (colour icon), your level shows **📍 You are here**, the next island shows **🔒 with the exact gate reason** (rating points / rated questions / skills / checkpoint remaining), Levels 4–10 on free show **🔒 Premium**. A level at/below your true level is **never shown locked**. Status is honest: **◐ Provisional** until evidence + checkpoint confirm it, then **✅ Confirmed**. When rating crosses into a new band (with ≥10 rated first attempts or a placement) the island **auto-opens provisionally — no manual claim button** (`autoSyncUnlocked`, never demotes).
- **Checkpoint exam** targets your **next true level** (never a stale claimed island): **20 fresh unseen mixed-skill questions**, **no hints**, need **≥75% (15/20)** — statistically far above guessing. **Free Level 3 users may take the Level 4 checkpoint as a free sample proof** of readiness; playing Level 4 quests stays Premium (free checkpoint target capped at 4). Per-skill breakdown shown; pass = +10 rating calibration + proof recorded, fail = −10 and level kept; retakes use fresh questions while any remain (see no-repeat policy).
- **Adaptive difficulty mix** (`adaptiveMix`, quota-tested): every normal quest is **~60% at your per-skill level, ~25% stretch (+1 level, within plan cap), ~15% one level below / review / weak-skill**, ordered as a ramp (stretch last), drawn under the strict no-repeat policy below. Simulated per 10 questions: **L1 free = 7×L1 + 3×L2; L3 free = 1×L2 + 9×L3** (stretch would be Premium L4, so slots fill with hardest L3 and the UI says so); **L6 Premium = 1×L5 + 6×L6 + 3×L7**. As rating rises, question level rises; easy farming earns no rating gain. Home shows **“🧗 How to climb”** with exact remaining rating points, rated questions (x/40), skills (x/4) and checkpoint status.
- Rating can fall. If sustained evidence drops below your unlocked island, the level shows **“recalibrating / at risk”** rather than instant demotion; confirmed level changes only via checkpoint/calibration. Placement seeds the rating provisionally with wide uncertainty. Old saves migrate to a conservative provisional rating seeded from placement/score.

**Honest limits:** PawLevel estimates vocabulary, grammar, listening and reading. **Speaking and writing are not yet assessed**, so the level is receptive + grammar/vocab based until those launch. It is **not an official CEFR exam**; the estimate sharpens as rated evidence grows.

### No-repeat policy — fresh questions first (strict)

- **Normal quests** (Daily, Quick 5, Weak-Spot, Business, HK Mistake Fixer, Phrasal Verb Power, Listening): **unseen questions only** while enough fresh remain in that mode's pool within your plan cap. Seen questions are excluded outright, not just deprioritised — verified by simulation: 15 sequential Daily Quests = 150 questions, zero repeats.
- **Mistake Review is the only repeat mode**: due Mistake Notebook questions repeat there on purpose (labelled "📓 Mistake Review — repeats on purpose"), and are **excluded from normal quests** rather than injected silently. The primary CTA routes to review when reviews are due.
- **Checkpoint**: 20 fresh unseen questions first; repeats only if fewer than 20 fresh remain, recycled least-recently-seen first, and the result screen states how many were recycled.
- **Placement (redesigned)**: 15 questions, ~3 minutes. True adaptive staircase starting at **Level 5**: Q1–6 move **±2 levels** to find your range fast, then **±1** to converge, final questions confirm at your estimate and one above. Skills rotate (vocabulary, grammar, HK mistakes, phrasal verbs, business/conversation, listening/reading, idioms/spelling), **max 4 per skill**. Selection prefers **62 new placement-grade L4–L10 questions** (`placement:true`, close distractors: collocations, tense/aspect, conditionals, phrasal verbs in context, inference, register) and unseen questions; least-recently-seen only if no fresh alternative. Estimate = maximum-likelihood level score under the same 3PL model, capped so 15 questions cannot prove the scale extremes. Result page is simple and selling: “Your level: Level 6 · B1+ / You can: … / Next: Level 7 / Weakest: … / Free: Levels 1–3. Premium: train at your level, Levels 4–10”, with honest trial/waitlist CTA above Level 3 (payment still not open) and “Estimate from 15 questions. Play more to confirm.”
- **Placement simulations** (400 seeds each; accuracy 90% far below / 85% below / 65% at / 40% above / 25% far above true level): true L2 → median **L2**, 90.0% within ±1, avg 6.9/15 correct, 10.9 questions ≤L4; true L4 → median **L4**, 90.8% within ±1, 7.5/15; true L6 → median **L6**, 94.8% within ±1, 8.2/15, 7.8 questions L7+; true L8 → median **L8**, 93.0% within ±1, 9.0/15, 12.8 questions L7+. All-correct reaches L10 questions and a L9+ estimate; all-wrong falls to L1 questions and a L1 estimate. Nobody gets 15 easy questions.
- **Pool exhaustion**: when a mode's fresh pool runs out (e.g. free Listening now has 39 questions), the quest recycles your **least-recently-seen** questions first (`seenIds` order = last-seen order), each labelled "♻️ recycled oldest — fresh pool finished" with a toast at session start. Recycled repeats earn Paw Points only, zero rating credit. Fresh-remaining count is shown on Home.
- Every question is tagged **✨ fresh question** / **♻️ recycled** / **📓 review repeat** so the policy is visible, not just promised.

### Paw Points scoring (effort only, transparent in-app)

- Correct: **+10** (L1–3) / **+15** (L4–6) / **+25** (L7–10)
- Combo bonus: +2 per 3-answer streak, capped +10 · Fast bonus: +3 (≤8s) / +1 (≤15s)
- Hint: earn 4 fewer points on a correct answer (button reads “💡 Hint (earn 4 fewer pts)”); no extra penalty if still wrong
- Wrong: **−3 / −5**, but never below your current level floor and never negative
- Lifetime score and weekly score tracked separately; weekly tiers Bronze → Diamond
- **Simple wording everywhere:** hero = “First, know your real level. Then fix your mistakes and climb.” Home points card: “✅ Correct: Easy +10 · Medium +15 · Hard +25 / ❌ Wrong: −3 (Hard −5) / 💡 Hint: −4 / ⚡ Fast: +3”. Every question shows **“Correct = +15 pts”** before answering; feedback is one line: “🎉 Correct! +18 pts (base 15 + fast 3)”. Quest cards are one short line: “10 questions · 3 min · +10 to +25 each”. Detail lives in collapsed **How it works**; “rating” is shown as **level score** (ability) vs points (effort).

### What makes it better than a generic quiz app

1. **🔧 HK Mistake Fixer (main selling point)** — 68 questions rectifying common Hong Kong / Cantonese-transfer mistakes (*discuss about* ❌ → *discuss* ✅, *marry with*, *return back*, *I very like*, *open the light*, *eat medicine*, *advices/furnitures*, although…but, because…so…), each showing ❌ wrong → ✅ right with a Traditional Chinese note on the Cantonese reason behind the trap. Dedicated quest mode; 55 questions at free Levels 1–3, full library through Level 7 in Premium.
2. **🚀 Phrasal Verb Power (main selling point)** — 44 phrasal-verb questions (*put off, follow up, come up with, run out of, sort out, put up with…*) in workplace + daily contexts with Chinese notes. Dedicated quest mode; 23 at free Levels 1–3.
3. **Mistake Notebook** — every error saved by concept, resurfaces same-session then day 1/3/7, retires after 2 consecutive correct reviews, relapse resets it.
4. **Adaptive engine** — per-skill Elo ratings; sessions mix weak skills and fresh material near your ability (due reviews live in Mistake Review).
5. **646 original questions** across HK Mistake Fixer (76), Phrasal Verbs (52), Vocabulary (100), Grammar (70), Business (66, including 30 at free Levels 1–3), Spelling/word forms (38), Listening (96, browser TTS, speed/length scale with level), Idioms (34), Conversation (34), Prepositions/articles (30), Sentence Building (24), Reading (26), including 62 placement-grade L4–L10 questions with close distractors. Every question has EN explanation, Traditional Chinese note, example and concept tag.
6. **HK pain points** taught explicitly: *discuss about* ❌, *marry with* ❌, articles, uncountables (*advice, furniture, progress*), since/for, preposition collocations.
7. **Rich feedback** — why correct, why your choice was wrong, memory trick, hear-the-example TTS, hint button.
8. **Progress you can understand** — level ring, CEFR can-do statements, skill profile, score-history chart, streak calendar/goal, achievements, shareable PNG report card, export/import JSON.
9. **Cartoon UX** — animated sky/clouds, 10-island world map, original SVG Paw mascot with reactions, confetti, WebAudio bleeps with mute, dark mode, chunky rounded cards, mobile-first bottom nav. No external images, fonts or audio.

### Modes

Daily Quest (10) · 🔧 HK Mistake Fixer (10) · 🚀 Phrasal Verb Power (10) · Quick 5 · Weak-Spot Training · Mistake Review · Level Checkpoint · Listening Sprint · Business English · Find My Level (15 adaptive, starts L5). Mixed quests are weighted toward HK Mistake Fixer + Phrasal Verbs, and both appear in the skill profile / Mistake Notebook by concept.

### Ranking — honest preview

Weekly tiers and percentile bands are **estimates from your own score**. There are no fake competitors. Real leagues need accounts (roadmap).

### Monetisation: free up to Level 3, Premium unlocks 4–10

Ct's chosen model. **Free plan:** Levels 1–3 fully playable — placement test, Daily Quest, Mistake Notebook and all modes, with normal-session questions capped at Level ≤3 difficulty (placement itself uses all levels so the estimate stays honest: a strong learner is told “Your English looks like Level 6!”, never faked down). Islands 4–10 show a 🔒 Premium badge; tapping one opens the Premium page (the Level 4 checkpoint sample stays free as proof) with “You've reached the free summit! Premium unlocks Levels 4–10”.

**Score keeps banking:** free users keep accumulating lifetime points past the Level 3 gate — displayed level caps at “Level 3 · Pathfinder — Free summit reached 🏔️” with banked points shown, and upgrading counts them instantly. Nothing is deleted. Logic: `FREE_LEVEL_CAP = 3`, `isLevelLocked(level, premium)`, `levelForPlan(score, premium)` in `docs/logic.js`; old saves without a `premium` field default to free.

**Premium (planned HK$58/month or HK$398/year):** Levels 4–10 including the full HK Mistake Fixer + Phrasal Verb libraries (free gets the Levels 1–3 slice), unlimited quests, AI speaking/writing feedback (roadmap), real leagues (with accounts). The in-app Premium page shows a Free vs Premium comparison table and is a **validation preview** — no checkout, no payment taken. A clearly labelled “👀 Preview Premium unlock (demo only — no payment)” button flips a local `S.premium` demo switch on-device (toggle off in the same view) so Ct/users can preview Levels 4–10. Waitlist is stored only on-device/exportable.

## Architecture (free to run)

```
Cloudflare Pages (free)  ── serves docs/ static files, runs no code
  docs/index.html          app UI + session engine
  docs/logic.js            shared pure logic (levels, scoring, Elo, SRS) — browser + Node
  docs/questions.js        646-question original bank
Browser localStorage       guest progress on-device (always works, no forced login)
Cloudflare Worker          worker/worker.js + worker/auth.js — Google OAuth, sessions,
                           progress sync, waitlist/feedback, optional AI feedback
Cloudflare D1 (free)       users / sessions (hashed) / auth_codes / progress / submissions
  └─ secrets               GOOGLE_CLIENT_SECRET, SESSION_SECRET, DEEPSEEK_API_KEY (opt.)
                           server-side only, pasted by owner, never in repo/chat
```

- **Wired, not active until deployed:** accounts/sync. Ct follows `worker/DEPLOY.md` (Google OAuth client + D1 + Worker + secrets), shares the Worker URL + Client ID, We set `WORKER_ENDPOINT`. The front end works fully as guest without it.
- **Active + verified locally:** the whole offline app, tests, local serving.
- **Not integrated:** real leaderboard, payments/Premium checkout, push (speaking shadowing beta uses browser recognition where available, no rating credit) — labelled honestly in-app. Accounts store email/name/picture + progress only; delete-account removes cloud data.
- Azure equivalent if preferred: Static Web Apps (page) + Functions (endpoint) + Key Vault (secret).

### Deploy free (when Ct decides)

1. Site: GitHub Pages serves `docs/` (live demo above).
2. Accounts + sync: follow **`worker/DEPLOY.md`** — Google Cloud OAuth Web client (redirect URI `https://pawlevel-api.<subdomain>.workers.dev/auth/google/callback`), D1 database `pawlevel-db` + `worker/schema.sql`, Worker `pawlevel-api` (`worker/wrangler.toml`) bound to D1 as `DB`, secrets pasted by Ct in Cloudflare only.
3. Ct shares the Worker URL + Google Client ID (never the secret); We set `WORKER_ENDPOINT` in `docs/index.html` and redeploys.
4. Optional AI feedback: add secret `DEEPSEEK_API_KEY` yourself in Cloudflare.

## Tests

```bash
node tests/run-tests.mjs   # 407 tests
```

Covers True Level Rating (band mapping, guessing-floor expected score, hard-gain/easy-loss magnitudes, repeat/hint/too-fast/too-easy zero credit, guesser + 80%-user + L1-farmer simulations, evidence/confidence, skill-balance gate, checkpoint 15/20 pass vs 14/20 fail + fresh-question retakes, old-save migration, at-risk recalibration), Paw Points scoring (+/−/floor/combo/fast/hint), free-cap model (free score 5,000 → Level 3, Premium → higher, Levels 4–10 locked free / unlocked Premium, free questions capped ≤L3, placement estimate uncapped, old-save migration), rating/evidence/balance/checkpoint level gates + anti-farming, Elo, placement estimation/adaptation, adaptive selection (60/25/15 difficulty-mix distribution simulated at L1/L3-free/L6, listening-only), strict no-repeat policy (zero seen in every normal mode after 100 seen, 15 sequential quests = 150 questions zero repeats, due mistakes excluded from Daily / repeated only in Mistake Review, exhausted-pool oldest-first recycling, checkpoint fresh-first + recycled meta, placement unseen-first), no flag emoji / no duplicated-HK wording anywhere, island-state regression (True L3 + claimed L1 free → L1/L2 reached, L3 current, none locked; premium L6; at-risk recalibrating), checkpoint targeting (free L4 sample, stale-unlock ignored), climb-info exact remaining, SRS retire/relapse, streak logic, tiers/achievements, and full question-bank integrity (counts by skill/level, 4 unique options, valid answers, build-question consistency, explanation/zh/example present, no duplicate prompts). Syntax-checked: `logic.js`, `questions.js`, inline app script, `worker.js`. Served locally: index/logic/questions all HTTP 200. Secret scan clean. Plus a VM/DOM-stub UI smoke test that executes the real inline script and plays through load, primary CTA, every quest mode, answer/next, full-quest finish, placement, premium/trial, goal and navigation, asserting questions render with zero render errors (regression guard for a renderPremium undefined-variable crash that once blanked the play screen). Phase 1 accounts covered with mock D1 + mock Google (real RS256 id_token): OAuth start/state-cookie, state-mismatch rejection, callback → one-time code, single-use exchange, /me, progress CRUD + 409 version conflict + invalid-state rejection, CORS lock (app/localhost allowed, evil origin blocked), expired-session cleanup, wrong-audience/unverified-email rejection, logout revocation, delete-account wipes user/sessions/progress, unconfigured 503, worker health/waitlist/AI routes alongside auth, mergeProgress never-lose rules, and account-card UI states (launching soon / signed-in synced / offline). No headless-browser click-through was run; live Google sign-in needs Ct's deployed Worker.

## Accounts + progress sync (Phase 1 — built, deploy pending)

- **Continue with Google** (optional; guest play unchanged, never forced). OAuth 2.0 authorization-code flow server-side in `worker/auth.js`; scopes `openid email profile` only.
- After Google, the Worker redirects back with a **one-time code** (5 min, single-use) in the URL fragment; the app exchanges it for a 30-day session token. Only the token's SHA-256 hash is stored in D1; long-lived tokens never travel in URLs. OAuth state is HMAC-signed + bound to an HttpOnly cookie (CSRF).
- **Sync:** debounced auto-sync after answers, pull-merge-push on sign-in/load, offline queue with honest status (Synced ✓ / Syncing / Offline — will sync). Progress is versioned; conflicts return 409 and the app re-pulls, merges, re-pushes.
- **Never-lose merge** (`mergeProgress` in `docs/logic.js`): max score/evidence, rating from the side with more rated evidence, union of seen questions/achievements, mistakes merged by concept (retired wins), settings from the newer save, trial conservative (used stays used, earliest expiry wins). Merging never grants Premium; **no payment code in this phase**.
- **Privacy:** stores Google email/name/picture + learning progress. **Delete account** removes user, sessions and cloud progress. CORS locked to `https://ngct1112.github.io` + localhost.
- **Switch-on:** Ct follows `worker/DEPLOY.md`, shares Worker URL + Client ID; We set `WORKER_ENDPOINT`. Until then: “Accounts launching soon — progress saved on this device”, Google button disabled.

## Validation plan (before building payments)

1. Post the free app + placement test where HK learners are: LinkedIn, Instagram/Threads, HK study/parent groups, Reddit r/EnglishLearning. Short Paw videos (one mistake trap per video) as distribution.
2. **Build signal:** 30+ waitlist sign-ups or 5 people willing to prepay Premium, plus Day-7 returners using Mistake Review.
3. **Kill/pivot signal:** lots of one-time plays, nobody returns, “Duolingo is enough” with no waitlist.
4. Accounts + D1 sync are built (Phase 1, deploy pending Ct setup); payments stay closed until validation signal.

Profitability is **not guaranteed** — English learning is competitive (free incumbents are strong). The wedge is HK mistake rectification + phrasal-verb mastery + mistake memory + true level + HK-learner explanations + Paw character; distribution and retention decide.

## Roadmap to enterprise

Real weekly leagues with anti-cheat · speech recognition pronunciation scoring · AI writing feedback (Worker ready) · content pipeline with teacher review + A/B difficulty calibration from real answer data · parent/teacher dashboards · offline PWA packs · accessibility audit · analytics with consent.

## Files

- `docs/index.html` — app (UI, sessions, dashboard, notebook, league, premium preview)
- `docs/logic.js` — shared pure logic
- `docs/questions.js` — 646 original questions
- `worker/worker.js` — API entry (auth + waitlist/feedback + optional AI feedback)
- `worker/auth.js` — Google OAuth, hashed sessions, progress sync, delete account
- `worker/schema.sql` / `worker/wrangler.toml` / `worker/DEPLOY.md` — D1 schema, Worker template, Ct deploy guide
- `worker/waitlist.js` — standalone waitlist/feedback Worker (alternative)
- `tests/run-tests.mjs` — 407 automated tests
- `README.md` — this file

## PM audit (10-year PM lens) — judgement, fixes, remaining roadmap

Scores /10 before fixes: value prop 7 · first minute 4 · learning efficacy 6 · retention 5 · monetisation 3 · trust 6 · UX polish 6 · growth 2 · technical readiness 5. Verdict: a sharp HK wedge wrapped in too many choices, with a paywall that a free toggle bypassed and progress that could silently vanish with browser data. Not yet a business; now a credible validation instrument.

Fixed in this pass (P0/P1):
- **First minute:** one dynamic primary CTA (new user = 2-minute HK Mistake check; returning = due reviews / today's quest), goal onboarding chips (Workplace/Daily life/Exam/Travel) steering quest choice, 4 featured modes + "More quests" collapsed (was 10 equal cards + 3 hero CTAs).
- **Teach before test:** 30-second micro-lessons before first HK Mistake Fixer / Phrasal Verb / Business quest.
- **Monetisation integrity:** infinite Premium preview toggle replaced by a one-time free 7-day trial (no card), expiry re-locks Levels 4–10 while points/rating stay banked; high-placement users are offered the trial at their true level. Price anchored ("less than one coffee a week").
- **Data-loss protection:** persistent-storage request, backup banner after 20 answers / 7 days without export, export timestamp, calendar reminder (.ics) download.
- **Trust/anti-cheat:** "Simulate tomorrow" hidden unless `?demo=1`; placement retakes only nudge an established rating (no rating gaming); plain-language confidence explanation; CEFR disclaimer kept visible.
- **Bugs:** weekly score now actually resets each Monday (it never did); dates use local time not UTC (HK midnight); unseen-first question selection so content lasts and rating credit stays available; fresh-questions-remaining shown.
- **Retention:** streak freeze (banked, auto-used after one missed day), due-review primary CTA, daily-goal progress in CTA.
- **Growth:** Web Share / copy-link share with ref parameter, OG/Twitter/JSON-LD meta, canonical URL.
- **PWA/offline:** manifest + service worker (network-first, cache fallback) + icon; installable, works offline after first load.
- **Accessibility:** focus-visible rings, 44px tap targets, aria-live feedback/toast, keyboard-operable mode cards and islands, prefers-reduced-motion, darker muted text contrast.
- **Waitlist honesty:** copy now states there is no server and Paw cannot email from the on-device list; share + delete-my-data actions added. Local-only analytics event log (capped, on-device) for funnel counts.

Still NOT done (needs backend deploy/money/real users — honestly labelled in-app): accounts backend deploy (code ready, `worker/DEPLOY.md`), real payments, real waitlist backend/email, push reminders, speaking/writing assessment, real leagues/anti-cheat, teacher calibration of question difficulty, content depth beyond 646 questions (free slice exhausts in ~3 weeks of daily play), A/B testing infrastructure. Next validation step is distribution to HK learners and watching Day-7 return + trial starts, not more features.

## Listening scales with level (faster, longer, harder)

- **Speed:** `listeningRate(level)` — L1–2 **0.85×** slow & clear, L3–4 **0.95×**, L5–6 **1.05×** natural, L7–8 **1.15×** fast native, L9–10 **1.25×** very fast. Speed label shown on every listening question. 🐢 Slow button = level rate −0.25 (floor 0.60×).
- **Length:** +60 original listening questions (90 total; free L1–3 pool 9 → **39**). Average audio words rise by band: L1–2 ≈11, L3–4 ≈17, L5–6 ≈19, L7–8 ≈24, L9–10 ≈34 (test-asserted monotonic).
- **Replay rule:** first listen free (autoplay counts; if autoplay is blocked, the first manual play is free) + exactly **one free replay** — normal or 🐢 slow counts as that replay. Every extra replay before answering deducts **5 Paw Points** immediately (score floor 0, session delta reflects it) **and discounts the grant if correct**: 1 extra replay = **50%** of Paw Points and rating gain, 2 = **25%**, 3+ = **10%** (minimum +1 pt; e.g. normally +10 pts → +5 after one extra replay, on top of the −5 replay cost). Wrong-answer rating loss still applies in full; checkpoint included. Buttons warn before you click (`🔁 Replay — 1 free left` → `🔁 Replay (−5 pts, score 50%)`), feedback shows the calculation, and after answering `🔁 Listen again (free review)` is unlimited and free. Helpers: `replayCost(playsBefore)`, `extraReplaysUsed()`, `replayDiscountFactor()`, `discountedPoints()`, `listeningReplayLabels()` in `docs/logic.js`.
- **Difficulty:** L1–3 detail-catch (times/prices/places), L4–6 dialogue/announcement with plan changes, L7–10 numbers/names/self-correction traps (*"dark blue — actually black, plate ending seven"*), inference and attitude. Close distractors throughout.

## Marketing + product audit (20-year lens): what was missing to be a real profitable app

Verdict: the learning core (HK wedge + true level + mistake memory) was strong; the **business** was missing — no funnel, no growth loop, no retention hooks beyond streak, no way to capture demand, no trust/SEO surface, no feedback loop. Fixed everything fixable free/static; the rest needs Ct decisions (below). No fake users, testimonials or checkout anywhere.

| Missing feature | Status |
|---|---|
| Conversion funnel: diagnostic → personalised plan | ✅ Fixed — placement/first-quest shows 7-day plan card (goal, weakest skill, daily focus); first-quest +50 reward |
| Trial offered at moment of value | ✅ Fixed — after placement, first quest, checkpoint pass, free summit; countdown banner + expiry winback banner |
| Price anchoring / price FAQ | ✅ Fixed — HK$58/mo vs HK$398/yr ≈ **HK$33/mo, save 43%**, cancel/progress FAQ |
| Waitlist backend | ✅ Code ready — `worker/waitlist.js` (+ `/submit` route in `worker/worker.js`): validation, CORS, rate limit, D1/KV storage. Front-end `WORKER_ENDPOINT` empty = honest local fallback. **Needs Ct to deploy (free)** |
| Growth loop: challenge a friend | ✅ Fixed — share links encode level/score; landing banner "Your friend reached Level X — beat it"; referral = +3 trial days once |
| Shareable proof | ✅ Fixed — checkpoint-pass certificate PNG, placement result share, report card |
| Retention: daily challenge | ✅ Fixed — date-seeded same 5 questions for everyone, +50 bonus once/day |
| Retention: winback / weekly goal / install / reminders | ✅ Fixed — 3+ days away banner, weekly-goal ring, install prompt (+iOS instructions), notification opt-in with honest no-push-yet limits |
| Trust / SEO / landing | ✅ Fixed — FAQ + privacy + terms sections, FAQ JSON-LD, `sitemap.xml`, `robots.txt`, canonical/OG verified |
| Feedback + analytics | ✅ Fixed — in-app feedback box, premium exit survey (price/speaking/accounts…), funnel events (trial/challenge/install/speaking) + export; worker-ready submission |
| Curriculum paths | ✅ Fixed — goal-based weekly path card (Workplace/Daily/Exam/Travel) |
| Premium content preview | ✅ Fixed — blurred Level 5 sample teaser, honest label |
| Speaking practice | ✅ Beta — shadowing with TTS + browser speech recognition where available, word-match score, **no rating credit**, honest unsupported message |
| Payments (Stripe/Apple/Google) | ⏳ **Ct decision** — provider, HK business/tax setup, refund policy. No fake checkout until then |
| Accounts + cross-device sync | ✅ **Built (Phase 1)** — Google sign-in, D1 progress sync with never-lose merge, delete account. **Needs Ct to deploy** per `worker/DEPLOY.md` (free); real leagues still roadmap |
| App Store / Play Store presence | ⏳ **Ct decision** — developer accounts cost money (Apple US$99/yr); PWA install covers validation |
| Ad spend / influencer distribution | ⏳ **Ct decision** — validate organic first (HK learner groups, Paw short videos) |
| Push notifications (real) | ⏳ Needs backend + VAPID keys with accounts |
| Teacher difficulty calibration | ⏳ Needs real answer data first |

**Unit economics:** at HK$58/mo, **18 subscribers ≈ HK$1,044/mo** gross (before payment fees ~3–4%, taxes, refunds). Annual mix improves cash flow: 18 annual = HK$7,164 upfront. Free-tier running cost stays ~HK$0 (GitHub Pages + Cloudflare free) until scale, so early revenue is mostly margin — the constraint is distribution/retention, not cost.

**Validation metrics to watch (in order):** placement completion rate → first-quest completion → Day-2/Day-7 return (Mistake Review) → trial starts → waitlist sign-ups → challenge shares per user. Build signal: 30+ waitlist or 5 willing to prepay + Day-7 returners. Kill signal: one-time plays, no returns, "Duolingo is enough".

### Deploy the waitlist/feedback Worker (free, ~5 minutes, Ct does this)

1. Cloudflare dashboard → Workers & Pages → Create Worker → paste `worker/waitlist.js` → Deploy.
2. Storage: create a D1 database, run `CREATE TABLE submissions(id INTEGER PRIMARY KEY, type TEXT, email TEXT, level TEXT, text TEXT, rating INTEGER, created_at TEXT);`, bind it to the Worker as `DB`. (Or create a KV namespace and bind as `WAITLIST_KV`.)
3. Optional: set var `ALLOWED_ORIGIN=https://ngct1112.github.io`.
4. Copy the Worker URL into `WORKER_ENDPOINT` in `docs/index.html` and redeploy the site. Until then the app honestly stores waitlist/feedback on-device only.

