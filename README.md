# 🐾 PawLevel English

**Level up your English, one paw at a time.**

**Built for Hong Kong: fix the English mistakes HK people make every day — and master phrasal verbs natives actually use.** A cartoon English-learning quest that **remembers your mistakes** and estimates your English and lets you climb game levels, made for Hong Kong / Cantonese-speaking learners and usable globally. Original mascot Paw (white dog, blue collar, blue cape); no copied characters or branding from any existing app.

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

### Two clear numbers: English estimate + game level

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

### Game score — you can't luck your way up

Two level numbers, kept separate everywhere in the UI:

- **🎯 Your English: about Level X** = placement estimate only (`placementLevel/cefr/date`). It unlocks nothing and never changes game rating, islands, or Premium.
- **🐾 Your game level** starts at **Level 1 for everyone** and is climbed by playing. Game score is an Elo/IRT-style **400–2400 scale, 180 points per band**, moving up/down with difficulty-weighted first tries (25% guessing floor).
- **⭐ Paw Points** show effort (+10/+15/+25, combo/fast, hint −4, wrong −3/−5) and never decide game level.

**Anti-luck / anti-guessing rules (implemented + simulation-tested):**

- Only **first attempts** count toward rating. Repeats and Mistake Notebook reviews earn Paw Points and fix mistakes, but **zero rating credit**.
- **Hint used = no rating gain** (wrong with hint = half loss). **Too-fast answers (<1.5s) earn no rating credit** — flagged gently as possible guessing.
- Correct on a hard question gains a lot; wrong on an easy question loses a lot; questions more than 1 level below your rating give **no gain** (anti-farming), though getting them wrong still counts as evidence.
- **Guessing simulation:** a 25%-correct guesser answering 200 adaptive questions falls from rating 940 to ~420 (**Level 1**) — random luck mathematically drives rating to the true level. A consistent 80%-at-level user rises multiple levels over 200 questions. **Farming simulation:** 300 correct Level-1 answers stall below the Level 4 gate (rating <940).
- **Fast early climb:** **Levels 2–3 open automatically** on game-score band + **10 rated answers** — no test. Simulation: 80%-correct user reaches game Level 3 within 4 Daily Quests; 25% guesser stays Level 1. Level 4+ keeps full proof: ≥40 rated across ≥4 skills, skill balance, **🏁 Level-up test** (20 questions, pass 15); Confirmed needs ≥100 rated + a passed Level-up test.
- **Skill-balance gate:** no core skill (HK Mistake Fixer, Phrasal Verbs, Vocabulary, Grammar, Listening, Reading, Business, Conversation) with ≥5 rated questions may sit more than ~1.5 levels below overall; the weakest blocking skill is named. One-skill farming cannot confirm a level.
- **Island map follows game level** (`islandStates`): below = **✅ Reached**, current = **📍 You are here**, next = **🔒 + simple reason**, Levels 4–10 free = **🔒 Premium**. Islands auto-open on score band + ≥10 rated answers or a passed Level-up test (`autoSyncUnlocked`, never demotes). **Placement alone opens nothing.** Old saves where placement seeded rating (<40 rated) migrate back to game Level 1, keeping points/mistakes/streak/seen, with a one-time notice.
- **🏁 Level-up test** is **not a quest mode** and has no card in the quest list. It only appears inside **🧗 How to climb** when a Premium user is ready for Level 4+: “Ready? Take the Level-up test: 20 questions, pass 15. Pass = Level X opens.” No hints, fresh first. A free user at Level 3 sees “Level 4 needs Premium + Level-up test”. Pass opens the level; fail keeps game level; retakes use fresh questions while any remain. (Internal code/state still uses the old `checkpoint` name.)
- **Adaptive difficulty mix** (`adaptiveMix`, quota-tested): every normal quest is **~60% at your per-skill level, ~25% stretch (+1 level, within plan cap), ~15% one level below / review / weak-skill**, ordered as a ramp (stretch last), drawn under the strict no-repeat policy below. Simulated per 10 questions: **L1 free = 7×L1 + 3×L2; L3 free = 1×L2 + 9×L3** (stretch would be Premium L4, so slots fill with hardest L3 and the UI says so); **L6 Premium = 1×L5 + 6×L6 + 3×L7**. As rating rises, question level rises; easy farming earns no rating gain. Home shows **“🧗 How to climb”** in simple words (early: level points + answers x/10, Levels 2–3 open automatically).
- Game score can fall; sustained low evidence shows “recalibrating” rather than instant island demotion. Placement never seeds game score.

**Honest limits:** PawLevel estimates vocabulary, grammar, listening and reading. **Writing is not yet assessed; Accent Training scores/diagnosis are a phone-recognition guide (likely sound confusions from heard words), not a phoneme exam or level assessment**, so the level is receptive + grammar/vocab based until those launch. It is **not an official CEFR exam**; the estimate sharpens as rated evidence grows.

### No-repeat policy — fresh questions first (strict)

- **Normal quests** (Daily, Quick 5, Weak-Spot, Business, HK Mistake Fixer, Phrasal Verb Power, Listening): **unseen questions only** while enough fresh remain in that mode's pool within your plan cap. Seen questions are excluded outright, not just deprioritised — verified by simulation: 15 sequential Daily Quests = 150 questions, zero repeats.
- **Mistake Review is the only repeat mode — and it is Premium**: mistakes are saved for everyone and shown in answer feedback, but the notebook/review is locked for free users (“Premium: review your mistakes”). Due questions repeat there on purpose and are **excluded from normal quests**. The primary CTA routes to review only for Premium/trial users; free users go to Daily Quest.
- **Level-up test**: fresh unseen first (20 questions, Level 4+ only); repeats only if too few fresh remain, recycled least-recently-seen first, count stated honestly.
- **Placement (redesigned)**: 15 questions, ~3 minutes. True adaptive staircase starting at **Level 5**: Q1–6 move **±2 levels** to find your range fast, then **±1** to converge, final three confirm at your estimate, then one level above twice. Skills rotate (vocabulary, grammar, HK mistakes, phrasal verbs, business/conversation, listening/reading, idioms/spelling), **max 4 per skill**. Selection prefers **116 placement-grade L4–L10 questions** (`placement:true`, including 54 harder L8–L10 items: subtle collocation/register, inversion/subjunctive/conditionals, phrasal-verb nuance, reading/listening inference and advanced HK traps, all with close distractors) and unseen questions; least-recently-seen only if no fresh alternative. Estimate = posterior level score under the same 3PL model with Bayesian shrinkage (normal prior centred on Level 5, sd 360). Level 10 · C2 is rare and needs overwhelming evidence: ≥13/15 correct, ≥3 correct at Levels 9–10, and a prior-adjusted rating in the Level 10 band, otherwise the estimate caps at Level 9; Level 1 has a symmetric evidence floor. Result page is simple: “🎯 Your English is about Level 4 · A2+ / 🐾 Your game starts at Level 1. Levels 2–3 open automatically. / Free: Level check + Daily Quest. Premium: everything else”, with Start Daily Quest / trial / Premium buttons (payment still not open).
- **Placement simulations** (400 seeds each; accuracy 90% far below / 85% below / 65% at / 40% above / 25% far above true level): true L2 → median **L2**, 84.8% within ±1, L10 0%; true L4 → median **L4**, 92.8% within ±1, L10 0%; true L6 → median **L6**, 97.0% within ±1, L10 0%; true L8 → median **L8**, 93.5% within ±1, L10 0.3%; true L9 → median **L9**, 90.0% within ±1, L10 0.5%. All-correct reaches Level 10; 11/15 cannot. All-wrong falls to L1 questions and a L1 estimate.
- **Pool exhaustion**: when a mode's fresh pool runs out (e.g. free Listening now has 75 questions), the quest recycles your **least-recently-seen** questions first (`seenIds` order = last-seen order), each labelled "♻️ recycled oldest — fresh pool finished" with a toast at session start. Recycled repeats earn Paw Points only, zero rating credit. Fresh-remaining count is shown on Home.
- Every question is tagged **✨ fresh question** / **♻️ recycled** / **📓 review repeat** so the policy is visible, not just promised.

### Paw Points scoring (effort only, transparent in-app)

- Correct: **+10** (L1–3) / **+15** (L4–6) / **+25** (L7–10)
- Combo bonus: +2 per 3-answer streak, capped +10 · Fast bonus: +3 (≤8s) / +1 (≤15s)
- Hint: earn 4 fewer points on a correct answer (button reads “💡 Hint (earn 4 fewer pts)”); no extra penalty if still wrong
- Wrong: **−3 / −5**, but never below your current level floor and never negative
- Lifetime score and weekly score tracked separately; weekly tiers Bronze → Diamond
- **Simple wording everywhere:** hero = “🎯 Know your English. 🐾 Climb the game. Free: Level check + Daily Quest. Premium: everything else.” Points card + per-question “Correct = +15 pts” stay. Detail lives in collapsed **How it works**. FAQ: “What is the Level-up test? A short exam to open the next level. Not a daily mode.”
- **⏱️ Daily Quest timer:** visible **5:00 countdown** (amber under 1:00; at 0:00 “Time up — finish for points, no time bonus”, never kicked out). Finish bonus by time left: **≥2:00 +30 · ≥1:00 +20 · >0 +10 · 0 = +0**, **first Daily Quest finished each day only** (slow finish uses it up). Timer runs during feedback reading. Other modes have no timer clutter.

### What makes it better than a generic quiz app

1. **🔧 HK Mistake Fixer (main selling point)** — 163 questions rectifying common Hong Kong / Cantonese-transfer mistakes (*discuss about* ❌ → *discuss* ✅, *marry with*, *return back*, *I very like*, *open the light*, *eat medicine*, *advices/furnitures*, although…but, because…so…), each showing ❌ wrong → ✅ right with a Traditional Chinese note on the Cantonese reason behind the trap. Premium quest mode; free taste inside Daily Quest (Daily Quest mixes Vocabulary, Grammar, HK Mistake Fixer, Phrasal Verbs, Listening and Business — one of each when fresh available, ≥2 HK/phrasal in total).
2. **🚀 Phrasal Verb Power (main selling point)** — 123 phrasal-verb questions (*put off, follow up, come up with, run out of, sort out, put up with…*) in workplace + daily contexts with Chinese notes. Premium quest mode; free taste inside Daily Quest.
3. **Mistake Notebook (Premium)** — every error saved by concept for everyone; Premium review resurfaces it day 1/3/7, retires after 2 consecutive correct reviews, relapse resets it.
4. **Adaptive engine** — per-skill Elo ratings; sessions mix weak skills and fresh material near your ability (due reviews live in Mistake Review).
5. **1,100 original questions** across HK Mistake Fixer (163), Phrasal Verbs (123), Vocabulary (140), Grammar (114), Business (99, including 56 at free Levels 1–3), Spelling/word forms (56), Listening (181, browser TTS, speed/length scale with level), Idioms (41), Conversation (58), Prepositions/articles (48), Sentence Building (24), Reading (53), including 116 placement-grade L4–L10 questions with close distractors. Free Levels 1–3 hold 503 questions (simulated 45 Daily Quest days with zero repeats); HK/Phrasal simulated 16/12 quests with zero repeats. Every question has EN explanation, Traditional Chinese note, example and concept tag.
6. **HK pain points** taught explicitly: *discuss about* ❌, *marry with* ❌, articles, uncountables (*advice, furniture, progress*), since/for, preposition collocations.
7. **Rich feedback** — why correct, why your choice was wrong, memory trick, hear-the-example TTS, hint button.
8. **Progress you can understand** — level ring, CEFR can-do statements, skill profile, score-history chart, streak calendar/goal, achievements, shareable PNG report card, export/import JSON.
9. **Cartoon UX** — animated sky/clouds, 10-island world map, original SVG Paw mascot with reactions, confetti, WebAudio bleeps with mute, dark mode, chunky rounded cards, mobile-first bottom nav. No external images, fonts or audio.

### Modes

**Free: Level check + Daily Quest only.** 🎯 Find My Level (15 adaptive questions) and 📅 Daily Quest (10 mixed-type questions, 5:00 timer bonus). **🔒 Premium: everything else**, ordered by attractiveness everywhere (home cards, Premium page, comparison table) — 1 🗣️ Accent Training coach (choose UK or US; ELSA/BoldVoice-style record-first method — clean sentence/Listen/Record screen with no tips before recording, then per-word colour feedback with detailed cards only for mismatched words: wrong sound highlighted in respelling/IPA, mouth tip EN+中文, mistaken word itself heard slow in UK vs US (UK/US respell+IPA on card; sound-contrast pair only when it involves that word), hear-word-slow, isolated drill, retry to mastery (Pronunciation ≥85% and UK/US accent match ≥75%, or no marker words) or Next anyway; two separate scores — 🗣️ Pronunciation accuracy (clear sounds/words) and 🎯 UK/US accent match (marker words only: rhotic r, bath vowel, t-flap, vowel variants; honest “not enough marker words” instead of a fake % when a sentence has none usable; 89/100 sentences carry markers), Paw coach stating both separately, own-voice vs model, personal sound profile biases next session to weakest sounds; unlimited 5-sentence sessions) · 2 HK Mistake Fixer · 3 Phrasal Verb Power · 4 Mistake Review · 5 Weak-Spot Training · 6 Listening Sprint · 7 Business English · 8 Daily Challenge · 9 Quick 5 · game Levels 4–10. The 🏁 Level-up test is not in this list; it only appears in How to climb when ready. Locked cards show 🔒 Premium and open the Premium page; trial unlocks everything.

### Ranking — honest preview

Weekly tiers and percentile bands are **estimates from your own score**. There are no fake competitors. Real leagues need accounts (roadmap).

### Monetisation: Free = Level check + Daily Quest only, Premium = everything else

Ct's chosen model. **Free: Level check + Daily Quest only** (game Levels 1–3; Daily questions capped ≤L3 and mixed across vocab/grammar/HK mistakes/phrasal verbs/listening/business; placement uses all levels so the English estimate stays honest). **Premium: everything else** — Accent Training coach (UK or US, record first, mismatch-only tips after, mastery retry, personal sound profile), HK Mistake Fixer, Phrasal Verb Power, Mistake Review/notebook, Weak-Spot, Listening, Business, Daily Challenge, Quick 5 and game Levels 4–10. Locked cards show 🔒 Premium and open the Premium page. Existing free users keep all progress and saved mistakes; modes lock going forward.

**Score keeps banking:** free users keep accumulating lifetime points past the Level 3 gate — displayed level caps at “Level 3 · Pathfinder — Free summit reached 🏔️” with banked points shown, and upgrading counts them instantly. Nothing is deleted. Logic: `FREE_LEVEL_CAP = 3`, `isLevelLocked(level, premium)`, `levelForPlan(score, premium)` in `docs/logic.js`; old saves without a `premium` field default to free.

**Premium (planned HK$58/month or HK$398/year):** everything else (Accent Training UK/US coach first, then HK Mistake Fixer, Phrasal Verb Power, Mistake Review, Weak-Spot, Listening, Business, Daily Challenge, Quick 5, + Levels 4–10), AI writing feedback (roadmap), real leagues (with accounts). The in-app Premium page shows a Free vs Premium comparison table and is a **validation preview** — no checkout, no payment taken. A clearly labelled “👀 Preview Premium unlock (demo only — no payment)” button flips a local `S.premium` demo switch on-device (toggle off in the same view) so Ct/users can preview Levels 4–10. Waitlist is stored only on-device/exportable.

## Architecture (free to run)

```
Cloudflare Pages (free)  ── serves docs/ static files, runs no code
  docs/index.html          app UI + session engine
  docs/logic.js            shared pure logic (levels, scoring, Elo, SRS) — browser + Node
  docs/questions.js        1,100-question original bank
Browser localStorage       guest progress on-device (always works, no forced login)
Cloudflare Worker          worker/worker.js + worker/auth.js — Google OAuth, sessions,
                           progress sync, waitlist/feedback, optional AI feedback
Cloudflare D1 (free)       users / sessions (hashed) / auth_codes / progress / submissions
  └─ secrets               GOOGLE_CLIENT_SECRET, SESSION_SECRET, DEEPSEEK_API_KEY (opt.)
                           server-side only, pasted by owner, never in repo/chat
```

- **Wired, not active until deployed:** accounts/sync. Ct follows `worker/DEPLOY.md` (Google OAuth client + D1 + Worker + secrets), shares the Worker URL + Client ID, We set `WORKER_ENDPOINT`. The front end works fully as guest without it.
- **Active + verified locally:** the whole offline app, tests, local serving.
- **Not integrated:** real leaderboard, payments/Premium checkout, push (Accent Training uses browser speech recognition where available, points only, no rating credit) — labelled honestly in-app. Accounts store email/name/picture + progress only; delete-account removes cloud data.
- Azure equivalent if preferred: Static Web Apps (page) + Functions (endpoint) + Key Vault (secret).

### Deploy free (when Ct decides)

1. Site: GitHub Pages serves `docs/` (live demo above).
2. Accounts + sync: follow **`worker/DEPLOY.md`** — Google Cloud OAuth Web client (redirect URI `https://pawlevel-api.<subdomain>.workers.dev/auth/google/callback`), D1 database `pawlevel-db` + `worker/schema.sql`, Worker `pawlevel-api` (`worker/wrangler.toml`) bound to D1 as `DB`, secrets pasted by Ct in Cloudflare only.
3. Ct shares the Worker URL + Google Client ID (never the secret); We set `WORKER_ENDPOINT` in `docs/index.html` and redeploys.
4. Optional AI feedback: add secret `DEEPSEEK_API_KEY` yourself in Cloudflare.

## Tests

```bash
node tests/run-tests.mjs   # 455 tests
```

Covers game score (band mapping, guessing-floor expected score, hard-gain/easy-loss magnitudes, repeat/hint/too-fast/too-easy zero credit, guesser + 80%-user + L1-farmer simulations, evidence/confidence, skill-balance gate, Level-up test 15/20 vs 14/20, fresh-question retakes, placement/game separation + Ct-save migration, at-risk recalibration), Paw Points scoring (+/−/floor/combo/fast/hint), free-cap model (free score 5,000 → Level 3, Premium → higher, Levels 4–10 locked free / unlocked Premium, free questions capped ≤L3, placement estimate uncapped, old-save migration), rating/evidence/balance/Level-up-test level gates + anti-farming, Elo, placement estimation/adaptation, adaptive selection (60/25/15 difficulty-mix distribution simulated at L1/L3-free/L6, listening-only), strict no-repeat policy (zero seen in every normal mode after 100 seen, 15 sequential quests = 150 questions zero repeats, due mistakes excluded from Daily / repeated only in Mistake Review, exhausted-pool oldest-first recycling, Level-up-test fresh-first + recycled meta, placement unseen-first), no flag emoji / no duplicated-HK wording anywhere, island-state regression (True L3 + claimed L1 free → L1/L2 reached, L3 current, none locked; premium L6; at-risk recalibrating), Level-up-test targeting/readiness (Levels 2–3 automatic, L4+ Premium + ready only, no quest-list card, no old name in user copy), daily timer bonus tiers + once/day, free/premium mode gating + trial unlock, daily mixed-type guarantee (vocab/grammar/HK/phrasal/listening/business), early-climb simulation (good user Level 3 in 4 Daily Quests, guesser Level 1), climb-info exact remaining, SRS retire/relapse, streak logic, tiers/achievements, and full question-bank integrity (counts by skill/level, 4 unique options, valid answers, build-question consistency, explanation/zh/example present, no duplicate prompts). Syntax-checked: `logic.js`, `questions.js`, inline app script, `worker.js`. Served locally: index/logic/questions all HTTP 200. Secret scan clean. Plus a VM/DOM-stub UI smoke test that executes the real inline script and plays through load, primary CTA, every quest mode, answer/next, full-quest finish, placement, premium/trial, goal and navigation, asserting questions render with zero render errors (regression guard for a renderPremium undefined-variable crash that once blanked the play screen). Phase 1 accounts covered with mock D1 + mock Google (real RS256 id_token): OAuth start/state-cookie, state-mismatch rejection, callback → one-time code, single-use exchange, /me, progress CRUD + 409 version conflict + invalid-state rejection, CORS lock (app/localhost allowed, evil origin blocked), expired-session cleanup, wrong-audience/unverified-email rejection, logout revocation, delete-account wipes user/sessions/progress, unconfigured 503, worker health/waitlist/AI routes alongside auth, mergeProgress never-lose rules, and account-card UI states (launching soon / signed-in synced / offline). No headless-browser click-through was run; live Google sign-in needs Ct's deployed Worker.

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

Profitability is **not guaranteed** — English learning is competitive (free incumbents are strong). The wedge is HK mistake rectification + phrasal-verb mastery + mistake memory + clear levels + HK-learner explanations + Paw character; distribution and retention decide.

## Roadmap to enterprise

Real weekly leagues with anti-cheat · speech recognition pronunciation scoring · AI writing feedback (Worker ready) · content pipeline with teacher review + A/B difficulty calibration from real answer data · parent/teacher dashboards · offline PWA packs · accessibility audit · analytics with consent.

## Files

- `docs/index.html` — app (UI, sessions, dashboard, notebook, league, premium preview)
- `docs/logic.js` — shared pure logic
- `docs/questions.js` — 1,100 original questions
- `worker/worker.js` — API entry (auth + waitlist/feedback + optional AI feedback)
- `worker/auth.js` — Google OAuth, hashed sessions, progress sync, delete account
- `worker/schema.sql` / `worker/wrangler.toml` / `worker/DEPLOY.md` — D1 schema, Worker template, Ct deploy guide
- `worker/waitlist.js` — standalone waitlist/feedback Worker (alternative)
- `tests/run-tests.mjs` — 591 automated tests
- `README.md` — this file

## PM audit (10-year PM lens) — judgement, fixes, remaining roadmap

Scores /10 before fixes: value prop 7 · first minute 4 · learning efficacy 6 · retention 5 · monetisation 3 · trust 6 · UX polish 6 · growth 2 · technical readiness 5. Verdict: a sharp HK wedge wrapped in too many choices, with a paywall that a free toggle bypassed and progress that could silently vanish with browser data. Not yet a business; now a credible validation instrument.

Fixed in this pass (P0/P1):
- **First minute:** one dynamic primary CTA (new user = 2-minute HK Mistake check; returning = due reviews / today's quest), goal onboarding chips (Workplace/Daily life/Exam/Travel) steering quest choice, 4 featured modes + "More quests" collapsed (was 10 equal cards + 3 hero CTAs).
- **Teach before test:** 30-second micro-lessons before first HK Mistake Fixer / Phrasal Verb / Business quest.
- **Monetisation integrity:** infinite Premium preview toggle replaced by a one-time free 7-day trial (no card), expiry re-locks Premium modes + Levels 4–10 while progress stays banked; placement users are offered the trial. Price anchored ("less than one coffee a week").
- **Data-loss protection:** persistent-storage request, backup banner after 20 answers / 7 days without export, export timestamp, calendar reminder (.ics) download.
- **Trust/anti-cheat:** "Simulate tomorrow" hidden unless `?demo=1`; placement retakes only nudge an established rating (no rating gaming); plain-language confidence explanation; CEFR disclaimer kept visible.
- **Bugs:** weekly score now actually resets each Monday (it never did); dates use local time not UTC (HK midnight); unseen-first question selection so content lasts and rating credit stays available; fresh-questions-remaining shown.
- **Retention:** streak freeze (banked, auto-used after one missed day), due-review primary CTA, daily-goal progress in CTA.
- **Growth:** Web Share / copy-link share with ref parameter, OG/Twitter/JSON-LD meta, canonical URL.
- **PWA/offline:** manifest + service worker (network-first, cache fallback) + icon; installable, works offline after first load.
- **Accessibility:** focus-visible rings, 44px tap targets, aria-live feedback/toast, keyboard-operable mode cards and islands, prefers-reduced-motion, darker muted text contrast.
- **Waitlist honesty:** copy now states there is no server and Paw cannot email from the on-device list; share + delete-my-data actions added. Local-only analytics event log (capped, on-device) for funnel counts.

Still NOT done (needs backend deploy/money/real users — honestly labelled in-app): accounts backend deploy (code ready, `worker/DEPLOY.md`), real payments, real waitlist backend/email, push reminders, speaking/writing assessment, real leagues/anti-cheat, teacher calibration of question difficulty, content depth beyond 1,100 questions (free slice now simulates 45 Daily Quest days before repeats; paid favourite modes still need ongoing content pipeline), A/B testing infrastructure. Next validation step is distribution to HK learners and watching Day-7 return + trial starts, not more features.

## Listening scales with level (faster, longer, harder)

- **Speed:** `listeningRate(level)` — L1–2 **0.85×** slow & clear, L3–4 **0.95×**, L5–6 **1.05×** natural, L7–8 **1.15×** fast native, L9–10 **1.25×** very fast. Speed label shown on every listening question. 🐢 Slow button = level rate −0.25 (floor 0.60×).
- **Length:** +60 original listening questions (90 total; free L1–3 pool 9 → **39**). Average audio words rise by band: L1–2 ≈11, L3–4 ≈17, L5–6 ≈19, L7–8 ≈24, L9–10 ≈34 (test-asserted monotonic).
- **Replay rule:** first listen free (autoplay counts; if autoplay is blocked, the first manual play is free) + exactly **one free replay** — normal or 🐢 slow counts as that replay. Every extra replay before answering deducts **5 Paw Points** immediately (score floor 0, session delta reflects it) **and discounts the grant if correct**: 1 extra replay = **50%** of Paw Points and rating gain, 2 = **25%**, 3+ = **10%** (minimum +1 pt; e.g. normally +10 pts → +5 after one extra replay, on top of the −5 replay cost). Wrong-answer rating loss still applies in full; Level-up test included. Buttons warn before you click (`🔁 Replay — 1 free left` → `🔁 Replay (−5 pts, score 50%)`), feedback shows the calculation, and after answering `🔁 Listen again (free review)` is unlimited and free. Helpers: `replayCost(playsBefore)`, `extraReplaysUsed()`, `replayDiscountFactor()`, `discountedPoints()`, `listeningReplayLabels()` in `docs/logic.js`.
- **Difficulty:** L1–3 detail-catch (times/prices/places), L4–6 dialogue/announcement with plan changes, L7–10 numbers/names/self-correction traps (*"dark blue — actually black, plate ending seven"*), inference and attitude. Close distractors throughout.

## Marketing + product audit (20-year lens): what was missing to be a real profitable app

Verdict: the learning core (HK wedge + English estimate + game climb + mistake memory) was strong; the **business** was missing — no funnel, no growth loop, no retention hooks beyond streak, no way to capture demand, no trust/SEO surface, no feedback loop. Fixed everything fixable free/static; the rest needs Ct decisions (below). No fake users, testimonials or checkout anywhere.

| Missing feature | Status |
|---|---|
| Conversion funnel: diagnostic → personalised plan | ✅ Fixed — placement/first-quest shows 7-day plan card (goal, weakest skill, daily focus); first-quest +50 reward |
| Trial offered at moment of value | ✅ Fixed — after placement, first quest, Level-up test pass, free summit; countdown banner + expiry winback banner |
| Price anchoring / price FAQ | ✅ Fixed — HK$58/mo vs HK$398/yr ≈ **HK$33/mo, save 43%**, cancel/progress FAQ |
| Waitlist backend | ✅ Code ready — `worker/waitlist.js` (+ `/submit` route in `worker/worker.js`): validation, CORS, rate limit, D1/KV storage. Front-end `WORKER_ENDPOINT` empty = honest local fallback. **Needs Ct to deploy (free)** |
| Growth loop: challenge a friend | ✅ Fixed — share links encode level/score; landing banner "Your friend reached Level X — beat it"; referral = +3 trial days once |
| Shareable proof | ✅ Fixed — Level-up-test certificate PNG, placement result share, report card |
| Retention: daily challenge | ✅ Fixed — date-seeded same 5 questions for everyone, +50 bonus once/day |
| Retention: winback / weekly goal / install / reminders | ✅ Fixed — 3+ days away banner, weekly-goal ring, install prompt (+iOS instructions), notification opt-in with honest no-push-yet limits |
| Trust / SEO / landing | ✅ Fixed — FAQ + privacy + terms sections, FAQ JSON-LD, `sitemap.xml`, `robots.txt`, canonical/OG verified |
| Feedback + analytics | ✅ Fixed — in-app feedback box, premium exit survey (price/speaking/accounts…), funnel events (trial/challenge/install/speaking) + export; worker-ready submission |
| Curriculum paths | ✅ Fixed — goal-based weekly path card (Workplace/Daily/Exam/Travel) |
| Premium content preview | ✅ Fixed — blurred Level 5 sample teaser, honest label |
| Accent Training | 🔒 Premium only — UK (en-GB) or US (en-US), unlimited 5-sentence sessions, 100-sentence bank. Method (Ct + ELSA/BoldVoice): **record first** — before recording only sentence (stress marks), Listen/Slow, Record; no focus card/tips/key words/pairs. After: immediate per-word colour chips (correct = green only, no tips), two separate scores (🗣️ Pronunciation accuracy % from all words, focus words weighted double; 🎯 UK/US accent match % from accent-marker words only — rhotic r / bath vowel / t-flap / vowel variants, heard-variant evidence like cah vs carr and wader, missing markers excluded, null + “not enough marker words in this sentence” when none usable), Paw coach stating pronunciation and accent separately, 🗣️ Pronunciation tips section and 🎯 UK/US accent tips section (marker breakdown UK vs US, hear both accents), and a detailed card **only for each mismatched word** (target vs heard, wrong sound highlighted in respelling/IPA UK/US variant, mouth tip EN+中文, mistaken word itself heard slow UK vs US with UK/US respell+IPA (contrast pair secondary only when word-specific), Hear word slow, Drill this word alone with mini score, then Retry sentence). Mastery: retry suggested until Pronunciation ≥85% AND accent match ≥75% (or no marker words) in one attempt (“Mastered ✓”), Next anyway always available. Summary shows separate pronunciation and accent-match averages. True accent measurement needs an acoustic model (e.g. Azure Speech pronunciation assessment) — browser recognition hears words and may normalise spelling, so accent match is a marker-based guide. Personal sound profile (`accent.sounds`: per-sound attempts/scores, sync/merge newer-per-sound) shown on entry (“Your focus sounds: …”) and summary; next session biased so ≥2 of 5 sentences practise weakest sounds when available. Own-voice vs model playback where supported, big red ⏹ Stop is primary (20s cap, 25s long sentences); recognition ending early auto-restarts seamlessly keeping the transcript (overlap deduped, “Still listening… tap Stop when done”), finish only on manual Stop, 3.5s silence after speech, or the cap; no-speech restarts twice before a gentle retry message; abort on quit/next/home. Diagnosis labelled likely (phone-recognition guide, not phoneme exam). +5 Paw Points at 75%+ once/sentence/day (max 25/day), **no game-level rating change**, honest shadow fallback no fake score |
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


## UI/UX audit & revision (27 Dec 2026)

Full heuristic audit in [`UX-AUDIT.md`](UX-AUDIT.md) (scores, P0/P1/P2 issues, per-screen changes).
Headlines: one design-token system (semantic colour only, no rainbow cards), home order
hero → level summary → quests (Free, then Premium) → level map → points → account → questions,
one primary Daily Quest action with an unmistakable outline Check-my-level action, locked cards
state benefit + “See Premium”, play screen tags reduced with ✓/✕ answer states, hint wording
“earn 4 fewer pts”, Premium admin buttons and blurred teaser removed, 48px targets, AA contrast,
aria-current navigation, quit confirmation. Product rules unchanged. 481 tests pass.
No screenshot pass (no headless browser in the build environment) — CSS/DOM audit + VM click-through.


## Growth audit (2026-12-28)

See `GROWTH-AUDIT.md` — 20-yr UI/UX + marketing audit: scores (attraction 6→8, first minute 6→8, trust 7→8, retention 6→7, monetisation 5→7, distribution 3→4), unit economics (HK$1k/mo ≈ 18 monthly / 31 annual subs; HK$5k ≈ 87/151; HK$10k ≈ 173/302), validation metrics/kill signals, HK-mistake-of-the-day launch plan, honest odds (25–35% first HK$1k/mo in 3 months only with daily distribution + payment open).
Implemented: HK workplace hero + 3 proof chips (HK mistakes · UK/US accent · real level); new-user primary path goal chips → Check level (returning primary = Daily Quest); result page weakest skill + 7-day plan + trial at value moment + Share my result; paywall benefit-led order with HK$398/yr ≈ HK$1.1/day anchor, no-card trial + after-trial terms, payment-not-open honesty; Today card (Daily Quest status, streak, due mistakes, accent focus, one next action) + comeback welcome; share text HK-mistake hook + challenge link; trust FAQ (price/cancel, honest limits, no fake users); home clutter collapsed (points detail); local funnel events `view_home/start_level_check/finish_level_check/start_daily/premium_view/trial_click`. Free/Premium model unchanged. SW cache `pawlevel-v24`.


<!-- Private owner note: Founder mode — visit ?founder=paw-ct once per device for unlimited Premium on that device only (separate localStorage key, stripped from URL, excluded from sync/export/merge; ?founder=off or Premium-page button turns it off). Public 7-day trial unchanged. SW cache pawlevel-v29. -->
