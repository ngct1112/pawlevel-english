/* PawLevel English — shared pure logic (browser + Node). No DOM, no storage. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NgQuestLogic = api;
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

  const FREE_LEVEL_CAP = 3; // Free plan: Levels 1-3. Premium unlocks 4-10.
  const SKILLS = ['Vocabulary','Grammar','Listening','Reading','Idioms','Business','Conversation','Spelling','Prepositions','Sentence Building'];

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

  // Scoring: difficulty 1..10 (question level). Base by band, combo + fast bonus capped, wrong deducts.
  function scoreAnswer(opts) {
    const { correct, difficulty = 1, streak = 0, seconds = null, hintUsed = false, currentScore = 0, currentLevel = 1 } = opts || {};
    if (!correct) {
      const deduct = difficulty >= 7 ? 5 : 3;
      const floor = levelFloor(currentLevel);
      const applied = -Math.min(deduct, Math.max(0, currentScore - floor));
      return { delta: applied, base: -deduct, combo: 0, fast: 0, hintCost: 0, floorProtected: applied !== -deduct };
    }
    const base = difficulty <= 3 ? 10 : difficulty <= 6 ? 15 : 25;
    const combo = Math.min(10, Math.floor(streak / 3) * 2); // +2 per 3-streak, cap +10
    const fast = (seconds !== null && seconds <= 8) ? 3 : (seconds !== null && seconds <= 15) ? 1 : 0;
    const hintCost = hintUsed ? 4 : 0;
    const delta = Math.max(2, base + combo + fast - hintCost);
    return { delta, base, combo, fast, hintCost, floorProtected: false };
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
    const unlocked = Math.max(1, Math.min(10, state.unlockedLevel || 1));
    const cur = LEVELS[unlocked - 1];
    const nxt = LEVELS[unlocked] || null;
    if (!nxt) return { ok: false, reason: 'max', current: cur, next: null };
    const mastery = masteryForLevel(state.stats, cur.level);
    if (isLevelLocked(nxt.level, state.premium)) return { ok: false, reason: 'premium', current: cur, next: nxt, mastery };
    if (state.score < nxt.threshold) return { ok: false, reason: 'score', current: cur, next: nxt, pointsNeeded: nxt.threshold - state.score, mastery };
    if (!mastery.ready) return { ok: false, reason: 'mastery', current: cur, next: nxt, mastery };
    const passed = state.checkpoints && state.checkpoints[cur.level];
    if (!passed) return { ok: false, reason: 'checkpoint', current: cur, next: nxt, mastery };
    return { ok: true, reason: 'ready', current: cur, next: nxt, mastery };
  }
  // Effective displayed level = highest level whose threshold+previous gates passed; simplified: stored unlockedLevel caps score level.
  function effectiveLevel(state) {
    const byScore = levelForScore(state.score).level;
    const unlocked = state.unlockedLevel || 1;
    return LEVELS[capLevel(Math.min(byScore, Math.max(unlocked, 1)), state.premium) - 1] || LEVELS[0];
  }

  // Elo per skill
  function eloUpdate(rating, questionLevel, correct) {
    const qRating = 800 + questionLevel * 120; // L1=920 ... L10=2000
    const expected = 1 / (1 + Math.pow(10, (qRating - rating) / 400));
    const k = 32;
    return Math.round(rating + k * ((correct ? 1 : 0) - expected));
  }
  function ratingToLevel(rating) {
    return Math.max(1, Math.min(10, Math.round((rating - 800) / 120)));
  }

  // Placement: answers [{level, correct, skill}] adaptive estimate
  function placementEstimate(answers) {
    if (!answers || !answers.length) return { level: 1, cefr: 'A1', perSkill: {}, confidence: 0 };
    let rating = 1100; const perSkill = {};
    for (const a of answers) {
      rating = eloUpdate(rating, a.level, a.correct);
      if (!perSkill[a.skill]) perSkill[a.skill] = { seen: 0, correct: 0, rating: 1100 };
      perSkill[a.skill].seen++; if (a.correct) perSkill[a.skill].correct++;
      perSkill[a.skill].rating = eloUpdate(perSkill[a.skill].rating, a.level, a.correct);
    }
    const level = ratingToLevel(rating);
    return { level, cefr: LEVELS[level - 1].cefr, rating, perSkill, confidence: Math.min(1, answers.length / 15) };
  }
  function nextPlacementLevel(answers) {
    if (!answers.length) return 4;
    const est = placementEstimate(answers);
    const last = answers[answers.length - 1];
    let lvl = est.level + (last.correct ? 1 : -1);
    // avoid repeats extremes, converge
    lvl = Math.max(1, Math.min(10, lvl));
    if (answers.length > 10) lvl = est.level;
    return lvl;
  }

  // Adaptive selection: score each candidate, pick top with seeded randomness
  function seededRand(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function selectQuestions(bank, state, opts) {
    const { count = 10, mode = 'daily', seed = Date.now() % 100000, now = Date.now() } = opts || {};
    const premium = opts && opts.premium !== undefined ? opts.premium : state.premium;
    const maxLevel = premium ? 10 : FREE_LEVEL_CAP; // normal sessions: free questions capped at L3 (placement bypasses this)
    const rand = seededRand(seed);
    const ratings = state.skillRatings || {};
    const mistakes = state.mistakes || {}; // concept -> {due, questionIds}
    const dueIds = new Set();
    Object.values(mistakes).forEach(m => { if (m.due <= now && !m.retired) (m.questionIds || []).forEach(id => dueIds.add(id)); });
    let pool = bank.filter(q => q.level <= maxLevel);
    if (mode === 'listening') pool = pool.filter(q => q.skill === 'Listening');
    if (mode === 'business') pool = pool.filter(q => q.skill === 'Business' || q.skill === 'Conversation');
    if (mode === 'checkpoint') pool = pool.filter(q => Math.abs(q.level - Math.min(state.unlockedLevel || 1, maxLevel)) <= 1);
    if (mode === 'review') pool = pool.filter(q => dueIds.has(q.id));
    if (!pool.length && mode !== 'review') pool = bank.filter(q => q.level <= maxLevel);

    const scored = pool.map(q => {
      const target = ratingToLevel(ratings[q.skill] || 1100);
      let s = 100 - Math.abs(q.level - target) * 18; // near ability
      if (dueIds.has(q.id)) s += mode === 'review' ? 80 : 45; // due reviews first
      const skillAcc = state.stats && state.stats.bySkill && state.stats.bySkill[q.skill];
      if (skillAcc && skillAcc.seen >= 5) s += (1 - skillAcc.correct / skillAcc.seen) * 30; // weak skills
      if (mode === 'weak' && skillAcc) s += (1 - (skillAcc.correct / Math.max(1, skillAcc.seen))) * 60;
      if ((state.recentIds || []).includes(q.id)) s -= 60; // avoid immediate repeats
      s += rand() * 22; // variety
      return { q, s };
    }).sort((a, b) => b.s - a.s);

    const picked = []; const skillCount = {};
    for (const { q } of scored) {
      if (picked.length >= count) break;
      if (mode === 'daily' && (skillCount[q.skill] || 0) >= 3) continue; // mix skills
      picked.push(q); skillCount[q.skill] = (skillCount[q.skill] || 0) + 1;
    }
    // fill if skill cap starved us
    if (picked.length < count) for (const { q } of scored) { if (picked.length >= count) break; if (!picked.includes(q)) picked.push(q); }
    return picked;
  }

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
    { id: 'level5', icon: '🛡️', name: 'Knighted', desc: 'Reach Level 5', test: s => !!s.premium && (s.unlockedLevel || 1) >= 5 },
    { id: 'words100', icon: '📚', name: 'Word Collector', desc: 'Master 100 words/concepts', test: s => (s.masteredConcepts || 0) >= 100 }
  ];
  function unlockedAchievements(state) { return ACHIEVEMENTS.filter(a => { try { return a.test(state); } catch (e) { return false; } }).map(a => a.id); }

  return { LEVELS, SKILLS, FREE_LEVEL_CAP, isLevelLocked, capLevel, levelForPlan, SRS_DAYS, ACHIEVEMENTS, levelForScore, nextLevel, levelFloor, scoreAnswer, masteryForLevel, canLevelUp, effectiveLevel, eloUpdate, ratingToLevel, placementEstimate, nextPlacementLevel, selectQuestions, srsOnWrong, srsOnCorrect, srsReviewResult, streakUpdate, weeklyTier, percentileBand, unlockedAchievements, seededRand };
});
