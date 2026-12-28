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
// Gates measured from TRUE level: rating 800 = True L3, next island L4 (Premium plan here).
const readyNoCheckpoint = { score: 0, rating: 800, ratedCount: 50, ratedBySkill: { Grammar: 15, Vocabulary: 15, Listening: 10, Reading: 10 },
  skillRatings: { Grammar: 800, Vocabulary: 810, Listening: 790, Reading: 800 }, unlockedLevel: 1, premium: true, checkpoints: {}, stats: { byLevel: {} } };
eq('rating+evidence+balance still needs checkpoint', L.canLevelUp(readyNoCheckpoint).reason, 'checkpoint');
const ready = { ...readyNoCheckpoint, checkpoints: { 3: true } };
eq('all proof gates pass -> only rating points remain (island auto-opens on crossing)', L.canLevelUp(ready).reason, 'rating');
ok('points alone cannot level up', L.canLevelUp({ score: 99999, rating: 450, ratedCount: 0, ratedBySkill: {}, unlockedLevel: 1, checkpoints: { 1: true } }).ok === false);
eq('effective level capped by unlocked', L.effectiveLevel({ score: 99999, unlockedLevel: 3 }).level, 3);

// Free cap: Levels 1-3 free, Premium unlocks 4-10 (score keeps banking, never deleted)
eq('FREE_LEVEL_CAP is 3', L.FREE_LEVEL_CAP, 3);
eq('free score 5000 -> plan level 3', L.levelForPlan(5000, false).level, 3);
ok('premium score 5000 -> higher than 3', L.levelForPlan(5000, true).level > 3);
eq('free effective level capped at 3 despite banked score+unlock', L.effectiveLevel({ score: 5000, unlockedLevel: 6, premium: false }).level, 3);
eq('premium effective level uses banked score instantly', L.effectiveLevel({ score: 5000, unlockedLevel: 6, premium: true }).level, 6);
eq('old save without premium field defaults to free cap', L.effectiveLevel({ score: 5000, unlockedLevel: 6 }).level, 3);
ok('levels 1-3 unlocked free', [1,2,3].every(lv => !L.isLevelLocked(lv, false)));
ok('levels 4-10 locked free', [4,5,6,7,8,9,10].every(lv => L.isLevelLocked(lv, false)));
ok('levels 4-10 unlocked premium', [4,5,6,7,8,9,10].every(lv => !L.isLevelLocked(lv, true)));
const summitReady = { score: 2000, rating: 1150, ratedCount: 80, ratedBySkill: { Grammar: 20, Vocabulary: 20, Listening: 20, Reading: 20 },
  skillRatings: { Grammar: 1150, Vocabulary: 1150, Listening: 1150, Reading: 1150 }, unlockedLevel: 3, premium: false, checkpoints: { 4: true, 5: true }, stats: { byLevel: {} } };
eq('free cannot level past 3 (premium gate)', L.canLevelUp(summitReady).reason, 'premium');
eq('premium past free cap: proof done, only rating climb remains', L.canLevelUp({ ...summitReady, premium: true }).reason, 'rating');

// ===== True Level Rating: anti-luck / anti-guessing / anti-farming =====
eq('rating band L1 lo', L.ratingBand(1).lo, 400);
eq('rating band L4 lo', L.ratingBand(4).lo, 940);
eq('rating band L10 hi', L.ratingBand(10).hi, 2400);
eq('levelForRating 939 -> L3', L.levelForRating(939), 3);
eq('levelForRating 940 -> L4', L.levelForRating(940), 4);
ok('expected score has guessing floor', L.expectedScore(400, 10) >= 0.25 && L.expectedScore(400, 10) < 0.3);
const hardGain = L.ratingCredit({ rating: 940, qLevel: 7, correct: true, seconds: 6 });
const easyGain = L.ratingCredit({ rating: 940, qLevel: 3, correct: true, seconds: 6 });
const easyLoss = L.ratingCredit({ rating: 940, qLevel: 2, correct: false, seconds: 6 });
ok('hard correct gains more than easy correct', hardGain.delta > easyGain.delta && easyGain.delta > 0);
ok('wrong on easy loses big', easyLoss.delta < -25);
eq('repeat earns zero rating credit', L.ratingCredit({ rating: 940, qLevel: 4, correct: true, firstAttempt: false, seconds: 6 }).delta, 0);
eq('hint correct earns zero rating gain', L.ratingCredit({ rating: 940, qLevel: 4, correct: true, hintUsed: true, seconds: 6 }).delta, 0);
ok('hint wrong is half loss', Math.abs(L.ratingCredit({ rating: 940, qLevel: 4, correct: false, hintUsed: true, seconds: 6 }).delta) < Math.abs(L.ratingCredit({ rating: 940, qLevel: 4, correct: false, seconds: 6 }).delta));
eq('too-fast correct earns zero rating credit', L.ratingCredit({ rating: 940, qLevel: 4, correct: true, seconds: 1 }).reason, 'too-fast');
eq('far-too-easy correct earns zero (anti-farm)', L.ratingCredit({ rating: 1200, qLevel: 1, correct: true, seconds: 6 }).reason, 'too-easy');
// Simulation: pure guesser (25%) answering at own level for 200 questions
let gr = 940; const grand = L.seededRand(42);
for (let i = 0; i < 200; i++) gr = L.applyRating(gr, L.ratingCredit({ rating: gr, qLevel: L.levelForRating(gr), correct: grand() < 0.25, seconds: 5, ratedCount: i }));
console.log('Guesser simulation: rating', gr, 'level', L.levelForRating(gr));
ok('guesser stays Level 1-2 after 200 questions', L.levelForRating(gr) <= 2);
// Simulation: consistent 80% at own level rises
let sr = 580;
for (let i = 0; i < 200; i++) sr = L.applyRating(sr, L.ratingCredit({ rating: sr, qLevel: L.levelForRating(sr), correct: i % 5 !== 4, seconds: 6, ratedCount: i }));
console.log('80%-at-level simulation: rating', sr, 'level', L.levelForRating(sr));
ok('consistent 80% user rises at least 2 levels', L.levelForRating(sr) >= 4);
// Simulation: farming Level 1 questions cannot pass Level 3 gate (needs 940)
let fr = 580;
for (let i = 0; i < 300; i++) fr = L.applyRating(fr, L.ratingCredit({ rating: fr, qLevel: 1, correct: true, seconds: 6, ratedCount: i }));
console.log('L1-farmer simulation: rating', fr, 'level', L.levelForRating(fr));
ok('farming L1 cannot reach Level 4 rating gate', fr < L.ratingBand(4).lo);
// Evidence / confidence
eq('provisional before 40 rated', L.evidenceFor({ ratedCount: 15, ratedBySkill: { Grammar: 15 } }).status, 'Provisional');
eq('medium confidence at 40 rated / 4 skills', L.evidenceFor({ ratedCount: 40, ratedBySkill: { Grammar: 10, Vocabulary: 10, Listening: 10, Reading: 10 } }).confidence, 'Medium');
eq('confirmed needs 100 rated + checkpoint', L.evidenceFor({ ratedCount: 120, ratedBySkill: { Grammar: 30, Vocabulary: 30, Listening: 30, Reading: 30 }, checkpoints: { 2: true } }).status, 'Confirmed');
ok('100 rated without checkpoint is not confirmed', L.evidenceFor({ ratedCount: 120, ratedBySkill: { Grammar: 30, Vocabulary: 30, Listening: 30, Reading: 30 } }).status !== 'Confirmed');
// Skill-balance gate
const unbalanced = { rating: 1700, ratedCount: 80, ratedBySkill: { Grammar: 20, Vocabulary: 20, Listening: 20, Reading: 20 },
  skillRatings: { Grammar: 1750, Vocabulary: 1700, Listening: 600, Reading: 1650 }, unlockedLevel: 5, premium: true, checkpoints: { 7: true } };
eq('one weak core skill blocks level-up', L.canLevelUp(unbalanced).reason, 'balance');
eq('weakest blocking skill named', L.skillBalance(unbalanced).blocking.skill, 'Listening');
// Checkpoint exam thresholds
const mkAnswers = n => Array.from({ length: 20 }, (_, i) => ({ skill: L.SKILLS[i % 4], correct: i < n }));
ok('checkpoint 15/20 passes (75%)', L.checkpointResult(mkAnswers(15)).passed === true);
ok('checkpoint 14/20 fails', L.checkpointResult(mkAnswers(14)).passed === false);
ok('checkpoint per-skill breakdown', Object.keys(L.checkpointResult(mkAnswers(15)).bySkill).length === 4);
const cp = L.selectCheckpoint(bank, { seenIds: [], unlockedLevel: 2 }, 3, 99);
eq('early checkpoint selects 10 questions', cp.length, 10);
eq('L4 checkpoint selects 20 questions', L.selectCheckpoint(bank,{seenIds:[]},4,99).length,20);
ok('early checkpoint 7/10 passes', L.checkpointResult(Array.from({length:10},(_,i)=>({skill:'Grammar',correct:i<7})),2).passed);
ok('early checkpoint 6/10 fails', !L.checkpointResult(Array.from({length:10},(_,i)=>({skill:'Grammar',correct:i<6})),3).passed);
ok('checkpoint questions at/near target level', cp.every(q => q.level <= 3 && q.level >= 2));
const cpFresh = L.selectCheckpoint(bank, { seenIds: cp.map(q => q.id), unlockedLevel: 2 }, 3, 7);
ok('checkpoint retake uses fresh questions', cpFresh.every(q => !cp.some(x => x.id === q.id)));
// Migration + at-risk
ok('old save seeds conservative provisional rating', L.seedRating({ score: 5000, unlockedLevel: 6 }) <= L.ratingBand(3).lo + 40);
const atRisk = L.trueLevel({ rating: 600, ratedCount: 80, ratedBySkill: { Grammar: 20, Vocabulary: 20, Listening: 20, Reading: 20 }, unlockedLevel: 4, premium: true });
ok('sustained low rating shows at-risk, no instant demotion (island kept)', atRisk.atRisk === true && atRisk.displayLevel === 4 && atRisk.level === 2);

// Elo + placement
ok('elo rises on correct', L.eloUpdate(1100, 5, true) > 1100);
ok('elo falls on wrong', L.eloUpdate(1100, 5, false) < 1100);
const strong = Array.from({ length: 15 }, () => ({ level: 8, correct: true, skill: 'Grammar' }));
const weak = Array.from({ length: 15 }, () => ({ level: 3, correct: false, skill: 'Grammar' }));
ok('placement strong > weak', L.placementEstimate(strong).level > L.placementEstimate(weak).level);
ok('placement estimate uncapped for free users', L.placementEstimate(strong).level > 3);
ok('placement level in 1..10', L.placementEstimate(strong).level <= 10 && L.placementEstimate(weak).level >= 1);
eq('placement empty -> L1', L.placementEstimate([]).level, 1);
ok('next placement adapts up after correct', L.nextPlacementLevel([{ level: 4, correct: true, skill: 'Grammar' }]) >= 4);

// Adaptive selection
const state = { skillRatings: { Grammar: 900 }, stats: { bySkill: { Grammar: { seen: 20, correct: 5 } } }, mistakes: {}, recentIds: [], unlockedLevel: 3 };
const picked = L.selectQuestions(bank, state, { count: 10, mode: 'daily', seed: 42, now: Date.now() });
eq('daily picks 10', picked.length, 10);
eq('daily picks unique', new Set(picked.map(q => q.id)).size, 10);
const freePicked = L.selectQuestions(bank, { ...state, premium: false, unlockedLevel: 6 }, { count: 10, mode: 'daily', seed: 42, now: Date.now() });
ok('free session questions capped at level 3', freePicked.length === 10 && freePicked.every(q => q.level <= 3));
const freeBusiness = L.selectQuestions(bank, { ...state, premium: false }, { count: 10, mode: 'business', seed: 3, now: Date.now() });
ok('free business mode still playable within cap', freeBusiness.length > 0 && freeBusiness.every(q => q.level <= 3));
const premiumPicked = L.selectQuestions(bank, { ...state, premium: true, unlockedLevel: 6, skillRatings: { Grammar: 1700, Vocabulary: 1700, Listening: 1700, Reading: 1700, Idioms: 1700, Business: 1700, Conversation: 1700, Spelling: 1700, Prepositions: 1700, 'Sentence Building': 1700 } }, { count: 10, mode: 'daily', seed: 42, now: Date.now() });
ok('premium session can draw above level 3', premiumPicked.some(q => q.level > 3));
const freeBizOnly = L.selectQuestions(bank, { ...state, premium: false }, { count: 10, mode: 'business', seed: 11, now: Date.now() });
ok('free business mode = real Business questions only, within cap', freeBizOnly.length === 10 && freeBizOnly.every(q => q.skill === 'Business' && q.level <= 3));
const freeHk = L.selectQuestions(bank, { ...state, premium: false }, { count: 10, mode: 'hkfixer', seed: 5, now: Date.now() });
ok('free HK Mistake Fixer mode playable within cap', freeHk.length === 10 && freeHk.every(q => q.skill === 'HK Mistake Fixer' && q.level <= 3));
const freePv = L.selectQuestions(bank, { ...state, premium: false }, { count: 10, mode: 'phrasal', seed: 5, now: Date.now() });
ok('free Phrasal Verb Power mode playable within cap', freePv.length === 10 && freePv.every(q => q.skill === 'Phrasal Verbs' && q.level <= 3));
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
ok('bank >= 500 questions', bank.length >= 500);
ok('Business Level 1-3 >= 30 (free mode)', bank.filter(q => q.skill === 'Business' && q.level <= 3).length >= 30);
ok('HK Mistake Fixer >= 60 questions', bank.filter(q => q.skill === 'HK Mistake Fixer').length >= 60);
ok('HK Mistake Fixer plenty at free levels 1-3', bank.filter(q => q.skill === 'HK Mistake Fixer' && q.level <= 3).length >= 30);
ok('HK Mistake Fixer spans levels 1-7', [1,2,3,4,5,6,7].every(lv => bank.some(q => q.skill === 'HK Mistake Fixer' && q.level === lv)));
ok('HK Mistake Fixer explanations show wrong -> right', bank.filter(q => q.skill === 'HK Mistake Fixer').every(q => q.explanation.includes('❌') && q.explanation.includes('✅')));
ok('Phrasal Verbs >= 40 questions', bank.filter(q => q.skill === 'Phrasal Verbs').length >= 40);
ok('Phrasal Verbs plenty at free levels 1-3', bank.filter(q => q.skill === 'Phrasal Verbs' && q.level <= 3).length >= 15);
ok('new skills in SKILLS profile list', L.SKILLS.includes('HK Mistake Fixer') && L.SKILLS.includes('Phrasal Verbs'));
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

// PM audit fixes: trial, freeze, weekly reset, placement blend, unseen-first, lessons
const t0=1700000000000;
const tr=L.startTrial({},t0); ok('trial starts once',tr.started&&tr.state.premium);
ok('trial active day 6',L.trialStatus(tr.state,t0+6*86400000).active);
ok('trial expired day 8',!L.trialStatus(tr.state,t0+8*86400000).active);
ok('trial cannot restart',!L.startTrial(tr.state,t0+9*86400000).started);
ok('expireTrial locks premium, keeps data',(()=>{const e=L.expireTrial({...tr.state,score:999},t0+8*86400000);return e.expired&&!e.state.premium&&e.state.score===999})());
eq('freeze saves streak after 1 missed day',L.streakWithFreeze('2026-12-24','2026-12-26',5,1).streak,6);
ok('freeze consumed',L.streakWithFreeze('2026-12-24','2026-12-26',5,1).usedFreeze);
eq('no freeze = streak resets',L.streakWithFreeze('2026-12-24','2026-12-26',5,0).streak,1);
eq('weekKey Monday',L.weekKey('2026-12-26'),'2026-12-21');
ok('weekly score resets new week',(()=>{const r=L.weeklyReset({weeklyScore:500,weekStart:'2026-12-14'},'2026-12-26');return r.reset&&r.state.weeklyScore===0&&r.state.lastWeekScore===500})());
ok('weekly score kept same week',!L.weeklyReset({weeklyScore:500,weekStart:'2026-12-21'},'2026-12-26').reset);
eq('placement never seeds game rating',L.blendPlacement(490,0,1200),490);
eq('placement retake never changes game rating',L.blendPlacement(700,150,1800),700);
ok('strict no-repeat: daily after 120 seen = 10 fresh, zero repeats',(()=>{const seen=bank.filter(q=>q.level<=3).slice(0,120).map(q=>q.id);
  const q=L.selectQuestions(bank,{seenIds:seen,recentIds:[],skillRatings:{},stats:{bySkill:{}},mistakes:{},rating:600,unlockedLevel:3},{count:10,mode:'daily',seed:42,premium:false});
  return q.length===10&&q.every(x=>!seen.includes(x.id))})());
ok('unseenRemaining counts free bank',L.unseenRemaining(bank,{seenIds:[]},false)>150);
ok('micro-lessons exist for hero modes',['hkfixer','phrasal','business'].every(m=>L.lessonFor(m)&&L.lessonFor(m).lines.length===3));


// ===== Island/level UX regression (Ct: True L3 but L2/L3 islands showed locked) =====
{
  const ctState = { rating: 850, ratedCount: 20, ratedBySkill: { Grammar: 10, Vocabulary: 10 },
    skillRatings: { Grammar: 850, Vocabulary: 850 }, unlockedLevel: 1, premium: false, checkpoints: {} };
  const isl = L.islandStates(ctState);
  eq('Ct case: True Level 3', L.trueLevel(ctState).level, 3);
  eq('Ct case: L1 reached', isl[0].state, 'reached');
  eq('Ct case: L2 reached (not locked)', isl[1].state, 'reached');
  eq('Ct case: L3 current You are here', isl[2].state, 'current');
  ok('Ct case: L1-L3 none locked', isl.slice(0, 3).every(i => !i.locked));
  ok('Ct case: current labelled still checking (no Provisional jargon)', isl[2].label.includes('You are here') && isl[2].label.includes('Still checking') && !isl[2].label.includes('Provisional'));
  eq('Ct case: L4 premium', isl[3].state, 'premium');
  const freshIsl = L.islandStates({ rating: 490, ratedCount: 0, ratedBySkill: {}, unlockedLevel: 1, premium: false, checkpoints: {} });
  ok('fresh user: free L2/L3 not shown locked', freshIsl[1].label.includes('Opens free') && !freshIsl[1].label.includes('🔒') && freshIsl[2].label === 'Not yet');
  ok('fresh user: each Premium level names itself', freshIsl[4].reason === 'Level 5 needs Premium + Level-up test' && freshIsl[9].reason === 'Level 10 needs Premium + Level-up test');
  eq('auto-sync opens claimed island to L3 with evidence', L.autoSyncUnlocked(ctState).unlockedLevel, 3);
  ok('auto-sync needs minimal evidence', L.autoSyncUnlocked({ ...ctState, ratedCount: 3 }).unlockedLevel === 1);
  ok('auto-sync never demotes claimed island', L.autoSyncUnlocked({ rating: 500, ratedCount: 80, unlockedLevel: 3, premium: false }).unlockedLevel === 3);
  const prem6 = { rating: 1400, ratedCount: 60, ratedBySkill: { Grammar: 15, Vocabulary: 15, Listening: 15, Reading: 15 },
    skillRatings: { Grammar: 1400, Vocabulary: 1400, Listening: 1400, Reading: 1400 }, unlockedLevel: 1, premium: true, checkpoints: {} };
  const isl6 = L.islandStates(prem6);
  ok('premium L6: L1-L5 reached, L6 current, none locked', isl6.slice(0, 5).every(i => i.state === 'reached') && isl6[5].state === 'current' && isl6.slice(0, 6).every(i => !i.locked));
  eq('premium L6: L7 next-locked with gate reason', isl6[6].state, 'next-locked');
  ok('next island reason: ready points to How to climb, no old name', isl6[6].reason === 'Ready — see How to climb' && !/checkpoint/i.test(isl6[6].reason));
  const confirmed = L.islandStates({ ...prem6, ratedCount: 120, checkpoints: { 6: true } });
  ok('confirmed status after 100 rated + checkpoint', confirmed[5].label.includes('Confirmed'));
  const riskIsl = L.islandStates({ rating: 600, ratedCount: 80, ratedBySkill: { Grammar: 20, Vocabulary: 20, Listening: 20, Reading: 20 }, unlockedLevel: 4, premium: true });
  ok('at-risk: claimed L4 stays current + recalibrating, L1-L3 reached', riskIsl[3].state === 'current' && riskIsl[3].label.includes('recalibrating') && riskIsl.slice(0, 3).every(i => i.state === 'reached'));
  // Checkpoint targeting
  eq('free game L3 checkpoint target = L4 (Premium)', L.checkpointTargetLevel(ctState), 4);
  eq('premium True L6 checkpoint target = L7', L.checkpointTargetLevel(prem6), 7);
  eq('checkpoint target ignores stale unlockedLevel', L.checkpointTargetLevel({ rating: 1400, unlockedLevel: 1, premium: true }), 7);
  const freeCp = L.selectQuestions(bank, { ...ctState, seenIds: [] }, { count: 20, mode: 'checkpoint', seed: 5, premium: false });
  ok('L4 checkpoint selection: 20 Qs at L3-L4 only (access gated in UI)', freeCp.length === 20 && freeCp.every(q => q.level >= 3 && q.level <= 4) && freeCp.some(q => q.level === 4));
  ok('free L4 checkpoint locked', L.isModeLocked('checkpoint', ctState));
  ok('free L2: no test mode (Levels 2-3 automatic)', L.isModeLocked('checkpoint', { rating: 490, unlockedLevel: 1, premium: false }));
  // Climb clarity maths
  const climb = L.climbInfo(ctState);
  ok('climbInfo exact remaining', climb.pointsToNext === 90 && climb.ratedRemaining === 20 && climb.ratedNeeded === 40 && climb.skillsRemaining === 2 && climb.checkpointTarget === 4 && climb.checkpointRequired === true && climb.stretchCappedByFreePlan === true);
  // Adaptive mix distribution simulation (20 daily quests each)
  function mixDist(rating, premium) {
    const skills = {}; L.SKILLS.forEach(sk => skills[sk] = rating);
    const st = { rating, skillRatings: skills, stats: { bySkill: {} }, mistakes: {}, seenIds: [], recentIds: [], premium, unlockedLevel: 1 };
    const agg = {};
    for (let seed = 1; seed <= 20; seed++) L.selectQuestions(bank, st, { count: 10, mode: 'daily', seed, premium }).forEach(q => agg[q.level] = (agg[q.level] || 0) + 1);
    return agg;
  }
  const d1 = mixDist(490, false), d3free = mixDist(850, false), d6 = mixDist(1400, true);
  console.log('Adaptive mix per 10 Qs — L1 free:', Object.fromEntries(Object.entries(d1).map(([k, v]) => [k, v / 20])),
    'L3 free:', Object.fromEntries(Object.entries(d3free).map(([k, v]) => [k, v / 20])),
    'L6 premium:', Object.fromEntries(Object.entries(d6).map(([k, v]) => [k, v / 20])));
  ok('mix L1: ~60-70% at level, ~30% stretch L2, none above L2', d1[1] / 200 >= 0.6 && d1[2] / 200 >= 0.2 && !d1[3]);
  ok('mix L3 free: capped at L3, mostly hardest L3 + some L2 review', !d3free[4] && d3free[3] / 200 >= 0.8 && d3free[2] > 0);
  ok('mix L6 premium: 60% L6, 30% stretch L7, 10% below L5', d6[6] === 120 && d6[7] === 60 && d6[5] === 20);
  eq('adaptiveMix(10) quotas 6/3/1', JSON.stringify(L.adaptiveMix(10)), JSON.stringify({ at: 6, stretch: 3, below: 1 }));
  // Due mistakes still prioritised inside the mix
  const dueQ = bank.find(q => q.level === 2);
  const withDue = L.selectQuestions(bank, { rating: 850, skillRatings: {}, stats: { bySkill: {} }, seenIds: [], recentIds: [],
    mistakes: { c: { due: Date.now() - 1000, retired: false, questionIds: [dueQ.id] } }, premium: false },
    { count: 10, mode: 'daily', seed: 9, premium: false });
  ok('due mistake EXCLUDED from daily (repeats only in Mistake Review)', !withDue.some(q => q.id === dueQ.id));
  const dueReview = L.selectQuestions(bank, { rating: 850, skillRatings: {}, stats: { bySkill: {} }, seenIds: [dueQ.id], recentIds: [],
    mistakes: { c: { due: Date.now() - 1000, retired: false, questionIds: [dueQ.id] } }, premium: false },
    { count: 10, mode: 'review', seed: 9, premium: false });
  ok('due mistake repeats in Mistake Review', dueReview.some(q => q.id === dueQ.id));
}

// ===== No-repeat policy (Ct: no same questions unless checking mistakes) =====
{
  const seen100 = bank.filter((q, i) => q.level <= 3 && q.skill !== 'Listening' && i % 2 === 0).slice(0, 100).map(q => q.id); // spread across skills; free Listening pool is only 9, tested separately below
  const seenSet = new Set(seen100);
  const base = { rating: 700, skillRatings: {}, stats: { bySkill: {} }, mistakes: {}, seenIds: seen100, recentIds: [], premium: false, unlockedLevel: 3 };
  for (const [mode, count] of [['daily',10],['quick',5],['weak',10],['hkfixer',10],['phrasal',10],['business',10],['listening',8]]) {
    const sel = L.selectSession(bank, base, { count, mode, seed: 17, premium: false });
    ok('no-repeat ' + mode + ': zero seen after 100 seen', sel.questions.length === count && sel.questions.every(q => !seenSet.has(q.id)) && sel.recycledCount === 0 && sel.freshCount === count);
  }
  // Premium daily also strict
  const premSel = L.selectSession(bank, { ...base, premium: true, rating: 1400 }, { count: 10, mode: 'daily', seed: 4, premium: true });
  ok('no-repeat premium daily: zero seen', premSel.questions.every(q => !seenSet.has(q.id)) && premSel.recycledCount === 0);
  // Sequential quests never repeat until fresh pool drains (simulate answering)
  {
    let seenIds = [], repeats = 0, total = 0;
    for (let round = 0; round < 15; round++) {
      const sel = L.selectSession(bank, { rating: 700, skillRatings: {}, stats: { bySkill: {} }, mistakes: {}, seenIds, recentIds: [], premium: false },
        { count: 10, mode: 'daily', seed: 100 + round, premium: false });
      repeats += sel.questions.filter(q => seenIds.includes(q.id)).length;
      total += sel.questions.length;
      seenIds = seenIds.concat(sel.questions.map(q => q.id));
    }
    ok('15 sequential daily quests: 150 questions, zero repeats', total === 150 && repeats === 0);
  }
  // Exhausted small pool recycles least-recently-seen first
  const tiny = Array.from({ length: 12 }, (_, i) => ({ id: 't' + i, skill: 'Grammar', level: 2, type: 'mcq', prompt: 'p' + i }));
  const tinyState = { rating: 700, skillRatings: {}, stats: { bySkill: {} }, mistakes: {}, premium: false };
  const exhausted = L.selectSession(tiny, { ...tinyState, seenIds: tiny.map(q => q.id) }, { count: 10, mode: 'daily', seed: 3, premium: false });
  ok('exhausted pool: all recycled, oldest 10 first', exhausted.freshCount === 0 && exhausted.recycledCount === 10 &&
    JSON.stringify([...exhausted.recycledIds].sort()) === JSON.stringify(tiny.slice(0, 10).map(q => q.id).sort()) && exhausted.exhausted === true);
  const partial = L.selectSession(tiny, { ...tinyState, seenIds: tiny.slice(0, 8).map(q => q.id) }, { count: 10, mode: 'daily', seed: 3, premium: false });
  ok('partial pool: 4 fresh + 6 oldest recycled', partial.freshCount === 4 && partial.recycledCount === 6 &&
    partial.questions.filter(q => ['t8','t9','t10','t11'].includes(q.id)).length === 4 &&
    JSON.stringify([...partial.recycledIds].sort()) === JSON.stringify(tiny.slice(0, 6).map(q => q.id).sort()));
  // Checkpoint fresh-first, then oldest recycled with meta
  const cpSeen = bank.filter((q, i) => q.level <= 3 && i % 2 === 0).slice(0, 100).map(q => q.id);
  const cpMeta = L.selectCheckpointWithMeta(bank, { seenIds: cpSeen }, 3, 11);
  ok('checkpoint fresh-first: zero seen while fresh remain', cpMeta.questions.length === 10 && cpMeta.recycledCount === 0 && cpMeta.questions.every(q => !cpSeen.includes(q.id)));
  const cpTiny = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i, skill: L.SKILLS[i % 6], level: i % 2 ? 4 : 3, type: 'mcq', prompt: 'cp' + i }));
  const cpEx = L.selectCheckpointWithMeta(cpTiny, { seenIds: cpTiny.slice(0, 25).map(q => q.id) }, 4, 5);
  ok('checkpoint exhausted: 5 fresh + 15 oldest recycled, meta honest', cpEx.questions.length === 20 && cpEx.freshCount === 5 && cpEx.recycledCount === 15 &&
    JSON.stringify([...cpEx.recycledIds].sort()) === JSON.stringify(cpTiny.slice(0, 15).map(q => q.id).sort()));
  // Placement avoids seen when a fresh alternative exists; else least-recently-seen
  const near = bank.filter(q => q.type !== 'build' && q.level === 3 && q.skill !== 'Sentence Building');
  const onlyFresh = near[near.length - 1];
  const pl = L.selectPlacementQuestion(bank, { seenIds: near.filter(q => q.id !== onlyFresh.id).map(q => q.id) }, { level: 3, excludeIds: [], seed: 8, answers: [] });
  eq('placement picks the one unseen near-level question', pl.id, onlyFresh.id);
  const plOld = L.selectPlacementQuestion(tiny.map(q => ({ ...q, level: 3 })), { seenIds: tiny.map(q => q.id) }, { level: 3, excludeIds: [], seed: 8 });
  eq('placement all-seen falls back to least-recently-seen', plOld.id, 't0');
  const listenSeen = bank.filter(q => q.skill === 'Listening' && q.level <= 3).map(q => q.id);
  const listenEx = L.selectSession(bank, { ...base, seenIds: listenSeen }, { count: 8, mode: 'listening', seed: 2, premium: false });
  ok('listening pool exhausted (75 free): recycles oldest, labelled in meta', listenSeen.length === 75 && listenEx.freshCount === 0 && listenEx.recycledCount === 8 &&
    listenEx.recycledIds.every(id => listenSeen.includes(id))); // oldest within adaptive level buckets
  ok('freshRemaining per mode', L.freshRemaining(bank, { seenIds: seen100, mistakes: {} }, false, 'hkfixer') ===
    bank.filter(q => q.skill === 'HK Mistake Fixer' && q.level <= 3 && !seenSet.has(q.id)).length);
}

// ===== UI smoke test (regression: renderPremium undefined `ts` blanked the play screen) =====
// Executes logic.js + questions.js + the real inline script in a VM with DOM stubs,
// then plays through load -> primaryAction -> question -> answer -> next, every mode,
// placement, premium and navigation. safeRender logs via console.error, so any render
// crash fails here instead of being silently swallowed.
{
  const fs = await import('node:fs');
  const vm = await import('node:vm');
  const html = fs.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  const logicSrc = fs.readFileSync(new URL('../docs/logic.js', import.meta.url), 'utf8');
  const bankSrc = fs.readFileSync(new URL('../docs/questions.js', import.meta.url), 'utf8');
  const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  ok('no old mascot name remains (word-boundary)', !/\bN[g]\b/.test(html + logicSrc + bankSrc + readme));
  ok('no flag emoji anywhere (Windows renders it as letters)', !/[\u{1F1E6}-\u{1F1FF}]{2}/u.test(html + logicSrc + bankSrc + readme));
  ok('no HK HK duplication', !(html + logicSrc + bankSrc + readme).includes('HK HK'));
  ok('HK prompts clean', bankSrc.includes("'HK trap — choose the correct sentence:'") && bankSrc.includes("'Spot the mistake — which sentence is correct?'"));
  ok('HK badge marker used instead of flag', html.includes('hk-badge'));
  ok('free modes copy in app', html.includes('Free: Level check + Daily Quest only. Premium: everything else.'));
  ok('no free accent taster copy anywhere', !/free taster|daily accent taster/i.test(html + logicSrc + readme));
  ok('seenIds order maintained as last-seen order', html.includes('order = last-seen order'));
  ok('mascot renamed to Paw', html.includes('I’m Paw') && !/\bNg\b/.test(html.replace(/ngct1112/g,'')));
  ok('map renders from islandStates + game copy', html.includes('L.islandStates(S)') && html.includes('Next step to Level') && html.includes('Everyone starts at Level 1'));
  ok('globals renamed PawLevelLogic/PawLevelBank', html.includes('window.PawLevelLogic') && logicSrc.includes('root.PawLevelLogic') && bankSrc.includes('root.PawLevelBank'));
  const sw = fs.readFileSync(new URL('../docs/sw.js', import.meta.url), 'utf8');
  ok('service worker cache bumped to pawlevel-v29', sw.includes("pawlevel-v29"));
  const inline = html.match(/<script>([\s\S]*)<\/script>\s*<\/body>/)[1];
  const errors = [];
  class El {
    constructor(id) { this.id = id || ''; this.innerHTML = ''; this.textContent = ''; this.value = '';
      this.style = {}; this.dataset = {}; this.disabled = false; this.children = [];
      const set = new Set();
      this.classList = { add: c => set.add(c), remove: c => set.delete(c),
        toggle: (c, f) => { if (f === undefined ? !set.has(c) : f) set.add(c); else set.delete(c); },
        contains: c => set.has(c) };
    }
    appendChild(c) { this.children.push(c); return c; }
    remove() {} click() { if (this.onclick) this.onclick(); }
  }
  const els = {};
  const views = ['home','play','notebook','progress','league','premium'].map(v => { const e = new El('view-' + v); els['view-' + v] = e; return e; });
  const navBtns = ['home','notebook','progress','league','premium'].map(v => { const e = new El(); e.dataset.view = v; return e; });
  const store = {};
  const mockRecs = [];
  class MockSpeechRecognition {
    constructor() { this.started = false; this.stopped = false; this.aborted = false; mockRecs.push(this); }
    start() { this.started = true; }
    stop() { this.stopped = true; }
    abort() { this.aborted = true; }
  }
  const sandbox = {
    console: { log: () => {}, error: (...a) => errors.push(a.join(' ')) },
    document: {
      body: new El('body'),
      getElementById: id => els[id] || (els[id] = new El(id)),
      querySelectorAll: sel => sel === '.view' ? views : sel === '.bottomnav button' ? navBtns : [],
      createElement: () => new El(),
    },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    navigator: {},
    location: { protocol: 'file:', search: '', href: 'file:///index.html' },
    speechSynthesis: { cancel() {}, speak() {} },
    SpeechRecognition: MockSpeechRecognition,
    SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
    confirm: () => true,
    setTimeout, clearTimeout, URL, URLSearchParams, Blob,
  };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.scrollTo = () => {};
  vm.createContext(sandbox);
  vm.runInContext(logicSrc, sandbox);
  vm.runInContext(bankSrc, sandbox);
  let loadError = null;
  try { vm.runInContext(inline, sandbox); } catch (e) { loadError = e; }
  ok('inline script loads + initial renderAll without throwing', !loadError);
  const qa = () => els.questionArea.innerHTML;
  const hasQuestion = () => qa().includes('class="opt"') || qa().includes('wordbank');
  // Primary CTA path Ct used: play/continue must show a question (lesson first time, then question)
  sandbox.primaryAction();
  if (!hasQuestion()) sandbox.renderQuestion(); // dismiss micro-lesson
  ok('primaryAction shows a question with options', hasQuestion() && qa().includes('prompt'));
  sandbox.answerMCQ(0);
  ok('answering shows feedback', els.feedback.innerHTML.length > 20);
  sandbox.nextQuestion();
  ok('continue/next shows next question', hasQuestion());
  vm.runInContext('S.premium=true;save();', sandbox); // trial/premium unlocks all modes
  for (const mode of ['daily','hkfixer','phrasal','quick','weak','listening','business']) {
    sandbox.startSession(mode);
    if (!hasQuestion()) sandbox.renderQuestion();
    ok('mode ' + mode + ' renders a question', hasQuestion());
    sandbox.answerMCQ(0); sandbox.nextQuestion();
  }
  sandbox.startSession('daily');
  if (!hasQuestion()) sandbox.renderQuestion();
  sandbox.useHint(); sandbox.toggleZh(); sandbox.toggleZh();
  for (let i = 0; i < 12 && hasQuestion(); i++) { sandbox.answerMCQ(0); sandbox.nextQuestion(); }
  ok('full quest finishes with results screen', qa().includes('Quest complete'));
  sandbox.quitSession(); sandbox.showView('notebook'); sandbox.showView('progress');
  sandbox.startSession('review'); // no due mistakes yet or a review question: must not crash
  ok('review mode does not crash', true);
  sandbox.startPlacement();
  ok('placement renders a question', hasQuestion());
  for (let i = 0; i < 15; i++) { sandbox.answerMCQ(0); sandbox.nextQuestion(); }
  ok('placement finishes with a level result', qa().includes('Level'));
  try {
    for (const v of ['home','notebook','progress','league','premium','play']) sandbox.showView(v);
    sandbox.renderPremium(); sandbox.togglePremiumPreview(); sandbox.renderAll();
    sandbox.setGoal('Workplace'); sandbox.islandTap(5); sandbox.islandTap(2);
  } catch (e) { errors.push('direct render call threw: ' + e.message); }
  // Ct regression in the real UI: True L3 rating, claimed island still 1, free plan
  vm.runInContext("S.rating=850;S.ratedCount=20;S.ratedBySkill={Grammar:10,Vocabulary:10};S.unlockedLevel=1;S.premium=false;S.trialEndsAt=null;S.checkpoints={};renderAll();", sandbox);
  const mapHtml = els.levelMap.innerHTML;
  ok('UI map: L2 reached + L3 You are here, not locked', mapHtml.includes('Level 2') && mapHtml.includes('✅ Reached') && mapHtml.includes('📍 You are here'));
  ok('UI climb box: free L3 needs Premium + Level-up test', els.levelNext.textContent.includes('Level 4 needs Premium + Level-up test') && els.gateRow.innerHTML.includes('Level 4 needs Premium + Level-up test'));
  ok('UI auto-sync claimed island to 3', vm.runInContext("S.unlockedLevel", sandbox) === 3);
  sandbox.startSession('checkpoint');
  ok('UI free L4 Level-up test locked to Premium', vm.runInContext('session', sandbox) === null && els['view-premium'].classList.contains('active'));
  ok('UI mode lists have no Level-up test card', !els.modeGrid.innerHTML.includes('Level-up test') && !els.modeGridMore.innerHTML.includes('Level-up test') && !els.modeGrid.innerHTML.includes('Checkpoint'));
  // Premium but not ready: no test button anywhere in climb box.
  vm.runInContext("S.premium=true;S.rating=850;S.ratedCount=20;S.ratedBySkill={Grammar:10,Vocabulary:10};S.skillRatings={Grammar:850,Vocabulary:850};S.unlockedLevel=3;S.checkpoints={};renderAll();", sandbox);
  ok('UI premium not ready: no Level-up test in climb box', !els.levelNext.textContent.includes('Level-up test') && !els.gateRow.innerHTML.includes('Level-up test'));
  sandbox.quitSession(); sandbox.startSession('checkpoint');
  ok('UI premium not ready: test cannot start', vm.runInContext('session', sandbox) === null);
  // Premium + ready: test appears only in climb box and starts 20 questions.
  vm.runInContext("S.ratedCount=40;S.ratedBySkill={Grammar:10,Vocabulary:10,Listening:10,Reading:10};S.skillRatings={Grammar:850,Vocabulary:850,Listening:850,Reading:850};renderAll();", sandbox);
  ok('UI premium ready: climb box offers Level-up test', els.levelNext.textContent.includes('Ready? Take the Level-up test: 20 questions, pass 15. Pass = Level 4 opens.') && els.gateRow.innerHTML.includes('Level-up test') && els.gateRow.innerHTML.includes('20 questions, pass 15'));
  sandbox.startSession('checkpoint');
  ok('UI ready Level-up test starts 20 questions', vm.runInContext('session && session.queue.length', sandbox) === 20 && els.sessionTitle.textContent.includes('Level-up test'));
  sandbox.quitSession();
  // Free notebook + primary CTA: mistakes saved, review locked, Daily Quest instead.
  vm.runInContext("S.premium=false;S.trialEndsAt=null;S.totalAnswered=20;S.mistakes={trap:{due:0,retired:false,count:1,sample:'discuss about',questionIds:[]}};renderAll();", sandbox);
  ok('UI free notebook locked with simple copy', els.notebookList.innerHTML.includes('Premium: review your mistakes') && els.notebookReviewBtn.textContent.includes('See Premium to review mistakes'));
  sandbox.primaryAction();
  ok('UI free primary CTA goes to Daily Quest, not locked review', vm.runInContext('session && session.mode', sandbox) === 'daily');
  sandbox.primaryAction();
  if (!hasQuestion()) sandbox.renderQuestion();
  ok('play still shows question after premium/goal/navigation', hasQuestion());
  // Accent Training is Premium-only (Ct): free card is locked in the
  // Premium section and opens Premium; Premium/trial can choose + start.
  vm.runInContext("S.premium=false;S.premiumPaid=false;S.trialEndsAt=null;S.accent={choice:'uk',best:{},first:{},attempts:{},awarded:{},sessions:0,tasterDate:'2026-12-26'};renderAll();", sandbox);
  ok('UI free accent card locked in Premium section', !els.modeGrid.innerHTML.includes('Accent Training') && els.modeGridMore.innerHTML.includes('Accent Training') && els.modeGridMore.innerHTML.includes('🔒 Premium') && els.modeGridMore.innerHTML.includes('🔒 See Premium') && els.modeGridMore.innerHTML.includes('Premium · UK/US accent match') && els.modeGridMore.innerHTML.includes('openPremiumAccent()') && !els.modeGridMore.innerHTML.includes('startSpeaking()'));
  sandbox.openPremiumAccent(); // the locked card's click action
  ok('UI free accent click opens Premium with clear reason + trial', els['view-premium'].classList.contains('active') && els.premiumSummitMsg.innerHTML.includes('Accent Training is a Premium feature') && els.premiumSummitMsg.innerHTML.includes('Pronunciation = clear sounds') && els.premiumSummitMsg.innerHTML.includes('accent = UK or US way') && els.premiumSummitMsg.innerHTML.includes('free 7-day Premium trial') && vm.runInContext('accentSession', sandbox) === null);
  sandbox.startSpeaking();
  ok('UI free accent direct start blocked to Premium, no session', els['view-premium'].classList.contains('active') && vm.runInContext('accentSession', sandbox) === null && !qa().includes('Start UK training') && !qa().includes('Start US training'));
  sandbox.chooseAccent('us'); sandbox.startAccentSession();
  ok('UI free accent choose/start impossible', els['view-premium'].classList.contains('active') && vm.runInContext('accentSession', sandbox) === null && vm.runInContext('S.accent.choice', sandbox) === 'uk');
  vm.runInContext("S.premium=true;S.trialUsed=true;S.trialEndsAt=Date.now()+86400000;renderAll();", sandbox);
  ok('UI trial accent card unlocked with Start', els.modeGridMore.innerHTML.includes('Accent Training') && els.modeGridMore.innerHTML.includes('startSpeaking()') && !els.modeGridMore.innerHTML.includes('🔒 See Premium'));
  sandbox.startSpeaking();
  ok('UI premium accent entry shows UK/US choice + unlimited', qa().includes('UK accent') && qa().includes('US accent') && qa().includes('Premium: unlimited training') && qa().includes('Start UK training'));
  sandbox.chooseAccent('us');
  ok('UI premium accent choose US works', qa().includes('Start US training') && vm.runInContext('S.accent.choice', sandbox) === 'us');
  sandbox.startAccentSession();
  ok('UI premium accent starts 5 sentences with listen', vm.runInContext('accentSession && accentSession.queue.length', sandbox) === 5 && qa().includes('Sentence 1 of 5') && qa().includes('Listen'));
  sandbox.startAccentSession(); // Practice again: unlimited, no daily cap
  ok('UI premium accent unlimited repeat session', vm.runInContext('accentSession && accentSession.queue.length', sandbox) === 5 && qa().includes('Sentence 1 of 5'));
  // Premium order by attractiveness (Ct): home cards + comparison table.
  vm.runInContext('renderAll();', sandbox);
  const premiumOrder = ['Accent Training','HK Mistake Fixer','Phrasal Verb Power','Mistake Review','Weak-Spot Training','Listening Sprint','Business English','Daily Challenge','Quick 5'];
  const cardIdx = premiumOrder.map(n => els.modeGridMore.innerHTML.indexOf(n));
  ok('UI premium cards ordered by attractiveness', cardIdx.every((v,i) => v >= 0 && (i === 0 || v > cardIdx[i-1])));
  ok('UI free cards Daily Quest then Check My Level, no premium modes',
    els.modeGrid.innerHTML.indexOf('Daily Quest') >= 0 &&
    els.modeGrid.innerHTML.indexOf('Daily Quest') < els.modeGrid.innerHTML.indexOf('Check My Level') &&
    premiumOrder.every(n => !els.modeGrid.innerHTML.includes(n)));
  const cmpStart = html.indexOf('<table class="compare">');
  const compareHtml = html.slice(cmpStart, html.indexOf('</table>', cmpStart));
  const cmpIdx = premiumOrder.map(n => compareHtml.indexOf(n));
  ok('UI premium comparison ordered by attractiveness', cmpIdx.every((v,i) => v >= 0 && (i === 0 || v > cmpIdx[i-1])));
  // Speaking must always stop (Ct bug): mock recognition lifecycle.
  const recResult = (t, isFinal) => { const r = [{ transcript: t }]; r.isFinal = isFinal; return r; };
  sandbox.startSpeaking(); sandbox.startAccentSession();
  const targetText = vm.runInContext('accentSession.queue[0].text', sandbox);
  sandbox.recordAccent();
  let rec = mockRecs[mockRecs.length - 1];
  ok('UI accent recording shows big red Stop + still-listening copy (no auto-stop pressure)',
    rec.started && vm.runInContext('accentSession.listening', sandbox) === true &&
    qa().includes('⏹ Stop') && qa().includes('btn danger') && qa().includes('Tap Stop when done') && qa().includes('Still listening') && !qa().includes('Auto-stop in') && vm.runInContext('accentSession.listenSeconds', sandbox) >= 20);
  const recCountBeforeDouble = mockRecs.length;
  sandbox.recordAccent(); // double-start guard
  ok('UI accent double-start guarded', mockRecs.length === recCountBeforeDouble && vm.runInContext('accentSession.listening', sandbox) === true);
  rec.onresult({ resultIndex: 0, results: [recResult(targetText, false)] }); // interim only, no final
  sandbox.stopAccentRecording(); // user taps Stop
  ok('UI accent user Stop calls rec.stop()', rec.stopped === true);
  rec.onend();
  ok('UI accent user Stop scores interim transcript, not stuck',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    vm.runInContext('accentSession.currentResult && accentSession.currentResult.score.pct', sandbox) === 100 &&
    qa().includes('Pronunciation accuracy: 100%') && qa().includes('accent match') && !qa().includes('⏹ Stop'));
  rec.onend(); // late onend is a no-op, no double score
  ok('UI accent late onend no double-score', vm.runInContext('accentSession.currentResult.score.pct', sandbox) === 100);
  // Error clears listening with a clear retry message.
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  rec.onerror({ error: 'no-speech' }); // 1st no-speech: seamless restart, not a dead end
  ok('UI accent no-speech restarts instead of finishing',
    vm.runInContext('accentSession.listening', sandbox) === true && mockRecs.length > 0 &&
    mockRecs[mockRecs.length - 1] !== rec && qa().includes('Still listening'));
  rec.onend(); // stale recogniser onend ignored after restart
  ok('UI accent stale onend after restart ignored', vm.runInContext('accentSession.listening', sandbox) === true);
  rec = mockRecs[mockRecs.length - 1]; rec.onerror({ error: 'no-speech' }); // 2nd: restart again
  rec = mockRecs[mockRecs.length - 1]; rec.onerror({ error: 'no-speech' }); // 3rd: gentle message
  ok('UI accent repeated no-speech: gentle message, no score, not stuck',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    qa().includes('did not hear') && qa().includes('Try again') && !qa().includes('⏹ Stop'));
  // Stop with nothing heard: clear message, no fake score.
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  sandbox.stopAccentRecording(); rec.onend();
  ok('UI accent stop with no speech: message, no score, not stuck',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    vm.runInContext('accentSession.currentResult', sandbox) === null && qa().includes('did not hear'));
  // Auto-stop timeout: capture the scheduled timer and fire it.
  const realSetTimeout = sandbox.setTimeout; const capturedTimers = [];
  sandbox.setTimeout = (fn, ms, ...a) => { capturedTimers.push({ fn, ms }); return realSetTimeout(fn, ms, ...a); };
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  sandbox.setTimeout = realSetTimeout;
  const autoTimer = capturedTimers.find(t => t.ms >= 20000 && t.ms <= 25000);
  ok('UI accent max cap timer scheduled 20-25s (manual Stop primary)', !!autoTimer &&
    vm.runInContext('accentSession.listenSeconds', sandbox) >= 20 &&
    vm.runInContext('accentSession.listenSeconds', sandbox) <= 25);
  rec.onresult({ resultIndex: 0, results: [recResult(targetText, false)] });
  autoTimer.fn(); // timeout fires -> stopAccentRecording('timeout')
  ok('UI accent max cap calls rec.stop()', rec.stopped === true);
  rec.onend();
  ok('UI accent max cap scores + not stuck',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    vm.runInContext('accentSession.currentResult && accentSession.currentResult.score.pct', sandbox) === 100);
  // Ct bug: auto-stop before sentence finished. Premature onend must restart
  // seamlessly, keep transcript, dedupe overlap, and only manual Stop scores.
  sandbox.startSpeaking(); sandbox.startAccentSession();
  const mergeFn = vm.runInContext('mergeAccentTranscript', sandbox);
  ok('accent transcript merge dedupes overlap', mergeFn('think about it', 'about it and tell me') === 'think about it and tell me' && mergeFn('', 'hello') === 'hello' && mergeFn('hello', '') === 'hello');
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  const recsBeforePremature = mockRecs.length;
  rec.onresult({ resultIndex: 0, results: [recResult('think about', false)] });
  rec.onend(); // phone ends recognition mid-sentence
  ok('UI accent premature onend restarts, still listening, no score yet',
    mockRecs.length === recsBeforePremature + 1 &&
    vm.runInContext('accentSession.listening', sandbox) === true &&
    vm.runInContext('accentSession.currentResult', sandbox) === null &&
    qa().includes('Still listening') && qa().includes('⏹ Stop'));
  rec = mockRecs[mockRecs.length - 1];
  rec.onresult({ resultIndex: 0, results: [recResult('about it and tell me tomorrow', true)] }); // overlap 'about'
  ok('UI accent transcript accumulates across restart without duplication',
    vm.runInContext('accentSession.transcript', sandbox) === 'think about it and tell me tomorrow' &&
    vm.runInContext('accentSession.listening', sandbox) === true); // final still does not finish
  sandbox.stopAccentRecording(); rec.onend();
  const attemptsAfterManual = vm.runInContext('accentSession.currentResult && accentSession.currentResult.attempts', sandbox);
  rec.onend(); // late onend: no double score
  ok('UI accent manual Stop after restart scores once',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    vm.runInContext('accentSession.currentResult.attempts', sandbox) === attemptsAfterManual &&
    qa().includes('Pronunciation accuracy'));
  // Silence finish: speech + 3.5s quiet finishes; no speech never silence-finishes.
  const realSetTimeout2 = sandbox.setTimeout; const silenceTimers = [];
  sandbox.setTimeout = (fn, ms, ...a) => { silenceTimers.push({ fn, ms }); return realSetTimeout2(fn, ms, ...a); };
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  rec.onresult({ resultIndex: 0, results: [recResult(vm.runInContext('accentSession.queue[accentSession.idx].text', sandbox), false)] });
  sandbox.setTimeout = realSetTimeout2;
  const silenceTimer = silenceTimers.find(t => t.ms === 3500);
  ok('UI accent silence timer 3.5s scheduled after speech', !!silenceTimer && vm.runInContext('accentSession.listening', sandbox) === true);
  vm.runInContext('accentSession.lastSpeechAt = Date.now() - 4000;', sandbox);
  silenceTimer.fn(); // 3.5s quiet elapsed -> stop
  ok('UI accent silence finish stops recogniser', rec.stopped === true);
  rec.onend();
  ok('UI accent silence finish scores full transcript, not stuck',
    vm.runInContext('accentSession.listening', sandbox) === false &&
    vm.runInContext('accentSession.currentResult && accentSession.currentResult.score.pct', sandbox) === 100);
  // Abort on home / next: mic killed, no stuck state.
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  sandbox.showView('home');
  ok('UI accent home aborts recording', rec.aborted === true && vm.runInContext('accentSession.listening', sandbox) === false);
  sandbox.startSpeaking(); sandbox.startAccentSession(); sandbox.recordAccent();
  rec = mockRecs[mockRecs.length - 1];
  sandbox.nextAccent();
  ok('UI accent next aborts recording', rec.aborted === true && vm.runInContext('accentSession.listening', sandbox) === false && qa().includes('Sentence 2 of 5'));
  // Accent method (Ct + ELSA/BoldVoice): record first, tips AFTER only,
  // detailed cards only for mismatched words, mastery retry, sound profile.
  sandbox.startSpeaking(); sandbox.startAccentSession();
  vm.runInContext("accentSession.queue=[Object.assign({},accentSession.queue[0],{text:'Think about it and tell me tomorrow.',focus:'th',focusLabel:'th sound',sound:'th',tip:'Put your tongue between your teeth',zh:'th tip',mouth:'Tongue tip between your teeth, blow air out.',mouthZh:'mouth zh',ukUsDiff:'Same in UK and US for this sound.',keyWords:[{word:'think',respell:'THINGK',ipaUK:'θɪŋk',ipaUS:'θɪŋk'}],minimalPair:{pair:['think','sink'],pairWords:['think','sink'],pairAccents:['uk','uk']},stress:[{word:'Think',stressed:true},{word:'about',stressed:false}]})];accentSession.idx=0;renderAccent();", sandbox);
  ok('UI accent BEFORE record: clean screen, no tips/focus/key words/pair',
    qa().includes('THINK') && qa().includes('Listen') && qa().includes('Slow') && qa().includes('Record') &&
    !qa().includes('Focus sound') && !qa().includes('Mouth:') && !qa().includes('THINGK') &&
    !qa().includes('Sound pair') && !qa().includes('th tip') && !qa().includes('Tongue tip'));
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  rec.onresult({ resultIndex: 0, results: [recResult('sink about it and tell me tomorrow', true)] });
  sandbox.stopAccentRecording(); rec.onend(); // final alone does not finish; manual Stop scores
  ok('UI accent AFTER record: pronunciation + accent-match scores + coach + mismatch card only for think',
    qa().includes('Pronunciation accuracy') && qa().includes('accent match') &&
    !qa().includes('Words heard') && !qa().includes('Clear sounds') && !qa().includes('Accent focus') &&
    qa().includes('Paw coach') && qa().includes('🗣️ Pronunciation tips (1)') && qa().includes('accent tips') &&
    qa().includes('not enough marker words in this sentence') && qa().includes('Likely th') &&
    qa().includes('<mark>TH</mark>INGK') && qa().includes('<mark>θ</mark>') && qa().includes('Mouth:') &&
    qa().includes('Hear “think” — UK vs US') && qa().includes('think (UK)') && qa().includes('think (US)') && qa().includes('Sound contrast') && qa().includes('UK: THINGK') && qa().includes('Hear word slow') && qa().includes('Drill this word') &&
    qa().includes('Play model') && qa().includes('about ✓') && !qa().includes('❌ “about”'));
  ok('UI accent mastery: retry suggested under pronunciation 85 / accent 75, Next anyway available',
    qa().includes('Retry to master') && qa().includes('Pronunciation 85%+') && qa().includes('not enough marker words') &&
    qa().includes('Retry sentence') && qa().includes('anyway →'));
  ok('UI accent sound profile recorded from attempt',
    vm.runInContext('S.accent.sounds.th && S.accent.sounds.th.attempts', sandbox) >= 1);
  sandbox.selectWeakWord('think');
  ok('UI accent drill panel opens from mismatch card', qa().includes('Drill: “think”') && qa().includes('Say just this word'));
  sandbox.recordAccent('think'); rec = mockRecs[mockRecs.length - 1];
  rec.onresult({ resultIndex: 0, results: [recResult('think', true)] });
  sandbox.stopAccentRecording(); rec.onend(); // final alone does not finish; manual Stop scores
  ok('UI accent weak-word mini score + retry sentence',
    qa().includes('Word pronunciation: 100%') && qa().includes('retry the full sentence') &&
    vm.runInContext('accentSession.currentResult.score.pct', sandbox) < 100);
  sandbox.recordAccent(); rec = mockRecs[mockRecs.length - 1];
  rec.onresult({ resultIndex: 0, results: [recResult('think about it and tell me tomorrow', true)] });
  sandbox.stopAccentRecording(); rec.onend(); // final alone does not finish; manual Stop scores
  ok('UI accent Mastered at focus 100, Next is primary path',
    qa().includes('Mastered ✓') && qa().includes('See summary →') && !qa().includes('Retry to master'));
  vm.runInContext("S.accent.sessions=1;S.accent.sounds={th:{attempts:2,total:40,best:30,last:20,updatedAt:1},final:{attempts:1,total:40,best:40,last:40,updatedAt:1}};", sandbox);
  sandbox.startSpeaking();
  ok('UI accent entry shows personal focus sounds + pronunciation/accent model',
    qa().includes('Your focus sounds:') && qa().includes('th sound') && qa().includes('final sounds') &&
    qa().includes('Pronunciation = clear sounds. Accent = UK or US way. We score both after you record.'));
  if (errors.length) console.log('Render errors captured:', errors);
  eq('zero render errors across all UI paths (catches undefined-var crashes)', errors.length, 0);
}

// ===== Listening speed/length + profitable-app features =====
{
  eq('listening rate L1 0.85', L.listeningRate(1), 0.85);
  eq('listening rate L2 0.85', L.listeningRate(2), 0.85);
  eq('listening rate L3 0.95', L.listeningRate(3), 0.95);
  eq('listening rate L5 1.05', L.listeningRate(5), 1.05);
  eq('listening rate L7 1.15', L.listeningRate(7), 1.15);
  eq('listening rate L10 1.25', L.listeningRate(10), 1.25);
  eq('slow rate L1 floor-ish 0.6', L.listeningSlowRate(1), 0.6);
  eq('slow rate L10 = 1.0', L.listeningSlowRate(10), 1.0);
  ok('rate label shows speed', L.listeningRateLabel(7).includes('1.15×') && L.listeningRateLabel(7).includes('fast native'));
  const listen = bank.filter(q => q.skill === 'Listening');
  ok('listening bank >= 90 (60 new)', listen.length >= 90);
  ok('free listening pool fixed (>=39)', listen.filter(q => q.level <= 3).length >= 39);
  ok('new listening L4-6 >= 15 more', listen.filter(q => q.level >= 4 && q.level <= 6).length >= 27);
  ok('new listening L7-10 >= 15 more', listen.filter(q => q.level >= 7).length >= 24);
  const bandAvg = (a, b) => { const x = listen.filter(q => q.level >= a && q.level <= b); return x.reduce((s, q) => s + q.audioText.split(/\s+/).length, 0) / x.length; };
  ok('audio length rises by band', bandAvg(1,2) < bandAvg(3,4) && bandAvg(3,4) < bandAvg(5,6) && bandAvg(5,6) < bandAvg(7,8) && bandAvg(7,8) < bandAvg(9,10));
  ok('all listening have zh/explanation/example/hint/concept', listen.every(q => q.zh && q.explanation && q.example && q.hint && q.concept && q.audioText));
  // pricing / funnel
  eq('annual monthly HK$33', L.annualMonthly(), 33);
  eq('annual saving 43%', L.annualSavingPct(), 43);
  ok('trial offer at placement/first-quest/checkpoint', ['placement','first-quest','checkpoint-pass'].every(m => L.trialOfferEligible({}, m)));
  ok('no trial offer after trial used', !L.trialOfferEligible({ trialUsed: true }, 'placement'));
  eq('first quest reward 50 then 0', L.firstQuestReward({}) + L.firstQuestReward({ questsCompleted: 1 }), 50);
  const plan = L.personalisedPlan({ goal: 'Exam', rating: 850, skillRatings: { Grammar: 600, Listening: 900, Reading: 850 } });
  ok('personalised plan: goal+weakest+7 days', plan.goal === 'Exam' && plan.weakest.skill === 'Grammar' && plan.days.length === 7);
  ok('goal paths differ', L.goalPath('Workplace').focus[0] === 'Business' && L.goalPath('Travel').focus[0] === 'Conversation');
  // growth
  const ch = L.parseChallenge('?' + L.buildChallengeParams(6, 4321) + '&ref=friend');
  ok('challenge link round-trip', ch.level === 6 && ch.score === 4321 && ch.ref === 'friend');
  eq('non-challenge link null', L.parseChallenge('?ref=share'), null);
  const rb = L.applyReferralBonus({}, 'friend', 1000000);
  ok('referral +3 days once', rb.applied && rb.state.trialEndsAt === 1000000 + 3 * 86400000 && !L.applyReferralBonus(rb.state, 'friend', 1000000).applied);
  ok('referral extends active trial', L.applyReferralBonus({ trialEndsAt: 5000000 }, 'friend', 1000000).state.trialEndsAt === 5000000 + 3 * 86400000);
  // retention
  const dc1 = L.dailyChallenge(bank, '2026-12-27', 5).map(q => q.id);
  const dc2 = L.dailyChallenge(bank, '2026-12-27', 5).map(q => q.id);
  const dc3 = L.dailyChallenge(bank, '2026-12-28', 5).map(q => q.id);
  ok('daily challenge same for everyone same date', JSON.stringify(dc1) === JSON.stringify(dc2) && dc1.length === 5);
  ok('daily challenge changes by date', JSON.stringify(dc1) !== JSON.stringify(dc3));
  ok('daily challenge free levels only', L.dailyChallenge(bank, '2026-12-27', 5).every(q => q.level <= 3));
  const dcc = L.completeDailyChallenge({ score: 100, weeklyScore: 0 }, '2026-12-27');
  ok('daily challenge bonus once', dcc.bonus === 50 && dcc.state.score === 150 && L.completeDailyChallenge(dcc.state, '2026-12-27').bonus === 0);
  ok('winback after 3+ days', L.winbackInfo('2026-12-20', '2026-12-24').show && !L.winbackInfo('2026-12-23', '2026-12-24').show);
  ok('weekly goal progress', L.weeklyGoalProgress(250, 500).pct === 50 && L.weeklyGoalProgress(900, 500).pct === 100);
  // validation / survey / speaking / teaser
  ok('waitlist validation', L.validateWaitlist('a@b.com', 'Beginner').ok && !L.validateWaitlist('nope', '').ok);
  ok('feedback validation', L.validateFeedback('more listening please', 5).ok && !L.validateFeedback('hi', 5).ok);
  ok('exit survey options', L.EXIT_SURVEY_OPTIONS.length >= 6 && L.EXIT_SURVEY_OPTIONS.includes('Need speaking practice'));
  const sh = L.shadowingScore('I would like a cup of tea', 'I would like cup of tea');
  ok('shadowing score + missing word', sh.pct === 86 && sh.missing.includes('a'));
  eq('shadowing perfect', L.shadowingScore('hello world', 'Hello, world!').pct, 100);
  ok('shadow sentence by level', L.shadowSentence(1) !== L.shadowSentence(10));

  // Accent Training: UK/US, accuracy, retry best, points cap, merge.
  eq('accent bank 100 sentences, 10 per level', L.ACCENT_SENTENCES.length, 100);
  ok('accent bank levels 1-10 all present', [1,2,3,4,5,6,7,8,9,10].every(lv => L.ACCENT_SENTENCES.filter(x=>x.level===lv).length===10));
  const ukSel = L.selectAccentSentences(3,'uk',5,7), usSel = L.selectAccentSentences(3,'us',5,7);
  ok('accent select 5 at user level', ukSel.length===5 && ukSel.every(x=>x.level===3));
  ok('accent UK lang + tip', ukSel.every(x=>x.lang==='en-GB') && ukSel.some(x=>x.tip.includes('UK:')));
  ok('accent US lang + tip differs', usSel.every(x=>x.lang==='en-US') && usSel.some((x,i)=>x.tip!==ukSel[i].tip));
  ok('accent tips have zh', ukSel.every(x=>x.zh && x.focusLabel));
  eq('accent perfect 100 Excellent', L.accentScore('Thank you very much','thank you very much').pct, 100);
  eq('accent band edges', [L.accentBand(90),L.accentBand(75),L.accentBand(60),L.accentBand(59)].join('|'), 'Excellent|Good|Getting there|Keep trying');
  const acc1 = L.accentScore("I can't go",'I cannot go');
  ok('accent contractions normalised', acc1.pct===100);
  const acc2 = L.accentScore('The car is red','The cah is');
  ok('accent close amber + missing red', acc2.words.some(w=>w.status==='close') && acc2.words.some(w=>w.status==='missing') && acc2.unclear.includes('red'));
  let ast = {};
  let r1 = L.recordAccentAttempt(ast,'accent-1-1','uk',60,'2026-12-27'); ast=r1.state;
  let r2 = L.recordAccentAttempt(ast,'accent-1-1','uk',85,'2026-12-27'); ast=r2.state;
  let r3 = L.recordAccentAttempt(ast,'accent-1-1','uk',70,'2026-12-27'); ast=r3.state;
  ok('accent retry keeps best + improvement', r3.best===85 && r3.first===60 && r3.improvement===25 && r3.attempts===3);
  ok('accent points +5 once at 75+', r1.points===0 && r2.points===5 && r3.points===0);
  let capState={}; let capPoints=0;
  for(let i=1;i<=7;i++){ const rr=L.recordAccentAttempt(capState,'accent-2-'+i,'us',90,'2026-12-27'); capState=rr.state; capPoints+=rr.points; }
  eq('accent points daily cap 25', capPoints, 25);
  const sum = L.accentSummary([{focusLabel:'th sound',best:50},{focusLabel:'r sound',best:90},{focusLabel:'th sound',best:70}]);
  ok('accent summary avg/best/weakest', sum.average===70 && sum.best===90 && sum.weakestFocus==='th sound');
  const mergedAccent = L.mergeProgress(
    {accent:{choice:'uk',best:{'uk:accent-1-1':80},first:{'uk:accent-1-1':60},attempts:{'uk:accent-1-1':2},awarded:{'uk:accent-1-1':'2026-12-26'},sessions:1},updatedAt:100},
    {accent:{choice:'us',best:{'uk:accent-1-1':90,'us:accent-1-1':75},first:{'uk:accent-1-1':60},attempts:{'uk:accent-1-1':3},awarded:{},sessions:2},updatedAt:200});
  ok('accent merge keeps best/choice/awards', mergedAccent.accent.choice==='us' && mergedAccent.accent.best['uk:accent-1-1']===90 && mergedAccent.accent.attempts['uk:accent-1-1']===3 && mergedAccent.accent.awarded['uk:accent-1-1']==='2026-12-26' && mergedAccent.accent.sessions===2);
  ok('accent Premium-only: free locked, trial/premium unlimited 5', L.isModeLocked('speaking',{premium:false}) && L.accentAccess({premium:false},'2026-12-27').sentences===0 && !L.accentAccess({premium:false},'2026-12-27').canStart && !L.isModeLocked('speaking',{premium:true,trialEndsAt:Date.now()+86400000}) && L.accentAccess({premium:true,trialEndsAt:Date.now()+86400000},'2026-12-27').sentences===5 && L.accentAccess({premium:true,trialEndsAt:Date.now()+86400000},'2026-12-27').canStart);
  // Accent coach reform: enriched data + diagnosis + summary.
  ok('accent enriched: keyWords respell/IPA, pair, stress, mouth all 100',
    L.ACCENT_SENTENCES.every(x=>x.keyWords.length>=2&&x.keyWords.every(k=>k.word&&k.respell&&k.ipaUK&&k.ipaUS)&&x.minimalPair.pair.length===2&&x.stress.length>=3));
  const thinkSent = L.ACCENT_SENTENCES.find(x=>x.id==='accent-3-3');
  const dTh = L.accentDiagnosis(thinkSent.text,'sink about it and tell me tomorrow','uk',thinkSent);
  ok('accent diagnosis th confusion + split scores + coach separates pronunciation/accent',
    dTh.mainIssue.type==='th' && dTh.coach.includes('Tongue between teeth') && dTh.coach.includes('One main fix') &&
    dTh.coach.includes('Pronunciation ') && dTh.coach.includes('not enough marker words') &&
    typeof dTh.scores.pronunciation==='number' && dTh.scores.pronunciation<100 &&
    dTh.scores.accentMatch===null && dTh.pronunciationIssues.length===1 && dTh.accentIssues.length===0 && dTh.drillWord==='think');
  const bagSent = L.ACCENT_SENTENCES.find(x=>x.id==='accent-1-5');
  ok('accent diagnosis final sound dropped', L.accentDiagnosis(bagSent.text,'she has a red ba','uk',bagSent).mainIssue.type==='final');
  const vwSent = L.ACCENT_SENTENCES.find(x=>x.id==='accent-1-3');
  ok('accent diagnosis v->w', L.accentDiagnosis(vwSent.text,'thank you wery much','us',vwSent).issues.some(i=>i.type==='vw'));
  const carSent = L.ACCENT_SENTENCES.find(x=>x.id==='accent-1-2');
  ok('accent variant is clear pronunciation but wrong accent (cah/carr)',
    (()=>{ const us=L.accentDiagnosis(carSent.text,'the cah is near the park','us',carSent);
      const uk=L.accentDiagnosis(carSent.text,'the carr is near the park','uk',carSent);
      return us.scores.pronunciation===100 && us.scores.accentMatch===67 && us.pronunciationIssues.length===0 &&
        us.accentIssues.some(i=>i.target==='car'&&i.evidence==='opposite') &&
        uk.scores.pronunciation===100 && uk.scores.accentMatch===67 && uk.accentIssues.length===1; })());
  ok('accent diagnosis perfect: no issue, coach keeps sound',
    L.accentDiagnosis(carSent.text,carSent.text,'uk',carSent).mainIssue===null);
  // Record-first method: mismatch cards, mastery, personal sound profile.
  ok('accent mismatch card: highlighted wrong sound + mouth + pair + IPA variant',
    dTh.issues.length===1 && dTh.issues[0].target==='think' && dTh.issues[0].soundKey==='th' &&
    dTh.issues[0].respellParts.some(x=>x.hot&&x.text==='TH') && dTh.issues[0].ipaParts.some(x=>x.hot&&x.text==='θ') &&
    dTh.issues[0].mouth.includes('Tongue') && dTh.issues[0].minimalPair.pair.join('/')==='think/sink' && dTh.mastered===false && dTh.masteryThreshold===85 && dTh.masteryMatchThreshold===75);
  ok('accent mastery needs pronunciation>=85 AND accent match>=75 (or no marker)',
    L.accentDiagnosis(carSent.text,carSent.text,'uk',carSent).mastered===true &&
    L.accentDiagnosis(carSent.text,'the carr is near the park','uk',carSent).mastered===false &&
    L.ACCENT_MASTERY_PRONUNCIATION===85 && L.ACCENT_MASTERY_MATCH===75);
  // Marker machinery: accent match counts marker words only, honest null.
  ok('accent markers: most sentences have >=1 marker, tagged by type',
    L.ACCENT_SENTENCES.filter(x=>x.markers.length>=1).length===89 &&
    carSent.markers.some(m=>m.word==='car'&&m.types.includes('rhotic-r')) &&
    L.accentMarkers('I need a glass of water.').some(m=>m.word==='glass'&&m.types.includes('bath')) &&
    L.accentMarkers('I need a glass of water.').some(m=>m.word==='water'&&m.types.includes('t-flap')));
  ok('accent match only from markers: non-marker mistake does not lower accent',
    (()=>{ const d=L.accentDiagnosis(carSent.text,'da car is near the park','uk',carSent);
      return d.scores.accentMatch===100 && d.scores.pronunciation<100 && d.usableMarkerCount===3; })());
  const noMarkerSent = L.ACCENT_SENTENCES.find(x=>x.markers.length===0);
  const dNoMarker = L.accentDiagnosis(noMarkerSent.text,noMarkerSent.text,'uk',noMarkerSent);
  ok('accent no-marker sentence: honest null, no fake %, mastery on pronunciation',
    !!noMarkerSent && dNoMarker.scores.accentMatch===null && dNoMarker.scores.pronunciation===100 &&
    dNoMarker.mastered===true && dNoMarker.accentNote.includes('not enough marker words') &&
    dNoMarker.coach.includes('not enough marker words'));
  const waterSent = L.ACCENT_SENTENCES.find(x=>x.text==='I need a glass of water.');
  ok('accent t-flap variant: US wader matches, UK wader is accent issue only',
    L.accentDiagnosis(waterSent.text,'i need a glass of wader','us',waterSent).scores.accentMatch===100 &&
    L.accentDiagnosis(waterSent.text,'i need a glass of wader','uk',waterSent).scores.accentMatch===50 &&
    L.accentDiagnosis(waterSent.text,'i need a glass of wader','uk',waterSent).scores.pronunciation===100);
  // Ct screenshot: would/rather cards must not show generic water t-flap pair.
  const wouldSent = L.ACCENT_SENTENCES.find(x=>x.text==='I would rather have water than coffee.');
  const dWould = L.accentDiagnosis(wouldSent.text,'i rather have water than coffee','us',wouldSent);
  const dRather = L.accentDiagnosis(wouldSent.text,'i would wanna have water than coffee','us',wouldSent);
  ok('accent would card: w + silent l, WUD /wʊd/, would UK vs US buttons, no water pair',
    (()=>{ const i=dWould.pronunciationIssues.find(x=>x.target==='would');
      return !!i && i.soundKey==='vw' && i.respellUK==='WUD' && i.respellUS==='WUD' &&
        i.ipaUK==='wʊd' && i.ipaUS==='wʊd' && i.mouth.includes('silent') &&
        i.accentPair.pair.join('/')==='would (UK)/would (US)' &&
        i.accentPair.pairWords.join('/')==='would/would' && i.accentPair.pairAccents.join('/')==='uk/us' &&
        i.contrastPair===null && !JSON.stringify(i).includes('water (UK)'); })());
  ok('accent rather card: th (ð) tip not t-flap, UK/US respell+IPA, rather UK vs US buttons',
    (()=>{ const i=dRather.pronunciationIssues.find(x=>x.target==='rather');
      return !!i && i.type==='th' && i.soundKey==='th' && i.label.includes('th sound') &&
        i.mouth.includes('between your teeth') && !i.mouth.includes('middle t') &&
        i.respellUK==='RAH-thuh' && i.respellUS==='RATH-er' && i.ipaUK==='ˈrɑːðə' && i.ipaUS==='ˈræðər' &&
        i.accentPair.pair.join('/')==='rather (UK)/rather (US)' && i.contrastPair===null &&
        !JSON.stringify(i).includes('water (UK)'); })());
  ok('accent water card: t-flap word itself UK vs US, no duplicate contrast',
    (()=>{ const d=L.accentDiagnosis(waterSent.text,'i need a glass of wata','uk',waterSent);
      const i=d.pronunciationIssues.find(x=>x.target==='water');
      return !!i && i.soundKey==='t' && i.accentPair.pair.join('/')==='water (UK)/water (US)' &&
        i.contrastPair===null && i.respellUK==='WAW-tuh' && i.respellUS==='WAH-der'; })());
  ok('accent intrinsic sound: th spelling never t-flap, silent-l words are w',
    L.accentIntrinsicSound('rather')==='th' && L.accentIntrinsicSound('would')==='vw' &&
    L.accentIntrinsicSound('water')==='t' && L.accentWordPair('glass').pair.join('/')==='glass (UK)/glass (US)');
  ok('accent marker assessment excludes missing markers from denominator',
    L.accentMarkerAssessment(carSent.text,'the car is','uk',carSent).pct===100 &&
    L.accentMarkerAssessment(carSent.text,'hello there','uk',carSent).pct===null);
  let profState={};
  profState=L.recordAccentAttempt(profState,'accent-3-3','uk',60,'2026-12-28',{focus:'th',focusScore:20,updatedAt:1000}).state;
  profState=L.recordAccentAttempt(profState,'accent-1-5','uk',70,'2026-12-28',{focus:'final',focusScore:40,updatedAt:1001}).state;
  profState=L.recordAccentAttempt(profState,'accent-1-2','uk',95,'2026-12-28',{focus:'r',focusScore:95,updatedAt:1002}).state;
  ok('accent sound profile: weakest first, mastered excluded from focus sounds',
    L.accentSoundProfile(profState).map(g=>g.focus).join(',')==='th,final,r' &&
    L.accentFocusSounds(profState,2).map(g=>g.focus).join(',')==='th,final' &&
    L.accentSoundProfile(profState)[0].average===20 && L.accentSoundProfile(profState)[0].attempts===1);
  const biased=L.selectAccentSentences(3,'uk',5,7,profState);
  ok('accent next session biased: at least 2 of 5 from weak sounds',
    biased.length===5 && biased.filter(x=>['th','final'].includes(x.focus)).length>=2);
  const profMerged=L.mergeProgress(profState,
    {accent:{choice:'uk',sounds:{th:{attempts:9,total:810,best:95,last:95,updatedAt:500},vw:{attempts:2,total:100,best:60,last:40,updatedAt:2000}}},updatedAt:3000});
  ok('accent profile merge: newer per sound wins, new sounds union',
    profMerged.accent.sounds.th.attempts===1 && profMerged.accent.sounds.vw.attempts===2 &&
    L.accentSoundProfile(profMerged).some(g=>g.focus==='vw'));
  const sum2 = L.accentSummary([
    {focus:'th',focusLabel:'th sound',best:60,focusScore:40,text:'Think about it.'},
    {focus:'r',focusLabel:'r sound',best:95,focusScore:90,text:'The car is near.'},
    {focus:'th',focusLabel:'th sound',best:80,focusScore:60,text:'Thank you.'}]);
  ok('accent summary sound-by-sound + weakest + drill + best sentence',
    sum2.bySound.length===2 && sum2.weakestSound.focus==='th' && sum2.homeDrill.includes('think') && sum2.bestSentence==='The car is near.');
  const sum3 = L.accentSummary([
    {focus:'th',focusLabel:'th sound',best:80,pronunciation:80,accentMatch:100,text:'Think.'},
    {focus:'r',focusLabel:'r sound',best:100,pronunciation:100,accentMatch:50,text:'Car.'},
    {focus:'final',focusLabel:'final sounds',best:90,pronunciation:90,accentMatch:null,text:'Bag.'}]);
  ok('accent summary separate pronunciation/accent averages, null excluded',
    sum3.pronunciationAverage===90 && sum3.accentAverage===75 && sum3.accentCount===2 && sum3.average===90);
  ok('legacy tasterDate never grants accent access', !L.accentAccess({premium:false,accent:{tasterDate:'2026-12-26'}},'2026-12-27').canStart && !L.accentAccess({premium:false,accent:{tasterDate:'2026-12-27'}},'2026-12-28').canStart);
  ok('legacy tasterDate merge harmless, keeps latest date', L.mergeProgress({accent:{choice:'uk',tasterDate:'2026-12-27'},updatedAt:1},{accent:{choice:'uk',tasterDate:'2026-12-26'},updatedAt:2}).accent.tasterDate==='2026-12-27');
  const teaser = L.premiumTeaser(bank);
  ok('premium teaser is L5 sample', teaser && teaser.level === 5 && teaser.options.length === 4);
  // static UI/worker/SEO checks
  const fs2 = require('node:fs');
  const html2 = fs2.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  ok('UI: listening speed label + slow rate', html2.includes('listeningRateLabel') && html2.includes('listeningSlowRate'));
  ok('UI: challenge/plan/daily/speaking/faq', ['Share PawLevel','7-day plan','Daily Challenge','Accent Training','<h2>Questions</h2>','Privacy','Terms of use'].every(t => html2.includes(t)));
  ok('UI: annual anchoring HK$33 save 43%', html2.includes('HK$33/mo') && html2.includes('save 43%'));
  ok('UI: worker endpoint live', html2.includes("const WORKER_ENDPOINT = 'https://pawlevel-api.s128302.workers.dev'"));
  ok('UI: FAQ JSON-LD', html2.includes('FAQPage'));
  ok('sitemap + robots exist', fs2.existsSync(new URL('../docs/sitemap.xml', import.meta.url)) && fs2.existsSync(new URL('../docs/robots.txt', import.meta.url)));
  const wl = fs2.readFileSync(new URL('../worker/waitlist.js', import.meta.url), 'utf8');
  ok('worker waitlist: validation/cors/rate/storage', ['invalid_email','Access-Control-Allow-Origin','rate_limited','WAITLIST_KV','env.DB'].every(t => wl.includes(t)));
}

// ===== Listening replay: first + 1 free, then -5 and discounted grant (50/25/10%) =====
{
  eq('replay cost sequence 0,0,-5,-5', [0,1,2,3].map(p => L.replayCost(p)).join(','), '0,0,-5,-5');
  eq('replay free after answering', L.replayCost(5, true), 0);
  eq('extra replays used', L.extraReplaysUsed(2) + L.extraReplaysUsed(4), 2);
  eq('discount factors 1/.5/.25/.1/.1', [0,1,2,3,9].map(n=>L.replayDiscountFactor(n)).join(','), '1,0.5,0.25,0.1,0.1');
  eq('discounted points 10->10/5/3/1', [0,1,2,3].map(n=>L.discountedPoints(10,n)).join(','), '10,5,3,1');
  eq('discounted points min +1', L.discountedPoints(2,3), 1);
  eq('scoreAnswer 1 extra: +10 normally -> +5', L.scoreAnswer({correct:true,difficulty:2,extraReplays:1}).delta, 5);
  eq('scoreAnswer 2 extra: 25%', L.scoreAnswer({correct:true,difficulty:2,extraReplays:2}).delta, 3);
  eq('scoreAnswer 3 extra: 10% min 1', L.scoreAnswer({correct:true,difficulty:2,extraReplays:3}).delta, 1);
  ok('scoreAnswer reports normalDelta+factor', (()=>{const r=L.scoreAnswer({correct:true,difficulty:5,extraReplays:1});return r.normalDelta===15&&r.delta===8&&r.discountFactor===0.5&&r.discounted;})());
  eq('scoreAnswer wrong unchanged by extra replays', L.scoreAnswer({correct:false,difficulty:2,currentScore:100,currentLevel:1,extraReplays:2}).delta, -3);
  ok('rating factor by plays 2/3/4/5', L.listeningRatingFactor(2)===1&&L.listeningRatingFactor(3)===0.5&&L.listeningRatingFactor(4)===0.25&&L.listeningRatingFactor(5)===0.1);
  ok('replay info: first/free/extra', L.listeningReplayInfo(0).isFirstListen && L.listeningReplayInfo(1).freeReplayLeft && L.listeningReplayInfo(2).extraReplay);
  ok('labels: 1 free left then -5 pts score 50%', L.listeningReplayLabels(1, false, 3).play.includes('1 free left') && L.listeningReplayLabels(2, false, 3).play.includes('−5 pts, score 50%') && L.listeningReplayLabels(2, false, 3).slow.includes('−5 pts, score 50%'));
  ok('labels: next extra discounts 25% then 10%', L.listeningReplayLabels(3, false, 3).play.includes('score 25%') && L.listeningReplayLabels(4, false, 3).play.includes('score 10%'));
  ok('rule copy: discounted 50/25/10', L.listeningReplayLabels(0, false, 3).rule.includes('Extra replays −5 pts and correct-answer score is discounted (50% / 25% / 10%)'));
  ok('labels: free review after answering', L.listeningReplayLabels(4, true, 3).play === '🔁 Listen again (free review)');
  const fullGain = L.ratingCredit({ rating: 850, qLevel: 3, correct: true, seconds: 6 });
  const halfGain = L.ratingCredit({ rating: 850, qLevel: 3, correct: true, seconds: 6, listeningPlays: 3 });
  eq('extra replay correct: discounted reason', halfGain.reason, 'extra-replay-discounted');
  ok('1 extra replay: rating gain 50% not zero', halfGain.counted && halfGain.delta > 0 && Math.abs(halfGain.delta - fullGain.delta*0.5) <= 0.1 && halfGain.discountFactor === 0.5);
  ok('2 extra replays: rating gain 25%', Math.abs(L.ratingCredit({rating:850,qLevel:3,correct:true,seconds:6,extraReplays:2}).delta - fullGain.delta*0.25) <= 0.1);
  ok('3 extra replays: rating gain 10%', Math.abs(L.ratingCredit({rating:850,qLevel:3,correct:true,seconds:6,extraReplays:3}).delta - fullGain.delta*0.1) <= 0.1);
  const fullLoss = L.ratingCredit({ rating: 850, qLevel: 3, correct: false, seconds: 6 });
  eq('extra replay wrong: full rating loss', L.ratingCredit({ rating: 850, qLevel: 3, correct: false, seconds: 6, listeningPlays: 4 }).delta, fullLoss.delta);
  ok('2 plays correct still gains rating', L.ratingCredit({ rating: 850, qLevel: 3, correct: true, seconds: 6, listeningPlays: 2 }).delta > 0);

  // UI simulation: click play buttons, check labels/score/rating/free review
  const fs3 = require('node:fs'); const vm3 = require('node:vm');
  const html3 = fs3.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  const inline3 = html3.match(/<script>([\s\S]*)<\/script>\s*<\/body>/)[1];
  class El3 { constructor(id){ this.id=id||''; this.innerHTML=''; this.textContent=''; this.value=''; this.style={}; this.dataset={}; this.disabled=false; this.children=[];
      const set=new Set(); this.classList={add:c=>set.add(c),remove:c=>set.delete(c),toggle:(c,f)=>{if(f===undefined?!set.has(c):f)set.add(c);else set.delete(c);},contains:c=>set.has(c)}; }
    appendChild(c){ this.children.push(c); return c; } remove(){} }
  const els3={}; const views3=['home','play','notebook','progress','league','premium'].map(v=>{const e=new El3('view-'+v); els3['view-'+v]=e; return e;});
  const nav3=['home','notebook','progress','league','premium'].map(v=>{const e=new El3(); e.dataset.view=v; return e;});
  const store3={}; const errs3=[];
  const sb={ console:{log:()=>{},error:(...a)=>errs3.push(a.join(' '))},
    document:{ body:new El3('body'), getElementById:id=>els3[id]||(els3[id]=new El3(id)),
      querySelectorAll:sel=>sel==='.view'?views3:sel==='.bottomnav button'?nav3:[], createElement:()=>new El3() },
    localStorage:{ getItem:k=>store3[k]??null, setItem:(k,v)=>{store3[k]=v;} },
    navigator:{}, location:{protocol:'file:',search:'',href:'file:///index.html'},
    speechSynthesis:{cancel(){},speak(){}}, SpeechSynthesisUtterance:class{constructor(t){this.text=t;}},
    confirm:()=>true, setTimeout, clearTimeout, URL, URLSearchParams, Blob };
  sb.window=sb; sb.self=sb; sb.scrollTo=()=>{};
  vm3.createContext(sb);
  vm3.runInContext(fs3.readFileSync(new URL('../docs/logic.js', import.meta.url),'utf8'), sb);
  vm3.runInContext(fs3.readFileSync(new URL('../docs/questions.js', import.meta.url),'utf8'), sb);
  vm3.runInContext(inline3, sb);
  const run = code => vm3.runInContext(code, sb);
  run('S.score=100;S.weeklyScore=100;S.rating=850;S.premium=true;save();');
  sb.startSession('listening');
  if (!els3.questionArea.innerHTML.includes('listenPlayBtn')) sb.renderQuestion();
  ok('UI listening: first listen free + rule line', els3.questionArea.innerHTML.includes('first listen free') && els3.questionArea.innerHTML.includes('Extra replays −5 pts and correct-answer score is discounted (50% / 25% / 10%)'));
  sb.speakCurrent(); // first listen (manual, autoplay timer not fired)
  ok('UI after 1st play: 1 free replay left, no deduction', els3.listenPlayBtn.textContent.includes('1 free left') && run('S.score') === 100 && run('session.listenPlays') === 1);
  sb.speakCurrentSlow(); // free replay via slow
  ok('UI slow counts as free replay, next is -5', els3.listenPlayBtn.textContent.includes('−5 pts') && els3.listenSlowBtn.textContent.includes('−5 pts') && run('S.score') === 100 && run('session.listenPlays') === 2);
  sb.toggleZh(); sb.toggleZh(); // re-render must not reset count or charge
  ok('UI toggleZh keeps play count + label', run('session.listenPlays') === 2 && els3.questionArea.innerHTML.includes('Replay (−5 pts, score 50%)') && run('S.score') === 100);
  sb.speakCurrent(); // extra replay -5
  ok('UI extra replay deducts 5 + session delta', run('S.score') === 95 && run('session.scoreDelta') === -5 && run('session.listenPlays') === 3);
  sb.speakCurrentSlow(); // another extra -5
  ok('UI second extra replay deducts 5 more', run('S.score') === 90 && run('session.scoreDelta') === -10);
  const ratingBefore = run('S.rating');
  run('session.qStart=Date.now()-6000;');
  sb.answerMCQ(run('session.current.answer'));
  ok('UI 2 extra replays correct: feedback shows 25% discount calc', els3.feedback.innerHTML.includes('→ 25% replay discount') && els3.feedback.innerHTML.includes('Counts toward climbing') );
  ok('UI 2 extra replays correct: rating gain discounted not zero', run('S.rating') > ratingBefore);
  ok('UI discounted points granted (score 90 + discounted grant)', run('S.score') > 90 && run('S.score') < 90 + 25);
  ok('UI feedback free-review button', els3.feedback.innerHTML.includes('Listen again (free review)') && els3.listenPlayBtn.textContent.includes('free review'));
  const scoreAfterAnswer = run('S.score');
  sb.speakCurrent(); sb.speakCurrentSlow();
  ok('UI replay after answering is free', run('S.score') === scoreAfterAnswer && run('session.listenPlays') === 4);
  // floor at 0
  run('S.score=3;S.weeklyScore=3;save();');
  sb.startSession('listening');
  if (!els3.questionArea.innerHTML.includes('listenPlayBtn')) sb.renderQuestion();
  sb.speakCurrent(); sb.speakCurrent(); sb.speakCurrent();
  ok('UI extra replay floors score at 0', run('S.score') === 0 && run('session.scoreDelta') === -3);
  sb.speakCurrent();
  ok('UI extra replay at 0 stays 0', run('S.score') === 0 && run('session.scoreDelta') === -3);
  // Level-up test listening follows same rule (premium + ready state)
  run('S.score=50;S.premium=true;S.rating=850;S.unlockedLevel=3;S.ratedCount=40;S.ratedBySkill={Grammar:10,Vocabulary:10,Listening:10,Reading:10};S.skillRatings={Grammar:850,Vocabulary:850,Listening:850,Reading:850};S.checkpoints={};save();');
  sb.startSession('checkpoint');
  run("session.current=PawLevelBank.bank.find(q=>q.type==='listening');session.queue[session.idx]=session.current;renderQuestion();");
  sb.speakCurrent(); sb.speakCurrent(); sb.speakCurrent();
  ok('UI Level-up test listening extra replay -5', run('S.score') === 45 && run('session.listenPlays') === 3);
  eq('UI replay simulation zero render errors', errs3.length, 0);
}


// ===== Phase 1 accounts: Google OAuth + D1 sync (mock D1 + mock Google) =====
{
  // --- mergeProgress: never lose progress ---
  const localSave = { score: 900, rating: 850, ratedCount: 20, ratedBySkill: { Grammar: 20 },
    skillRatings: { Grammar: 850 }, seenIds: ['q1', 'q2'], recentIds: ['q2'],
    mistakes: { 'discuss-about': { retired: false, due: 100, count: 2, stage: 1, questionIds: ['q1'] },
                'eat-medicine': { retired: true, due: 50, count: 1, stage: 3, questionIds: ['q9'] } },
    achievements: ['first'], streak: 5, unlockedLevel: 3, totalAnswered: 40, totalCorrect: 30,
    history: [{ date: '2026-12-25', score: 800 }], checkpoints: { 2: true },
    stats: { bySkill: { Grammar: { seen: 20, correct: 15 } }, byLevel: {} },
    trialUsed: true, trialEndsAt: 9999999999999, premium: true, sound: false, goal: 'Workplace',
    weekStart: '2026-12-21', weeklyScore: 300, todayDate: '2026-12-26', todayCount: 4, updatedAt: 2000 };
  const remoteSave = { score: 1200, rating: 780, ratedCount: 35, ratedBySkill: { Listening: 15, Grammar: 20 },
    skillRatings: { Listening: 780, Grammar: 840 }, seenIds: ['q3', 'q2'], recentIds: ['q3'],
    mistakes: { 'discuss-about': { retired: true, due: 90, count: 3, stage: 3, questionIds: ['q7'] },
                'marry-with': { retired: false, due: 300, count: 1, stage: 0, questionIds: ['q8'] } },
    achievements: ['streak7'], streak: 9, unlockedLevel: 2, totalAnswered: 55, totalCorrect: 40,
    history: [{ date: '2026-12-25', score: 950 }, { date: '2026-12-26', score: 1200 }],
    checkpoints: { 3: true }, checkpointResults: { 3: { passed: true, correct: 16 } },
    stats: { bySkill: { Grammar: { seen: 25, correct: 14 }, Listening: { seen: 15, correct: 10 } }, byLevel: {} },
    trialUsed: false, trialEndsAt: null, premium: false, sound: true, goal: 'Travel',
    weekStart: '2026-12-21', weeklyScore: 500, todayDate: '2026-12-26', todayCount: 7, updatedAt: 1000 };
  const merged = L.mergeProgress(localSave, remoteSave);
  eq('merge: max score kept', merged.score, 1200);
  eq('merge: rating from side with more evidence', merged.rating, 780);
  eq('merge: ratedCount max', merged.ratedCount, 35);
  ok('merge: seenIds union', ['q1','q2','q3'].every(id => merged.seenIds.includes(id)) && merged.seenIds.length === 3);
  ok('merge: mistakes union by concept', Object.keys(merged.mistakes).length === 3);
  ok('merge: retired mistake wins', merged.mistakes['discuss-about'].retired === true && merged.mistakes['eat-medicine'].retired === true);
  ok('merge: mistake questionIds union + count max', merged.mistakes['discuss-about'].questionIds.includes('q1') && merged.mistakes['discuss-about'].questionIds.includes('q7') && merged.mistakes['discuss-about'].count === 3);
  ok('merge: achievements union', merged.achievements.includes('first') && merged.achievements.includes('streak7'));
  eq('merge: max streak/unlocked/totals', merged.streak + merged.unlockedLevel + merged.totalAnswered, 9 + 3 + 55);
  ok('merge: checkpoints union', merged.checkpoints[2] && merged.checkpoints[3] && merged.checkpointResults[3].passed);
  ok('merge: history merged by date max', merged.history.length === 2 && merged.history[0].score === 950);
  ok('merge: stats max per skill', merged.stats.bySkill.Grammar.seen === 25 && merged.stats.bySkill.Grammar.correct === 15 && merged.stats.bySkill.Listening.seen === 15);
  ok('merge: settings from newer save', merged.sound === false && merged.goal === 'Workplace');
  ok('merge: weekly/today max same period', merged.weeklyScore === 500 && merged.todayCount === 7);
  ok('merge: trial used stays used', merged.trialUsed === true);
  ok('merge: live trial survives merge with guest save', merged.premium === true && merged.trialEndsAt === 9999999999999);
  const expiredMerge = L.mergeProgress({ trialUsed: true, trialEndsAt: 1000, premium: true }, { trialUsed: true, trialEndsAt: 500, premium: true });
  ok('merge: earliest trial expiry wins, expired = not premium', expiredMerge.trialEndsAt === 500 && expiredMerge.premium === false);
  ok('merge: empty sides safe', L.mergeProgress(null, null).score === 0 && L.mergeProgress(localSave, null).score === 900);

  // --- mock D1 ---
  function mockD1() {
    const db = { users: [], sessions: [], authCodes: [], progress: [], submissions: [], nextUserId: 1 };
    const stmt = sql => {
      const st = { args: [],
        bind(...args) { st.args = args; return st; },
        async first() { return run(true); },
        async run() { return run(false); } };
      function run(wantFirst) {
        const a = st.args;
        if (sql.startsWith('INSERT INTO users')) {
          let u = db.users.find(x => x.google_sub === a[0]);
          if (u) Object.assign(u, { email: a[1], name: a[2], picture: a[3], last_login_at: a[5] });
          else { u = { id: db.nextUserId++, google_sub: a[0], email: a[1], name: a[2], picture: a[3], created_at: a[4], last_login_at: a[5] }; db.users.push(u); }
          return { ...u };
        }
        if (sql.startsWith('INSERT INTO auth_codes')) { db.authCodes.push({ code_hash: a[0], user_id: a[1], expires_at: a[2], used_at: null }); return { meta: { changes: 1 } }; }
        if (sql.startsWith('SELECT code_hash')) { const r = db.authCodes.find(x => x.code_hash === a[0]); return r ? { ...r } : null; }
        if (sql.startsWith('UPDATE auth_codes')) { const r = db.authCodes.find(x => x.code_hash === a[1] && !x.used_at);
          if (!r) return { meta: { changes: 0 } }; r.used_at = a[0]; return { meta: { changes: 1 } }; }
        if (sql.startsWith('SELECT * FROM users')) { const u = db.users.find(x => x.id === a[0]); return u ? { ...u } : null; }
        if (sql.startsWith('INSERT INTO sessions')) { db.sessions.push({ token_hash: a[0], user_id: a[1], expires_at: a[2], created_at: a[3] }); return { meta: { changes: 1 } }; }
        if (sql.includes('FROM sessions s JOIN users')) {
          const sess = db.sessions.find(x => x.token_hash === a[0]); if (!sess) return null;
          const u = db.users.find(x => x.id === sess.user_id); if (!u) return null;
          return { token_hash: sess.token_hash, session_expires_at: sess.expires_at, id: u.id,
            google_sub: u.google_sub, email: u.email, name: u.name, picture: u.picture };
        }
        if (sql.startsWith('DELETE FROM sessions WHERE token_hash')) { db.sessions = db.sessions.filter(x => x.token_hash !== a[0]); return { meta: { changes: 1 } }; }
        if (sql.startsWith('DELETE FROM sessions WHERE user_id')) { db.sessions = db.sessions.filter(x => x.user_id !== a[0]); return { meta: { changes: 1 } }; }
        if (sql.startsWith('DELETE FROM progress')) { db.progress = db.progress.filter(x => x.user_id !== a[0]); return { meta: { changes: 1 } }; }
        if (sql.startsWith('DELETE FROM auth_codes')) { db.authCodes = db.authCodes.filter(x => x.user_id !== a[0]); return { meta: { changes: 1 } }; }
        if (sql.startsWith('DELETE FROM users')) { db.users = db.users.filter(x => x.id !== a[0]); return { meta: { changes: 1 } }; }
        if (sql.startsWith('SELECT state_json')) { const r = db.progress.find(x => x.user_id === a[0]); return r ? { ...r } : null; }
        if (sql.startsWith('SELECT version')) { const r = db.progress.find(x => x.user_id === a[0]); return r ? { version: r.version, updated_at: r.updated_at } : null; }
        if (sql.startsWith('INSERT INTO progress')) {
          let r = db.progress.find(x => x.user_id === a[0]);
          if (r) { r.state_json = a[1]; r.version += 1; r.updated_at = a[2]; }
          else { r = { user_id: a[0], state_json: a[1], version: 1, updated_at: a[2] }; db.progress.push(r); }
          return { version: r.version, updated_at: r.updated_at };
        }
        if (sql.startsWith('INSERT INTO submissions')) { db.submissions.push({ type: a[0], email: a[1] }); return { meta: { changes: 1 } }; }
        throw new Error('mock D1 unhandled SQL: ' + sql);
      }
      return st;
    };
    return { db, prepare: stmt };
  }

  // --- mock Google: real RS256 id_token signed with a test key ---
  const auth = await import('../worker/auth.js');
  const worker = (await import('../worker/worker.js')).default;
  const keyPair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pubJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
  pubJwk.kid = 'test-key-1'; pubJwk.alg = 'RS256'; pubJwk.use = 'sig';
  const b64u = obj => auth.base64Url(new TextEncoder().encode(JSON.stringify(obj)));
  async function makeIdToken(overrides) {
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = Object.assign({ iss: 'https://accounts.google.com', aud: 'test-client-id',
      sub: 'google-sub-123', email: 'learner@example.com', email_verified: true,
      name: 'Test Learner', picture: 'https://example.com/p.png', iat: nowSec, exp: nowSec + 3600 }, overrides || {});
    const input = b64u({ alg: 'RS256', kid: 'test-key-1', typ: 'JWT' }) + '.' + b64u(payload);
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keyPair.privateKey, new TextEncoder().encode(input));
    return input + '.' + auth.base64Url(new Uint8Array(sig));
  }
  let nextIdToken = await makeIdToken();
  const googleFetch = async url => {
    if (String(url).includes('oauth2.googleapis.com/token'))
      return new Response(JSON.stringify({ id_token: nextIdToken, access_token: 'x' }), { headers: { 'Content-Type': 'application/json' } });
    if (String(url).includes('oauth2/v3/certs'))
      return new Response(JSON.stringify({ keys: [pubJwk] }), { headers: { 'Content-Type': 'application/json' } });
    throw new Error('unexpected fetch ' + url);
  };
  const mock = mockD1();
  const env = { DB: mock, GOOGLE_CLIENT_ID: 'test-client-id', GOOGLE_CLIENT_SECRET: 'test-secret',
    SESSION_SECRET: 'test-session-secret-0123456789abcdef',
    APP_ORIGIN: 'https://ngct1112.github.io', APP_URL: 'https://ngct1112.github.io/pawlevel-english/' };
  const W = 'https://pawlevel-api.test.workers.dev';
  const call = (path, opts) => auth.handleAuth(new Request(W + path, opts), env, { fetch: googleFetch });

  // start: redirect to Google with scopes/state/cookie; evil return_to falls back
  const startRes = await call('/auth/google/start?return_to=' + encodeURIComponent('https://evil.example/phish'));
  const startLoc = new URL(startRes.headers.get('Location'));
  ok('auth start redirects to Google', startRes.status === 302 && startLoc.hostname === 'accounts.google.com');
  ok('auth start scopes openid email profile', startLoc.searchParams.get('scope') === 'openid email profile');
  eq('auth start redirect_uri is worker callback', startLoc.searchParams.get('redirect_uri'), W + '/auth/google/callback');
  const setCookie = startRes.headers.get('Set-Cookie') || '';
  ok('auth start sets HttpOnly state cookie', setCookie.includes('HttpOnly') && setCookie.includes('SameSite=Lax'));
  const state = startLoc.searchParams.get('state');
  const cookie = setCookie.split(';')[0];

  // callback: state mismatch (wrong cookie) rejected
  const badCb = await call('/auth/google/callback?code=abc&state=' + encodeURIComponent(state),
    { headers: { Cookie: 'pawlevel_oauth_state=wrong-nonce' } });
  ok('auth callback state mismatch rejected', (badCb.headers.get('Location') || '').includes('auth_error=state_mismatch'));
  eq('auth mismatch creates no user', mock.db.users.length, 0);

  // callback: happy path -> one-time code in fragment, app URL (not evil)
  const cb = await call('/auth/google/callback?code=google-code&state=' + encodeURIComponent(state),
    { headers: { Cookie: cookie } });
  const cbLoc = cb.headers.get('Location') || '';
  ok('auth callback redirects to app with auth_code fragment', cbLoc.startsWith('https://ngct1112.github.io/pawlevel-english/#auth_code='));
  ok('auth callback never puts session token in URL', !cbLoc.includes('token='));
  eq('auth callback upserts user', mock.db.users.length, 1);
  const exchangeCode = decodeURIComponent(cbLoc.split('#auth_code=')[1]);

  // exchange: code -> session token + user; second use rejected
  const exRes = await call('/auth/exchange', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://ngct1112.github.io' },
    body: JSON.stringify({ code: exchangeCode }) });
  const ex = await exRes.json();
  ok('auth exchange returns token + user', exRes.status === 200 && ex.token && ex.user.email === 'learner@example.com');
  eq('auth exchange CORS allows app origin', exRes.headers.get('Access-Control-Allow-Origin'), 'https://ngct1112.github.io');
  const exAgain = await call('/auth/exchange', { method: 'POST', body: JSON.stringify({ code: exchangeCode }) });
  eq('auth exchange code is single-use', exAgain.status, 401);
  const bearer = { Authorization: 'Bearer ' + ex.token, Origin: 'https://ngct1112.github.io' };

  // /me + progress CRUD + version conflict
  const me = await (await call('/me', { headers: bearer })).json();
  ok('GET /me returns signed-in user', me.user.name === 'Test Learner');
  const emptyProg = await (await call('/progress', { headers: bearer })).json();
  ok('GET /progress empty = null v0', emptyProg.state === null && emptyProg.version === 0);
  const put1 = await call('/progress', { method: 'PUT', headers: bearer,
    body: JSON.stringify({ state: { score: 500, rating: 800, seenIds: ['q1'], mistakes: {} }, baseVersion: 0 }) });
  const put1Body = await put1.json();
  ok('PUT /progress saves v1', put1.status === 200 && put1Body.version === 1);
  const stalePut = await call('/progress', { method: 'PUT', headers: bearer,
    body: JSON.stringify({ state: { score: 1 }, baseVersion: 0 }) });
  eq('PUT /progress stale baseVersion = 409 conflict', stalePut.status, 409);
  const put2 = await call('/progress', { method: 'PUT', headers: bearer,
    body: JSON.stringify({ state: { score: 700, rating: 820, seenIds: ['q1', 'q2'], mistakes: {} }, baseVersion: 1 }) });
  eq('PUT /progress with fresh baseVersion = v2', (await put2.json()).version, 2);
  const gotProg = await (await call('/progress', { headers: bearer })).json();
  ok('GET /progress returns saved state', gotProg.state.score === 700 && gotProg.version === 2);
  const badState = await call('/progress', { method: 'PUT', headers: bearer,
    body: JSON.stringify({ state: { score: -5 }, baseVersion: 2 }) });
  eq('PUT /progress rejects invalid state', badState.status, 400);
  const noAuth = await call('/progress', {});
  eq('progress requires auth', noAuth.status, 401);

  // CORS: evil origin gets no allow header; localhost allowed
  const evilCors = await call('/me', { headers: { ...bearer, Origin: 'https://evil.example' } });
  ok('CORS blocks evil origin', !evilCors.headers.get('Access-Control-Allow-Origin'));
  const localCors = await call('/me', { headers: { ...bearer, Origin: 'http://localhost:8000' } });
  eq('CORS allows localhost dev', localCors.headers.get('Access-Control-Allow-Origin'), 'http://localhost:8000');

  // expired session rejected + cleaned
  const expiredToken = 'expired-token-value-0123456789';
  mock.db.sessions.push({ token_hash: await auth.sha256Hex(expiredToken), user_id: mock.db.users[0].id,
    expires_at: new Date(Date.now() - 1000).toISOString(), created_at: new Date().toISOString() });
  const expiredRes = await call('/me', { headers: { Authorization: 'Bearer ' + expiredToken } });
  eq('expired session rejected', expiredRes.status, 401);
  eq('expired session error named', (await expiredRes.json()).error, 'session_expired');

  // bad id_token (wrong audience / unverified email) rejected at callback
  for (const [label, overrides] of [['wrong audience', { aud: 'someone-else' }], ['unverified email', { email_verified: false }]]) {
    nextIdToken = await makeIdToken(overrides);
    const s2 = await call('/auth/google/start');
    const loc2 = new URL(s2.headers.get('Location'));
    const cb2 = await call('/auth/google/callback?code=x&state=' + encodeURIComponent(loc2.searchParams.get('state')),
      { headers: { Cookie: (s2.headers.get('Set-Cookie') || '').split(';')[0] } });
    ok('auth callback rejects id_token: ' + label, (cb2.headers.get('Location') || '').includes('auth_error='));
  }
  nextIdToken = await makeIdToken();

  // logout revokes; delete removes everything
  const logoutRes = await call('/auth/logout', { method: 'POST', headers: bearer });
  eq('logout ok', logoutRes.status, 200);
  eq('session revoked after logout', (await call('/me', { headers: bearer })).status, 401);
  const s3 = await call('/auth/google/start');
  const loc3 = new URL(s3.headers.get('Location'));
  const cb3 = await call('/auth/google/callback?code=y&state=' + encodeURIComponent(loc3.searchParams.get('state')),
    { headers: { Cookie: (s3.headers.get('Set-Cookie') || '').split(';')[0] } });
  const code3 = decodeURIComponent((cb3.headers.get('Location') || '').split('#auth_code=')[1]);
  const ex3 = await (await call('/auth/exchange', { method: 'POST', body: JSON.stringify({ code: code3 }) })).json();
  eq('returning user not duplicated', mock.db.users.length, 1);
  const delRes = await call('/me', { method: 'DELETE', headers: { Authorization: 'Bearer ' + ex3.token } });
  eq('DELETE /me ok', delRes.status, 200);
  ok('delete removes user/sessions/progress', mock.db.users.length === 0 && mock.db.sessions.length === 0 && mock.db.progress.length === 0);

  // not configured -> honest 503, guest mode unaffected
  const unconf = await auth.handleAuth(new Request(W + '/me'), {}, { fetch: googleFetch });
  eq('accounts not configured = 503', unconf.status, 503);

  // worker routing: health + waitlist submit still work alongside auth
  const health = await (await worker.fetch(new Request(W + '/health', { headers: { Origin: 'https://ngct1112.github.io' } }), env)).json();
  ok('worker health reports accounts configured', health.ok && health.accountsConfigured === true && health.storage === 'd1');
  const submitRes = await worker.fetch(new Request(W + '/submit', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://ngct1112.github.io' },
    body: JSON.stringify({ type: 'waitlist', email: 'a@b.com', level: 'Beginner' }) }), env);
  ok('worker waitlist submit still works', submitRes.status === 200 && mock.db.submissions.length === 1);
  const aiRes = await worker.fetch(new Request(W + '/feedback', { method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://ngct1112.github.io' },
    body: JSON.stringify({ text: 'hello', level: 3 }) }), env);
  eq('worker AI route still honest 503 without key', aiRes.status, 503);

  // static files + UI account states
  const fsA = require('node:fs');
  const htmlA = fsA.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  ok('UI: account card + Continue with Google', htmlA.includes('id="accountCard"') && htmlA.includes('Continue with Google'));
  ok('UI: launching-soon honest state', htmlA.includes('Accounts launching soon — progress saved on this device'));
  ok('UI: sync status + logout + delete', ['Synced ✓', 'Syncing', 'Offline — will sync', 'logoutAccount()', 'deleteAccount()', 'mergeProgress'].every(t => htmlA.includes(t)));
  ok('UI: privacy copy covers Google data', htmlA.includes('Google email, name, profile picture and learning progress'));
  ok('UI: no payment code added', !/stripe|checkout\.sessions|payment_intent/i.test(htmlA));
  const schema = fsA.readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8');
  ok('schema: users/sessions/progress/auth_codes/submissions', ['CREATE TABLE IF NOT EXISTS users', 'sessions', 'auth_codes', 'progress', 'submissions', 'google_sub TEXT NOT NULL UNIQUE'].every(t => schema.includes(t)));
  const wrangler = fsA.readFileSync(new URL('../worker/wrangler.toml', import.meta.url), 'utf8');
  ok('wrangler: pawlevel-api + DB binding + secrets listed, no values', wrangler.includes('name = "pawlevel-api"') && wrangler.includes('binding = "DB"') && wrangler.includes('GOOGLE_CLIENT_SECRET') && wrangler.includes('REPLACE_WITH_D1_DATABASE_ID'));
  const deploy = fsA.readFileSync(new URL('../worker/DEPLOY.md', import.meta.url), 'utf8');
  ok('DEPLOY.md: Google + Cloudflare steps + testing-mode honesty', ['OAuth consent screen', 'auth/google/callback', 'pawlevel-db', 'Testing', 'Publish app', 'Client ID'].every(t => deploy.includes(t)));

  // UI smoke: account card states in the real inline script (endpoint empty)
  const vmA = require('node:vm');
  const inlineA = htmlA.match(/<script>([\s\S]*)<\/script>\s*<\/body>/)[1];
  class ElA { constructor(id){ this.id=id||''; this.innerHTML=''; this.textContent=''; this.value=''; this.style={}; this.dataset={}; this.disabled=false; this.children=[];
      const set=new Set(); this.classList={add:c=>set.add(c),remove:c=>set.delete(c),toggle:(c,f)=>{if(f===undefined?!set.has(c):f)set.add(c);else set.delete(c);},contains:c=>set.has(c)}; }
    appendChild(c){ this.children.push(c); return c; } remove(){} }
  const elsA={}; const viewsA=['home','play','notebook','progress','league','premium'].map(v=>{const e=new ElA('view-'+v); elsA['view-'+v]=e; return e;});
  const navA=['home','notebook','progress','league','premium'].map(v=>{const e=new ElA(); e.dataset.view=v; return e;});
  const storeA={}; const errsA=[];
  const sbA={ console:{log:()=>{},error:(...a)=>errsA.push(a.join(' '))},
    document:{ body:new ElA('body'), getElementById:id=>elsA[id]||(elsA[id]=new ElA(id)),
      querySelectorAll:sel=>sel==='.view'?viewsA:sel==='.bottomnav button'?navA:[], createElement:()=>new ElA() },
    localStorage:{ getItem:k=>storeA[k]??null, setItem:(k,v)=>{storeA[k]=v;}, removeItem:k=>{delete storeA[k];} },
    navigator:{}, location:{protocol:'file:',search:'',hash:'',href:'file:///index.html',origin:'file://',pathname:'/index.html'},
    history:{ replaceState(){} }, confirm:()=>true, setTimeout, clearTimeout, URL, URLSearchParams, Blob };
  sbA.window=sbA; sbA.self=sbA; sbA.scrollTo=()=>{};
  vmA.createContext(sbA);
  vmA.runInContext(fsA.readFileSync(new URL('../docs/logic.js', import.meta.url),'utf8'), sbA);
  vmA.runInContext(fsA.readFileSync(new URL('../docs/questions.js', import.meta.url),'utf8'), sbA);
  vmA.runInContext(inlineA, sbA);
  ok('UI account: live endpoint shows enabled Google button',
    elsA.accountCard.innerHTML.includes('Continue with Google') && !elsA.accountCard.innerHTML.includes('Accounts launching soon'));
  vmA.runInContext("authUser={name:'Test Learner',email:'learner@example.com',picture:''};authToken='t';syncStatus='synced';lastSyncAt=Date.now();renderAccount();", sbA);
  ok('UI account: signed-in shows name/email/synced/logout/delete',
    ['Test Learner','learner@example.com','Synced ✓','Sign out','Delete account'].every(t => elsA.accountCard.innerHTML.includes(t)));
  vmA.runInContext("syncStatus='offline';renderAccount();", sbA);
  ok('UI account: offline sync status', elsA.accountCard.innerHTML.includes('Offline — will sync'));
  eq('UI account smoke zero render errors', errsA.length, 0);
}


// ===== Expansion 2026-12-28: +424 questions, +40 accent sentences =====
{
  const exp = bank.filter(q => String(q.concept || '').startsWith('exp-'));
  eq('expansion adds exactly 424 questions', exp.length, 424);
  eq('expansion free slice L1-L3 = 503 questions', bank.filter(q => q.level <= 3).length, 503);
  ok('expansion levels exact', [134,174,195,103,105,100,89,78,70,52].every((n,i)=>bank.filter(q=>q.level===i+1).length===n));
  ok('expansion HK 163 / phrasal 123 / listening 181', bank.filter(q=>q.skill==='HK Mistake Fixer').length===163 && bank.filter(q=>q.skill==='Phrasal Verbs').length===123 && bank.filter(q=>q.skill==='Listening').length===181);
  ok('expansion every question complete', exp.every(q=>q.prompt&&q.options.length===4&&new Set(q.options).size===4&&q.explanation&&q.zh&&q.example&&q.hint&&q.concept));
  ok('expansion HK explanations wrong -> right', exp.filter(q=>q.skill==='HK Mistake Fixer').every(q=>q.explanation.includes('❌')&&q.explanation.includes('✅')));
  // Near-duplicate audit: token Jaccard on prompt+passage+audio+example,
  // boilerplate stripped. No pair in the whole bank may reach 0.85.
  const toks = q => new Set(((q.prompt||'')+' '+(q.passage||'')+' '+(q.audioText||'')+' '+(q.example||'')).toLowerCase()
    .replace(/hk trap|choose the correct sentence|choose the phrasal verb|listen/g,' ').match(/[a-z0-9']+/g) || []);
  const sets = bank.map(toks); let maxSim = 0;
  for (let i = 0; i < bank.length; i++) for (let j = 0; j < i; j++) {
    let inter = 0; for (const t of sets[i]) if (sets[j].has(t)) inter++;
    const sim = inter / (sets[i].size + sets[j].size - inter || 1);
    if (sim > maxSim) maxSim = sim;
  }
  console.log('Max prompt similarity (Jaccard):', maxSim.toFixed(3));
  ok('no near-duplicate prompts (max Jaccard < 0.85)', maxSim < 0.85);
  // Exhaustion simulations: sequential quests, zero repeats / zero recycled.
  const seq = (mode, count, premium, rating, rounds) => {
    let seen = [], repeats = 0, recycled = 0;
    for (let r = 0; r < rounds; r++) {
      const sel = L.selectSession(bank, { rating, skillRatings: {}, stats: { bySkill: {} }, mistakes: {}, seenIds: seen, recentIds: [], premium, unlockedLevel: premium ? 10 : 3 },
        { count, mode, seed: 1000 + r, premium });
      repeats += sel.questions.filter(q => seen.includes(q.id)).length; recycled += sel.recycledCount;
      seen = seen.concat(sel.questions.map(q => q.id));
    }
    return { repeats, recycled, unique: new Set(seen).size };
  };
  const free45 = seq('daily', 10, false, 700, 45);
  console.log('Exhaustion free Daily 45 days:', free45);
  ok('exhaustion: free Daily Quest 45 days, zero repeats/recycled', free45.repeats===0 && free45.recycled===0 && free45.unique===450);
  const hk16 = seq('hkfixer', 10, true, 1200, 16);
  const pv12 = seq('phrasal', 10, true, 1200, 12);
  console.log('Exhaustion HK 16 quests:', hk16, 'Phrasal 12 quests:', pv12);
  ok('exhaustion: HK 16 quests + Phrasal 12 quests, zero repeats/recycled',
    hk16.repeats===0 && hk16.recycled===0 && pv12.repeats===0 && pv12.recycled===0);
  ok('accent expansion ids unique + old ids preserved', new Set(L.ACCENT_SENTENCES.map(x=>x.id)).size===100 &&
    L.ACCENT_SENTENCES[0].id==='accent-1-1' && L.ACCENT_SENTENCES.some(x=>x.id==='accent-10-10'));
}


// ===== Placement redesign + simple wording =====
{
  const placed = bank.filter(q => q.placement);
  eq('bank is 1100 questions', bank.length, 1100);
  eq('placement bank: 116 placement-grade questions', placed.length, 116);
  ok('placement bank: all L4-L10', placed.every(q => q.level >= 4 && q.level <= 10));
  ok('hard placement bank: 20/29/26 at L8/L9/L10', [20,29,26].every((n,i)=>placed.filter(q=>q.level===8+i).length===n));
  ok('placement bank: every level L4-L10 covered', [4,5,6,7,8,9,10].every(lv => placed.some(q => q.level === lv)));
  ok('placement bank: HK + phrasal + grammar + listening + reading', ['HK Mistake Fixer','Phrasal Verbs','Grammar','Listening','Reading'].every(sk => placed.filter(q => q.skill === sk).length >= 6));
  ok('placement bank: zh/explanation/example/hint/concept', placed.every(q => q.zh && q.explanation && q.example && q.hint && q.concept));
  eq('placement starts at Level 5', L.nextPlacementLevel([]), 5);
  eq('staircase: correct +2 early', L.nextPlacementLevel([{level:5,correct:true,skill:'Grammar'}]), 7);
  eq('staircase: wrong -2 early', L.nextPlacementLevel([{level:5,correct:false,skill:'Grammar'}]), 3);
  const late = Array.from({length:8},(_,i)=>({level:6,correct:i%2===0,skill:'Grammar'}));
  eq('staircase: +1 to converge late', L.nextPlacementLevel([...late,{level:6,correct:true,skill:'Grammar'}]), 7);
  // Persona simulations: accuracy by distance from true level.
  const sim = (trueLevel, seed) => {
    let s = seed; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const ans = [];
    for (let i = 0; i < 15; i++) {
      const lv = L.nextPlacementLevel(ans); const d = lv - trueLevel;
      const p = d <= -2 ? 0.90 : d === -1 ? 0.85 : d === 0 ? 0.65 : d === 1 ? 0.40 : 0.25;
      ans.push({ level: lv, correct: rnd() < p, skill: 'Grammar' });
    }
    return { est: L.placementEstimate(ans), levels: ans.map(a => a.level), correct: ans.filter(a => a.correct).length };
  };
  const medians = [];
  for (const t of [2, 4, 6, 8, 9]) {
    const rs = Array.from({ length: 400 }, (_, i) => sim(t, (i + 1) * 7919 + t));
    const levels = rs.map(r => r.est.level).sort((a, b) => a - b);
    const median = levels[200]; medians.push(median);
    const within1 = rs.filter(r => Math.abs(r.est.level - t) <= 1).length / 4;
    const avgL7 = rs.reduce((a, r) => a + r.levels.filter(l => l >= 7).length, 0) / 400;
    const avgLow = rs.reduce((a, r) => a + r.levels.filter(l => l <= 4).length, 0) / 400;
    const l10Rate = rs.filter(r => r.est.level === 10).length / 4;
    console.log(`  placement sim true L${t}: median L${median}, within1 ${within1}%, L10 ${l10Rate}%, avg correct ${(rs.reduce((a,r)=>a+r.correct,0)/400).toFixed(1)}/15, L7+ ${avgL7.toFixed(1)}, <=L4 ${avgLow.toFixed(1)}`);
    ok(`placement persona true L${t}: median within 1`, Math.abs(median - t) <= 1);
    ok(`placement persona true L${t}: >=84% within 1 level`, within1 >= 84);
    if (t === 6) { eq('true L6 median estimate L6', median, 6); ok('true L6 Level 10 rate <2%', l10Rate < 2); }
    if (t === 8) { eq('true L8 median estimate L8', median, 8); ok('true L8 Level 10 rate <10%', l10Rate < 10); }
    if (t === 9) eq('true L9 median estimate L9', median, 9);
    if (t === 8) ok('strong persona sees >=4 questions L7+', avgL7 >= 4);
    if (t === 2) ok('weak persona mostly <=L4', avgLow >= 9);
  }
  ok('placement medians separated L2<L4<L6<L8<L9', medians[0] < medians[1] && medians[1] < medians[2] && medians[2] < medians[3] && medians[3] < medians[4]);
  const path = correct => { const ans = []; for (let i = 0; i < 15; i++) ans.push({ level: L.nextPlacementLevel(ans), correct: typeof correct === 'function' ? correct(i) : correct, skill: 'Grammar' }); return ans; };
  const allC = path(true), allW = path(false);
  ok('all-correct reaches L10 questions + Level 10 estimate', Math.max(...allC.map(a => a.level)) === 10 && L.placementEstimate(allC).level === 10);
  const eleven = path(i => i < 11);
  ok('11/15 cannot reach Level 10', eleven.filter(a=>a.correct).length===11 && L.placementEstimate(eleven).level <= 9);
  eq('placement prior centred Level 5 sd 360', L.PLACEMENT_PRIOR_RATING + '/' + L.PLACEMENT_PRIOR_SD, '1210/360');
  const finalBase = Array.from({length:12},()=>({level:8,correct:true,skill:'Grammar'}));
  const finalEst = L.placementEstimate(finalBase).level;
  ok('final placement questions estimate, +1, +1', L.nextPlacementLevel(finalBase)===finalEst && L.nextPlacementLevel([...finalBase,{level:finalEst,correct:true,skill:'Grammar'}])===Math.min(10,finalEst+1) && L.nextPlacementLevel([...finalBase,{level:finalEst,correct:true,skill:'Grammar'},{level:Math.min(10,finalEst+1),correct:false,skill:'Grammar'}])===Math.min(10,finalEst+1));
  ok('all-wrong falls to L1-2 questions + low estimate', Math.min(...allW.map(a => a.level)) <= 2 && L.placementEstimate(allW).level <= 2);
  // Skill balance through real selection
  const ans = [], ids = [];
  for (let i = 0; i < 15; i++) {
    const q = L.selectPlacementQuestion(bank, { seenIds: [] },
      { level: L.nextPlacementLevel(ans), excludeIds: ids, answers: ans, seed: i * 31 + 7 });
    ids.push(q.id); ans.push({ level: q.level, correct: i % 2 === 0, skill: q.skill });
  }
  const counts = {}; ans.forEach(a => counts[a.skill] = (counts[a.skill] || 0) + 1);
  ok('placement skill balance: no skill >4 of 15', Math.max(...Object.values(counts)) <= 4);
  ok('placement covers >=6 skills', Object.keys(counts).length >= 6);
  ok('placement prefers tagged questions at L5+', (() => {
    const q = L.selectPlacementQuestion(bank, { seenIds: [] }, { level: 6, excludeIds: [], answers: [], seed: 3 });
    return q.placement === true;
  })());
  // Points in plain words
  eq('points label easy', L.pointsLabel(2), 'Correct = +10 pts');
  eq('points label medium', L.pointsLabel(5), 'Correct = +15 pts');
  eq('points label hard', L.pointsLabel(9), 'Correct = +25 pts');
  ok('points rules card copy', L.POINTS_RULES.join(' ').includes('Easy +10') && L.POINTS_RULES.join(' ').includes('Wrong: −3'));
  // Copy length: quest cards + hero stay short
  const fsW = require('node:fs');
  const htmlW = fsW.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  const modeSubs = [...htmlW.matchAll(/\['[a-z]+','[^']*','[^']*','([^']*)'/g)].map(m => m[1]);
  ok('quest cards: one short line each (<=48 chars)', modeSubs.length >= 10 && modeSubs.every(x => x.length <= 48));
  ok('quest cards show questions + time/pass', modeSubs.filter(x => /questions? · (\d+ min|5:00 timer|pass)|sentence · 1 min|mistakes/.test(x)).length >= 10);
  ok('points card on home', htmlW.includes('✅ Correct: Easy') && htmlW.includes('❌ Wrong:') && htmlW.includes('💡 Hint:'));
  ok('points tag before answering', htmlW.includes('L.pointsLabel(q.level)'));
  ok('placement result simple selling copy', ['Your English is about Level','You can:','Weakest:','Your game','Levels 2–3 open automatically.','Free: Level check + Daily Quest only. Premium: everything else.','Estimate from 15 questions','Level 10 · C2 is rare','overwhelming evidence'].every(x => htmlW.includes(x)));
  ok('hero short: two clear numbers', htmlW.includes('Know your English') && htmlW.includes('Climb the game'));
  ok('details How it works present', (htmlW.match(/How it works/g) || []).length >= 2);
}


// ===== Two levels + timer bonus + free/premium modes =====
{
  // Placement = English estimate only; game untouched.
  const before = { rating: 490, skillRatings: {}, unlockedLevel: 1, score: 120,
    premium: false, ratedCount: 0, ratedBySkill: {}, seenIds: ['x'] };
  const placed = L.applyPlacement(before, { level: 4, cefr: 'A2+', correct: 9, total: 15,
    weakestSkill: { skill: 'Phrasal Verbs' } }, '2026-12-26');
  ok('placement stores estimate separately', placed.placementLevel === 4 && placed.placementCefr === 'A2+' && placed.placementDate === '2026-12-26');
  ok('placement does not change game rating/islands/premium', placed.rating === 490 && placed.unlockedLevel === 1 && placed.premium === false && placed.score === 120);
  eq('placement game level still 1', L.gameLevel(placed).level, 1);
  eq('placement islands: L1 current, L4 premium', L.islandStates(placed)[0].state + '/' + L.islandStates(placed)[3].state, 'current/premium');
  ok('seedRating ignores placement/score/unlock', L.seedRating({ placement: { level: 8 }, score: 9999, unlockedLevel: 6 }) === 490);
  ok('auto-sync: placement alone opens nothing', L.autoSyncUnlocked({ ...placed, rating: 1000, ratedCount: 0 }).unlockedLevel === 1);

  // Migration: Ct-like save (placement seeded L4, little evidence) resets game only.
  const ctSave = { placement: { level: 4, cefr: 'A2+', total: 15 }, rating: 1010,
    skillRatings: { Grammar: 1010 }, unlockedLevel: 3, ratedCount: 15,
    ratedBySkill: { Grammar: 3 }, score: 640, streak: 4, seenIds: ['a', 'b'],
    mistakes: { x: { retired: false, due: 1, questionIds: ['a'] } }, premium: false };
  const mig = L.migrateLevelModel(ctSave);
  ok('migration resets rating/skills/island to Level 1 start', mig.reset && mig.state.rating === 490 && mig.state.unlockedLevel === 1 && Object.keys(mig.state.skillRatings).length === 0);
  ok('migration keeps points/streak/seen/mistakes/estimate', mig.state.score === 640 && mig.state.streak === 4 && mig.state.seenIds.length === 2 && !!mig.state.mistakes.x && mig.state.placementLevel === 4);
  ok('migration notice pending + one-time', mig.state.levelFixNoticePending === true && L.migrateLevelModel(mig.state).reset === false);
  const earned = L.migrateLevelModel({ ...ctSave, ratedCount: 80, rating: 850, unlockedLevel: 3 });
  ok('migration keeps earned progress at >=40 rated', earned.reset === false && earned.state.rating === 850 && earned.state.unlockedLevel === 3);

  // Early climb simulation through real Daily Quest selection.
  function climbSim(correctPattern, quests) {
    let st = { rating: 490, skillRatings: {}, ratedCount: 0, ratedBySkill: {}, seenIds: [],
      recentIds: [], mistakes: {}, stats: { bySkill: {} }, premium: false, unlockedLevel: 1, checkpoints: {} };
    let n = 0;
    for (let q = 0; q < quests; q++) {
      const sel = L.selectSession(bank, st, { count: 10, mode: 'daily', seed: 500 + q, premium: false });
      for (const question of sel.questions) {
        const correct = correctPattern(n++, question);
        const credit = L.ratingCredit({ rating: st.rating, qLevel: question.level, correct,
          firstAttempt: true, seconds: 6, ratedCount: st.ratedCount });
        if (credit.counted) { st.rating = L.applyRating(st.rating, credit); st.ratedCount++;
          st.ratedBySkill[question.skill] = (st.ratedBySkill[question.skill] || 0) + 1; }
        st.seenIds.push(question.id);
      }
      st.unlockedLevel = L.autoSyncUnlocked(st).unlockedLevel;
    }
    return st;
  }
  const good = climbSim(i => i % 5 !== 4, 4); // 80% correct
  console.log('  early climb good user after 4 daily quests: rating', good.rating, 'game level', good.unlockedLevel);
  ok('good user reaches game Level 3 within 4 daily quests', good.unlockedLevel >= 3);
  const guessRand = L.seededRand(7);
  const guesser = climbSim(() => guessRand() < 0.25, 4);
  console.log('  early climb guesser after 4 daily quests: rating', guesser.rating, 'game level', guesser.unlockedLevel);
  ok('guesser stays game Level 1', guesser.unlockedLevel === 1 && L.levelForRating(guesser.rating) === 1);
  ok('early gate: L2 needs 10 answers, no checkpoint', (() => {
    const g = L.canLevelUp({ rating: 600, ratedCount: 10, ratedBySkill: { Grammar: 10 }, skillRatings: {}, unlockedLevel: 1, premium: false, checkpoints: {} });
    return g.gates.early && g.gates.ratedNeeded === 10 && g.gates.checkpointOk && g.reason === 'rating';
  })());

  // Daily timer bonus tiers + once/day.
  eq('timer bonus >=2:00 left = +30', L.dailyTimeBonus(120), 30);
  eq('timer bonus >=1:00 left = +20', L.dailyTimeBonus(60), 20);
  eq('timer bonus >0 left = +10', L.dailyTimeBonus(1), 10);
  eq('timer bonus 0 left = +0', L.dailyTimeBonus(0), 0);
  eq('countdown format 5:00', L.formatCountdown(300), '5:00');
  eq('countdown format 0:09', L.formatCountdown(9), '0:09');
  const tb1 = L.completeDailyQuestTimer({ score: 100, weeklyScore: 10 }, '2026-12-26', 130);
  ok('time bonus added to score+weekly', tb1.bonus === 30 && tb1.state.score === 130 && tb1.state.weeklyScore === 40);
  ok('time bonus once per day', L.completeDailyQuestTimer(tb1.state, '2026-12-26', 200).bonus === 0);
  const tbSlow = L.completeDailyQuestTimer({ score: 100, weeklyScore: 0 }, '2026-12-26', 0);
  ok('slow first finish uses up bonus (no farm)', tbSlow.bonus === 0 && L.completeDailyQuestTimer(tbSlow.state, '2026-12-26', 200).bonus === 0);
  ok('time bonus next day again', L.completeDailyQuestTimer(tb1.state, '2026-12-27', 70).bonus === 20);

  // Free vs Premium modes.
  eq('free is exactly Level check + Daily Quest', JSON.stringify(L.FREE_MODES), JSON.stringify(['placement', 'daily']));
  for (const m of ['placement', 'daily'])
    ok('free mode open: ' + m, !L.isModeLocked(m, { premium: false, rating: 490, unlockedLevel: 1 }));
  for (const m of ['review', 'quick', 'weak', 'hkfixer', 'phrasal', 'business', 'listening', 'speaking', 'dailychallenge', 'checkpoint'])
    ok('premium mode locked free: ' + m, L.isModeLocked(m, { premium: false, rating: 490, unlockedLevel: 1 }));
  const trialState = L.startTrial({ rating: 490, unlockedLevel: 1 }, Date.now()).state;
  ok('trial unlocks everything else', ['review', 'quick', 'hkfixer', 'dailychallenge', 'speaking', 'checkpoint'].every(m => !L.isModeLocked(m, trialState)));
  ok('expired trial re-locks premium modes incl review + accent', L.isModeLocked('hkfixer', { ...trialState, trialEndsAt: Date.now() - 1000 }, Date.now()) && L.isModeLocked('review', { ...trialState, trialEndsAt: Date.now() - 1000 }, Date.now()) && L.isModeLocked('speaking', { ...trialState, trialEndsAt: Date.now() - 1000 }, Date.now()));
  ok('premium unlocks Level-up test access', !L.isModeLocked('checkpoint', { premium: true, rating: 850, unlockedLevel: 3 }));
  ok('mistake review locked for free', L.isModeLocked('review', { premium: false, rating: 490, unlockedLevel: 1 }));
  // Level-up test readiness: premium + evidence + balance only.
  const readyState = { premium: true, rating: 850, unlockedLevel: 3, ratedCount: 40,
    ratedBySkill: { Grammar: 10, Vocabulary: 10, Listening: 10, Reading: 10 },
    skillRatings: { Grammar: 850, Vocabulary: 850, Listening: 850, Reading: 850 }, checkpoints: {} };
  ok('Level-up test ready when premium + proof done', L.climbInfo(readyState).levelUpTestReady === true);
  ok('Level-up test not ready without evidence', L.climbInfo({ ...readyState, ratedCount: 20 }).levelUpTestReady === false);
  ok('Level-up test not ready for free user', L.climbInfo({ ...readyState, premium: false }).levelUpTestReady === false);
  ok('free plan days are Daily Quest only', L.personalisedPlan({ premium: false, rating: 490 }).days.every(d => d.includes('Daily Quest') && !d.includes('Mistake Review')));

  // Daily Quest taste: >=2 HK/phrasal when fresh available.
  let tasteOk = true, tasteMin = 99;
  for (let seed = 1; seed <= 30; seed++) {
    const sel = L.selectSession(bank, { rating: 490, skillRatings: {}, stats: { bySkill: {} },
      mistakes: {}, seenIds: [], recentIds: [], premium: false },
      { count: 10, mode: 'daily', seed, premium: false });
    const taste = sel.questions.filter(q => q.skill === 'HK Mistake Fixer' || q.skill === 'Phrasal Verbs').length;
    tasteMin = Math.min(tasteMin, taste); if (taste < 2) tasteOk = false;
  }
  ok('daily quest includes >=2 HK/phrasal (30 seeds, min ' + tasteMin + ')', tasteOk);
  let mixOk = true;
  for (let seed = 1; seed <= 30; seed++) {
    const sel = L.selectSession(bank, { rating: 490, skillRatings: {}, stats: { bySkill: {} },
      mistakes: {}, seenIds: [], recentIds: [], premium: false },
      { count: 10, mode: 'daily', seed, premium: false });
    const skills = new Set(sel.questions.map(q => q.skill));
    if (!L.DAILY_MIX_SKILLS.every(sk => skills.has(sk))) mixOk = false;
  }
  ok('daily quest mixes vocab/grammar/HK/phrasal/listening/business (30 seeds)', mixOk);

  // UI copy: simple two numbers, timer, locked modes, migration notice.
  const fsT = require('node:fs');
  const htmlT = fsT.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  ok('UI: two clear numbers copy', ['Your English:','Your game level','placement = your English estimate. Game starts at Level 1'].every(x => htmlT.includes(x)));
  ok('UI: daily timer + bonus copy', ['sessionTimer','Finish fast = time bonus +30 / +20 / +10 points','Time up — finish for points, no time bonus','⏱️ Time bonus +'].every(x => htmlT.includes(x)));
  ok('UI: locked mode cards', htmlT.includes('🔒 Premium') && htmlT.includes('openPremiumModes') && htmlT.includes('L.modeAccess(m[0],S)'));
  ok('UI: free/premium simple copy', htmlT.includes('Free: Level check + Daily Quest only. Premium: everything else.'));
  ok('UI: Premium page/comparison/FAQ list Accent Training as Premium', htmlT.includes('Accent Training is a Premium feature') && htmlT.includes('UK or US · pronunciation + accent-match % · relisten + retry · unlimited 5-sentence training') && htmlT.includes('🗣️ Accent Training (UK or US, pronunciation + accent-match %, relisten + retry) · HK Mistake Fixer · Phrasal Verb Power · Mistake Review'));
  ok('UI: no old test name in user copy (internal state keys allowed)', !/Checkpoint/.test(htmlT) && !/ checkpoint[\s.,:;!?')\]]/.test(htmlT));
  ok('UI: Level-up test FAQ simple', htmlT.includes('What is the Level-up test?') && htmlT.includes('A short exam to open the next level. Not a daily mode.'));
  ok('UI: Levels 2-3 open automatically copy', htmlT.includes('Levels 2–3 open automatically'));
  ok('UI: premium review copy', htmlT.includes('See Premium to review mistakes'));

  // UX audit revision: one primary action, plain words, no admin UI.
  ok('UX: one primary CTA + unmistakable level check', (htmlT.match(/id="primaryCta"/g)||[]).length===1 && htmlT.includes('btn outline block') && htmlT.includes('Check my level — 15 questions'));
  ok('UX: hint wording earn fewer, never minus', htmlT.includes('Hint — earn 4 fewer pts') && !htmlT.includes('Hint (−4'));
  ok('UX: no admin waitlist buttons', !htmlT.includes('Export waitlist') && !htmlT.includes('Delete my waitlist'));
  ok('UX: locked cards say See Premium, free say Start', htmlT.includes('🔒 See Premium') && htmlT.includes("'Start →'") && htmlT.includes('Free — start here') && htmlT.includes('Premium — everything else'));
  ok('UX: no jargon in UI copy', !htmlT.includes('fresh questions') && !/stage \d/.test(htmlT) && htmlT.includes('new questions left'));
  ok('UX: 48px targets + aria-current nav', htmlT.includes('min-height:48px') && htmlT.includes("aria-current"));
  ok('UX: answer state icon+word, quit confirms', htmlT.includes('✓ Correct') && htmlT.includes('✕ Your answer') && htmlT.includes('Quit this quest?'));
  ok('UX: home order hero>level>quests>map>points>account>questions', (()=>{const i=x=>htmlT.indexOf(x);return i('id="primaryCta"')<i('id="levelTitle"')&&i('id="levelTitle"')<i('Choose your quest')&&i('Choose your quest')<i('Your 10 game levels')&&i('Your 10 game levels')<i('How points work')&&i('How points work')<i('id="accountCard"')&&i('id="accountCard"')<i('<h2>Questions</h2>');})());
  ok('UI: accent training entry UK/US + retry + fallback', ['Accent Training','UK accent','US accent','Choose your accent','🐢 Slow','Record first','Pronunciation = clear sounds. Accent = UK or US way. We score both after you record.','cannot hear your voice','I said it','Practice again'].every(x=>htmlT.includes(x)));
  ok('UI: placement unlocks nothing in code', htmlT.includes('Placement unlocks nothing') && !htmlT.includes('blendPlacement(S.rating'));
}

  const htmlT = require('node:fs').readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  // Growth audit pass: positioning, Today card, share hook, funnel, paywall honesty.
  ok('growth: hero HK workplace + proof chips', ['Sound clear at work','For Hong Kong workplace adults','🔧 HK mistakes','🗣️ UK / US accent','🎯 Real level, no luck'].every(x=>htmlT.includes(x)));
  ok('growth: new-user primary is level check', htmlT.includes("isNewUser?'🎯 Check my level") && htmlT.includes('Step 1 (optional): pick your goal. Step 2: Check my level.'));
  ok('growth: paywall anchor + trial honesty', ['about HK$1.1/day','Payment is not open yet','No card. No charge.','After the trial, Premium modes'].every(x=>htmlT.includes(x)));
  ok('growth: trust FAQ honest limits + price/cancel', htmlT.includes('Honest limits') && htmlT.includes('No fake users, no fake leaderboard') && htmlT.includes('Price and cancel?'));
  ok('growth: funnel events wired', ['view_home','start_level_check','finish_level_check','start_daily','trial_click','premium_view'].every(x=>htmlT.includes("track('"+x+"')")));
  ok('growth: result plan + share result', htmlT.includes('Your 7-day plan') && htmlT.includes('Share my result') && htmlT.includes('weakest first'));
  const tcNew=L.todayCard({},'2026-12-28',Date.now());
  ok('today: new user next = level check', tcNew.isNew && tcNew.next.action==='placement');
  const tcDaily=L.todayCard({totalAnswered:10,placementLevel:4,streak:3,lastDay:'2026-12-27'},'2026-12-28',Date.now());
  ok('today: returning next = daily, streak shown', tcDaily.next.action==='daily' && tcDaily.streak===3 && !tcDaily.dailyDone);
  const tcDue=L.todayCard({totalAnswered:10,placementLevel:4,premium:true,dailyQuestBonusDate:'2026-12-28',mistakes:{trap:{due:0,retired:false}}},'2026-12-28',Date.now());
  ok('today: premium due mistakes next = review', tcDue.dailyDone && tcDue.due===1 && tcDue.next.action==='review');
  const tcFree=L.todayCard({totalAnswered:10,placementLevel:4,premium:false,dailyQuestBonusDate:'2026-12-28',mistakes:{trap:{due:0,retired:false}}},'2026-12-28',Date.now());
  ok('today: free due mistakes next = premium (model unchanged)', tcFree.next.action==='premium');
  const tcBack=L.todayCard({totalAnswered:10,placementLevel:4,lastDay:'2026-12-20'},'2026-12-28',Date.now());
  ok('today: comeback after absence', tcBack.comebackDays===8 && htmlT.includes('Paw missed you — welcome back'));
  const share=L.shareText({placementLevel:5,placementCefr:'B1',rating:490},'https://example.test/?challenge=1&lvl=1&score=0&ref=friend');
  ok('share: HK mistake hook + level + challenge link', share.includes('discuss about') && share.includes('about Level 5') && share.includes('challenge=1') && share.includes('Free: Level check + Daily Quest only'));
  ok('growth: no fake social proof copy', !/10,000 users|join thousands|⭐⭐⭐⭐⭐/.test(htmlT));

  // Founder mode: device-local only, public trial unchanged.
  ok('founder: param on/off/other', L.founderActionFromSearch('?founder=paw-ct')==='on' && L.founderActionFromSearch('?founder=off')==='off' && L.founderActionFromSearch('?founder=nope')===null && L.founderActionFromSearch('')===null);
  const fState=L.applyFounder({trialUsed:true,trialEndsAt:Date.now()-1000,premium:false},true);
  ok('founder: unlimited premium, no expiry', L.trialStatus(fState,Date.now()+365*86400000).founder && L.trialStatus(fState).daysLeft===null && L.isPremiumActive(fState) && !L.isModeLocked('speaking',fState) && !L.isModeLocked('hkfixer',fState) && L.accentAccess(fState).canStart && !L.expireTrial(fState,Date.now()+365*86400000).expired);
  ok('founder: levels 4-10 open via premium flag', fState.premium && !L.isLevelLocked(10,fState.premium) && L.islandStates(Object.assign({},fState,{rating:2100,ratedCount:100})).every(i=>i.state!=='premium'));
  const fOff=L.applyFounder(fState,false);
  ok('founder: off returns to expired-trial free', !fOff.founder && !fOff.premium && !L.trialStatus(fOff).active && L.isModeLocked('speaking',fOff));
  const fStrip=L.stripFounder(fState);
  ok('founder: strip for sync/export removes founder+premium', !('founder' in fStrip) && fStrip.premium===false);
  const fMerge=L.mergeProgress(fState,{score:5,updatedAt:Date.now()+1000});
  ok('founder: merge never grants founder/premium to other device', !fMerge.founder && fMerge.premium===false);
  const fMerge2=L.mergeProgress({score:5},{founder:true,premium:true,score:9,updatedAt:Date.now()+1000});
  ok('founder: remote founder stripped in merge', !fMerge2.founder && fMerge2.premium===false);
  ok('founder: public unchanged (7-day trial, locked modes)', L.TRIAL_DAYS===7 && L.isModeLocked('speaking',{}) && !L.trialStatus({}).active && L.startTrial({},Date.now()).started);
  ok('founder: UI separate key, strip param, toast, badge, turn off', ['FOUNDER_KEY','searchParams.delete(\'founder\')','Founder mode on — unlimited Premium on this device','👑 Founder','Turn off Founder mode','persistedState()','state:persistedState()'].every(x=>htmlT.includes(x)));
  ok('founder: no public copy mention in hero/FAQ/meta', !htmlT.slice(0,htmlT.indexOf('<style>')).toLowerCase().includes('founder'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
