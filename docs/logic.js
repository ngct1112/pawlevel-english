/* PawLevel English — shared pure logic (browser + Node). No DOM, no storage. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PawLevelLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEVELS = [
    { level: 1, name: 'Sprout', title: 'First Words', icon: '🌱', color: '#22c55e', cefr: 'A1', threshold: 0, canDo: 'Introduce yourself, order food, and talk about family, time and daily routines.' },
    { level: 2, name: 'Explorer', title: 'Everyday Adventures', icon: '🧭', color: '#06b6d4', cefr: 'A1+', threshold: 300, canDo: 'Shop, ask for directions, describe your day and make simple plans.' },
    { level: 3, name: 'Pathfinder', title: 'Story Trails', icon: '🗺️', color: '#3b82f6', cefr: 'A2', threshold: 800, canDo: 'Tell stories about the past, compare things and handle travel situations.' },
    { level: 4, name: 'Ranger', title: 'Confident Conversations', icon: '🏕️', color: '#8b5cf6', cefr: 'A2+', threshold: 1600, canDo: 'Give opinions, explain problems and keep a conversation going.' },
    { level: 5, name: 'Knight', title: 'Work & Life Quests', icon: '🛡️', color: '#ec4899', cefr: 'B1', threshold: 2800, canDo: 'Handle workplace emails, meetings, interviews and everyday negotiations.' },
    { level: 6, name: 'Champion', title: 'Fluent Fighter', icon: '🏆', color: '#f59e0b', cefr: 'B1+', threshold: 4500, canDo: 'Argue a point, summarise articles and speak with fewer pauses.' },
    { level: 7, name: 'Wizard', title: 'Word Magic', icon: '🪄', color: '#a855f7', cefr: 'B2', threshold: 6800, canDo: 'Discuss news, business and abstract ideas with nuance and humour.' },
    { level: 8, name: 'Dragon Rider', title: 'Precision Power', icon: '🐉', color: '#ef4444', cefr: 'B2+', threshold: 9800, canDo: 'Write persuasive reports, detect tone and handle complex discussions.' },
    { level: 9, name: 'Sage', title: 'Master of Meaning', icon: '🦉', color: '#14b8a6', cefr: 'C1', threshold: 13800, canDo: 'Use idioms naturally, read demanding texts and express fine shades of meaning.' },
    { level: 10, name: 'Grandmaster', title: 'Legendary English', icon: '👑', color: '#eab308', cefr: 'C2', threshold: 19000, canDo: 'Operate at near-native precision in academic, professional and creative English.' }
  ];

  const FREE_LEVEL_CAP = 3; // Free: Level check + Daily Quest (game Levels 1-3). Premium: everything else.
  const GAME_START_RATING = 490; // Everyone's game starts at Level 1. Placement never changes this.
  const LEVEL_MODEL_VERSION = 2;
  const SKILLS = ['HK Mistake Fixer','Phrasal Verbs','Vocabulary','Grammar','Listening','Reading','Idioms','Business','Conversation','Spelling','Prepositions','Sentence Building'];

  function levelForScore(score) {
    let cur = LEVELS[0];
    for (const l of LEVELS) if (score >= l.threshold) cur = l;
    return cur;
  }
  function nextLevel(score) {
    const cur = levelForScore(score);
    return LEVELS.find(l => l.level === cur.level + 1) || null;
  }
  function levelFloor(level) { const l = LEVELS.find(x => x.level === level); return l ? l.threshold : 0; }
  function isLevelLocked(level, premium) { return !premium && level > FREE_LEVEL_CAP; }
  function capLevel(level, premium) { return premium ? Math.min(10, level) : Math.min(FREE_LEVEL_CAP, level); }
  // Level implied by score alone, capped by plan. Score itself is never capped or deleted:
  // free users keep banking points, so upgrading later counts instantly.
  function levelForPlan(score, premium) { return LEVELS[capLevel(levelForScore(score).level, premium) - 1]; }

  /* ===== Game score: ability, not effort =====
     Paw Points (score) show effort and only go up-ish. Game score shows ability:
     an Elo/IRT-style estimate on a 400-2400 scale, 180 points per level band.
     Level is determined by rating + evidence gates, never by points alone.
     "Points show effort. Rating shows ability. Your level needs ability + proof." */
  const RATING_MIN = 400, RATING_MAX = 2400, RATING_BAND = 180;
  const CORE_SKILLS = ['HK Mistake Fixer','Phrasal Verbs','Vocabulary','Grammar','Listening','Reading','Business','Conversation'];
  function ratingBand(level) { const lo = RATING_MIN + (level - 1) * RATING_BAND; return { lo, hi: level >= 10 ? RATING_MAX : lo + RATING_BAND - 1, mid: lo + RATING_BAND / 2 }; }
  function levelForRating(rating) { return Math.max(1, Math.min(10, Math.floor(((rating || RATING_MIN) - RATING_MIN) / RATING_BAND) + 1)); }
  function questionRating(level) { return ratingBand(Math.max(1, Math.min(10, level))).mid; }
  // 3PL-style expected score with 25% guessing floor for 4-option questions:
  // a pure guesser (25% correct) has expected score above 25% at any rating, so
  // guessing mathematically drives the rating down toward the true (low) level.
  function expectedScore(rating, qLevel) {
    const logistic = 1 / (1 + Math.pow(10, (questionRating(qLevel) - rating) / 400));
    return 0.25 + 0.75 * logistic;
  }
  function ratingK(ratedCount) { return ratedCount < 40 ? 40 : ratedCount < 100 ? 32 : 24; }
  function clampRating(r) { return Math.max(RATING_MIN, Math.min(RATING_MAX, Math.round(r))); }
  // Raw difficulty-weighted update: hard correct = big gain, easy wrong = big loss.
  function trueRatingUpdate(rating, qLevel, correct, ratedCount) {
    const delta = ratingK(ratedCount || 0) * ((correct ? 1 : 0) - expectedScore(rating, qLevel));
    return { rating: clampRating(rating + delta), delta: Math.round(delta * 10) / 10, expected: expectedScore(rating, qLevel) };
  }
  /* Anti-luck credit rules. Returns {counted, delta, reason} for one answer.
     - repeats/reviews: points + mistake fixing, ZERO rating credit either way
     - hint + correct: no rating gain; hint + wrong: half loss
     - extra listening replay (beyond first listen + 1 free replay) + correct:
       rating gain discounted (1 extra = 50%, 2 = 25%, 3+ = 10%);
       wrong still loses in full
     - too fast (<1.5s) + correct: no gain (possible guessing); wrong still loses
     - question >1 level below your rating level + correct: no gain (anti-farming);
       wrong on it still loses (that is real evidence) */
  function ratingCredit(opts) {
    const { rating = 490, qLevel = 1, correct, firstAttempt = true, hintUsed = false, seconds = null, ratedCount = 0, extraReplays = 0, listeningPlays = null } = opts || {};
    if (!firstAttempt) return { counted: false, delta: 0, reason: 'repeat' };
    const raw = trueRatingUpdate(rating, qLevel, correct, ratedCount);
    const extra = Math.max(extraReplays || 0, listeningPlays === null ? 0 : extraReplaysUsed(listeningPlays));
    if (correct && hintUsed) return { counted: false, delta: 0, reason: 'hint' };
    if (correct && seconds !== null && seconds < 1.5) return { counted: false, delta: 0, reason: 'too-fast' };
    if (correct && qLevel < levelForRating(rating) - 1) return { counted: false, delta: 0, reason: 'too-easy' };
    if (correct && extra > 0) { const factor = replayDiscountFactor(extra);
      return { counted: true, delta: Math.round(raw.delta * factor * 10) / 10, rawDelta: raw.delta,
        discountFactor: factor, extraReplays: extra, reason: 'extra-replay-discounted' }; }
    if (!correct && hintUsed) return { counted: true, delta: Math.round(raw.delta * 5) / 10, reason: 'hint-wrong-half-loss' };
    return { counted: true, delta: raw.delta, reason: correct ? 'rated-gain' : 'rated-loss' };
  }
  function applyRating(rating, credit) { return clampRating((rating || 490) + (credit ? credit.delta : 0)); }
  // Evidence + confidence: Provisional until 40 rated first attempts across >=4 skills;
  // Confirmed only after >=100 rated + a passed checkpoint.
  function evidenceFor(state) {
    const bySkill = (state && state.ratedBySkill) || {};
    const skillsRated = Object.keys(bySkill).filter(k => bySkill[k] > 0).length;
    const rated = (state && state.ratedCount) || 0;
    const checkpointPassed = !!(state && state.checkpoints && Object.values(state.checkpoints).some(Boolean));
    let confidence = 'Low', status = 'Provisional';
    if (rated >= 100 && skillsRated >= 4 && checkpointPassed) { confidence = 'High'; status = 'Confirmed'; }
    else if (rated >= 40 && skillsRated >= 4) { confidence = 'Medium'; status = 'Building evidence'; }
    return { rated, skillsRated, checkpointPassed, confidence, status,
      provisional: status === 'Provisional', confirmed: status === 'Confirmed' };
  }
  // Skill-balance gate: no core skill (with >=5 rated) more than ~1.5 levels below overall.
  function skillBalance(state) {
    const overall = levelForRating((state && state.rating) || 490);
    const ratings = (state && state.skillRatings) || {}, bySkill = (state && state.ratedBySkill) || {};
    let weakest = null;
    for (const sk of CORE_SKILLS) {
      if ((bySkill[sk] || 0) < 5 || ratings[sk] === undefined) continue;
      const lv = levelForRating(ratings[sk]);
      if (!weakest || lv < weakest.level) weakest = { skill: sk, level: lv, rating: ratings[sk] };
    }
    const blocking = weakest && weakest.level < overall - 1.5 ? weakest : null;
    return { overall, weakest, blocking, balanced: !blocking };
  }
  function seedRating(state) {
    // Game rating only. Placement is an English estimate and never seeds the game.
    if (state && typeof state.rating === 'number') return state.rating;
    return GAME_START_RATING;
  }
  function placementRecord(estimate, date) {
    const est = estimate || {};
    const level = Math.max(1, Math.min(10, est.level || 1));
    return { level, cefr: est.cefr || LEVELS[level - 1].cefr, date: date || null,
      correct: est.correct || 0, total: est.total || 0,
      weakestSkill: est.weakestSkill ? (est.weakestSkill.skill || est.weakestSkill) : null };
  }
  // Placement stores ONLY the English estimate. It must not touch rating,
  // skill ratings, islands/unlockedLevel, points, or Premium.
  function applyPlacement(state, estimate, date) {
    const s = Object.assign({}, state || {});
    const rec = placementRecord(estimate, date);
    s.placement = rec;
    s.placementLevel = rec.level;
    s.placementCefr = rec.cefr;
    s.placementDate = rec.date;
    s.levelModelVersion = LEVEL_MODEL_VERSION;
    return s;
  }
  function placementOf(state) {
    if (!state) return null;
    if (state.placement && state.placement.level) return placementRecord(state.placement, state.placement.date || state.placementDate || null);
    if (state.placementLevel) return placementRecord({ level: state.placementLevel, cefr: state.placementCefr }, state.placementDate || null);
    return null;
  }
  // One-time fix for saves where placement seeded the game rating (e.g. English
  // estimate Level 4 looked like game Level 4 without Premium). Earned progress
  // with >=40 rated answers is kept. Points/mistakes/streak/seen are kept.
  function migrateLevelModel(state) {
    const s = Object.assign({}, state || {});
    const placement = placementOf(s);
    if (placement) { s.placement = placement; s.placementLevel = placement.level;
      s.placementCefr = placement.cefr; s.placementDate = placement.date; }
    if (s.levelModelVersion >= LEVEL_MODEL_VERSION) return { state: s, migrated: false, reset: false };
    const rated = s.ratedCount || 0;
    let reset = false;
    if (placement && rated < 40) {
      s.rating = GAME_START_RATING;
      s.skillRatings = {};
      s.unlockedLevel = 1;
      // Placement answers were an estimate, not game evidence.
      s.ratedCount = Math.max(0, rated - Math.min(15, placement.total || 15));
      if (s.ratedCount === 0) s.ratedBySkill = {};
      s.levelFixNoticePending = true;
      reset = true;
    }
    s.levelModelVersion = LEVEL_MODEL_VERSION;
    return { state: s, migrated: true, reset };
  }
  function gameLevel(state) {
    const tl = trueLevel(state || {});
    return { level: tl.displayLevel, ratingLevel: tl.level, rating: tl.rating,
      info: LEVELS[tl.displayLevel - 1], cefr: LEVELS[tl.displayLevel - 1].cefr,
      placement: placementOf(state || {}) };
  }
  function trueLevel(state) {
    const rating = seedRating(state || {});
    const level = levelForRating(rating);
    const ev = evidenceFor(state || {});
    const bal = skillBalance(Object.assign({}, state, { rating }));
    const unlocked = (state && state.unlockedLevel) || 1;
    const planCap = (state && state.premium) ? 10 : FREE_LEVEL_CAP;
    // Island you stand on = furthest of (claimed island, provisional game level), capped by plan.
    // Rating crossing a band opens the island provisionally; a later rating dip does not
    // instantly demote a claimed island (atRisk/recalibrating instead).
    const displayLevel = Math.max(Math.min(unlocked, planCap), Math.min(level, planCap), 1);
    return { rating, level, info: LEVELS[level - 1], cefr: LEVELS[level - 1].cefr,
      claimedLevel: unlocked, displayLevel, playableLevel: displayLevel,
      confidence: ev.confidence, status: ev.status, evidence: ev, balance: bal,
      atRisk: ev.rated >= 40 && level < unlocked, // sustained evidence below unlocked: recalibrating, no instant demotion
      nextBand: level < 10 ? ratingBand(level + 1).lo : null };
  }
  // Level-up test (internal name: checkpoint): Levels 2-3 open automatically,
  // so there is no early test in the UI. Level 4+ is Premium proof: 20 fresh
  // questions, pass at 75%. Fresh first; repeats only if too few fresh remain,
  // recycled least-recently-seen first and reported honestly.
  function checkpointSpec(targetLevel) {
    const target = Math.max(2, Math.min(10, targetLevel || 2));
    return target <= FREE_LEVEL_CAP
      ? { target, count: 10, passPct: 0.7, passCount: 7, required: false, premium: false }
      : { target, count: 20, passPct: 0.75, passCount: 15, required: true, premium: true };
  }
  function seenOrderMap(state) { const m = new Map(); ((state && state.seenIds) || []).forEach((id, i) => m.set(id, i)); return m; }
  function selectCheckpointWithMeta(bank, state, targetLevel, seed) {
    const rand = seededRand(seed || 12345);
    const seen = new Set((state && state.seenIds) || []);
    const order = seenOrderMap(state);
    const target = Math.max(2, Math.min(10, targetLevel || 2));
    const count = checkpointSpec(target).count;
    let pool = bank.filter(q => q.type !== 'build' && q.level <= target && q.level >= target - 1);
    if (pool.filter(q => !seen.has(q.id)).length < count) pool = bank.filter(q => q.type !== 'build' && q.level <= target);
    const shuffled = pool.map(q => ({ q, r: rand() })).sort((a, b) => a.r - b.r).map(x => x.q);
    const fresh = shuffled.filter(q => !seen.has(q.id));
    const old = shuffled.filter(q => seen.has(q.id))
      .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)); // least-recently-seen first
    const picked = [], skillCount = {};
    for (const q of fresh) {
      if (picked.length >= count) break;
      if ((skillCount[q.skill] || 0) >= 4 && fresh.length >= count) continue; // mixed skills
      picked.push(q); skillCount[q.skill] = (skillCount[q.skill] || 0) + 1;
    }
    // Skill cap must never pull a repeat ahead of a fresh question: fill fresh first.
    if (picked.length < count) for (const q of fresh) { if (picked.length >= count) break; if (!picked.includes(q)) picked.push(q); }
    if (picked.length < count) for (const q of old) { if (picked.length >= count) break; if (!picked.includes(q)) picked.push(q); }
    const recycled = picked.filter(q => seen.has(q.id));
    return { questions: picked, freshCount: picked.length - recycled.length,
      recycledCount: recycled.length, recycledIds: recycled.map(q => q.id),
      unseenInPool: fresh.length, poolSize: pool.length, exhausted: fresh.length < count, spec: checkpointSpec(target) };
  }
  function selectCheckpoint(bank, state, targetLevel, seed) {
    return selectCheckpointWithMeta(bank, state, targetLevel, seed).questions;
  }
  function checkpointResult(answers, targetLevel) {
    const total = (answers || []).length, correct = (answers || []).filter(a => a.correct).length;
    const bySkill = {};
    (answers || []).forEach(a => { bySkill[a.skill] = bySkill[a.skill] || { seen: 0, correct: 0 }; bySkill[a.skill].seen++; if (a.correct) bySkill[a.skill].correct++; });
    const pct = total ? correct / total : 0;
    const spec = checkpointSpec(targetLevel || (total <= 10 ? 2 : 4));
    const passed = total >= spec.count && correct >= spec.passCount && pct >= spec.passPct;
    return { total, correct, pct, passed, bySkill, spec,
      ratingAdjustment: total >= spec.count ? (passed ? 10 : -10) : 0 };
  }

  // Level-up test targets the next game level. It is not a quest mode: the UI
  // only offers it in How to climb when a Premium user is ready for Level 4+.
  function checkpointTargetLevel(state) {
    const tl = trueLevel(state || {});
    const current = Math.max(tl.displayLevel, Math.min(tl.level, (state && state.premium) ? 10 : FREE_LEVEL_CAP));
    if (current >= 10) return 10;
    return Math.max(2, Math.min(10, current + 1));
  }
  // Plain-language climb maths for the home gate area: exact remaining amounts.
  function climbInfo(state) {
    const tl = trueLevel(state || {});
    const ev = tl.evidence, bal = tl.balance;
    const next = tl.level < 10 ? LEVELS[tl.level] : null;
    const ratingNeeded = next ? ratingBand(next.level).lo : null;
    const target = checkpointTargetLevel(state || {});
    const checkpointPassed = !!((state && state.checkpoints) && (state.checkpoints[tl.level] || state.checkpoints[target]));
    return { trueLevel: tl.level, displayLevel: tl.displayLevel, rating: tl.rating, status: tl.status,
      nextLevel: next ? next.level : null, ratingNeeded,
      pointsToNext: next ? Math.max(0, ratingNeeded - tl.rating) : 0,
      rated: ev.rated, ratedNeeded: next && next.level <= FREE_LEVEL_CAP ? 10 : 40,
      ratedRemaining: Math.max(0, (next && next.level <= FREE_LEVEL_CAP ? 10 : 40) - ev.rated),
      skillsRated: ev.skillsRated, skillsNeeded: next && next.level <= FREE_LEVEL_CAP ? 0 : 4,
      skillsRemaining: next && next.level <= FREE_LEVEL_CAP ? 0 : Math.max(0, 4 - ev.skillsRated),
      balanced: next && next.level <= FREE_LEVEL_CAP ? true : bal.balanced, blocking: bal.blocking,
      checkpointTarget: target, checkpointPassed, checkpointSpec: checkpointSpec(target),
      checkpointRequired: !!(next && next.level > FREE_LEVEL_CAP),
      checkpointFreeSample: false,
      levelUpTestTarget: target, levelUpTestSpec: checkpointSpec(target),
      levelUpTestRequired: !!(next && next.level > FREE_LEVEL_CAP),
      levelUpTestReady: !!(next && next.level > FREE_LEVEL_CAP && (state && state.premium) &&
        !checkpointPassed && ev.rated >= 40 && ev.skillsRated >= 4 && bal.balanced),
      stretchLevel: Math.min((state && state.premium) ? 10 : FREE_LEVEL_CAP, tl.level + 1),
      stretchCappedByFreePlan: !(state && state.premium) && tl.level >= FREE_LEVEL_CAP,
      atRisk: tl.atRisk };
  }
  function gateReasonText(state) {
    const c = climbInfo(state || {});
    if (c.nextLevel && c.nextLevel > FREE_LEVEL_CAP && !(state && state.premium))
      return 'Level 4 needs Premium + Level-up test';
    const parts = [];
    if (c.pointsToNext > 0) parts.push('+' + c.pointsToNext + ' level points');
    if (c.ratedRemaining > 0) parts.push(c.ratedRemaining + ' more answers (' + c.rated + '/' + c.ratedNeeded + ')');
    if (c.skillsRemaining > 0) parts.push(c.skillsRemaining + ' more skill' + (c.skillsRemaining > 1 ? 's' : '') + ' (' + c.skillsRated + '/4)');
    if (!c.balanced && c.blocking) parts.push('balance ' + c.blocking.skill + ' (L' + c.blocking.level + ')');
    if (c.levelUpTestReady) return 'Ready — see How to climb';
    return parts.length ? parts.join(' · ') : 'ready — keep playing';
  }
  // Island map states. A level at/below the user's game level (within plan) is NEVER locked:
  // below = reached, equal (or claimed above a dipped rating) = current "You are here".
  function islandStates(state) {
    const tl = trueLevel(state || {});
    const planCap = (state && state.premium) ? 10 : FREE_LEVEL_CAP;
    const current = tl.displayLevel;
    const confirmed = tl.status === 'Confirmed';
    const mark = confirmed ? '✅ Confirmed' : '◐ Still checking';
    return LEVELS.map(l => {
      let st, label, reason;
      if (l.level < current) { st = 'reached'; label = '✅ Reached · ' + mark; reason = 'You have reached this island'; }
      else if (l.level === current) { st = 'current';
        label = '📍 You are here · ' + mark + (tl.atRisk && l.level > tl.level ? ' · ⚠️ recalibrating' : '') + (!(state && state.premium) && l.level === FREE_LEVEL_CAP ? ' · 🏔️ free summit' : '');
        reason = tl.atRisk && l.level > tl.level ? 'Recent answers are lower — keep playing to re-prove it' : 'Your current island'; }
      else if (l.level > planCap) { st = 'premium'; label = '🔒 Premium';
        reason = 'Level ' + l.level + ' needs Premium + Level-up test'; }
      else if (l.level === current + 1) { st = 'next-locked'; label = l.level <= FREE_LEVEL_CAP ? '🌱 Opens free as you climb' : 'Next island'; reason = gateReasonText(state || {}); }
      else { st = 'locked'; label = 'Not yet'; reason = 'Reach Level ' + (l.level - 1) + ' first'; }
      return { level: l.level, name: l.name, icon: l.icon, color: l.color, cefr: l.cefr, title: l.title,
        state: st, label, reason, locked: st === 'next-locked' || st === 'locked' || st === 'premium',
        current: st === 'current', reached: st === 'reached', provisional: !confirmed, confirmed };
    });
  }
  // Game island auto-opens when rating crosses a band with >=10 rated answers,
  // or a checkpoint for that level was passed. Placement never opens an island.
  // Early levels are meant to be fast; never demotes a claimed island.
  function autoSyncUnlocked(state) {
    const claimed = (state && state.unlockedLevel) || 1;
    const tl = trueLevel(state || {});
    const planCap = (state && state.premium) ? 10 : FREE_LEVEL_CAP;
    const ratingTarget = tl.evidence.rated >= 10 ? Math.min(tl.level, planCap) : claimed;
    const passed = Object.keys((state && state.checkpoints) || {})
      .filter(k => state.checkpoints[k]).map(Number).filter(n => n >= 2 && n <= planCap);
    const checkpointTarget = passed.length ? Math.max.apply(null, passed) : claimed;
    const unlockedLevel = Math.max(claimed, ratingTarget, checkpointTarget);
    return { unlockedLevel, changed: unlockedLevel !== claimed, provisional: tl.status !== 'Confirmed' };
  }

  // Scoring: difficulty 1..10 (question level). Base by band, combo + fast bonus capped, wrong deducts.
  function scoreAnswer(opts) {
    const { correct, difficulty = 1, streak = 0, seconds = null, hintUsed = false, currentScore = 0, currentLevel = 1, extraReplays = 0 } = opts || {};
    if (!correct) {
      const deduct = difficulty >= 7 ? 5 : 3;
      const floor = levelFloor(currentLevel);
      const applied = -Math.min(deduct, Math.max(0, currentScore - floor));
      return { delta: applied, normalDelta: applied, discountFactor: 1, extraReplays: extraReplays || 0, base: -deduct, combo: 0, fast: 0, hintCost: 0, floorProtected: applied !== -deduct };
    }
    const base = difficulty <= 3 ? 10 : difficulty <= 6 ? 15 : 25;
    const combo = Math.min(10, Math.floor(streak / 3) * 2); // +2 per 3-streak, cap +10
    const fast = (seconds !== null && seconds <= 8) ? 3 : (seconds !== null && seconds <= 15) ? 1 : 0;
    const hintCost = hintUsed ? 4 : 0;
    const normalDelta = Math.max(2, base + combo + fast - hintCost);
    const factor = replayDiscountFactor(extraReplays || 0);
    const delta = discountedPoints(normalDelta, extraReplays || 0);
    return { delta, normalDelta, discountFactor: factor, extraReplays: extraReplays || 0,
      discounted: factor < 1, base, combo, fast, hintCost, floorProtected: false };
  }

  // Mastery gate: cannot farm easy Qs. Need score threshold + accuracy at/near level + checkpoint pass.
  function masteryForLevel(stats, level) {
    // stats: {byLevel: {1:{seen,correct},...}} counts only questions at level-1..level+1 band relevant
    const by = (stats && stats.byLevel) || {};
    let seen = 0, correct = 0;
    for (const lv of [level - 1, level, level + 1]) {
      if (by[lv]) { seen += by[lv].seen || 0; correct += by[lv].correct || 0; }
    }
    const accuracy = seen ? correct / seen : 0;
    return { seen, correct, accuracy, ready: seen >= 20 && accuracy >= 0.7 };
  }
  function canLevelUp(state) {
    // Gates are measured from the TRUE level (rating), not stale claimed unlockedLevel.
    // The island itself auto-opens provisionally when rating crosses; these gates are
    // what confirm the climb (evidence + balance + checkpoint). Points never count.
    const tl = trueLevel(state || {});
    const cur = LEVELS[tl.level - 1];
    const nxt = LEVELS[tl.level] || null;
    if (!nxt) return { ok: false, reason: 'max', current: cur, next: null };
    const rating = tl.rating;
    const ev = tl.evidence;
    const bal = tl.balance;
    const ratingNeeded = ratingBand(nxt.level).lo;
    const early = nxt.level <= FREE_LEVEL_CAP; // L2/L3: fast, no checkpoint burden
    const gates = { rating, ratingNeeded, ratingOk: rating >= ratingNeeded, early,
      evidenceOk: early ? ev.rated >= 10 : ev.rated >= 40 && ev.skillsRated >= 4,
      rated: ev.rated, ratedNeeded: early ? 10 : 40, skillsRated: ev.skillsRated,
      balanceOk: early ? true : bal.balanced, weakest: bal.weakest, blocking: bal.blocking,
      checkpointTarget: checkpointTargetLevel(state || {}), checkpointSpec: checkpointSpec(nxt.level),
      checkpointRequired: !early,
      checkpointOk: early || !!((state && state.checkpoints) && (state.checkpoints[cur.level] || state.checkpoints[nxt.level])) };
    // Early levels: rating + 10 answers opens the island (checkpoint optional).
    // Level 4+: full anti-luck proof, and Premium for free users.
    if (!gates.evidenceOk) return { ok: false, reason: 'evidence', current: cur, next: nxt, gates };
    if (!gates.balanceOk) return { ok: false, reason: 'balance', current: cur, next: nxt, gates };
    if (!gates.checkpointOk) return { ok: false, reason: 'checkpoint', current: cur, next: nxt, gates };
    if (isLevelLocked(nxt.level, state && state.premium)) return { ok: false, reason: 'premium', current: cur, next: nxt, gates };
    if (!gates.ratingOk) return { ok: false, reason: 'rating', current: cur, next: nxt, gates, pointsNeeded: ratingNeeded - rating };
    return { ok: true, reason: 'ready', current: cur, next: nxt, gates };
  }
  // Effective displayed level = highest level whose threshold+previous gates passed; simplified: stored unlockedLevel caps score level.
  function effectiveLevel(state) {
    const byScore = levelForScore(state.score).level;
    const unlocked = state.unlockedLevel || 1;
    return LEVELS[capLevel(Math.min(byScore, Math.max(unlocked, 1)), state.premium) - 1] || LEVELS[0];
  }

  // Elo per skill
  function eloUpdate(rating, questionLevel, correct) {
    return trueRatingUpdate(rating || 490, questionLevel, correct, 50).rating;
  }
  function ratingToLevel(rating) { return levelForRating(rating || 490); }

  // Placement: 15 questions, true adaptive staircase. Starts at Level 5.
  // Q1-6 move +-2 levels (find the range fast), then +-1 to converge. The
  // final three confirm at the current estimate, then one level above twice,
  // so a high estimate must survive harder questions. The estimate is a
  // posterior mode under the same 3PL model (25% guessing floor) with a
  // normal shrinkage prior centred on Level 5 (sd 360 rating points): with
  // only 15 answers, extreme ratings need overwhelming evidence. Level 10
  // (C2) additionally requires >=13/15 correct, >=3 correct at Levels 9-10,
  // and a prior-adjusted rating inside the Level 10 band; otherwise the
  // estimate is capped at Level 9. Symmetrically, Level 1 requires <=2/15
  // correct, >=3 wrong at Levels 1-2, and a rating in the Level 1 band.
  const PLACEMENT_QUESTIONS = 15;
  const PLACEMENT_START_LEVEL = 5;
  const PLACEMENT_PRIOR_RATING = ratingBand(5).mid; // 1210
  const PLACEMENT_PRIOR_SD = 360;
  function placementEstimate(answers) {
    if (!answers || !answers.length) return { level: 1, cefr: 'A1', perSkill: {}, confidence: 0, rating: 490, provisional: true, correct: 0, total: 0, weakestSkill: null };
    let bestRating = PLACEMENT_PRIOR_RATING, bestLL = -Infinity;
    for (let r = RATING_MIN; r <= RATING_MAX; r += 5) {
      // Bayesian shrinkage: log prior for N(Level 5 mid, 360^2).
      let ll = -0.5 * Math.pow((r - PLACEMENT_PRIOR_RATING) / PLACEMENT_PRIOR_SD, 2);
      for (const a of answers) { const p = expectedScore(r, a.level); ll += a.correct ? Math.log(p) : Math.log(1 - p); }
      if (ll > bestLL) { bestLL = ll; bestRating = r; }
    }
    let rating = Math.max(450, Math.min(2150, bestRating));
    let level = ratingToLevel(rating);
    const correctCount = answers.filter(a => a.correct).length;
    const highCorrect = answers.filter(a => a.correct && a.level >= 9).length;
    const lowWrong = answers.filter(a => !a.correct && a.level <= 2).length;
    const level10Evidence = correctCount >= 13 && highCorrect >= 3 && rating >= ratingBand(10).lo;
    const level1Evidence = correctCount <= 2 && lowWrong >= 3 && rating < ratingBand(2).lo;
    if (level >= 10 && !level10Evidence) { level = 9; rating = Math.min(rating, ratingBand(9).hi); }
    if (level <= 1 && !level1Evidence) { level = 2; rating = Math.max(rating, ratingBand(2).lo); }
    const perSkill = {};
    answers.forEach(a => {
      if (!perSkill[a.skill]) perSkill[a.skill] = { seen: 0, correct: 0, rating };
      perSkill[a.skill].seen++; if (a.correct) perSkill[a.skill].correct++;
    });
    Object.values(perSkill).forEach(v => { v.rating = clampRating(rating + (v.correct / v.seen - 0.6) * 300); });
    let weakestSkill = null;
    Object.entries(perSkill).forEach(([sk, v]) => {
      const acc = v.correct / v.seen;
      if (!weakestSkill || acc < weakestSkill.acc) weakestSkill = { skill: sk, acc, seen: v.seen, correct: v.correct };
    });
    return { level, cefr: LEVELS[level - 1].cefr, rating, perSkill, weakestSkill,
      correct: correctCount, total: answers.length, highCorrect, lowWrong,
      level10Evidence, level1Evidence,
      confidence: Math.min(1, answers.length / PLACEMENT_QUESTIONS), provisional: true };
  }
  function nextPlacementLevel(answers) {
    const n = (answers || []).length;
    if (!n) return PLACEMENT_START_LEVEL;
    const last = answers[n - 1];
    if (n >= 12) { // final 3: estimate, estimate+1, estimate+1 (harder confirmation)
      const est = placementEstimate(answers).level;
      return Math.max(1, Math.min(10, est + (n === 12 ? 0 : 1)));
    }
    const step = n <= 6 ? 2 : 1;
    return Math.max(1, Math.min(10, last.level + (last.correct ? step : -step)));
  }
  // Skill groups rotated so placement covers the whole profile, max 4 per skill.
  const PLACEMENT_SKILL_GROUPS = [['Vocabulary'], ['Grammar', 'Prepositions'],
    ['HK Mistake Fixer'], ['Phrasal Verbs'], ['Business', 'Conversation'],
    ['Listening', 'Reading'], ['Idioms', 'Spelling']];
  // Points in plain words, shared by cards, question tag and feedback.
  function pointsForLevel(level) { return level <= 3 ? 10 : level <= 6 ? 15 : 25; }
  function pointsLabel(level) {
    const pts = pointsForLevel(level);
    return 'Correct = +' + pts + ' pts';
  }
  const POINTS_RULES = [
    '✅ Correct: Easy +10 · Medium +15 · Hard +25',
    '❌ Wrong: −3 (Hard −5)',
    '💡 Hint: earn 4 fewer pts',
    '⚡ Fast answer: +3 bonus'
  ];

  // Adaptive selection: score each candidate, pick top with seeded randomness
  function seededRand(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // Explicit adaptive difficulty mix for a normal quest:
  // ~60% at the user's (per-skill) level, ~25% stretch (+1 level, within plan cap),
  // ~15% one level below / review / weak-skill consolidation.
  // Free Level 3 users: stretch would be Level 4 (Premium), so stretch slots fill with
  // the hardest Level 3 questions instead — the UI says so plainly.
  const DAILY_MIX_SKILLS = ['Vocabulary', 'Grammar', 'HK Mistake Fixer', 'Phrasal Verbs', 'Listening', 'Business'];
  function adaptiveMix(count) {
    const at = Math.round(count * 0.6);
    const stretch = Math.round(count * 0.25);
    return { at, stretch, below: Math.max(0, count - at - stretch) };
  }
  // ===== No-repeat policy (strict) =====
  // Normal modes (daily/quick/weak/business/hkfixer/phrasal/listening): UNSEEN questions
  // only while enough fresh remain in that mode's pool (within plan cap). Seen questions
  // are excluded, not merely penalised. Due Mistake Notebook questions are also excluded
  // from normal modes — repeats live in Premium Mistake Review, never injected
  // silently into a fresh quest.
  // Mistake Review: repeats due mistakes intentionally, labelled in the UI.
  // Level-up test: fresh first; repeats only if <20 fresh remain (see above).
  // Placement: unseen near-level first, least-recently-seen only if no fresh alternative.
  // Pool exhaustion (a mode's fresh pool runs out): recycle least-recently-seen first
  // (seenIds order = last-seen order; the UI moves each answered id to the end) and
  // report it in meta so the UI can label recycled questions honestly. Recycled repeats
  // earn Paw Points only, zero rating credit (first-attempt rule).
  function dueMistakeIds(state, now) {
    const due = new Set();
    Object.values((state && state.mistakes) || {}).forEach(m => {
      if (m.due <= now && !m.retired) (m.questionIds || []).forEach(id => due.add(id));
    });
    return due;
  }
  function modePool(bank, mode, premium, dueIds) {
    const maxLevel = premium ? 10 : FREE_LEVEL_CAP; // normal sessions: free questions capped at L3 (placement bypasses)
    let pool = bank.filter(q => q.level <= maxLevel);
    if (mode === 'listening') pool = pool.filter(q => q.skill === 'Listening');
    if (mode === 'business') pool = pool.filter(q => q.skill === 'Business');
    if (mode === 'hkfixer') pool = pool.filter(q => q.skill === 'HK Mistake Fixer');
    if (mode === 'phrasal') pool = pool.filter(q => q.skill === 'Phrasal Verbs');
    if (mode === 'review') pool = pool.filter(q => (dueIds || new Set()).has(q.id));
    if (!pool.length && mode !== 'review') pool = bank.filter(q => q.level <= maxLevel);
    return pool;
  }
  function freshRemaining(bank, state, premium, mode) {
    const seen = new Set((state && state.seenIds) || []);
    const due = dueMistakeIds(state, Date.now());
    return modePool(bank, mode || 'daily', premium, due)
      .filter(q => !seen.has(q.id) && (mode === 'review' || !due.has(q.id))).length;
  }
  function selectPlacementQuestion(bank, state, opts) {
    const { level = PLACEMENT_START_LEVEL, excludeIds = [], seed = Date.now() % 100000, answers = [] } = opts || {};
    const rand = seededRand(seed);
    const seen = new Set((state && state.seenIds) || []);
    const order = seenOrderMap(state);
    const excluded = new Set(excludeIds);
    const skillCount = {};
    (answers || []).forEach(a => { skillCount[a.skill] = (skillCount[a.skill] || 0) + 1; });
    // Least-covered skill group first (rotate ties by question number).
    const groupCount = PLACEMENT_SKILL_GROUPS.map(g =>
      g.reduce((sum, sk) => sum + (skillCount[sk] || 0), 0));
    const minGroup = Math.min.apply(null, groupCount);
    const targetSkills = new Set();
    PLACEMENT_SKILL_GROUPS.forEach((g, i) => { if (groupCount[i] === minGroup) g.forEach(sk => targetSkills.add(sk)); });
    const usable = bank.filter(q => q.type !== 'build' && !excluded.has(q.id) && (skillCount[q.skill] || 0) < 4);
    const tiers = [
      q => q.level === level && targetSkills.has(q.skill),
      q => q.level === level,
      q => Math.abs(q.level - level) <= 1 && targetSkills.has(q.skill),
      q => Math.abs(q.level - level) <= 1,
      () => true
    ];
    for (const tier of tiers) {
      const candidates = usable.filter(tier);
      if (!candidates.length) continue;
      // Placement-grade (close distractors) first, then unseen, then any.
      const pools = [
        candidates.filter(q => q.placement && !seen.has(q.id)),
        candidates.filter(q => !seen.has(q.id)),
        candidates.filter(q => q.placement),
        candidates
      ];
      for (const pool of pools) {
        if (!pool.length) continue;
        if (pool.every(q => seen.has(q.id))) {
          return pool.map(q => ({ q, o: order.get(q.id) ?? -1, r: rand() }))
            .sort((a, b) => (a.o - b.o) || (a.r - b.r))[0].q;
        }
        return pool[Math.floor(rand() * pool.length)];
      }
    }
    return null;
  }
  function selectSession(bank, state, opts) {
    const { count = 10, mode = 'daily', seed = Date.now() % 100000, now = Date.now() } = opts || {};
    const premium = opts && opts.premium !== undefined ? opts.premium : state.premium;
    const maxLevel = premium ? 10 : FREE_LEVEL_CAP;
    if (mode === 'checkpoint') {
      return selectCheckpointWithMeta(bank, state, checkpointTargetLevel(Object.assign({}, state, { premium })), seed);
    }
    const rand = seededRand(seed);
    const ratings = state.skillRatings || {};
    const seen = new Set(state.seenIds || []);
    const order = seenOrderMap(state);
    const dueIds = dueMistakeIds(state, now);
    const pool = modePool(bank, mode, premium, dueIds);
    const score = q => {
      const skillTarget = Math.min(maxLevel, ratingToLevel(ratings[q.skill] || state.rating || 490));
      let s = 100 - Math.abs(q.level - skillTarget) * 18; // near ability
      const skillAcc = state.stats && state.stats.bySkill && state.stats.bySkill[q.skill];
      if (skillAcc && skillAcc.seen >= 5) s += (1 - skillAcc.correct / skillAcc.seen) * 30; // weak skills
      if (mode === 'weak' && skillAcc) s += (1 - (skillAcc.correct / Math.max(1, skillAcc.seen))) * 60;
      // Main selling point: HK mistake rectification + phrasal verbs feature in mixed quests.
      if ((mode === 'daily' || mode === 'quick' || mode === 'weak') && (q.skill === 'HK Mistake Fixer' || q.skill === 'Phrasal Verbs')) s += 12;
      s += rand() * 22; // variety
      return { q, s, diff: q.level - skillTarget };
    };
    if (mode === 'review') {
      // Repeats on purpose: due mistakes only, labelled as review in the UI.
      const picked = pool.map(score).sort((a, b) => b.s - a.s).slice(0, count).map(x => x.q);
      return { questions: picked, freshCount: 0, recycledCount: picked.length,
        recycledIds: picked.map(q => q.id), unseenInPool: 0, poolSize: pool.length,
        exhausted: false, review: true };
    }
    // Normal modes: fresh (unseen, not due-for-review) questions ONLY.
    const freshPool = pool.filter(q => !seen.has(q.id) && !dueIds.has(q.id));
    const scored = freshPool.map(score).sort((a, b) => b.s - a.s);
    const quota = adaptiveMix(count);
    const picked = [], pickedIds = new Set(), skillCount = {};
    const remaining = { at: quota.at, stretch: quota.stretch, below: quota.below };
    const bucketOf = x => x.diff >= 1 ? 'stretch' : x.diff <= -1 ? 'below' : 'at';
    function tryPick(x, respectSkillCap) {
      if (picked.length >= count || pickedIds.has(x.q.id)) return false;
      if (respectSkillCap && mode === 'daily' && (skillCount[x.q.skill] || 0) >= 3) return false;
      picked.push(x); pickedIds.add(x.q.id);
      skillCount[x.q.skill] = (skillCount[x.q.skill] || 0) + 1;
      const b = bucketOf(x); if (remaining[b] > 0) remaining[b]--;
      return true;
    }
    // Fill each difficulty bucket to quota from fresh questions: stretch, at-level, below.
    for (const bucket of ['stretch', 'at', 'below']) {
      for (const x of scored) { if (remaining[bucket] <= 0 || picked.length >= count) break; if (bucketOf(x) === bucket) tryPick(x, true); }
    }
    // Fill any shortfall (e.g. free L3 stretch capped, L1 has no below) with best fresh
    // remaining, preferring nearest-to-level, hardest first.
    const fillOrder = scored.slice().sort((a, b) => (Math.abs(a.diff) - Math.abs(b.diff)) || (b.q.level - a.q.level) || (b.s - a.s));
    for (const x of fillOrder) { if (picked.length >= count) break; tryPick(x, true); }
    for (const x of fillOrder) { if (picked.length >= count) break; tryPick(x, false); }
    const freshCount = picked.length;
    // Pool exhaustion: only now recycle, least-recently-seen first (never due mistakes —
    // those stay in Premium Mistake Review; a short session beats a silent repeat).
    let recycledIds = [];
    if (picked.length < count) {
      const recycled = pool.filter(q => seen.has(q.id) && !dueIds.has(q.id) && !pickedIds.has(q.id))
        .map(q => Object.assign(score(q), { o: order.get(q.id) ?? 0 }))
        .sort((a, b) => a.o - b.o);
      for (const bucket of ['stretch', 'at', 'below']) {
        for (const x of recycled) { if (remaining[bucket] <= 0 || picked.length >= count) break; if (bucketOf(x) === bucket && tryPick(x, false)) recycledIds.push(x.q.id); }
      }
      for (const x of recycled) { if (picked.length >= count) break; if (tryPick(x, false)) recycledIds.push(x.q.id); }
    }
    // Daily Quest is free, so it must visibly mix question types: one each of
    // Vocabulary, Grammar, HK Mistake Fixer, Phrasal Verbs, Listening and
    // Business when fresh questions are available. Swaps prefer the same
    // question level, so the adaptive difficulty mix stays intact.
    if (mode === 'daily' && count >= 6) {
      const swapIn = (isCandidate, canSwapOut) => {
        const skillCounts = {};
        picked.forEach(x => { skillCounts[x.q.skill] = (skillCounts[x.q.skill] || 0) + 1; });
        let best = null;
        for (const cand of scored) {
          if (pickedIds.has(cand.q.id) || !isCandidate(cand.q)) continue;
          for (let i = 0; i < picked.length; i++) {
            if (!canSwapOut(picked[i].q, skillCounts)) continue;
            const penalty = Math.abs(cand.q.level - picked[i].q.level) * 1000
              + Math.abs(cand.diff - picked[i].diff) * 100 - cand.s + picked[i].s;
            if (!best || penalty < best.penalty) best = { cand, swapIdx: i, penalty };
          }
        }
        if (!best) return false;
        const swappedOut = picked[best.swapIdx].q;
        pickedIds.delete(swappedOut.id);
        picked[best.swapIdx] = best.cand; pickedIds.add(best.cand.q.id);
        if (recycledIds.includes(swappedOut.id)) recycledIds = recycledIds.filter(id => id !== swappedOut.id);
        return true;
      };
      for (const skill of DAILY_MIX_SKILLS) {
        if (picked.some(x => x.q.skill === skill)) continue;
        swapIn(q => q.skill === skill,
          (q, counts) => !DAILY_MIX_SKILLS.includes(q.skill) || counts[q.skill] > 1);
      }
      // Keep the original taste promise too: at least 2 HK/phrasal in total.
      const isTaste = q => q.skill === 'HK Mistake Fixer' || q.skill === 'Phrasal Verbs';
      if (picked.filter(x => isTaste(x.q)).length < 2)
        swapIn(isTaste, (q, counts) => !isTaste(q) &&
          !(DAILY_MIX_SKILLS.includes(q.skill) && counts[q.skill] <= 1));
    }
    // Ramp: warm-up below/at first, stretch questions last — the quest gets harder.
    picked.sort((a, b) => (a.q.level - b.q.level) || (b.s - a.s));
    return { questions: picked.map(x => x.q), freshCount: picked.length - recycledIds.length, recycledCount: recycledIds.length,
      recycledIds, unseenInPool: freshPool.length, poolSize: pool.length,
      exhausted: freshPool.length < count };
  }
  function selectQuestions(bank, state, opts) { return selectSession(bank, state, opts).questions; }

  // SRS for mistakes
  const SRS_DAYS = [0, 1, 3, 7]; // stage 0 same-session, then 1/3/7 days
  function srsOnWrong(mistake, now) {
    const m = Object.assign({}, mistake || {});
    m.stage = 0; m.retired = false; m.lapses = (m.lapses || 0) + 1; m.consecutiveCorrect = 0;
    m.due = now; m.lastWrong = now;
    return m;
  }
  function srsOnCorrect(mistake, now) {
    const m = Object.assign({}, mistake || {});
    m.consecutiveCorrect = (m.consecutiveCorrect || 0) + 1;
    if (m.consecutiveCorrect >= 2 && (m.stage || 0) >= 2) { m.retired = true; m.due = Infinity; return m; }
    m.stage = Math.min(SRS_DAYS.length - 1, (m.stage || 0) + 1);
    m.due = now + SRS_DAYS[m.stage] * 86400000;
    if (m.consecutiveCorrect >= 2 && m.stage >= SRS_DAYS.length - 1) { /* needs one more spaced success */ }
    return m;
  }
  // Simpler retirement rule used by app/tests: 2 consecutive correct while in review retires after stage>=1
  function srsReviewResult(mistake, correct, now) {
    if (!correct) return srsOnWrong(mistake, now);
    const m = Object.assign({}, mistake || {});
    m.consecutiveCorrect = (m.consecutiveCorrect || 0) + 1;
    if (m.consecutiveCorrect >= 2) { m.retired = true; m.due = Infinity; m.stage = SRS_DAYS.length - 1; return m; }
    m.stage = Math.min(SRS_DAYS.length - 1, (m.stage || 0) + 1);
    m.due = now + SRS_DAYS[m.stage] * 86400000;
    m.retired = false;
    return m;
  }

  function streakUpdate(lastDayStr, todayStr, currentStreak) {
    if (!lastDayStr) return 1;
    if (lastDayStr === todayStr) return Math.max(1, currentStreak || 1);
    const last = new Date(lastDayStr + 'T00:00:00Z').getTime();
    const today = new Date(todayStr + 'T00:00:00Z').getTime();
    const diffDays = Math.round((today - last) / 86400000);
    return diffDays === 1 ? (currentStreak || 0) + 1 : 1;
  }

  function weeklyTier(weeklyScore) {
    if (weeklyScore >= 1500) return { tier: 'Diamond', icon: '💎', next: null };
    if (weeklyScore >= 900) return { tier: 'Platinum', icon: '🌟', next: 1500 };
    if (weeklyScore >= 500) return { tier: 'Gold', icon: '🥇', next: 900 };
    if (weeklyScore >= 250) return { tier: 'Silver', icon: '🥈', next: 500 };
    return { tier: 'Bronze', icon: '🥉', next: 250 };
  }
  function percentileBand(score) {
    // Honest estimate bands, not real competitors
    if (score >= 9800) return 'Top 2% band (estimate)';
    if (score >= 6800) return 'Top 8% band (estimate)';
    if (score >= 4500) return 'Top 18% band (estimate)';
    if (score >= 2800) return 'Top 32% band (estimate)';
    if (score >= 1600) return 'Top 48% band (estimate)';
    if (score >= 800) return 'Top 65% band (estimate)';
    return 'Building foundations band (estimate)';
  }

  const ACHIEVEMENTS = [
    { id: 'first100', icon: '🎯', name: 'First 100', desc: 'Earn 100 lifetime points', test: s => s.score >= 100 },
    { id: 'first1000', icon: '🚀', name: 'Rocket Start', desc: 'Earn 1,000 lifetime points', test: s => s.score >= 1000 },
    { id: 'streak3', icon: '🔥', name: 'On Fire', desc: '3-day streak', test: s => (s.streak || 0) >= 3 },
    { id: 'streak7', icon: '🌋', name: 'Unstoppable', desc: '7-day streak', test: s => (s.streak || 0) >= 7 },
    { id: 'comeback', icon: '💪', name: 'Comeback Kid', desc: 'Retire 5 mistakes from your notebook', test: s => (s.retiredMistakes || 0) >= 5 },
    { id: 'grammar', icon: '🧠', name: 'Grammar Master', desc: '80%+ grammar accuracy over 30 questions', test: s => { const g = s.stats && s.stats.bySkill && s.stats.bySkill.Grammar; return g && g.seen >= 30 && g.correct / g.seen >= 0.8; } },
    { id: 'listener', icon: '👂', name: 'Sharp Ears', desc: 'Answer 30 listening questions', test: s => { const g = s.stats && s.stats.bySkill && s.stats.bySkill.Listening; return g && g.seen >= 30; } },
    { id: 'combo10', icon: '⚡', name: 'Combo x10', desc: '10 correct in a row', test: s => (s.bestCombo || 0) >= 10 },
    { id: 'level5', icon: '🛡️', name: 'Knighted', desc: 'Reach Level 5', test: s => !!s.premium && trueLevel(s).displayLevel >= 5 },
    { id: 'words100', icon: '📚', name: 'Word Collector', desc: 'Master 100 words/concepts', test: s => (s.masteredConcepts || 0) >= 100 }
  ];
  function unlockedAchievements(state) { return ACHIEVEMENTS.filter(a => { try { return a.test(state); } catch (e) { return false; } }).map(a => a.id); }


  /* ===== PM audit fixes: trial, streak freeze, weekly reset, placement blend, lessons ===== */
  const TRIAL_DAYS = 7;
  // Founder mode: device-local unlimited Premium for the owner only.
  // Stored under a separate localStorage key, never in progress state that
  // syncs/exports; state.founder exists in memory only on that device.
  const FOUNDER_KEY = 'pawLevelFounderV1';
  const FOUNDER_CODE = 'paw-ct';
  function founderActionFromSearch(search) {
    try {
      const v = new URLSearchParams(String(search || '')).get('founder');
      if (v === FOUNDER_CODE) return 'on';
      if (v === 'off') return 'off';
    } catch (e) {}
    return null;
  }
  function applyFounder(state, on) {
    const s = Object.assign({}, state || {});
    if (on) { s.founder = true; s.premium = true; }
    else { delete s.founder; s.premium = !!(s.premiumPaid || (s.trialEndsAt && s.trialEndsAt > Date.now())); }
    return s;
  }
  // Copy safe to persist/sync/export: founder removed, Premium recomputed
  // from paid/trial only so founder never grants Premium elsewhere.
  function stripFounder(state, now) {
    const s = Object.assign({}, state || {});
    if (s.founder) s.premium = !!(s.premiumPaid || (s.trialEndsAt && s.trialEndsAt > (now || Date.now())));
    delete s.founder;
    return s;
  }
  function trialStatus(state, now) {
    const t = now || Date.now();
    if (state && state.founder) return { active: true, founder: true, daysLeft: null };
    if (state && state.premiumPaid) return { active: true, paid: true, daysLeft: null };
    const end = state && state.trialEndsAt;
    if (end && t < end) return { active: true, trial: true, daysLeft: Math.ceil((end - t) / 86400000) };
    return { active: false, trial: false, used: !!(state && state.trialUsed), daysLeft: 0 };
  }
  function startTrial(state, now) {
    const s = Object.assign({}, state || {});
    if (s.founder) return { state: s, started: false, reason: 'founder-active' };
    if (s.trialUsed) return { state: s, started: false, reason: 'trial-already-used' };
    s.trialUsed = true; s.trialEndsAt = Math.max(s.trialEndsAt || 0, (now || Date.now()) + TRIAL_DAYS * 86400000); s.premium = true;
    return { state: s, started: true, endsAt: s.trialEndsAt };
  }
  function expireTrial(state, now) {
    const s = Object.assign({}, state || {});
    if (s.founder) { s.premium = true; return { state: s, expired: false }; }
    if (!s.premiumPaid && s.trialEndsAt && (now || Date.now()) >= s.trialEndsAt) { s.premium = false; return { state: s, expired: true }; }
    return { state: s, expired: false };
  }
  function isPremiumActive(state, now) { return trialStatus(state, now).active; }
  // One missed day does not kill a streak if a freeze is banked (earn 1 per 7-day streak, max 2).
  function streakWithFreeze(lastDayStr, todayStr, currentStreak, freezes) {
    if (!lastDayStr) return { streak: 1, freezes: freezes || 0, usedFreeze: false };
    if (lastDayStr === todayStr) return { streak: Math.max(1, currentStreak || 1), freezes: freezes || 0, usedFreeze: false };
    const diff = Math.round((new Date(todayStr + 'T00:00:00Z') - new Date(lastDayStr + 'T00:00:00Z')) / 86400000);
    if (diff === 1) { const st = (currentStreak || 0) + 1; return { streak: st, freezes: Math.min(2, (freezes || 0) + (st % 7 === 0 ? 1 : 0)), usedFreeze: false }; }
    if (diff === 2 && (freezes || 0) > 0) return { streak: (currentStreak || 0) + 1, freezes: freezes - 1, usedFreeze: true };
    return { streak: 1, freezes: freezes || 0, usedFreeze: false };
  }
  function weekKey(dateStr) { const d = new Date(dateStr + 'T00:00:00Z'); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); }
  function weeklyReset(state, todayStr) {
    const s = Object.assign({}, state || {}); const wk = weekKey(todayStr);
    if (s.weekStart !== wk) { s.lastWeekScore = s.weeklyScore || 0; s.weeklyScore = 0; s.weekStart = wk; return { state: s, reset: true }; }
    return { state: s, reset: false };
  }
  // Deprecated: placement is only an English estimate now. It never changes
  // game rating, for new or established users.
  function blendPlacement(currentRating, ratedCount, placementRating) {
    return clampRating(currentRating || GAME_START_RATING);
  }
  function unseenRemaining(bank, state, premium) {
    const seen = new Set((state && state.seenIds) || []);
    const maxLevel = premium ? 10 : FREE_LEVEL_CAP;
    return bank.filter(q => q.level <= maxLevel && !seen.has(q.id)).length;
  }
  const LESSONS = {
    hkfixer: { title: '🔧 30-second lesson: 3 HK traps', lines: ['discuss about ❌ → discuss ✅ (discuss already means talk about)', 'open the light ❌ → turn on the light ✅', 'I very like it ❌ → I like it very much ✅'], tip: 'Cantonese word order sneaks into English. Paw will catch it kindly.' },
    phrasal: { title: '🚀 30-second lesson: phrasal verbs natives use', lines: ['put off = postpone · “Don’t put off the meeting.”', 'follow up = check again later · “I’ll follow up tomorrow.”', 'come up with = invent an idea · “She came up with a plan.”'], tip: 'Verb + small word = new meaning. Learn them inside a sentence, not alone.' },
    business: { title: '💼 30-second lesson: polite workplace English', lines: ['“Could you send me the file?” beats “Send me the file.”', '“I’ll get back to you by Friday.” = I will reply by Friday.', '“Just following up on…” is the polite nudge.'], tip: 'Polite + clear + a deadline. That is professional English.' }
  };
  function lessonFor(mode) { return LESSONS[mode] || null; }

  /* ===== Listening speed scales with level ===== */
  function listeningRate(level) { const l = Math.max(1, Math.min(10, level || 1)); return l <= 2 ? 0.85 : l <= 4 ? 0.95 : l <= 6 ? 1.05 : l <= 8 ? 1.15 : 1.25; }
  function listeningSlowRate(level) { return Math.max(0.6, Math.round((listeningRate(level) - 0.25) * 100) / 100); }
  function listeningRateLabel(level) { const r = listeningRate(level); const word = r <= 0.85 ? 'slow & clear' : r <= 0.95 ? 'gentle pace' : r <= 1.05 ? 'natural pace' : r <= 1.15 ? 'fast native' : 'very fast'; return '🎧 ' + r.toFixed(2) + '× ' + word; }
  /* Listening replay rule: first listen free + exactly ONE free replay
     (normal or slow counts as that replay). Every further replay before
     answering costs 5 Paw Points immediately AND discounts the grant if
     correct: 1 extra replay = 50% of points + rating gain, 2 = 25%,
     3+ = 10% (minimum +1 pt). Rating loss if wrong still applies in
     full. After answering, replaying for learning is free review. */
  const FREE_LISTENING_PLAYS = 2; // first listen + 1 free replay
  const EXTRA_REPLAY_COST = 5;
  // Cost of the NEXT play, given how many plays already happened.
  // Sequence for plays 1,2,3,4...: 0, 0, -5, -5...
  function replayCost(playsBefore, answered) {
    if (answered) return 0;
    return (playsBefore || 0) < FREE_LISTENING_PLAYS ? 0 : -EXTRA_REPLAY_COST;
  }
  function extraReplaysUsed(totalPlays) { return Math.max(0, (totalPlays || 0) - FREE_LISTENING_PLAYS); }
  function replayDiscountFactor(extraReplays) {
    const n = extraReplays || 0;
    return n <= 0 ? 1 : n === 1 ? 0.5 : n === 2 ? 0.25 : 0.1;
  }
  function discountedPoints(normalPoints, extraReplays) {
    if (!normalPoints || normalPoints <= 0) return normalPoints || 0;
    return Math.max(1, Math.round(normalPoints * replayDiscountFactor(extraReplays)));
  }
  function listeningRatingFactor(totalPlays) { return replayDiscountFactor(extraReplaysUsed(totalPlays)); }
  function listeningRatingEligible(totalPlays) { return listeningRatingFactor(totalPlays) > 0; }
  function listeningReplayInfo(playsBefore, answered) {
    const plays = playsBefore || 0;
    return { playsBefore: plays, cost: replayCost(plays, answered),
      isFirstListen: plays === 0 && !answered,
      freeReplayLeft: plays === 1 && !answered,
      extraReplay: !answered && plays >= FREE_LISTENING_PLAYS,
      discountFactorAfter: listeningRatingFactor(plays + 1),
      ratingGainEligibleAfter: listeningRatingEligible(plays + 1) };
  }
  function listeningReplayLabels(playsBefore, answered, level) {
    const plays = playsBefore || 0, slow = listeningSlowRate(level).toFixed(2);
    const rule = '🎧 First listen + 1 free replay. Extra replays −5 pts and correct-answer score is discounted (50% / 25% / 10%).';
    if (answered) return { play: '🔁 Listen again (free review)',
      slow: '🐢 Slow listen again (' + slow + '×) (free review)',
      rule: '🎧 Free review — listen again as much as you like, no deduction.' };
    if (plays === 0) return { play: '🔊 Play — first listen free',
      slow: '🐢 Slow (' + slow + '×) — first listen free', rule };
    if (plays === 1) return { play: '🔁 Replay — 1 free left',
      slow: '🐢 Slow replay (' + slow + '×) — 1 free left',
      rule: rule + ' Plays used: 1' };
    const nextExtra = extraReplaysUsed(plays + 1);
    const pct = Math.round(replayDiscountFactor(nextExtra) * 100);
    return { play: '🔁 Replay (−5 pts, score ' + pct + '%)',
      slow: '🐢 Slow replay (' + slow + '×) (−5 pts, score ' + pct + '%)',
      rule: rule + ' Plays used: ' + plays + ' · correct answer now grants ' +
        Math.round(listeningRatingFactor(plays) * 100) + '% points + rating' };
  }

  /* ===== Free vs Premium (simple rule) =====
     Free: Level check + Daily Quest only.
     Premium: everything else, including unlimited Accent Training
     (choose UK or US, accuracy %, relisten and retry).
     Trial counts as Premium. The Level-up test is not a mode. */
  const FREE_MODES = ['placement', 'daily'];
  const PREMIUM_MODES = ['review', 'quick', 'weak', 'hkfixer', 'phrasal', 'business',
    'listening', 'speaking', 'dailychallenge', 'checkpoint'];
  function modeAccess(mode, state, now) {
    const premium = isPremiumActive(state || {}, now) || !!((state && state.premium) && !(state && state.trialEndsAt));
    if (FREE_MODES.includes(mode)) return { mode, free: true, locked: false, premium };
    if (mode === 'speaking') return { mode, free: false, locked: !premium, premium,
      reason: 'Premium: Accent Training (UK or US, accuracy + retry)' };
    if (mode === 'checkpoint') {
      const target = checkpointTargetLevel(state || {});
      return { mode, free: false, locked: !premium, premium, checkpointTarget: target,
        reason: 'Premium: Level-up test' };
    }
    return { mode, free: false, locked: !premium, premium, reason: 'Premium mode' };
  }
  function isModeLocked(mode, state, now) { return modeAccess(mode, state, now).locked; }

  /* ===== Daily Quest countdown + time bonus ===== */
  const DAILY_QUEST_SECONDS = 300; // 5:00 for 10 questions
  function dailyTimeBonus(secondsLeft) {
    const left = Math.max(0, Math.floor(secondsLeft || 0));
    return left >= 120 ? 30 : left >= 60 ? 20 : left > 0 ? 10 : 0;
  }
  function formatCountdown(secondsLeft) {
    const left = Math.max(0, Math.ceil(secondsLeft || 0));
    return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }
  // Bonus only on the first Daily Quest finished each day (slow finish still
  // uses it up, so replaying cannot farm the bonus).
  function completeDailyQuestTimer(state, dateStr, secondsLeft) {
    const s = Object.assign({}, state || {});
    if (s.dailyQuestBonusDate === dateStr)
      return { state: s, bonus: 0, alreadyDone: true, secondsLeft: Math.max(0, secondsLeft || 0) };
    const bonus = dailyTimeBonus(secondsLeft);
    s.dailyQuestBonusDate = dateStr;
    s.lastDailyTimeBonus = bonus;
    s.score = (s.score || 0) + bonus;
    s.weeklyScore = (s.weeklyScore || 0) + bonus;
    return { state: s, bonus, alreadyDone: false, secondsLeft: Math.max(0, secondsLeft || 0) };
  }

  /* ===== Pricing / conversion ===== */
  const PRICING = { monthly: 58, annual: 398, currency: 'HK$' };
  function annualMonthly() { return Math.round(PRICING.annual / 12); } // HK$33/mo
  function annualSavingPct() { return Math.round((1 - PRICING.annual / (PRICING.monthly * 12)) * 100); } // 43%
  function trialOfferEligible(state, moment) {
    const moments = ['placement', 'first-quest', 'checkpoint-pass', 'free-summit'];
    return moments.includes(moment) && !(state && state.trialUsed) && !(state && state.premiumPaid) && !trialStatus(state || {}, Date.now()).active;
  }
  function firstQuestReward(state) { return (state && (state.questsCompleted || 0) > 0) ? 0 : 50; }

  /* ===== Personalised plan + goal paths ===== */
  const GOAL_PATHS = {
    'Workplace': { focus: ['Business', 'HK Mistake Fixer', 'Phrasal Verbs'], weekly: 'Mon Business emails · Wed HK traps · Fri phrasal verbs for meetings' },
    'Daily life': { focus: ['Conversation', 'Phrasal Verbs', 'Listening'], weekly: 'Mon conversation · Wed listening at your level speed · Fri phrasal verbs for daily life' },
    'Exam': { focus: ['Grammar', 'Reading', 'Vocabulary'], weekly: 'Mon grammar accuracy · Wed reading detail · Fri Level-up test when ready' },
    'Travel': { focus: ['Conversation', 'Listening', 'Vocabulary'], weekly: 'Mon travel conversation · Wed listening announcements · Fri useful vocabulary' }
  };
  function goalPath(goal) { return GOAL_PATHS[goal] || { focus: ['HK Mistake Fixer', 'Phrasal Verbs', 'Listening'], weekly: 'Mon HK traps · Wed phrasal verbs · Fri listening' }; }
  function weakestSkill(state) {
    const ratings = (state && state.skillRatings) || {}, bySkill = (state && state.ratedBySkill) || {};
    let weakest = null;
    for (const sk of CORE_SKILLS) { if (ratings[sk] === undefined) continue;
      if (!weakest || ratings[sk] < weakest.rating) weakest = { skill: sk, rating: ratings[sk], level: levelForRating(ratings[sk]), rated: bySkill[sk] || 0 }; }
    if (weakest) return weakest;
    const stats = (state && state.stats && state.stats.bySkill) || {};
    for (const sk of CORE_SKILLS) { const st = stats[sk]; if (!st || st.seen < 3) continue;
      const acc = st.correct / st.seen; if (!weakest || acc < weakest.acc) weakest = { skill: sk, acc, rating: null, level: null, rated: 0 }; }
    return weakest || { skill: 'HK Mistake Fixer', rating: null, level: null, rated: 0 };
  }
  function personalisedPlan(state) {
    const goal = (state && state.goal) || 'Workplace'; const path = goalPath(goal); const weak = weakestSkill(state || {});
    const tl = trueLevel(state || {});
    const premium = isPremiumActive(state || {}) || !!((state && state.premium) && !(state && state.trialEndsAt));
    const days = premium ? [
      'Day 1: Daily Quest (10 fresh) + review any due mistakes',
      'Day 2: ' + path.focus[0] + ' quest — your ' + goal.toLowerCase() + ' focus',
      'Day 3: Weak-spot training on ' + weak.skill + (weak.level ? ' (your weakest, L' + weak.level + ')' : ''),
      'Day 4: Listening Sprint at ' + listeningRate(tl.level).toFixed(2) + '× — speed rises with your level',
      'Day 5: ' + path.focus[1] + ' quest + Mistake Review',
      'Day 6: ' + path.focus[2] + ' quest, stretch questions +1 level',
      'Day 7: Level-up test when ready + share your result with a friend'
    ] : [
      'Day 1: Daily Quest — mixed question types',
      'Day 2: Daily Quest — beat the 5:00 timer for a bonus',
      'Day 3: Daily Quest — vocab, grammar, listening, business',
      'Day 4: Daily Quest — HK mistakes + phrasal verbs inside',
      'Day 5: Daily Quest — climb to the next island',
      'Day 6: Daily Quest — beat your time bonus',
      'Day 7: Daily Quest + share your result with a friend'
    ];
    return { goal, focus: path.focus, weekly: path.weekly, weakest: weak, level: tl.level, days };
  }

  /* ===== Growth: challenge links + referral ===== */
  function buildChallengeParams(level, score) { return 'challenge=1&lvl=' + Math.max(1, Math.min(10, level || 1)) + '&score=' + Math.max(0, Math.round(score || 0)); }
  function parseChallenge(search) {
    const p = new URLSearchParams(String(search || '').replace(/^\?/, ''));
    if (p.get('challenge') !== '1') return null;
    const lvl = Math.max(1, Math.min(10, parseInt(p.get('lvl') || '1', 10) || 1));
    const score = Math.max(0, parseInt(p.get('score') || '0', 10) || 0);
    return { level: lvl, score, ref: p.get('ref') || null };
  }
  const REFERRAL_BONUS_DAYS = 3;
  function applyReferralBonus(state, ref, now) {
    const s = Object.assign({}, state || {}); const t = now || Date.now();
    if (!ref || s.referralUsed) return { state: s, applied: false };
    s.referralUsed = true; s.premium = true;
    const base = Math.max(t, s.trialEndsAt || 0);
    s.trialEndsAt = base + REFERRAL_BONUS_DAYS * 86400000;
    return { state: s, applied: true, days: REFERRAL_BONUS_DAYS, endsAt: s.trialEndsAt };
  }

  /* ===== Retention: daily challenge, winback, weekly goal ===== */
  function dailyChallengeSeed(dateStr) { let h = 2166136261; const s = 'pawlevel-' + dateStr; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function dailyChallenge(bank, dateStr, count) {
    // Same 5 questions for everyone on a date (free levels, so nobody is paywalled out of the shared challenge).
    const pool = bank.filter(q => q.level <= FREE_LEVEL_CAP && q.type !== 'build');
    const rand = seededRand(dailyChallengeSeed(dateStr));
    const shuffled = pool.map(q => ({ q, r: rand() })).sort((a, b) => a.r - b.r).map(x => x.q);
    const picked = [], skills = {};
    for (const q of shuffled) { if (picked.length >= (count || 5)) break; if ((skills[q.skill] || 0) >= 2) continue; picked.push(q); skills[q.skill] = (skills[q.skill] || 0) + 1; }
    return picked;
  }
  const DAILY_CHALLENGE_BONUS = 50;
  function completeDailyChallenge(state, dateStr) {
    const s = Object.assign({}, state || {});
    if (s.dailyChallengeDone === dateStr) return { state: s, bonus: 0, alreadyDone: true };
    s.dailyChallengeDone = dateStr; s.score = (s.score || 0) + DAILY_CHALLENGE_BONUS; s.weeklyScore = (s.weeklyScore || 0) + DAILY_CHALLENGE_BONUS;
    return { state: s, bonus: DAILY_CHALLENGE_BONUS, alreadyDone: false };
  }
  function winbackInfo(lastDayStr, todayStr) {
    if (!lastDayStr || !todayStr) return { away: 0, show: false };
    const away = Math.round((new Date(todayStr + 'T00:00:00Z') - new Date(lastDayStr + 'T00:00:00Z')) / 86400000);
    return { away, show: away >= 3 };
  }
  function weeklyGoalProgress(weeklyScore, goal) { const g = goal || 500; return { goal: g, score: weeklyScore || 0, pct: Math.min(100, Math.round((weeklyScore || 0) / g * 100)), remaining: Math.max(0, g - (weeklyScore || 0)) }; }

  /* ===== Feedback / waitlist validation (shared front-end + worker-ready) ===== */
  const EXIT_SURVEY_OPTIONS = ['Price too high', 'Need speaking practice', 'Need accounts / sync', 'Free level is enough', 'Questions too easy', 'Questions too hard', 'Just browsing'];
  function validateWaitlist(email, level) {
    const e = String(email || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) || e.length > 254) return { ok: false, error: 'invalid_email' };
    return { ok: true, payload: { type: 'waitlist', email: e.toLowerCase(), level: String(level || '').slice(0, 60) } };
  }
  function validateFeedback(text, rating) {
    const t = String(text || '').trim();
    if (t.length < 3) return { ok: false, error: 'too_short' };
    return { ok: true, payload: { type: 'feedback', text: t.slice(0, 2000), rating: Math.max(0, Math.min(5, parseInt(rating || 0, 10) || 0)) } };
  }

  /* ===== Speaking shadowing (beta, no rating credit) ===== */
  function shadowingScore(target, transcript) {
    const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
    const t = norm(target), heard = norm(transcript);
    if (!t.length) return { pct: 0, matched: 0, total: 0, missing: [] };
    const bag = {}; heard.forEach(w => { bag[w] = (bag[w] || 0) + 1; });
    let matched = 0; const missing = [];
    t.forEach(w => { if (bag[w] > 0) { bag[w]--; matched++; } else missing.push(w); });
    return { pct: Math.round(matched / t.length * 100), matched, total: t.length, missing };
  }
  const SHADOW_SENTENCES = {
    1: 'I would like a cup of tea, please.', 2: 'Could you tell me the way to the station?',
    3: 'We need to book the tickets in advance.', 4: 'The meeting has been moved to Friday afternoon.',
    5: 'I will follow up with the client tomorrow morning.', 6: 'Despite the rain, the outdoor concert continued as planned.',
    7: 'She came up with a practical solution to the problem.', 8: 'The figures suggest a gradual recovery in the market.',
    9: 'His remarks were deliberately ambiguous, which confused everyone.', 10: 'Originality lies in recombining influences with clear intent.'
  };
  function shadowSentence(level) { return SHADOW_SENTENCES[Math.max(1, Math.min(10, level || 1))]; }

  /* ===== Accent Training (UK / US, Premium, no game-level rating) =====
     Two separate scores after recording:
     1) Pronunciation accuracy = clear sounds/words (th, v/w, final sounds…).
     2) UK/US accent match = ONLY accent-marker words (rhotic r, bath vowel,
        t-flap, vowel/stress variants) with usable heard-variant evidence.
     Browser recognition hears words, not true accent phonemes, and may
     normalise spelling to the chosen locale — both are guides, not exams.
     Points only: +5 when pronunciation first reaches 75%+ on a day (max 25/day). */
  const ACCENT_MASTERY_PRONUNCIATION = 85;
  const ACCENT_MASTERY_MATCH = 75;
  const ACCENT_MASTERY_FOCUS = ACCENT_MASTERY_PRONUNCIATION; // legacy alias
  const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
  const ACCENTS = {
    uk: { id: 'uk', label: 'UK accent', badge: 'UK', lang: 'en-GB',
      blurb: 'British sounds: car sounds like “cah” — no hard r at the end.' },
    us: { id: 'us', label: 'US accent', badge: 'US', lang: 'en-US',
      blurb: 'American sounds: car — hear the r at the end.' }
  };
  const ACCENT_FOCUS = {
    r: { label: 'r sound', uk: 'UK: no r at the end. “car” sounds like “cah”, “four” like “faw”.',
      us: 'US: hear the r at the end. “car” and “four” finish with r.', zh: '字尾 r：英式唔讀， 美式要讀出嚟。' },
    bath: { label: 'a sound (bath / dance)', uk: 'UK: “bath”, “dance”, “can’t” use a long “ah” sound.',
      us: 'US: “bath”, “dance”, “can’t” use a short “a” sound, like “cat”.', zh: 'bath / dance 個 a：英式長 ah，美式短 a。' },
    t: { label: 't sound', uk: 'UK: say a clear t. “water” = “waw-ter”, “better” = “bet-ter”.',
      us: 'US: t in the middle is soft and fast. “water” sounds like “wah-der”.', zh: '中間嘅 t：英式清楚，美式變軟好似 d。' },
    th: { label: 'th sound', uk: 'Put your tongue between your teeth: “think”, “three”, “thanks”. Not “sink”.',
      us: 'Put your tongue between your teeth: “think”, “three”, “thanks”. Not “sink”.', zh: 'th：脷尖放喺牙齒中間，唔好讀成 s 或 f。' },
    vw: { label: 'v / w sounds', uk: 'v = top teeth on bottom lip (“very”). w = round lips (“we”). They are different.',
      us: 'v = top teeth on bottom lip (“very”). w = round lips (“we”). They are different.', zh: 'v 要咬下唇，w 要圓嘴，唔好撈亂。' },
    final: { label: 'final sounds', uk: 'Finish every word. Say the last sound: “good”, “bag”, “worked”, “next”.',
      us: 'Finish every word. Say the last sound: “good”, “bag”, “worked”, “next”.', zh: '字尾音要讀完，唔好吞咗 d / g / t。' },
    lr: { label: 'l / r sounds', uk: 'l = tongue touches top (“light”). r = tongue does not touch (“right”).',
      us: 'l = tongue touches top (“light”). r = tongue pulls back (“right”).', zh: 'l 脷尖掂上面，r 脷唔掂，慢慢分。' },
    stress: { label: 'word stress', uk: 'Say the strong part louder: “PHO-to”, “im-POR-tant”, “de-VEL-op”.',
      us: 'Say the strong part louder: “PHO-to”, “im-POR-tant”, “de-VEL-op”.', zh: '重音要大聲啲，其他音輕啲。' },
    vowel: { label: 'long / short vowels', uk: 'Long: “sheep”, “leave”. Short: “ship”, “live”. Long is not just louder.',
      us: 'Long: “sheep”, “leave”. Short: “ship”, “live”. Long is not just louder.', zh: '長元音拉長，短元音短促，sheep 同 ship 唔同。' },
    linking: { label: 'linking words', uk: 'Join words smoothly: “an_apple”, “go_out”, “far_away” — a small r can join them.',
      us: 'Join words smoothly: “an_apple”, “go_out”, “pick_it_up”.', zh: '字同字連住讀，唔好逐個字停。' }
  };

  // Coach layer: mouth position, minimal pair, home drill per focus sound.
  const ACCENT_COACH = {
    r: { sound:'r', mouth:'Lips relaxed. UK: let the word finish open, no r push. US: pull your tongue back and growl a tiny r.', mouthZh:'嘴唇放鬆。英式字尾唔好推 r；美式脷向後拉，輕輕讀出 r。', pair:['car (UK: cah)','car (US: carr)'], pairWords:['car','car'], pairAccents:['uk','us'], drill:'Say “car — cah” (UK) or “car — carr” (US) 5 times, slow then normal.' },
    bath: { sound:'a (ah vs a)', mouth:'Open your mouth wide. UK: long “ah” from the back. US: short “a”, smile a little.', mouthZh:'口張大。英式長 ah；美式短 a，嘴角拉開少少。', pair:['bath','bat'], pairWords:['bath','bat'], drill:'Say “bath — bat — bath” 5 times. Feel long ah vs short a.' },
    t: { sound:'t', mouth:'Tongue tip taps behind your top teeth. UK: clear tap. US middle t: very fast, almost d.', mouthZh:'脷尖輕掂上牙後面。英式清楚；美式中間 t 好快，近 d。', pair:['water (UK)','water (US)'], pairWords:['water','water'], pairAccents:['uk','us'], drill:'Say “water” slow with a clear t, then fast 5 times.' },
    th: { sound:'th', mouth:'Tongue tip between your teeth, blow air out. Not s, not f. Feel air on your hand.', mouthZh:'脷尖放牙齒中間，吹氣出嚟。唔係 s，唔係 f。', pair:['think','sink'], pairWords:['think','sink'], drill:'Hand in front of mouth: “think — three — thanks” 5 times. Feel the air.' },
    vw: { sound:'v / w', mouth:'v: top teeth touch bottom lip, buzz. w: round lips like blowing a candle, no teeth.', mouthZh:'v：上牙掂下唇，有震動。w：圓嘴吹蠟燭，唔掂牙。', pair:['very','berry'], pairWords:['very','berry'], drill:'Say “very — we — very — we” 5 times. Teeth for v, round lips for w.' },
    final: { sound:'final sound', mouth:'Do not swallow the end. Close the word: lips or tongue must finish the last sound.', mouthZh:'唔好吞字尾。嘴唇或脷要完成最後一個音。', pair:['bag','back'], pairWords:['bag','back'], drill:'Say “good — bag — next — worked”, exaggerate the last sound 5 times.' },
    lr: { sound:'l / r', mouth:'l: tongue tip touches the top. r: tongue does NOT touch, pull it back.', mouthZh:'l 脷尖掂上面；r 脷唔掂，向後拉。', pair:['light','right'], pairWords:['light','right'], drill:'Say “light — right — light — right” 5 times, slow.' },
    stress: { sound:'stress', mouth:'One part is LOUD and long, the rest are small and fast. Clap on the loud part.', mouthZh:'一個部分大聲拉長，其他細聲快。拍手打重音。', pair:['PHO-to','pho-TO (wrong)'], pairWords:['photo','photo'], drill:'Clap and say the sentence, clap only on the BIG words, 3 times.' },
    vowel: { sound:'long / short vowel', mouth:'Long vowel: stretch it, smile. Short vowel: quick and relaxed. Length is the difference.', mouthZh:'長元音拉長微笑；短元音短促放鬆。分別係長度。', pair:['sheep','ship'], pairWords:['sheep','ship'], drill:'Say “sheep — ship — leave — live” 5 times.' },
    linking: { sound:'linking', mouth:'Do not stop between words. Let the last sound flow into the next word.', mouthZh:'字與字之間唔好停，最後個音流入下一個字。', pair:['an apple','an. apple. (choppy)'], pairWords:['an apple','an apple'], drill:'Say the sentence in one breath, slow, 3 times. No stops.' }
  };
  Object.keys(ACCENT_FOCUS).forEach(k => Object.assign(ACCENT_FOCUS[k], ACCENT_COACH[k]));
  // Key-word sound spelling + IPA (UK / US where they differ).
  const ACCENT_WORD_INFO = {
    car:['KAH / KARR','kɑː','kɑːr'],near:['NEE-uh / NEER','nɪə','nɪr'],park:['PAHK / PARK','pɑːk','pɑːrk'],
    thank:['THANGK','θæŋk'],brother:['BRUH-thuh','ˈbrʌðə','ˈbrʌðər'],think:['THINGK','θɪŋk'],three:['THREE','θriː'],
    thousand:['THOW-zuhnd','ˈθaʊzənd'],author:['AW-thuh','ˈɔːθə','ˈɔːθər'],thanked:['THANGKT','θæŋkt'],
    neither:['NY-thuh','ˈnaɪðə','ˈniːðər'],thought:['THAWT','θɔːt'],path:['PAHTH','pɑːθ','pæθ'],through:['THROO','θruː'],
    thorough:['THUH-ruh','ˈθʌrə','ˈθɜːroʊ'],whether:['WETH-uh','ˈweðə','ˈweðər'],theory:['THEE-uh-ree','ˈθɪəri','ˈθiːəri'],
    very:['VEH-ree','ˈveri'],we:['WEE','wiː'],live:['LIV','lɪv'],weather:['WETH-uh','ˈweðə','ˈweðər'],warm:['WAWM','wɔːm','wɔːrm'],
    village:['VIL-ij','ˈvɪlɪdʒ'],villages:['VIL-ij-iz','ˈvɪlɪdʒɪz'],review:['ri-VYOO','rɪˈvjuː'],win:['WIN','wɪn'],
    travelled:['TRAV-uhld','ˈtrævəld'],valuable:['VAL-yoo-uh-buhl','ˈvæljuəbəl'],worth:['WURTH','wɜːθ','wɜːrθ'],
    every:['EV-ree','ˈevri'],voice:['VOYSS','vɔɪs'],vivid:['VIV-id','ˈvɪvɪd'],river:['RIV-uh','ˈrɪvə','ˈrɪvər'],
    valley:['VAL-ee','ˈvæli'],advance:['ad-VAHNSS','ədˈvɑːns','ədˈvæns'],saturday:['SAT-uh-day','ˈsætədeɪ','ˈsætərdeɪ'],
    danced:['DAHNST','dɑːnst','dænst'],laughed:['LAHFT','lɑːft','læft'],asked:['AH SKT','ɑːskt','æskt'],class:['KLAHSS','klɑːs','klæs'],
    staff:['STAHF','stɑːf','stæf'],dance:['DAHNSS','dɑːns','dæns'],laugh:['LAHF','lɑːf','læf'],
    water:['WAW-tuh / WAH-der','ˈwɔːtə','ˈwɔːtər'],better:['BET-uh / BED-er','ˈbetə','ˈbetər'],data:['DAY-tuh','ˈdeɪtə'],
    rather:['RAH-thuh / RATH-er','ˈrɑːðə','ˈræðər'],drive:['DRYV','draɪv'],train:['TRAYN','treɪn'],early:['UR-lee','ˈɜːli','ˈɜːrli'],
    morning:['MAW-ning','ˈmɔːnɪŋ','ˈmɔːrnɪŋ'],her:['HUH / HER','hɜː','hɜːr'],answer:['AHN-suh','ˈɑːnsə','ˈænsər'],
    argue:['AH-gyoo','ˈɑːɡjuː','ˈɑːrɡjuː'],worked:['WURKT','wɜːkt','wɜːrkt'],argued:['AH-gyood','ˈɑːɡjuːd','ˈɑːrɡjuːd'],
    northern:['NAW-thuhn','ˈnɔːðən','ˈnɔːrðərn'],harbour:['HAH-buh','ˈhɑːbə','ˈhɑːrbər'],weathered:['WETH-uhd','ˈweðəd','ˈweðərd'],
    red:['RED','red'],bag:['BAG','bæɡ'],left:['LEFT','left'],final:['FY-nuhl','ˈfaɪnəl'],version:['VUR-zhuhn','ˈvɜːʃən','ˈvɜːrʒən'],
    report:['ri-PAWT','rɪˈpɔːt','rɪˈpɔːrt'],structured:['STRUK-chuhd','ˈstrʌktʃəd','ˈstrʌktʃərd'],last:['LAHST','lɑːst','læst'],
    draft:['DRAHFT','drɑːft','dræft'],lacked:['LAKT','lækt'],light:['LYT','laɪt'],right:['RYT','raɪt'],turn:['TURN','tɜːn','tɜːrn'],
    please:['PLEEZ','pliːz'],learning:['LUR-ning','ˈlɜːnɪŋ','ˈlɜːrnɪŋ'],english:['ING-glish','ˈɪŋɡlɪʃ'],practice:['PRAK-tiss','ˈpræktɪs'],
    regular:['REG-yoo-luh','ˈreɡjələ','ˈreɡjələr'],really:['REE-uh-lee','ˈrɪəli','ˈriːəli'],literary:['LIT-uh-ruh-ree','ˈlɪtərəri','ˈlɪtəreri'],
    rhythm:['RITH-uhm','ˈrɪðəm'],relies:['ri-LYZ','rɪˈlaɪz'],meeting:['MEE-ting','ˈmiːtɪŋ'],friday:['FRY-day','ˈfraɪdeɪ'],
    afternoon:['ahf-tuh-NOON','ˌɑːftəˈnuːn','ˌæftərˈnuːn'],reading:['REE-ding','ˈriːdɪŋ'],stress:['STRESS','stres'],
    despite:['di-SPYT','dɪˈspaɪt'],outdoor:['OWT-daw','ˈaʊtdɔː','ˈaʊtdɔːr'],concert:['KON-suht','ˈkɒnsət','ˈkɑːnsərt'],
    figures:['FIG-uhz','ˈfɪɡəz','ˈfɪɡjərz'],suggest:['suh-JEST','səˈdʒest'],gradual:['GRAJ-oo-uhl','ˈɡrædʒuəl'],
    remarks:['ri-MAHKS','rɪˈmɑːks','rɪˈmɑːrks'],deliberately:['di-LIB-uh-ruht-lee','dɪˈlɪbərətli'],ambiguous:['am-BIG-yoo-uhs','æmˈbɪɡjuəs'],
    originality:['uh-rij-uh-NAL-uh-tee','əˌrɪdʒəˈnæləti'],recombining:['ree-kuhm-BY-ning','ˌriːkəmˈbaɪnɪŋ'],influences:['IN-floo-uhn-siz','ˈɪnfluənsɪz'],
    follow:['FOL-oh','ˈfɒloʊ'],up:['UP','ʌp'],pick:['PIK','pɪk'],aside:['uh-SYD','əˈsaɪd'],clear:['KLEE-uh','klɪə','klɪr'],
    good:['GOOD','ɡʊd'],next:['NEKST','nekst'],cup:['KUP','kʌp'],small:['SMAWL','smɔːl'],flat:['FLAT','flæt'],
    station:['STAY-shuhn','ˈsteɪʃən'],market:['MAH-kit','ˈmɑːkɪt','ˈmɑːrkɪt'],corner:['KAW-nuh','ˈkɔːnə','ˈkɔːrnər'],
    glass:['GLAHSS','ɡlɑːs','ɡlæs'],tickets:['TIK-its','ˈtɪkɪts'],walk:['WAWK','wɔːk'],tomorrow:['tuh-MOR-oh','təˈmɒroʊ'],
    city:['SIT-ee','ˈsɪti'],office:['OF-iss','ˈɒfɪs','ˈɔːfɪs'],time:['TYM','taɪm'],moved:['MOOVD','muːvd'],
    coffee:['KOF-ee','ˈkɒfi','ˈkɔːfi'],evening:['EEV-ning','ˈiːvnɪŋ'],people:['PEE-puhl','ˈpiːpəl'],visited:['VIZ-i-tid','ˈvɪzɪtɪd'],
    client:['KLY-uhnt','ˈklaɪənt'],expected:['ik-SPEK-tid','ɪkˈspektɪd'],lose:['LOOZ','luːz'],check:['CHEK','tʃek'],
    carefully:['KEH-fuh-lee','ˈkeəfəli','ˈkerfəli'],aloud:['uh-LOWD','əˈlaʊd'],helps:['HELPS','helps'],rain:['RAYN','reɪn'],
    continued:['kuhn-TIN-yood','kənˈtɪnjuːd'],planned:['PLAND','plænd'],readers:['REE-duhz','ˈriːdəz','ˈriːdərz'],warmly:['WAWM-lee','ˈwɔːmli','ˈwɔːrmli'],
    north:['NAWTH','nɔːθ','nɔːrθ'],answer2:['AHN-suh','ˈɑːnsə'],practical:['PRAK-ti-kuhl','ˈpræktɪkəl'],solution:['suh-LOO-shun','səˈluːʃən'],
    problem:['PROB-luhm','ˈprɒbləm','ˈprɑːbləm'],cold:['KOHLD','koʊld'],lesson:['LES-uhn','ˈlesən'],remembering:['ri-MEM-buh-ring','rɪˈmembərɪŋ'],
    thorough2:['THUH-ruh','ˈθʌrə'],well:['WEL','wel'],improves:['im-PROOVZ','ɪmˈpruːvz'],recovery:['ri-KUV-uh-ree','rɪˈkʌvəri'],
    argue2:['AH-gyoo','ˈɑːɡjuː'],forest:['FOR-ist','ˈfɒrɪst','ˈfɔːrɪst'],narrow:['NAR-oh','ˈnæroʊ'],heard:['HURD','hɜːd','hɜːrd'],
    another:['uh-NUTH-uh','əˈnʌðə','əˈnʌðər'],chance:['CHAHNSS','tʃɑːns','tʃæns'],leads:['LEEDZ','liːdz'],decisions:['di-SIZH-uhnz','dɪˈsɪʒənz'],
    culture:['KUL-chuh','ˈkʌltʃə','ˈkʌltʃər'],research:['ri-SURCH','rɪˈsɜːtʃ','rɪˈsɜːrtʃ'],strengthened:['STRENG-thuhnd','ˈstreŋθənd'],
    rewarded:['ri-WAW-did','rɪˈwɔːdɪd','rɪˈwɔːrdɪd'],traveller:['TRAV-uh-luh','ˈtrævələ','ˈtrævələr'],clarity:['KLAR-uh-tee','ˈklærəti'],
    first:['FURST','fɜːst','fɜːrst'],pause:['PAWZ','pɔːz'],release:['ri-LEESS','rɪˈliːs'],intent:['in-TENT','ɪnˈtent'],
    severe:['si-VEE-uh','sɪˈvɪə','sɪˈvɪr'],winter:['WIN-tuh','ˈwɪntə','ˈwɪntər'],holds:['HOHLDZ','hoʊldz'],matter:['MAT-uh','ˈmætə','ˈmætər'],
    advance2:['ad-VAHNSS','ədˈvɑːns'],involves:['in-VOLVZ','ɪnˈvɒlvz'],revision:['ri-VIZH-uhn','rɪˈvɪʒən'],short:['SHAWT','ʃɔːt','ʃɔːrt'],
    sharp:['SHAHP','ʃɑːp','ʃɑːrp'],broke:['BROHK','broʊk'],awkward:['AWK-wuhd','ˈɔːkwəd','ˈɔːkwərd'],silence:['SY-luhnss','ˈsaɪləns'],
    look:['LOOK','lʊk'],like:['LYK','laɪk'],tea:['TEE','tiː'],much:['MUCH','mʌtʃ'],see:['SEE','siː'],tell:['TEL','tel'],works:['WURKS','wɜːks','wɜːrks'],bank:['BANGK','bæŋk'],went:['WENT','went'],need:['NEED','niːd'],far:['FAH / FAR','fɑː','fɑːr'],left:['LEFT','left'],together:['tuh-GETH-uh','təˈɡeðə','təˈɡeðər'],put:['POOT','pʊt'],afresh:['uh-FRESH','əˈfreʃ'],book:['BOOK','bʊk'],would:['WUD','wʊd'],could:['KUD','kʊd'],should:['SHUD','ʃʊd']
  };
  const ACCENT_STOP = new Set(['the','a','an','i','we','you','he','she','it','they','is','are','was','were','to','of','in','on','at','and','or','for','with','my','your','his','her','our','their','this','that','will','would','can','could','please','me','him','them','us','be','been','has','have','had','do','does','did','than','then','so','as','by','from','into','about','after','before','again']);
  const ACCENT_FOCUS_PATTERNS = { r:/r/, bath:/(bath|dance|ask|class|laugh|chance|rather|advance|saturday|staff|last)/,
    t:/t/, th:/th/, vw:/[vw]/, final:/[bdɡgt]$|[bdgt]$/, lr:/[lr]/, stress:/.{6,}/, vowel:/(ee|ea|i)/, linking:/(ing|up|out|apple|aside|afresh)$/ };
  function accentKeyWords(sentence) {
    const words = String(sentence && sentence.text || '').toLowerCase().replace(/[^a-z' ]/g,' ').split(/\s+/).filter(w => w && !ACCENT_STOP.has(w));
    const pat = ACCENT_FOCUS_PATTERNS[sentence && sentence.focus] || /./;
    let picked = [...new Set(words.filter(w => pat.test(w)))].slice(0, 3);
    if (picked.length < 2) picked = [...new Set(picked.concat(words.slice().sort((a,b)=>b.length-a.length)))].slice(0, 3);
    return picked.map(word => { const info = ACCENT_WORD_INFO[word] || [word.toUpperCase(), word, word];
      return { word, respell: info[0], ipaUK: info[1], ipaUS: info[2] || info[1] }; });
  }
  function accentStressTokens(sentence) {
    const keys = new Set(accentKeyWords(sentence).map(k => k.word));
    return String(sentence && sentence.text || '').split(/\s+/).filter(Boolean).map(raw => {
      const clean = raw.toLowerCase().replace(/[^a-z']/g, '');
      return { word: raw, stressed: keys.has(clean) || (!ACCENT_STOP.has(clean) && clean.length >= 6) };
    });
  }
  function accentMinimalPair(sentence, accent) {
    const f = ACCENT_FOCUS[sentence && sentence.focus] || ACCENT_FOCUS.final;
    return { pair: f.pair, pairWords: f.pairWords, pairAccents: f.pairAccents || [accent || 'uk', accent || 'uk'] };
  }

  // Accent markers: words whose sound actually differs UK vs US. Only these
  // can evidence accent match; every other word is pronunciation only.
  const ACCENT_BATH_WORDS = new Set(('bath dance danced ask asked class glass staff laugh laughed chance rather advance saturday last draft path answer afternoon cannot').split(' '));
  const ACCENT_FLAP_WORDS = new Set(('water better city matter data little letter bottle waited writing meeting').split(' '));
  const ACCENT_VARIANT_WORDS = { // heard spelling -> accent it evidences
    neither: { uk: ['nyther','naither'], us: ['neether','neither'] },
    either: { uk: ['ither','eyether'], us: ['eether'] },
    data: { uk: ['dahta','dahter'], us: ['dayta','dayter'] },
    figures: { uk: ['figgers'], us: ['figyers'] },
    schedule: { uk: ['shedule'], us: ['skedule'] },
    tomato: { uk: ['tomahto'], us: ['tomayto'] },
    leisure: { uk: ['lezher'], us: ['leezher'] },
    vitamin: { uk: ['vitamin'], us: ['vytamin'] }
  };
  function accentMarkerTypes(word) {
    const w = String(word || '').toLowerCase();
    const types = [];
    if (ACCENT_BATH_WORDS.has(w)) types.push('bath');
    if (ACCENT_FLAP_WORDS.has(w) || /[aeiou]t[aeiou]/.test(w) && ['water','better','city','matter','little','letter'].includes(w)) types.push('t-flap');
    // Rhotic r: r at word end or before a consonant (car, park, morning),
    // not initial r and not r between vowels (very, river — same both accents).
    if (/(r|re)$/.test(w) || /r[^aeiouyr]/.test(w)) types.push('rhotic-r');
    const info = ACCENT_WORD_INFO[w];
    if (!types.length && info && info[2] && info[1] !== info[2]) types.push('vowel');
    if (ACCENT_VARIANT_WORDS[w] && !types.includes('vowel')) types.push('vowel');
    return types;
  }
  const ACCENT_MARKER_LABELS = { 'rhotic-r': 'r ending', bath: 'bath a sound', 't-flap': 'middle t', vowel: 'vowel sound' };
  function accentMarkers(sentenceOrText) {
    const text = typeof sentenceOrText === 'string' ? sentenceOrText : (sentenceOrText && sentenceOrText.text) || '';
    const seen = new Set(), out = [];
    for (const word of String(text).toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean)) {
      if (seen.has(word)) continue;
      const types = accentMarkerTypes(word);
      if (!types.length) continue;
      seen.add(word);
      const info = accentWordInfo(word);
      const uk = types.includes('rhotic-r') ? 'UK: no r push — “' + word + '” finishes open (car = cah)'
        : types.includes('bath') ? 'UK: long ah — “' + word + '” like “' + word.replace('a','ah') + '”'
        : types.includes('t-flap') ? 'UK: clear middle t — “' + word + '”'
        : 'UK: /' + info.ipaUK + '/';
      const us = types.includes('rhotic-r') ? 'US: hear the r — “' + word + '” finishes with r (car = carr)'
        : types.includes('bath') ? 'US: short a like cat — “' + word + '”'
        : types.includes('t-flap') ? 'US: soft fast t, like d — “' + word.replace(/t(?=[aeiou])/, 'd') + '”'
        : 'US: /' + info.ipaUS + '/';
      out.push({ word, types, label: types.map(t => ACCENT_MARKER_LABELS[t]).join(' + '),
        uk, us, respell: info.respell, ipaUK: info.ipaUK, ipaUS: info.ipaUS });
    }
    return out;
  }
  // Heard-variant evidence for one marker word. Returns
  // {evidence:'match'|'opposite'|'unclear'|'none', score:1|0|0.5|null, heardAs}
  function accentVariantEvidence(target, heard, accent, types) {
    const t = target, h = heard || '';
    if (!h) return { evidence: 'none', score: null, heardAs: '' };
    const mine = accent === 'us' ? 'us' : 'uk', other = mine === 'us' ? 'uk' : 'us';
    const verdict = heardAccent => ({ evidence: heardAccent === mine ? 'match' : 'opposite',
      score: heardAccent === mine ? 1 : 0, heardAs: heardAccent });
    // Known variant spellings (neither/data/…)
    const variants = ACCENT_VARIANT_WORDS[t];
    if (variants) {
      if ((variants.uk || []).includes(h)) return verdict('uk');
      if ((variants.us || []).includes(h) && h !== t) return verdict('us');
    }
    if (types.includes('t-flap')) {
      const flapped = t.replace(/([aeiou])t([aeiou])/, '$1d$2').replace(/tt(?=[aeiou])/, 'd');
      if (h === flapped || h === t.replace('t', 'd')) return verdict('us');
    }
    if (types.includes('bath') && h !== t && /ah/.test(h)) return verdict('uk');
    if (types.includes('rhotic-r')) {
      if (h === t + 'r' || /rr$/.test(h) || ['carr','farr','parr'].includes(h)) return verdict('us');
      const noR = t.replace(/r(e)?$/, '$1').replace(/r(?=[^aeiou])/, '');
      if (h === noR || ['cah','ka','fah','faw','pah'].includes(h)) return verdict('uk');
    }
    if (h === t) return { evidence: 'match', score: 1, heardAs: mine }; // heard in chosen locale; phone may normalise
    if (editDistance(t, h) <= 1 || t.startsWith(h) || h.startsWith(t))
      return { evidence: 'unclear', score: 0.5, heardAs: '' };
    return { evidence: 'none', score: null, heardAs: '' };
  }
  // Accent match from marker words ONLY. Missing/unrelated marker words give
  // no accent evidence and are excluded; if none are usable, pct is null.
  function accentMarkerAssessment(target, heard, accent, sentence) {
    const markers = accentMarkers(sentence && sentence.text ? sentence : target);
    const byWord = {}; markers.forEach(m => { byWord[m.word] = m; });
    const { words } = wordAlignment(target, heard);
    const rows = words.filter(w => byWord[w.target]).map(w => {
      const marker = byWord[w.target];
      const ev = accentVariantEvidence(w.target, w.heard, accent, marker.types);
      return { word: w.target, heard: w.heard, status: w.status, types: marker.types,
        label: marker.label, uk: marker.uk, us: marker.us,
        ipaUK: marker.ipaUK, ipaUS: marker.ipaUS, respell: marker.respell,
        evidence: ev.evidence, score: ev.score, heardAs: ev.heardAs };
    });
    const usable = rows.filter(r => r.score !== null);
    const pct = usable.length ? Math.round(usable.reduce((a, r) => a + r.score, 0) / usable.length * 100) : null;
    return { pct, markers: rows, markerCount: rows.length, usableCount: usable.length,
      note: pct === null
        ? 'Accent match: not enough marker words in this sentence'
        : 'Accent match counts only UK/US marker words (' + usable.length + ' heard).' };
  }

  // 100 original sentences, 10 per level: [level, text, focus]
  const ACCENT_SENTENCE_ROWS = [
    [1,'I would like a cup of tea, please.','final'],[1,'The car is near the park.','r'],
    [1,'Thank you very much.','th'],[1,'We live in a small flat.','vw'],
    [1,'She has a red bag.','final'],[1,'I can see the light.','lr'],
    [2,'Could you tell me the way to the station?','t'],[2,'My brother works in a bank.','th'],
    [2,'We went to the market on Saturday.','bath'],[2,'Please turn right at the corner.','lr'],
    [2,'I need a glass of water.','t'],[2,'The weather is very warm today.','vw'],
    [3,'We need to book the tickets in advance.','bath'],[3,'She would rather walk than drive.','r'],
    [3,'Think about it and tell me tomorrow.','th'],[3,'The village is far from the city.','vw'],
    [3,'He left his bag at the office.','final'],[3,'Learning English takes time and practice.','lr'],
    [4,'The meeting has been moved to Friday afternoon.','stress'],[4,'I would rather have water than coffee.','t'],
    [4,'They danced and laughed all evening.','bath'],[4,'Three thousand people visited the park.','th'],
    [4,'We will review the report together.','vw'],[4,'The train leaves early in the morning.','r'],
    [5,'I will follow up with the client tomorrow morning.','linking'],[5,'The figures are better than we expected.','t'],
    [5,'She asked for a glass of water after class.','bath'],[5,'Whether we win or lose, we learn something.','vw'],
    [5,'Please check the final version carefully.','final'],[5,'Reading aloud helps your rhythm and stress.','stress'],
    [6,'Despite the rain, the outdoor concert continued as planned.','stress'],[6,'The author thanked the readers warmly.','th'],
    [6,'We travelled through three villages in the north.','vw'],[6,'Her answer was rather better than mine.','r'],
    [6,'The staff laughed and danced after the class.','bath'],[6,'Put it up and pick it up again.','linking'],
    [7,'She came up with a practical solution to the problem.','linking'],[7,'The water in the river is rather cold.','t'],
    [7,'Neither brother thought the other was right.','th'],[7,'A valuable lesson is worth remembering.','vw'],
    [7,'The report was thorough, clear and well structured.','final'],[7,'Regular practice really improves your rhythm.','lr'],
    [8,'The figures suggest a gradual recovery in the market.','stress'],[8,'Rather than argue, they worked through the problem together.','r'],
    [8,'The path through the forest was rather narrow.','th'],[8,'Every voice in the village was heard that evening.','vw'],
    [8,'She laughed at the dance and asked for another chance.','bath'],[8,'Better data leads to better decisions.','t'],
    [9,'His remarks were deliberately ambiguous, which confused everyone.','stress'],[9,'The author argued that northern weather shaped the culture.','r'],
    [9,'Through thorough research, they strengthened the theory.','th'],[9,'A vivid river valley rewarded every traveller.','vw'],
    [9,'The last draft lacked the clarity of the first.','final'],[9,'Literary rhythm relies on stress, pause and release.','lr'],
    [10,'Originality lies in recombining influences with clear intent.','stress'],[10,'The northern harbour weathered a rather severe winter.','r'],
    [10,'Whether the theory holds is another matter entirely.','th'],[10,'Every valuable advance involves risk, work and revision.','vw'],
    [10,'A short, sharp laugh broke the awkward silence.','bath'],[10,'Put aside the data and look at it afresh.','linking'],
    [1, "Our car is parked near work.", "r"],
    [1, "I need water in the city.", "t"],
    [1, "Please send the report tonight.", "final"],
    [1, "Please present the plan today.", "stress"],
    [2, "Please ask me after dance class.", "bath"],
    [2, "Thank you, brother, for three books.", "th"],
    [2, "Look left, then turn right slowly.", "lr"],
    [2, "Please sit here and eat slowly.", "vowel"],
    [3, "Later, we can meet in the city.", "t"],
    [3, "We will visit the village on Wednesday.", "vw"],
    [3, "I took a photograph of the office.", "stress"],
    [3, "Turn it off and come in quickly.", "linking"],
    [4, "I think the weather will get better tomorrow morning.", "th"],
    [4, "She kept the signed contract in her desk.", "final"],
    [4, "The full moon looks beautiful over the pool.", "vowel"],
    [4, "Our new manager starts work early every morning.", "r"],
    [5, "Every visitor was welcomed very warmly at reception on Monday.", "vw"],
    [5, "Please collect the correct files from Laura before lunch today.", "lr"],
    [5, "Turn it on and check it again after lunch.", "linking"],
    [5, "Our staff answered every question after the dance class yesterday.", "bath"],
    [6, "The project team sent the updated budget last night.", "final"],
    [6, "The development team will present the results on Friday.", "stress"],
    [6, "Workers park their cars near the harbour every morning.", "r"],
    [6, "The city water supply is better than last year.", "t"],
    [7, "Really clear rules help learners correct their pronunciation gradually over time.", "lr"],
    [7, "Living near the sea, she leaves early each morning to swim.", "vowel"],
    [7, "We asked the staff to plant clear examples along the garden path.", "bath"],
    [7, "Both brothers thought the northern weather was rather threatening that evening.", "th"],
    [8, "Successful photography requires comfortable conditions and deliberate, careful preparation every day.", "stress"],
    [8, "Go on and pick up an umbrella before you head out again.", "linking"],
    [8, "Later that Saturday, we ate better food in a pretty city cafe.", "t"],
    [8, "Waves washed over the village while visitors voiced their views warmly.", "vw"],
    [9, "She bit into a peach, then beat a path toward the beach.", "vowel"],
    [9, "Northern workers parked their cars far from the harbour market early this morning.", "r"],
    [9, "Through thick northern weather, both brothers thanked their thoughtful host that Thursday evening.", "th"],
    [9, "The signed contract lacked the stamped appendix the client requested yesterday afternoon.", "final"],
    [10, "Take it out, turn it over, and put it away before you go out again.", "linking"],
    [10, "The dance instructor asked staff to answer questions after class on Saturday afternoon.", "bath"],
    [10, "Every visitor who voiced a view was welcomed warmly into the village hall.", "vw"],
    [10, "Clear rules really help learners collect correct examples and reflect on errors over time.", "lr"]
  ];
  const _accentPerLevel = {};
  const ACCENT_SENTENCES = ACCENT_SENTENCE_ROWS.map(row => {
    _accentPerLevel[row[0]] = (_accentPerLevel[row[0]] || 0) + 1;
    const base = { id: 'accent-' + row[0] + '-' + _accentPerLevel[row[0]], level: row[0], text: row[1], focus: row[2] };
    base.keyWords = accentKeyWords(base);
    base.markers = accentMarkers(base);
    base.minimalPair = accentMinimalPair(base, 'uk');
    base.stress = accentStressTokens(base);
    return base;
  });
  function accentInfo(accent) { return ACCENTS[accent] || ACCENTS.uk; }
  function accentSentenceView(sentence, accent) {
    const a = accentInfo(accent), f = ACCENT_FOCUS[sentence.focus] || ACCENT_FOCUS.final;
    return Object.assign({}, sentence, { accent: a.id, lang: a.lang,
      focusLabel: f.label, tip: f[a.id], zh: f.zh, sound: f.sound, mouth: f.mouth, mouthZh: f.mouthZh,
      ukUsDiff: f.uk === f.us ? 'Same in UK and US for this sound.' : ('UK vs US: ' + f.uk + ' ' + f.us),
      homeDrill: f.drill, keyWords: accentKeyWords(sentence), markers: accentMarkers(sentence),
      minimalPair: accentMinimalPair(sentence, a.id), stress: accentStressTokens(sentence) });
  }
  // Personal sound profile: per-focus attempts + focus-score totals, persisted
  // in accent.sounds and merged across devices. Weakest sounds bias the next
  // session (ELSA/BoldVoice-style record -> diagnose -> drill -> retry loop).
  function accentSoundProfile(stateOrAccent) {
    const accent = stateOrAccent && stateOrAccent.accent ? stateOrAccent.accent : stateOrAccent;
    const sounds = (accent && accent.sounds) || {};
    return Object.entries(sounds)
      .filter(([k, v]) => ACCENT_FOCUS[k] && v && num(v.attempts) > 0)
      .map(([focus, v]) => ({ focus, label: ACCENT_FOCUS[focus].label, sound: ACCENT_FOCUS[focus].sound,
        attempts: num(v.attempts), average: Math.round(num(v.total) / Math.max(1, num(v.attempts))),
        best: num(v.best), last: typeof v.last === 'number' ? v.last : null }))
      .sort((a, b) => a.average - b.average || b.attempts - a.attempts);
  }
  function accentFocusSounds(stateOrAccent, limit) {
    return accentSoundProfile(stateOrAccent).filter(g => g.average < ACCENT_MASTERY_FOCUS).slice(0, limit || 2);
  }
  function selectAccentSentences(level, accent, count, seed, profile) {
    const lv = Math.max(1, Math.min(10, level || 1)), n = count || 5;
    const rand = seededRand(seed || 1);
    const ranked = ACCENT_SENTENCES.map(s => ({ s, k: Math.abs(s.level - lv), r: rand() }))
      .sort((x, y) => x.k - y.k || x.r - y.r);
    // Weak sounds first: at least 2 of 5 from the user's weakest sounds when
    // the bank has them (nearest level first), then fill by level closeness.
    const weak = accentFocusSounds(profile, 2).map(g => g.focus);
    const picked = [], used = new Set();
    if (weak.length && n >= 2) {
      const want = Math.min(2, n);
      for (const x of ranked) {
        if (picked.length >= want) break;
        if (weak.includes(x.s.focus) && !used.has(x.s.id)) { picked.push(x); used.add(x.s.id); }
      }
    }
    for (const x of ranked) {
      if (picked.length >= n) break;
      if (!used.has(x.s.id)) { picked.push(x); used.add(x.s.id); }
    }
    // Mix weak-sound drills through the session instead of front-loading.
    picked.sort((x, y) => x.r - y.r);
    return picked.map(x => accentSentenceView(x.s, accent));
  }
  const ACCENT_CONTRACTIONS = { "i'm":'i am', "you're":'you are', "he's":'he is', "she's":'she is',
    "it's":'it is', "we're":'we are', "they're":'they are', "i've":'i have', "we've":'we have',
    "i'll":'i will', "we'll":'we will', "you'll":'you will', "don't":'do not', "doesn't":'does not',
    "didn't":'did not', "can't":'cannot', "cannot":'cannot', "won't":'will not', "isn't":'is not',
    "aren't":'are not', "wasn't":'was not', "wouldn't":'would not', "couldn't":'could not',
    "let's":'let us', "that's":'that is', "there's":'there is', "what's":'what is' };
  function accentWords(text) {
    return String(text || '').toLowerCase().replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean)
      .flatMap(w => (ACCENT_CONTRACTIONS[w] || w).split(' '));
  }
  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function wordAlignment(target, heard) {
    const t = accentWords(target), h = accentWords(heard);
    const n = t.length, m = h.length;
    const cost = (i, j) => t[i] === h[j] ? 0 : (editDistance(t[i], h[j]) <= 1 || t[i].startsWith(h[j]) || h[j].startsWith(t[i]) ? 0.5 : 1);
    const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) dp[i][0] = i;
    for (let j = 1; j <= m; j++) dp[0][j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      dp[i][j] = Math.min(dp[i-1][j-1] + cost(i-1, j-1), dp[i-1][j] + 1, dp[i][j-1] + 1);
    const words = [], extra = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && dp[i][j] === dp[i-1][j-1] + cost(i-1, j-1)) {
        const c = cost(i-1, j-1);
        words.unshift({ target: t[i-1], heard: h[j-1],
          status: c === 0 ? 'correct' : c === 0.5 ? 'close' : 'wrong' });
        i--; j--;
      } else if (i > 0 && dp[i][j] === dp[i-1][j] + 1) {
        words.unshift({ target: t[i-1], heard: '', status: 'missing' }); i--;
      } else { extra.unshift(h[j-1]); j--; }
    }
    return { words, extra };
  }
  function accentBand(pct) {
    return pct >= 90 ? 'Excellent' : pct >= 75 ? 'Good' : pct >= 60 ? 'Getting there' : 'Keep trying';
  }
  function accentScore(target, heard) {
    const { words, extra } = wordAlignment(target, heard);
    const total = words.length;
    const earned = words.reduce((sum, w) => sum + (w.status === 'correct' ? 1 : w.status === 'close' ? 0.5 : 0), 0);
    const pct = total ? Math.round(earned / total * 100) : 0;
    return { pct, band: accentBand(pct), words, extra, total,
      correct: words.filter(w => w.status === 'correct').length,
      close: words.filter(w => w.status === 'close').length,
      unclear: words.filter(w => w.status === 'wrong' || w.status === 'missing').map(w => w.target) };
  }
  function emptyAccentState(choice) {
    return { choice: choice === 'us' ? 'us' : 'uk', best: {}, first: {}, attempts: {}, awarded: {}, sessions: 0, tasterDate: null, sounds: {} };
  }
  // Pure: returns {state, points, best, first, attempts, improvement}
  function recordAccentAttempt(state, sentenceId, accent, pct, dateStr, profile) {
    const prev = (state && state.accent) || emptyAccentState(accent);
    const a = { choice: accent === 'us' ? 'us' : 'uk',
      best: Object.assign({}, prev.best), first: Object.assign({}, prev.first),
      attempts: Object.assign({}, prev.attempts), awarded: Object.assign({}, prev.awarded),
      sessions: prev.sessions || 0, tasterDate: prev.tasterDate || null,
      sounds: JSON.parse(JSON.stringify(prev.sounds || {})) };
    // Personal sound profile: this attempt's focus-sound score.
    if (profile && ACCENT_FOCUS[profile.focus] && typeof profile.focusScore === 'number') {
      const cur = a.sounds[profile.focus] || { attempts: 0, total: 0, best: 0, last: null, updatedAt: 0 };
      cur.attempts = num(cur.attempts) + 1;
      cur.total = num(cur.total) + profile.focusScore;
      cur.best = Math.max(num(cur.best), profile.focusScore);
      cur.last = profile.focusScore;
      cur.updatedAt = typeof profile.updatedAt === 'number' ? profile.updatedAt : Date.now();
      a.sounds[profile.focus] = cur;
    }
    const key = a.choice + ':' + sentenceId;
    if (a.first[key] === undefined) a.first[key] = pct;
    a.attempts[key] = (a.attempts[key] || 0) + 1;
    a.best[key] = Math.max(a.best[key] || 0, pct);
    const awardedToday = Object.values(a.awarded).filter(d => d === dateStr).length;
    let points = 0;
    if (pct >= 75 && a.awarded[key] !== dateStr && awardedToday < 5) {
      points = 5; a.awarded[key] = dateStr;
    }
    const out = Object.assign({}, state || {}, { accent: a });
    return { state: out, points, best: a.best[key], first: a.first[key],
      attempts: a.attempts[key], improvement: a.best[key] - a.first[key] };
  }

  function accentConfusion(target, heard, accent, focus) {
    const t = target, h = heard || '';
    if (!h) {
      if (ACCENT_SILENT_L.has(t)) return { type:'missing', label:'“' + t + '” was not heard', fix:'“' + t + '” sounds like “' + accentWordInfo(t).respellUK.toLowerCase() + '” — w sound, the l is silent. Say it short and clear.' };
      if (t.includes('th')) return { type:'missing', label:'“' + t + '” was not heard', fix:'Tongue between teeth for th: “' + t + '”. Slow down on it.' };
      return { type:'missing', label:'“' + t + '” was not heard', fix:'Say every word. Slow down on “' + t + '”.' };
    }
    if (t === h) return null;
    const thHeard = t.replace(/th/g, 's') === h || t.replace(/th/g, 'f') === h || t.replace(/th/g, 'd') === h || t.replace(/th/g, 't') === h || (t.includes('th') && /^[sfdt]/.test(h));
    if (t.includes('th') && thHeard) return { type:'th', label:'Likely th → ' + h[0] + ': heard “' + h + '”, target “' + t + '”', fix:'Tongue between teeth, blow air: “' + t + '”. Not “' + h + '”.' };
    if (t.startsWith('v') && /^[wfb]/.test(h)) return { type:'vw', label:'Likely v → ' + h[0] + ': heard “' + h + '”, target “' + t + '”', fix:'Top teeth on bottom lip and buzz: “' + t + '”.' };
    if (t.startsWith('w') && h.startsWith('v')) return { type:'vw', label:'Likely w → v: heard “' + h + '”, target “' + t + '”', fix:'Round lips, no teeth: “' + t + '”.' };
    if ((t.endsWith('r') || t.endsWith('re')) && accent === 'us' && (h === t.replace(/r$/, '') || ['cah','ka','fah','faw'].includes(h)))
      return { type:'r-us', label:'Likely US r missing: heard “' + h + '”, target “' + t + '”', fix:'Pull tongue back, finish with r: “' + t + '”.' };
    if ((t.endsWith('r') || t.endsWith('re')) && accent === 'uk' && (h === t + 'r' || /rr$/.test(h)))
      return { type:'r-uk', label:'Likely UK r pronounced: heard “' + h + '”, target “' + t + '”', fix:'UK: let it finish open, no r push: “' + t + '”.' };
    if (/[bdgt]$/.test(t) && (h === t.slice(0, -1) || t.startsWith(h))) return { type:'final', label:'Likely final sound dropped: heard “' + h + '”, target “' + t + '”', fix:'Finish the last sound clearly: “' + t + '”.' };
    if ((t.includes('l') && h === t.replace('l','r')) || (t.includes('r') && h === t.replace('r','l')))
      return { type:'lr', label:'Likely l / r mixed: heard “' + h + '”, target “' + t + '”', fix:'l touches the top, r does not: “' + t + '”.' };
    const skeleton = w => w.replace(/[aeiou]/g, '');
    if (skeleton(t) === skeleton(h) && t !== h) return { type:'vowel', label:'Likely vowel sound: heard “' + h + '”, target “' + t + '”', fix:'Stretch the vowel in “' + t + '” and listen again slow.' };
    if (ACCENT_SILENT_L.has(t)) return { type:'vw', label:'Check the w sound: heard “' + h + '”, target “' + t + '” (l is silent)', fix:'Round lips for w, no l sound: “' + t + '” = “' + accentWordInfo(t).respellUK.toLowerCase() + '”.' };
    if (t.includes('th')) return { type:'th', label:'Check the th sound: heard “' + h + '”, target “' + t + '”', fix:'Tongue between teeth, blow air: “' + t + '”. Not “' + h + '”.' };
    if (focus === 'bath' && ACCENT_BATH_WORDS.has(t)) return { type:'bath', label:'Check the a sound: heard “' + h + '”, target “' + t + '”', fix:(accent === 'uk' ? 'UK long ah: “' : 'US short a: “') + t + '”.' };
    if (focus === 't' && ACCENT_FLAP_WORDS.has(t)) return { type:'t', label:'Check the t sound: heard “' + h + '”, target “' + t + '”', fix:(accent === 'uk' ? 'UK clear t: “' : 'US soft fast t: “') + t + '”.' };
    if (focus === 'stress') return { type:'stress', label:'Check stress: heard “' + h + '”, target “' + t + '”', fix:'Say the strong part of “' + t + '” louder and longer.' };
    if (focus === 'linking') return { type:'linking', label:'Check linking: heard “' + h + '”, target “' + t + '”', fix:'Join “' + t + '” to the next word, no stop.' };
    return { type:'unclear', label:'Heard “' + h + '”, target “' + t + '”', fix:'Listen slow, then say “' + t + '” alone.' };
  }
  function accentWordInfo(word) {
    const w = String(word || '').toLowerCase();
    const info = ACCENT_WORD_INFO[w] || [w.toUpperCase(), w, w];
    const parts = info[0].includes('/') ? info[0].split('/').map(x => x.trim()) : [info[0], info[0]];
    return { word: w, respell: info[0], respellUK: parts[0], respellUS: parts[1] || parts[0],
      ipaUK: info[1], ipaUS: info[2] || info[1] };
  }
  // The mistaken word itself in both accents — every mistake card.
  function accentWordPair(word) {
    const w = String(word || '').toLowerCase();
    return { pair: [w + ' (UK)', w + ' (US)'], pairWords: [w, w], pairAccents: ['uk', 'us'] };
  }
  const ACCENT_SILENT_L = new Set(['would', 'could', 'should']);
  // Intrinsic sound of a word, from its actual sounds — not sentence focus.
  // Spelling 't' inside 'th' (rather) is a th sound, never a t-flap.
  function accentIntrinsicSound(word) {
    const w = String(word || '').toLowerCase();
    if (ACCENT_SILENT_L.has(w)) return 'vw';
    if (w.includes('th')) return 'th';
    if (ACCENT_FLAP_WORDS.has(w)) return 't';
    if (ACCENT_BATH_WORDS.has(w)) return 'bath';
    if (/^[vw]/.test(w)) return 'vw';
    return null;
  }
  // Split respelling/IPA into parts with the wrong sound marked hot, so the
  // after-record card can highlight exactly what to fix (ELSA-style).
  function accentMarkParts(text, needles) {
    const str = String(text || '');
    for (const needle of needles || []) {
      if (!needle) continue;
      const i = str.toLowerCase().indexOf(String(needle).toLowerCase());
      if (i >= 0) return [{ text: str.slice(0, i), hot: false },
        { text: str.slice(i, i + String(needle).length), hot: true },
        { text: str.slice(i + String(needle).length), hot: false }].filter(p => p.text);
    }
    return [{ text: str, hot: false }];
  }
  function accentIssueSound(type, sentenceFocus, word) {
    if (type === 'r-us' || type === 'r-uk') return 'r';
    if (ACCENT_FOCUS[type]) return type;
    const intrinsic = accentIntrinsicSound(word);
    if (intrinsic) return intrinsic;
    return ACCENT_FOCUS[sentenceFocus] ? sentenceFocus : 'final';
  }
  function accentIssueCard(word, issue, accent, sentence) {
    const soundKey = accentIssueSound(issue.type, sentence && sentence.focus, word.target);
    const f = ACCENT_FOCUS[soundKey];
    const info = accentWordInfo(word.target);
    const ipa = accent === 'us' ? info.ipaUS : info.ipaUK;
    const respell = info.respell.includes('/') ? info.respell.split('/')[accent === 'us' ? 1 : 0].trim() : info.respell;
    const needles = {
      th: { r: ['TH'], i: ['θ', 'ð'] }, vw: { r: ['V', 'W'], i: ['v', 'w'] },
      r: { r: ['R'], i: ['r', 'ə', 'ɑː', 'ɜː'] }, bath: { r: ['AH', 'A'], i: ['ɑː', 'æ'] },
      t: { r: ['T', 'D'], i: ['t', 'd'] }, lr: { r: ['L', 'R'], i: ['l', 'r'] },
      vowel: { r: ['EE', 'EA', 'I', 'A', 'E', 'O'], i: ['iː', 'ɪ', 'e', 'æ'] },
      stress: { r: [], i: [] }, linking: { r: [], i: [] }, final: { r: [], i: [] }
    }[soundKey] || { r: [], i: [] };
    let respellParts = accentMarkParts(respell, needles.r);
    let ipaParts = accentMarkParts(ipa, needles.i);
    if (soundKey === 'final' || issue.type === 'missing') { // hot = last sound / whole word
      const hotLast = parts => { const joined = parts.map(p => p.text).join('');
        return joined.length > 1 ? [{ text: joined.slice(0, -1), hot: false }, { text: joined.slice(-1), hot: true }] : [{ text: joined, hot: true }]; };
      respellParts = issue.type === 'missing' ? [{ text: respell, hot: true }] : hotLast(respellParts);
      ipaParts = issue.type === 'missing' ? [{ text: ipa, hot: true }] : hotLast(ipaParts);
    }
    if (soundKey === 'stress') { // respelling already shouts the strong part
      respellParts = respell.split('-').map((seg, i, arr) => ({ text: seg + (i < arr.length - 1 ? '-' : ''), hot: seg === seg.toUpperCase() && /[A-Z]/.test(seg) }));
    }
    const silentL = ACCENT_SILENT_L.has(word.target);
    // Minimal/contrast pair only when it actually involves this word
    // (think/sink) — never a generic example like water on every card.
    const contrast = f.pairWords && f.pairWords.includes(word.target) &&
      !(f.pairWords[0] === f.pairWords[1])
      ? { pair: f.pair, pairWords: f.pairWords, pairAccents: f.pairAccents || [accent || 'uk', accent || 'uk'] } : null;
    return { soundKey, sound: silentL ? 'w (silent l)' : f.sound, soundLabel: f.label,
      mouth: silentL ? 'Round lips for w, like blowing a candle. The l is silent — do not say it.' : f.mouth,
      mouthZh: silentL ? '圓嘴讀 w，l 唔出聲，唔好讀出嚟。' : f.mouthZh,
      tip: silentL ? '“' + word.target + '” = “' + info.respellUK.toLowerCase() + '” in both UK and US.' : f[accent === 'us' ? 'us' : 'uk'],
      zh: silentL ? 'would / could / should 嘅 l 係啞音。' : f.zh,
      ukUsDiff: f.uk === f.us ? 'Same in UK and US for this sound.' : ('UK vs US: ' + f.uk + ' ' + f.us),
      respell, respellUK: info.respellUK, respellUS: info.respellUS,
      ipa, ipaUK: info.ipaUK, ipaUS: info.ipaUS, respellParts, ipaParts,
      accentPair: accentWordPair(word.target),
      minimalPair: contrast || accentWordPair(word.target), contrastPair: contrast };
  }
  function accentDiagnosis(target, heard, accent, sentence) {
    const sent = sentence || { text: target, focus: 'final' };
    const view = accentSentenceView(sent, accent || 'uk');
    const score = accentScore(target, heard);
    const markerInfo = accentMarkerAssessment(target, heard, view.accent, sent);
    const markerByWord = {}; markerInfo.markers.forEach(m => { markerByWord[m.word] = m; });
    // A heard accent variant (cah/carr/wader) is CLEAR pronunciation even
    // when it is the wrong accent — it must not count as a sound mistake.
    const isVariantOnly = w => { const m = markerByWord[w.target];
      return !!m && (m.evidence === 'match' || m.evidence === 'opposite') && w.heard && w.heard !== w.target; };
    const earnedOf = w => isVariantOnly(w) || w.status === 'correct' ? 1
      : w.status === 'close' ? 0.6 : w.status === 'wrong' ? 0.2 : 0;
    const wordsHeard = score.total ? Math.round(score.words.filter(w => w.status === 'correct' || isVariantOnly(w)).length / score.total * 100) : 0;
    const keySet = new Set(view.keyWords.map(k => k.word));
    // Focus/key words count double: missing the trained sound cannot master.
    const weightOf = w => keySet.has(w.target) ? 2 : 1;
    const pronunciation = score.total ? Math.round(
      score.words.reduce((a,w)=>a+earnedOf(w)*weightOf(w),0) /
      score.words.reduce((a,w)=>a+weightOf(w),0) * 100) : 0;
    const accentMatch = markerInfo.pct; // null = not enough marker evidence
    // Pronunciation issues: mismatched sounds/words, excluding accent variants.
    const pronunciationIssues = score.words
      .filter(w => w.status !== 'correct' && !isVariantOnly(w))
      .map(w => { const issue = accentConfusion(w.target, w.heard, view.accent, sent.focus) || {};
        return Object.assign({ target: w.target, heard: w.heard, status: w.status,
          isFocus: keySet.has(w.target), category: 'pronunciation' },
          issue, accentIssueCard(w, issue, view.accent, sent)); });
    // Accent issues: marker words heard as the other accent, or unclear.
    const accentIssues = markerInfo.markers
      .filter(m => m.evidence === 'opposite' || m.evidence === 'unclear')
      .map(m => { const mine = view.accent === 'us' ? m.us : m.uk;
        const other = view.accent === 'us' ? m.uk : m.us;
        const label = m.evidence === 'opposite'
          ? 'Heard as ' + (m.heardAs === 'us' ? 'US' : 'UK') + ': “' + m.heard + '” — target ' + (view.accent === 'us' ? 'US' : 'UK') + ' “' + m.word + '”'
          : 'Accent unclear on “' + m.word + '” (heard “' + m.heard + '”)';
        return { target: m.word, heard: m.heard, status: m.status, category: 'accent',
          type: 'accent-marker', types: m.types, label,
          fix: mine + '. Not: ' + other + '.',
          tip: mine, uk: m.uk, us: m.us, ukUsDiff: m.uk + ' ' + m.us,
          respell: m.respell, respellUK: accentWordInfo(m.word).respellUK, respellUS: accentWordInfo(m.word).respellUS,
          ipaUK: m.ipaUK, ipaUS: m.ipaUS, accentPair: accentWordPair(m.word),
          soundLabel: m.label, evidence: m.evidence, heardAs: m.heardAs,
          minimalPair: accentWordPair(m.word), contrastPair: null }; });
    const issues = pronunciationIssues.concat(accentIssues);
    const mainIssue = pronunciationIssues.find(i => i.isFocus) || pronunciationIssues[0] || accentIssues[0] || null;
    const goodWord = ((score.words.filter(w => w.status === 'correct' && w.target.length >= 4)
      .sort((a,b)=>b.target.length-a.target.length)[0]) ||
      score.words.find(w => w.status === 'correct') || {}).target;
    const good = goodWord ? '“' + goodWord + '” was clear.' : 'the phone heard part of the sentence.';
    const drillWord = mainIssue ? mainIssue.target : (view.keyWords[0] && view.keyWords[0].word) || '';
    const pronLine = pronunciationIssues.length
      ? 'Pronunciation ' + pronunciation + '%: ' + good + ' One main fix: ' + (pronunciationIssues[0].label) + '. ' + pronunciationIssues[0].fix
      : 'Pronunciation ' + pronunciation + '%: ' + good + ' No sound fix needed.';
    const accentLine = accentMatch === null
      ? 'Accent match: not enough marker words in this sentence — no accent score this time.'
      : 'Accent match (' + (view.accent === 'us' ? 'US' : 'UK') + ') ' + accentMatch + '% from ' +
        markerInfo.usableCount + ' marker word' + (markerInfo.usableCount === 1 ? '' : 's') +
        (accentIssues.length ? ': ' + accentIssues[0].label + '. ' + accentIssues[0].fix
          : ': marker words matched your chosen accent.');
    const coach = pronLine + ' ' + accentLine +
      (mainIssue ? ' Drill: say “' + drillWord + '” alone 3 times, then the full sentence.' : ' Keep this sound and try the next sentence.');
    const mastered = pronunciation >= ACCENT_MASTERY_PRONUNCIATION &&
      (accentMatch === null || accentMatch >= ACCENT_MASTERY_MATCH);
    return { scores: { pronunciation, accentMatch, wordsHeard,
        clearSounds: pronunciation, accentFocus: accentMatch },
      pct: pronunciation, band: accentBand(pronunciation),
      mastered, masteryThreshold: ACCENT_MASTERY_PRONUNCIATION,
      masteryMatchThreshold: ACCENT_MASTERY_MATCH,
      words: score.words, extra: score.extra, issues,
      pronunciationIssues, accentIssues, markers: markerInfo.markers,
      markerCount: markerInfo.markerCount, usableMarkerCount: markerInfo.usableCount,
      accentNote: markerInfo.note, mainIssue, coach, good, drillWord,
      weakWords: issues.map(i => i.target), focusLabel: view.focusLabel, sound: view.sound,
      note: 'Pronunciation = clear sounds. Accent match = UK/US marker words only. Phone recognition guide — it hears words, not true accent sounds, and may normalise spelling.' };
  }
  function accentSummary(results) {
    const scored = (results || []).filter(r => typeof r.best === 'number' || typeof r.pronunciation === 'number');
    if (!scored.length) return { count: 0, average: null, best: null,
      pronunciationAverage: null, pronunciationBest: null,
      accentAverage: null, accentCount: 0, weakestFocus: null, bySound: [],
      weakestSound: null, homeDrill: null, bestSentence: null };
    const pronOf = r => typeof r.pronunciation === 'number' ? r.pronunciation : r.best;
    const byFocus = {};
    scored.forEach(r => { const k = r.focusLabel || r.focus; (byFocus[k] = byFocus[k] || { focus: r.focus, label: k, xs: [] }).xs.push(typeof r.focusScore === 'number' ? r.focusScore : pronOf(r)); });
    const bySound = Object.values(byFocus).map(g => ({ focus: g.focus, label: g.label, count: g.xs.length,
      average: Math.round(g.xs.reduce((a,x)=>a+x,0) / g.xs.length) })).sort((a,b)=>a.average-b.average);
    const weakest = bySound[0] || null;
    const bestRow = scored.slice().sort((a,b)=>pronOf(b)-pronOf(a))[0];
    const pronAvg = Math.round(scored.reduce((s, r) => s + pronOf(r), 0) / scored.length);
    const accentRows = scored.filter(r => typeof r.accentMatch === 'number');
    return { count: scored.length,
      average: pronAvg, best: Math.max(...scored.map(pronOf)),
      pronunciationAverage: pronAvg, pronunciationBest: Math.max(...scored.map(pronOf)),
      accentAverage: accentRows.length ? Math.round(accentRows.reduce((s, r) => s + r.accentMatch, 0) / accentRows.length) : null,
      accentCount: accentRows.length,
      weakestFocus: weakest ? weakest.label : null,
      bySound, weakestSound: weakest,
      homeDrill: weakest && ACCENT_FOCUS[weakest.focus] ? ACCENT_FOCUS[weakest.focus].drill : null,
      bestSentence: bestRow ? (bestRow.text || null) : null };
  }

  const ACCENT_PREMIUM_SENTENCES = 5;
  // Premium-only. Legacy accent.tasterDate may exist in old saves; it is
  // preserved by merge for compatibility but never grants access.
  function accentAccess(state, dateStr, now) {
    const premium = isPremiumActive(state || {}, now) || !!((state && state.premium) && !(state && state.trialEndsAt));
    return { premium, locked: !premium,
      sentences: premium ? ACCENT_PREMIUM_SENTENCES : 0,
      canStart: premium };
  }
  function premiumTeaser(bank) { const q = bank.find(x => x.level === 5 && x.skill === 'HK Mistake Fixer') || bank.find(x => x.level === 5); return q ? { level: q.level, skill: q.skill, prompt: q.prompt, options: q.options } : null; }


  /* ===== Account progress merge: signing in must never lose progress =====
     mergeProgress(local, remote) combines a device save with the cloud save.
     Rule: keep the best of both — max score/evidence, union of seen questions,
     mistakes merged by concept, settings from whichever save is newer.
     Trial state is conservative: used stays used, earliest expiry wins, and
     Premium is never granted by merging alone (no payment logic here). */
  function mergeProgress(local, remote) {
    const a = stripFounder(local && typeof local === 'object' ? local : {});
    const b = stripFounder(remote && typeof remote === 'object' ? remote : {});
    const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
    const maxOf = key => Math.max(num(a[key]), num(b[key]));
    const newer = num(b.updatedAt) > num(a.updatedAt) ? b : a;
    const older = newer === a ? b : a;
    const out = Object.assign({}, older, newer); // newer save wins by default

    // Effort + evidence: keep the maximum, never sum (same answers may exist on both).
    ['score', 'unlockedLevel', 'streak', 'freezes', 'totalAnswered', 'totalCorrect',
     'ratedCount', 'retiredMistakes', 'masteredConcepts', 'bestCombo', 'questsCompleted',
     'offsetDays'].forEach(k => { out[k] = maxOf(k); });
    out.unlockedLevel = Math.max(1, Math.min(10, out.unlockedLevel || 1));
    // Rating: trust the side with more rated evidence; tie -> higher rating.
    out.rating = num(a.ratedCount) === num(b.ratedCount)
      ? Math.max(num(a.rating) || 490, num(b.rating) || 490)
      : (num(a.ratedCount) > num(b.ratedCount) ? num(a.rating) : num(b.rating)) || 490;
    // Weekly score only comparable inside the same week.
    if (a.weekStart && a.weekStart === b.weekStart) out.weeklyScore = maxOf('weeklyScore');
    else if (a.weekStart && b.weekStart) {
      const latest = a.weekStart > b.weekStart ? a : b;
      out.weekStart = latest.weekStart; out.weeklyScore = num(latest.weeklyScore);
    }
    // Today counters: same day -> max; otherwise the later day wins.
    if (a.todayDate && a.todayDate === b.todayDate) out.todayCount = maxOf('todayCount');
    else if (a.todayDate && b.todayDate) {
      const latest = a.todayDate > b.todayDate ? a : b;
      out.todayDate = latest.todayDate; out.todayCount = num(latest.todayCount);
      out.lastDay = [a.lastDay, b.lastDay].filter(Boolean).sort().pop() || null;
    }

    const unionKeepLast = (x, y) => {
      const seen = new Set(), res = [];
      [...(Array.isArray(x) ? x : []), ...(Array.isArray(y) ? y : [])].forEach(id => {
        if (seen.has(id)) res.splice(res.indexOf(id), 1);
        seen.add(id); res.push(id);
      });
      return res;
    };
    // seenIds order = last-seen order (drives oldest-first recycling): older save first.
    out.seenIds = unionKeepLast(older.seenIds, newer.seenIds);
    out.recentIds = unionKeepLast(older.recentIds, newer.recentIds).slice(-30).reverse();
    out.achievements = [...new Set([...(a.achievements || []), ...(b.achievements || [])])];

    const mergeCountMap = (x, y) => {
      const res = {};
      [x || {}, y || {}].forEach(m => Object.entries(m).forEach(([k, v]) => {
        res[k] = Math.max(num(res[k]), num(v));
      }));
      return res;
    };
    out.ratedBySkill = mergeCountMap(a.ratedBySkill, b.ratedBySkill);
    out.skillRatings = mergeCountMap(a.skillRatings, b.skillRatings);
    const mergeStats = (x, y) => {
      const res = {};
      [x || {}, y || {}].forEach(m => Object.entries(m).forEach(([k, v]) => {
        const cur = res[k] || { seen: 0, correct: 0 };
        res[k] = { seen: Math.max(cur.seen, num(v && v.seen)), correct: Math.max(cur.correct, num(v && v.correct)) };
      }));
      return res;
    };
    out.stats = {
      bySkill: mergeStats(a.stats && a.stats.bySkill, b.stats && b.stats.bySkill),
      byLevel: mergeStats(a.stats && a.stats.byLevel, b.stats && b.stats.byLevel)
    };

    // Mistakes by concept: retired (mastered) wins; otherwise later due date wins,
    // with counts/stages/question ids combined so nothing is forgotten.
    out.mistakes = {};
    const concepts = new Set([...Object.keys(a.mistakes || {}), ...Object.keys(b.mistakes || {})]);
    concepts.forEach(concept => {
      const ma = (a.mistakes || {})[concept], mb = (b.mistakes || {})[concept];
      if (!ma || !mb) { out.mistakes[concept] = Object.assign({}, ma || mb); return; }
      const winner = ma.retired && !mb.retired ? ma
        : mb.retired && !ma.retired ? mb
        : (num(mb.due) > num(ma.due) ? mb : ma);
      out.mistakes[concept] = Object.assign({}, winner, {
        retired: !!(ma.retired || mb.retired),
        count: Math.max(num(ma.count), num(mb.count)),
        stage: Math.max(num(ma.stage), num(mb.stage)),
        lapses: Math.max(num(ma.lapses), num(mb.lapses)),
        questionIds: [...new Set([...(ma.questionIds || []), ...(mb.questionIds || [])])].slice(0, 8)
      });
    });

    out.checkpoints = Object.assign({}, a.checkpoints, b.checkpoints);
    Object.keys(out.checkpoints).forEach(k => { out.checkpoints[k] = !!(a.checkpoints && a.checkpoints[k]) || !!(b.checkpoints && b.checkpoints[k]); });
    out.checkpointResults = {};
    [...Object.entries(a.checkpointResults || {}), ...Object.entries(b.checkpointResults || {})]
      .forEach(([k, v]) => {
        const cur = out.checkpointResults[k];
        if (!cur || (v && v.passed && !cur.passed) || num(v && v.correct) > num(cur && cur.correct))
          out.checkpointResults[k] = v;
      });
    out.lessonSeen = Object.assign({}, a.lessonSeen, b.lessonSeen);

    // History: one point per date, highest score that day.
    const histByDate = {};
    [...(a.history || []), ...(b.history || [])].forEach(h => {
      if (h && h.date) histByDate[h.date] = Math.max(num(histByDate[h.date]), num(h.score));
    });
    out.history = Object.keys(histByDate).sort().slice(-200)
      .map(date => ({ date, score: histByDate[date] }));

    const unionByJson = (x, y, cap) => {
      const seen = new Set(), res = [];
      [...(Array.isArray(x) ? x : []), ...(Array.isArray(y) ? y : [])].forEach(item => {
        const key = JSON.stringify(item);
        if (!seen.has(key)) { seen.add(key); res.push(item); }
      });
      return cap ? res.slice(-cap) : res;
    };
    out.events = unionByJson(a.events, b.events, 200);
    out.feedback = unionByJson(a.feedback, b.feedback);
    out.survey = unionByJson(a.survey, b.survey);
    out.waitlist = unionByJson(a.waitlist, b.waitlist);

    // Settings + goal from the newer save.
    ['sound', 'dark', 'zh', 'goal', 'dailyGoal', 'weeklyGoal'].forEach(k => {
      if (newer[k] !== undefined) out[k] = newer[k];
    });
    const placement = placementOf(newer) || placementOf(older);
    if (placement) { out.placement = placement; out.placementLevel = placement.level;
      out.placementCefr = placement.cefr; out.placementDate = placement.date; }
    out.levelModelVersion = Math.max(num(a.levelModelVersion), num(b.levelModelVersion)) || null;
    out.levelFixNoticePending = !!(a.levelFixNoticePending || b.levelFixNoticePending);
    // If one save is pre-fix (placement seeded rating) and the other is fixed,
    // trust the fixed save's game level so merging cannot re-inflate it.
    const aFixed = num(a.levelModelVersion) >= LEVEL_MODEL_VERSION;
    const bFixed = num(b.levelModelVersion) >= LEVEL_MODEL_VERSION;
    if (aFixed !== bFixed) {
      const fixed = aFixed ? a : b;
      out.rating = num(fixed.rating) || GAME_START_RATING;
      out.unlockedLevel = Math.max(1, Math.min(10, fixed.unlockedLevel || 1));
      out.skillRatings = Object.assign({}, fixed.skillRatings || {});
      out.ratedCount = num(fixed.ratedCount);
      out.ratedBySkill = Object.assign({}, fixed.ratedBySkill || {});
    }

    // Accent Training: choice from newer save; best/attempts keep the most,
    // first score keeps the earliest (lower evidence), awards union by latest date.
    {
      const aa = (a.accent && typeof a.accent === 'object') ? a.accent : null;
      const ab = (b.accent && typeof b.accent === 'object') ? b.accent : null;
      if (aa || ab) {
        const newerAccent = (newer === b ? ab : aa) || aa || ab;
        const merged = emptyAccentState(newerAccent.choice);
        merged.sessions = Math.max(num(aa && aa.sessions), num(ab && ab.sessions));
        merged.tasterDate = [aa && aa.tasterDate, ab && ab.tasterDate].filter(Boolean).sort().pop() || null;
        [aa, ab].forEach(src => {
          if (!src) return;
          Object.entries(src.best || {}).forEach(([k, v]) => { merged.best[k] = Math.max(num(merged.best[k]), num(v)); });
          Object.entries(src.attempts || {}).forEach(([k, v]) => { merged.attempts[k] = Math.max(num(merged.attempts[k]), num(v)); });
          Object.entries(src.first || {}).forEach(([k, v]) => {
            if (merged.first[k] === undefined) merged.first[k] = num(v);
          });
          Object.entries(src.awarded || {}).forEach(([k, v]) => {
            if (!merged.awarded[k] || String(v) > String(merged.awarded[k])) merged.awarded[k] = v;
          });
          // Sound profile: newer record per sound wins (idempotent re-sync);
          // tie -> more attempts wins.
          Object.entries(src.sounds || {}).forEach(([k, v]) => {
            if (!ACCENT_FOCUS[k] || !v) return;
            const cur = merged.sounds[k];
            if (!cur || num(v.updatedAt) > num(cur.updatedAt) ||
                (num(v.updatedAt) === num(cur.updatedAt) && num(v.attempts) > num(cur.attempts)))
              merged.sounds[k] = JSON.parse(JSON.stringify(v));
          });
        });
        out.accent = merged;
      }
    }
    out.dailyQuestBonusDate = [a.dailyQuestBonusDate, b.dailyQuestBonusDate].filter(Boolean).sort().pop() || null;
    out.lastExportAt = Math.max(num(a.lastExportAt), num(b.lastExportAt)) || null;
    out.dailyChallengeDone = [a.dailyChallengeDone, b.dailyChallengeDone].filter(Boolean).sort().pop() || null;
    out.challengeSeen = !!(a.challengeSeen || b.challengeSeen);

    // Trial/Premium: conservative. Used stays used; earliest expiry wins;
    // merging never creates Premium out of one side alone without a live trial.
    out.trialUsed = !!(a.trialUsed || b.trialUsed);
    const expiries = [a.trialEndsAt, b.trialEndsAt].filter(v => typeof v === 'number' && v > 0);
    out.trialEndsAt = expiries.length ? Math.min(...expiries) : null;
    out.referralUsed = !!(a.referralUsed || b.referralUsed);
    out.premiumPaid = !!(a.premiumPaid && b.premiumPaid);
    out.premium = out.premiumPaid || !!(out.trialEndsAt && out.trialEndsAt > Date.now() &&
      (a.premium || b.premium));
    out.updatedAt = Math.max(num(a.updatedAt), num(b.updatedAt)) || null;
    return out;
  }

  /* ===== Growth audit: Today card + share hook ===== */
  function todayCard(state, today, now) {
    const st = state || {};
    const dailyDone = st.dailyQuestBonusDate === today;
    const due = Object.values(st.mistakes || {}).filter(m => !m.retired && m.due <= (now || Date.now())).length;
    const focus = accentFocusSounds(st, 2).map(g => g.label);
    const premium = isPremiumActive(st) || !!(st.premium && !st.trialEndsAt);
    const isNew = !(st.totalAnswered > 0) && !placementOf(st);
    const wb = winbackInfo(st.lastDay, today);
    let next;
    if (isNew) next = { action: 'placement', label: '🎯 Check my level — 3 min' };
    else if (!dailyDone) next = { action: 'daily', label: '▶ Start Daily Quest · 5:00' };
    else if (due > 0 && premium) next = { action: 'review', label: '📓 Review ' + due + ' due mistake' + (due === 1 ? '' : 's') };
    else if (due > 0) next = { action: 'premium', label: '🔒 Premium: review ' + due + ' due mistake' + (due === 1 ? '' : 's') };
    else if (focus.length && premium) next = { action: 'speaking', label: '🗣️ Accent Training: ' + focus[0] };
    else next = { action: 'daily', label: '▶ Daily Quest again — new questions' };
    return { dailyDone, streak: st.streak || 0, due, accentFocus: focus, premium, isNew,
      comebackDays: wb.show ? wb.away : 0, next };
  }
  function shareText(state, url) {
    const st = state || {}; const placement = placementOf(st);
    const game = trueLevel(st).displayLevel;
    const levelBit = placement ? 'My English is about Level ' + placement.level + ' (' + placement.cefr + '). ' : '';
    return '🐾 ' + levelBit + 'HK trap: “discuss about” ❌ → “discuss” ✅. '
      + 'I reached game Level ' + game + ' on PawLevel English — know your real level, fix HK mistakes, train UK/US accent. '
      + 'Free: Level check + Daily Quest only. Beat my level: ' + url;
  }

  return { mergeProgress, todayCard, shareText, GAME_START_RATING, LEVEL_MODEL_VERSION, placementRecord, applyPlacement, placementOf, migrateLevelModel, gameLevel, checkpointSpec, DAILY_MIX_SKILLS, FREE_MODES, PREMIUM_MODES, modeAccess, isModeLocked, DAILY_QUEST_SECONDS, dailyTimeBonus, formatCountdown, completeDailyQuestTimer, listeningRate, listeningSlowRate, listeningRateLabel, FREE_LISTENING_PLAYS, EXTRA_REPLAY_COST, replayCost, extraReplaysUsed, replayDiscountFactor, discountedPoints, listeningRatingFactor, listeningRatingEligible, listeningReplayInfo, listeningReplayLabels, PRICING, annualMonthly, annualSavingPct, trialOfferEligible, firstQuestReward, GOAL_PATHS, goalPath, weakestSkill, personalisedPlan, buildChallengeParams, parseChallenge, REFERRAL_BONUS_DAYS, applyReferralBonus, dailyChallengeSeed, dailyChallenge, DAILY_CHALLENGE_BONUS, completeDailyChallenge, winbackInfo, weeklyGoalProgress, EXIT_SURVEY_OPTIONS, validateWaitlist, validateFeedback, shadowingScore, shadowSentence, ACCENTS, ACCENT_FOCUS, ACCENT_SENTENCES, accentInfo, accentSentenceView, selectAccentSentences, accentWords, wordAlignment, accentBand, accentScore, accentDiagnosis, accentConfusion, accentWordInfo, accentWordPair, accentIntrinsicSound, accentMarkParts, accentSoundProfile, accentFocusSounds, ACCENT_MASTERY_FOCUS, ACCENT_MASTERY_PRONUNCIATION, ACCENT_MASTERY_MATCH, accentMarkers, accentMarkerTypes, accentVariantEvidence, accentMarkerAssessment, accentKeyWords, accentStressTokens, accentMinimalPair, emptyAccentState, recordAccentAttempt, accentSummary, accentAccess, ACCENT_PREMIUM_SENTENCES, premiumTeaser, TRIAL_DAYS, FOUNDER_KEY, FOUNDER_CODE, founderActionFromSearch, applyFounder, stripFounder, LESSONS, trialStatus, startTrial, expireTrial, isPremiumActive, streakWithFreeze, weekKey, weeklyReset, blendPlacement, unseenRemaining, lessonFor, LEVELS, SKILLS, CORE_SKILLS, FREE_LEVEL_CAP, RATING_MIN, RATING_MAX, RATING_BAND, ratingBand, levelForRating, questionRating, expectedScore, trueRatingUpdate, ratingCredit, applyRating, evidenceFor, skillBalance, seedRating, trueLevel, checkpointTargetLevel, climbInfo, gateReasonText, islandStates, autoSyncUnlocked, adaptiveMix, selectCheckpoint, selectCheckpointWithMeta, selectSession, selectPlacementQuestion, freshRemaining, dueMistakeIds, modePool, checkpointResult, isLevelLocked, capLevel, levelForPlan, SRS_DAYS, ACHIEVEMENTS, levelForScore, nextLevel, levelFloor, scoreAnswer, masteryForLevel, canLevelUp, effectiveLevel, eloUpdate, ratingToLevel, placementEstimate, nextPlacementLevel, PLACEMENT_QUESTIONS, PLACEMENT_START_LEVEL, PLACEMENT_PRIOR_RATING, PLACEMENT_PRIOR_SD, PLACEMENT_SKILL_GROUPS, pointsForLevel, pointsLabel, POINTS_RULES, selectQuestions, srsOnWrong, srsOnCorrect, srsReviewResult, streakUpdate, weeklyTier, percentileBand, unlockedAchievements, seededRand };
});
