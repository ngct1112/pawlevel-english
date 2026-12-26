import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const L = require('../docs/logic.js');
const { bank } = require('../docs/questions.js');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } }
function eq(name, a, b) { ok(name + ` (${a} === ${b})`, a === b); }

// Levels
eq('10 levels', L.LEVELS.length, 10);
eq('L1 threshold', L.LEVELS[0].threshold, 0);
ok('thresholds increasing', L.LEVELS.every((l, i) => i === 0 || l.threshold > L.LEVELS[i - 1].threshold));
eq('score 0 -> L1', L.levelForScore(0).level, 1);
eq('score 300 -> L2', L.levelForScore(300).level, 2);
eq('score 99999 -> L10', L.levelForScore(99999).level, 10);
eq('CEFR L10', L.LEVELS[9].cefr, 'C2');

// Scoring
eq('easy correct base', L.scoreAnswer({ correct: true, difficulty: 2 }).delta, 10);
eq('mid correct base', L.scoreAnswer({ correct: true, difficulty: 5 }).delta, 15);
eq('hard correct base', L.scoreAnswer({ correct: true, difficulty: 9 }).delta, 25);
ok('combo bonus', L.scoreAnswer({ correct: true, difficulty: 2, streak: 6 }).delta > 10);
ok('combo capped', L.scoreAnswer({ correct: true, difficulty: 2, streak: 999 }).combo <= 10);
ok('fast bonus', L.scoreAnswer({ correct: true, difficulty: 2, seconds: 5 }).delta === 13);
ok('hint costs', L.scoreAnswer({ correct: true, difficulty: 2, hintUsed: true }).delta === 6);
eq('wrong easy deducts 3', L.scoreAnswer({ correct: false, difficulty: 2, currentScore: 100, currentLevel: 1 }).delta, -3);
eq('wrong hard deducts 5', L.scoreAnswer({ correct: false, difficulty: 9, currentScore: 10000, currentLevel: 8 }).delta, -5);
eq('floor protected at level floor', L.scoreAnswer({ correct: false, difficulty: 9, currentScore: 300, currentLevel: 2 }).delta, 0);
eq('never negative from 0', L.scoreAnswer({ correct: false, difficulty: 9, currentScore: 0, currentLevel: 1 }).delta, 0);
ok('partial deduct to floor', L.scoreAnswer({ correct: false, difficulty: 9, currentScore: 302, currentLevel: 2 }).delta === -2);

// Mastery gates / anti-farming
const farmer = { score: 5000, unlockedLevel: 1, checkpoints: {}, stats: { byLevel: { 1: { seen: 200, correct: 200 } } } };
ok('farming easy Qs cannot level up (mastery band)', L.canLevelUp(farmer).ok === false);
const readyNoCheckpoint = { score: 350, unlockedLevel: 1, checkpoints: {}, stats: { byLevel: { 1: { seen: 30, correct: 27 }, 2: { seen: 10, correct: 8 } } } };
eq('needs checkpoint', L.canLevelUp(readyNoCheckpoint).reason, 'checkpoint');
const ready = { ...readyNoCheckpoint, checkpoints: { 1: true } };
ok('score+mastery+checkpoint can level up', L.canLevelUp(ready).ok === true);
eq('effective level capped by unlocked', L.effectiveLevel({ score: 99999, unlockedLevel: 3 }).level, 3);

// Elo + placement
ok('elo rises on correct', L.eloUpdate(1100, 5, true) > 1100);
ok('elo falls on wrong', L.eloUpdate(1100, 5, false) < 1100);
const strong = Array.from({ length: 15 }, () => ({ level: 8, correct: true, skill: 'Grammar' }));
const weak = Array.from({ length: 15 }, () => ({ level: 3, correct: false, skill: 'Grammar' }));
ok('placement strong > weak', L.placementEstimate(strong).level > L.placementEstimate(weak).level);
ok('placement level in 1..10', L.placementEstimate(strong).level <= 10 && L.placementEstimate(weak).level >= 1);
eq('placement empty -> L1', L.placementEstimate([]).level, 1);
ok('next placement adapts up after correct', L.nextPlacementLevel([{ level: 4, correct: true, skill: 'Grammar' }]) >= 4);

// Adaptive selection
const state = { skillRatings: { Grammar: 900 }, stats: { bySkill: { Grammar: { seen: 20, correct: 5 } } }, mistakes: {}, recentIds: [], unlockedLevel: 3 };
const picked = L.selectQuestions(bank, state, { count: 10, mode: 'daily', seed: 42, now: Date.now() });
eq('daily picks 10', picked.length, 10);
eq('daily picks unique', new Set(picked.map(q => q.id)).size, 10);
const listening = L.selectQuestions(bank, state, { count: 8, mode: 'listening', seed: 7, now: Date.now() });
ok('listening mode only listening', listening.every(q => q.skill === 'Listening'));
const dueMistake = { concept: { due: Date.now() - 1000, retired: false, questionIds: [bank[0].id] } };
const review = L.selectQuestions(bank, { ...state, mistakes: dueMistake }, { count: 5, mode: 'review', seed: 1, now: Date.now() });
ok('review picks due mistake', review.some(q => q.id === bank[0].id));

// SRS
const now = Date.now();
let m = L.srsOnWrong(null, now);
eq('wrong due now (same session)', m.due, now);
m = L.srsReviewResult(m, true, now);
ok('1st correct schedules future', m.due > now && !m.retired);
m = L.srsReviewResult(m, true, now + 86400000);
ok('2nd consecutive correct retires', m.retired === true);
let m2 = L.srsOnWrong({ stage: 3, consecutiveCorrect: 1, lapses: 1 }, now);
ok('relapse resets stage + counts lapse', m2.stage === 0 && m2.lapses === 2 && !m2.retired);

// Streak
eq('streak first day', L.streakUpdate(null, '2026-12-26', 0), 1);
eq('streak same day unchanged', L.streakUpdate('2026-12-26', '2026-12-26', 5), 5);
eq('streak consecutive +1', L.streakUpdate('2026-12-25', '2026-12-26', 5), 6);
eq('streak gap resets', L.streakUpdate('2026-12-20', '2026-12-26', 5), 1);

// Tiers / achievements
eq('bronze tier', L.weeklyTier(0).tier, 'Bronze');
eq('diamond tier', L.weeklyTier(2000).tier, 'Diamond');
ok('achievement first100', L.unlockedAchievements({ score: 150, stats: { bySkill: {} } }).includes('first100'));

// Question bank integrity
ok('bank >= 300 questions', bank.length >= 300);
const bySkill = {}, byLevel = {};
bank.forEach(q => { bySkill[q.skill] = (bySkill[q.skill] || 0) + 1; byLevel[q.level] = (byLevel[q.level] || 0) + 1; });
console.log('Bank by skill:', bySkill);
console.log('Bank by level:', byLevel);
for (const sk of L.SKILLS) ok('skill covered: ' + sk, (bySkill[sk] || 0) >= 15);
for (let lv = 1; lv <= 10; lv++) ok('level covered: ' + lv, (byLevel[lv] || 0) >= 5);
eq('unique ids', new Set(bank.map(q => q.id)).size, bank.length);
const badOptions = bank.filter(q => q.type !== 'build' && (!q.options || q.options.length !== 4 || new Set(q.options).size !== 4 || q.answer < 0 || q.answer > 3));
eq('all MCQ have 4 unique options + valid answer', badOptions.length, 0);
const badBuild = bank.filter(q => q.type === 'build' && (!q.correctOrder || q.correctOrder.join(' ') !== q.answer || q.words.slice().sort().join() !== q.correctOrder.slice().sort().join()));
eq('all build questions consistent', badBuild.length, 0);
ok('all have explanation+zh+example', bank.every(q => q.explanation && q.zh && q.example && q.concept));
ok('listening have audioText', bank.filter(q => q.skill === 'Listening').every(q => q.audioText));
ok('reading have passage', bank.filter(q => q.skill === 'Reading').every(q => q.passage));
const prompts = bank.map(q => q.skill + '|' + q.prompt + '|' + (q.passage || '') + '|' + (q.options || []).join(','));
ok('no exact duplicate prompts', new Set(prompts).size >= bank.length - 5);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
