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
eq('checkpoint selects 20 questions', cp.length, 20);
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
eq('placement seeds new user',L.blendPlacement(490,0,1200),1200);
ok('placement retake cannot game established rating',Math.abs(L.blendPlacement(700,150,1800)-700)<200);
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
  ok('Ct case: current labelled provisional', isl[2].label.includes('You are here') && isl[2].label.includes('Provisional'));
  eq('Ct case: L4 premium', isl[3].state, 'premium');
  eq('auto-sync opens claimed island to L3 with evidence', L.autoSyncUnlocked(ctState).unlockedLevel, 3);
  ok('auto-sync needs minimal evidence', L.autoSyncUnlocked({ ...ctState, ratedCount: 3 }).unlockedLevel === 1);
  ok('auto-sync never demotes claimed island', L.autoSyncUnlocked({ rating: 500, ratedCount: 80, unlockedLevel: 3, premium: false }).unlockedLevel === 3);
  const prem6 = { rating: 1400, ratedCount: 60, ratedBySkill: { Grammar: 15, Vocabulary: 15, Listening: 15, Reading: 15 },
    skillRatings: { Grammar: 1400, Vocabulary: 1400, Listening: 1400, Reading: 1400 }, unlockedLevel: 1, premium: true, checkpoints: {} };
  const isl6 = L.islandStates(prem6);
  ok('premium L6: L1-L5 reached, L6 current, none locked', isl6.slice(0, 5).every(i => i.state === 'reached') && isl6[5].state === 'current' && isl6.slice(0, 6).every(i => !i.locked));
  eq('premium L6: L7 next-locked with gate reason', isl6[6].state, 'next-locked');
  ok('next island reason names exact gates', /rating points/.test(isl6[6].reason) && /checkpoint/.test(isl6[6].reason));
  const confirmed = L.islandStates({ ...prem6, ratedCount: 120, checkpoints: { 6: true } });
  ok('confirmed status after 100 rated + checkpoint', confirmed[5].label.includes('Confirmed'));
  const riskIsl = L.islandStates({ rating: 600, ratedCount: 80, ratedBySkill: { Grammar: 20, Vocabulary: 20, Listening: 20, Reading: 20 }, unlockedLevel: 4, premium: true });
  ok('at-risk: claimed L4 stays current + recalibrating, L1-L3 reached', riskIsl[3].state === 'current' && riskIsl[3].label.includes('recalibrating') && riskIsl.slice(0, 3).every(i => i.state === 'reached'));
  // Checkpoint targeting
  eq('free True L3 checkpoint target = L4 sample', L.checkpointTargetLevel(ctState), 4);
  eq('premium True L6 checkpoint target = L7', L.checkpointTargetLevel(prem6), 7);
  eq('checkpoint target ignores stale unlockedLevel', L.checkpointTargetLevel({ rating: 1400, unlockedLevel: 1, premium: true }), 7);
  const freeCp = L.selectQuestions(bank, { ...ctState, seenIds: [] }, { count: 20, mode: 'checkpoint', seed: 5, premium: false });
  ok('free L4 checkpoint sample: 20 Qs at L3-L4 only', freeCp.length === 20 && freeCp.every(q => q.level >= 3 && q.level <= 4) && freeCp.some(q => q.level === 4));
  // Climb clarity maths
  const climb = L.climbInfo(ctState);
  ok('climbInfo exact remaining', climb.pointsToNext === 90 && climb.ratedRemaining === 20 && climb.skillsRemaining === 2 && climb.checkpointTarget === 4 && climb.stretchCappedByFreePlan === true);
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
  ok('checkpoint fresh-first: zero seen while fresh remain', cpMeta.questions.length === 20 && cpMeta.recycledCount === 0 && cpMeta.questions.every(q => !cpSeen.includes(q.id)));
  const cpTiny = Array.from({ length: 30 }, (_, i) => ({ id: 'c' + i, skill: L.SKILLS[i % 6], level: i % 2 ? 3 : 2, type: 'mcq', prompt: 'cp' + i }));
  const cpEx = L.selectCheckpointWithMeta(cpTiny, { seenIds: cpTiny.slice(0, 25).map(q => q.id) }, 3, 5);
  ok('checkpoint exhausted: 5 fresh + 15 oldest recycled, meta honest', cpEx.questions.length === 20 && cpEx.freshCount === 5 && cpEx.recycledCount === 15 &&
    JSON.stringify([...cpEx.recycledIds].sort()) === JSON.stringify(cpTiny.slice(0, 15).map(q => q.id).sort()));
  // Placement avoids seen when a fresh alternative exists; else least-recently-seen
  const near = bank.filter(q => q.type !== 'build' && Math.abs(q.level - 3) <= 1);
  const onlyFresh = near[near.length - 1];
  const pl = L.selectPlacementQuestion(bank, { seenIds: near.filter(q => q.id !== onlyFresh.id).map(q => q.id) }, { level: 3, excludeIds: [], seed: 8 });
  eq('placement picks the one unseen near-level question', pl.id, onlyFresh.id);
  const plOld = L.selectPlacementQuestion(tiny.map(q => ({ ...q, level: 3 })), { seenIds: tiny.map(q => q.id) }, { level: 3, excludeIds: [], seed: 8 });
  eq('placement all-seen falls back to least-recently-seen', plOld.id, 't0');
  const listenSeen = bank.filter(q => q.skill === 'Listening' && q.level <= 3).map(q => q.id);
  const listenEx = L.selectSession(bank, { ...base, seenIds: listenSeen }, { count: 8, mode: 'listening', seed: 2, premium: false });
  ok('listening pool exhausted (39 free): recycles oldest, labelled in meta', listenSeen.length >= 39 && listenEx.freshCount === 0 && listenEx.recycledCount === 8 &&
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
  ok('fresh-first copy in app', html.includes('Fresh questions first') && html.includes('repeats only in Mistake Review'));
  ok('seenIds order maintained as last-seen order', html.includes('order = last-seen order'));
  ok('mascot renamed to Paw', html.includes('I’m Paw') && html.includes('Paw remembers every mistake'));
  ok('map renders from islandStates + How to climb copy', html.includes('L.islandStates(S)') && html.includes('How to climb to Level') && html.includes('stretch (+1 level)'));
  ok('globals renamed PawLevelLogic/PawLevelBank', html.includes('window.PawLevelLogic') && logicSrc.includes('root.PawLevelLogic') && bankSrc.includes('root.PawLevelBank'));
  const sw = fs.readFileSync(new URL('../docs/sw.js', import.meta.url), 'utf8');
  ok('service worker cache bumped to pawlevel-v8', sw.includes("pawlevel-v8"));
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
  for (const mode of ['daily','hkfixer','phrasal','quick','weak','checkpoint','listening','business']) {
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
  vm.runInContext("S.rating=850;S.ratedCount=20;S.ratedBySkill={Grammar:10,Vocabulary:10};S.unlockedLevel=1;S.premium=false;S.checkpoints={};renderAll();", sandbox);
  const mapHtml = els.levelMap.innerHTML;
  ok('UI map: L2 reached + L3 You are here, not locked', mapHtml.includes('Level 2') && mapHtml.includes('✅ Reached') && mapHtml.includes('📍 You are here'));
  ok('UI How to climb exact remaining', els.levelNext.textContent.includes('How to climb to Level 4') && els.levelNext.textContent.includes('+90 rating points') && els.levelNext.textContent.includes('20 more rated questions (20/40)'));
  ok('UI auto-sync claimed island to 3', vm.runInContext("S.unlockedLevel", sandbox) === 3);
  sandbox.startSession('checkpoint');
  ok('UI free checkpoint is Level 4 sample with question', els.sessionTitle.textContent.includes('Level 4') && hasQuestion());
  sandbox.primaryAction();
  if (!hasQuestion()) sandbox.renderQuestion();
  ok('play still shows question after premium/goal/navigation', hasQuestion());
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
  const teaser = L.premiumTeaser(bank);
  ok('premium teaser is L5 sample', teaser && teaser.level === 5 && teaser.options.length === 4);
  // static UI/worker/SEO checks
  const fs2 = require('node:fs');
  const html2 = fs2.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8');
  ok('UI: listening speed label + slow rate', html2.includes('listeningRateLabel') && html2.includes('listeningSlowRate'));
  ok('UI: challenge/plan/daily/speaking/faq', ['Challenge a friend','personalised 7-day plan','Daily Challenge','Speaking Shadowing','Frequently asked questions','Privacy','Terms of use'].every(t => html2.includes(t)));
  ok('UI: annual anchoring HK$33 save 43%', html2.includes('HK$33/mo') && html2.includes('save 43%'));
  ok('UI: worker endpoint config empty default', html2.includes("const WORKER_ENDPOINT = ''"));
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
  run('S.score=100;S.weeklyScore=100;S.rating=850;save();');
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
  ok('UI 2 extra replays correct: feedback shows 25% discount calc', els3.feedback.innerHTML.includes('25% — extra replay discount; normally +') && els3.feedback.innerHTML.includes('rating') );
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
  // checkpoint listening follows same rule
  run('S.score=50;save();');
  sb.startSession('checkpoint');
  run("session.current=PawLevelBank.bank.find(q=>q.type==='listening');session.queue[session.idx]=session.current;renderQuestion();");
  sb.speakCurrent(); sb.speakCurrent(); sb.speakCurrent();
  ok('UI checkpoint listening extra replay -5', run('S.score') === 45 && run('session.listenPlays') === 3);
  eq('UI replay simulation zero render errors', errs3.length, 0);
}


console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
