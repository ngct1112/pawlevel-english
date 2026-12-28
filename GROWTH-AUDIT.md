# PawLevel English — Growth Audit (20-yr UI/UX head + marketing lead)

Date: 2026-12-28 · Settled model unchanged: **Free = Level check + Daily Quest only. Premium = everything else** (HK$58/mo · HK$398/yr). Payment not open yet; 7-day trial, no card.

## Verdict in one line
Sharp HK wedge, weak distribution. The product can plausibly earn its first HK$1,000/mo; it will not do so by adding modes. The next bottleneck is **trust + first-minute clarity + a repeatable HK content channel**, then payment.

## Market context (research summary)
- **Duolingo** owns free habit/streak for general learners; competing on generic vocab/grammar is unwinnable.
- **ELSA Speak** (~US$90/yr) proves people pay for pronunciation feedback; **Speak** (~US$84/yr, trial-led) proves speaking confidence sells. PawLevel annual HK$398 (~US$51) undercuts both — price is not the blocker, proof is.
- **HK pain:** Cantonese-transfer mistakes in email/meetings (*discuss about, open the light*), th/vowel/final-consonant pronunciation, fear of speaking, phrasal verbs natives actually use.
- **Wedge (say this everywhere):** *Know your real level → fix HK mistakes → train UK/US accent.* Nobody local owns all three in one simple loop.

## Scores (before → after this pass, /10)
| Area | Before | After | Why |
|---|---:|---:|---|
| Attraction / positioning | 6 | 8 | Hero now HK workplace outcome + 3 proof chips, not feature soup |
| First minute | 6 | 8 | New user: goal chips → Check level is the primary path; result = weakest skill + 7-day plan + share |
| Trust | 7 | 8 | Honest limits FAQ, no fake users, payment-not-open + cancel wording plain |
| Retention | 6 | 7 | Today card: one next action, due mistakes, accent focus, comeback welcome |
| Monetisation | 5 | 7 | Benefit-led order, HK$1.1/day anchor, trial terms + after-trial stated; still no checkout |
| Distribution | 3 | 4 | Share hook + challenge link verified; channel itself not yet run |

## Top problems (ranked)
1. **No distribution loop running.** Share/challenge exist but nobody posts the daily HK-mistake hook. This is the business.
2. **No payment.** Trial proves intent only; waitlist ≠ revenue. Stripe (or Paddle) is the unlock after validation signals.
3. **First minute had two equal doors.** Daily Quest vs Level check competed; new users need level first (the selling point), returning users need Daily.
4. **Paywall sold features, not outcomes, and hid after-trial terms.** Fixed this pass.
5. **Home clutter:** level, plan, modes, map, points, account, FAQ all shouted. Secondary detail collapsed; Today card gives one next action.
6. **Accent trust gap:** phone recognition ≠ phoneme hearing. Labelled honestly; do not oversell vs ELSA.
7. **Content depth:** expanded 676 → **1,100 questions** on 2026-12-28 (free L1–3: 239 → 503; HK 79 → 163; Phrasal 55 → 123; Listening 99 → 181; L9/L10 50/32 → 70/52; accent 60 → 100 sentences). Simulated exhaustion: free Daily Quest 45 days, HK 16 quests, Phrasal 12 quests, all zero repeats/recycled. Content is no longer the first bottleneck; distribution/payment are.
8. **No domain / app-store presence:** github.io URL reads as demo in ads/posts. Domain before paid push.

## Unit economics (gross, before fees/tax/refunds)
Annual HK$398/yr = HK$33.2/mo effective; monthly HK$58.
| Target | Monthly-plan subs | Annual-plan subs | Mix (50/50) |
|---|---:|---:|---:|
| HK$1,000/mo | 18 | 31 | ~23 |
| HK$5,000/mo | 87 | 151 | ~112 |
| HK$10,000/mo | 173 | 302 | ~223 |
Stripe HK (~3.4% + HK$2.35 + 0.7% subs) keeps ≈HK$53 of HK$58. At HK$1.1/day framing, annual is the push; monthly is the decoy that makes annual look obvious.

## Validation metrics + kill signals (4-week test)
Track funnel (local events now: `view_home → start_level_check → finish_level_check → start_daily → premium_view → trial_click`):
- **Activation:** ≥40% of visitors finish level check; ≥50% of finishers start Daily Quest same day.
- **Retention:** Day-7 return ≥15% of level-check finishers; mistake-review returners exist at all.
- **Intent:** 30+ waitlist joins or 5 people saying “I would pay HK$398/yr” unprompted; trial starts ≥10% of finishers.
- **Kill / pivot signals:** <10 waitlist after 500 targeted visitors; “Duolingo is enough” from >half of interviewed HK adults; Day-7 return <5%; nobody shares result.
- **Scale signal:** HK-mistake posts repeatedly bring level-check finishes at <HK$20 CAC equivalent time cost.

## Launch channels + content plan
**One hook, daily: “HK mistake of the day.”** 20-second post: ❌ *discuss about* → ✅ *discuss* + one-line why (EN+中文) + “Check your real level — 3 min” link.
- LinkedIn (Ct's network, workplace angle) Mon/Wed/Fri; Threads/Instagram daily; HK Facebook learning/parent/work groups weekly (value first, no spam); Reddit r/EnglishLearning weekly; Product Hunt once domain + payment ready.
- Weekly: phrasal-verb Friday, accent Sunday (UK vs US same sentence), level-result share prompt in app.
- First 100 users goal: 100 level checks → 30 waitlist/trial → first 5–18 paying once Stripe opens.

## Honest odds
- First HK$1,000/mo within 3 months **if** daily content runs + payment opens: **25–35%**.
- Without distribution effort: **<5%**, regardless of features.
- HK$10,000/mo needs ~223 mixed subs — plausible niche, not a default outcome; requires channel repeatability + content depth + accent quality trust.

## Implemented this pass
Hero positioning + proof chips; new-user primary = Check level; result page weakest skill + 7-day plan + trial at value moment + Share my result (HK-mistake hook); paywall HK$1.1/day anchor + trial/after-trial/no-card honesty; Today card (daily status, streak, due mistakes, accent focus, one next action) + comeback message; share text hook + challenge link; trust FAQ (price/cancel/payment-not-open, honest limits, privacy existing); home clutter collapsed (points detail); funnel events listed above.

## Next decisions for Ct
1. **Domain** (pawlevel.app recommended) before launch push.
2. **Stripe** account + test mode once validation signals hit; refund/cancel policy; tax/business-registration check.
3. **Launch:** approve daily HK-mistake content + first posts (drafts for approval, never auto-post).
