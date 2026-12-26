/* PawLevel English question bank — 100% original content, generated + curated.
   Browser: window.NgQuestBank. Node: module.exports. */
(function (root) {
  'use strict';
  let _seed = 987654321;
  function rand() { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
  function shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
  const bank = [];
  let n = 0;
  function add(q) { q.id = q.id || ('q' + (++n)); bank.push(q); return q; }
  function mcq(level, skill, prompt, correct, distractors, explanation, zh, example, concept, extra) {
    const opts = shuffle([correct].concat(distractors.slice(0, 3)));
    return add(Object.assign({ level, skill, type: 'mcq', prompt, options: opts, answer: opts.indexOf(correct), explanation, zh, example, concept: concept || skill.toLowerCase(), hint: 'Look for the option that fits the whole sentence, not just one word.' }, extra || {}));
  }

  /* ---------- Vocabulary: [word, definition, zh, level, example] ---------- */
  const VOCAB = [
    ['brave','not afraid of danger','勇敢',1,'The brave dog crossed the bridge.'],['rapid','very fast','迅速',3,'There was a rapid change in the weather.'],
    ['ancient','very old','古老',3,'They visited an ancient temple.'],['generous','happy to give to others','慷慨',4,'She is generous with her time.'],
    ['reluctant','not willing to do something','不情願',6,'He was reluctant to speak in public.'],['inevitable','certain to happen','不可避免',7,'Change is inevitable.'],
    ['ambiguous','having more than one possible meaning','含糊不清',8,'His answer was ambiguous.'],['meticulous','very careful about details','一絲不苟',9,'She kept meticulous records.'],
    ['abundant','existing in large quantities','豐富',7,'The island has abundant wildlife.'],['fragile','easily broken','脆弱',4,'Be careful, the glass is fragile.'],
    ['essential','absolutely necessary','必需',4,'Water is essential for life.'],['temporary','lasting for a short time','暫時',4,'This is a temporary job.'],
    ['permanent','lasting forever','永久',5,'She found a permanent home.'],['obvious','easy to see or understand','明顯',4,'The answer was obvious.'],
    ['curious','wanting to know more','好奇',2,'The curious cat looked inside.'],['polite','showing good manners','有禮貌',1,'Please be polite to guests.'],
    ['delicious','tasting very good','美味',1,'The soup is delicious.'],['enormous','extremely large','巨大',3,'An enormous whale swam past.'],
    ['tiny','extremely small','極小',1,'A tiny ant carried a leaf.'],['wealthy','having a lot of money','富有',3,'The wealthy family donated to charity.'],
    ['accurate','correct and exact','準確',5,'The report must be accurate.'],['efficient','working well without waste','有效率',6,'This is an efficient system.'],
    ['flexible','able to change easily','靈活',5,'Our schedule is flexible.'],['logical','based on clear reasoning','合乎邏輯',6,'That is a logical conclusion.'],
    ['significant','important or large','重要／顯著',6,'There was a significant improvement.'],['consequence','a result of an action','後果',6,'Every action has a consequence.'],
    ['opportunity','a chance to do something','機會',3,'This is a great opportunity.'],['environment','the natural world around us','環境',3,'We must protect the environment.'],
    ['approximately','about, not exactly','大約',5,'It costs approximately fifty dollars.'],['particularly','especially','特別',6,'I particularly enjoy jazz.'],
    ['furthermore','in addition to what was said','此外',7,'Furthermore, the plan saves money.'],['nevertheless','in spite of that','然而',7,'It rained; nevertheless, we went out.'],
    ['substantial','large in amount or importance','大量／重大',8,'They made a substantial profit.'],['controversial','causing disagreement','具爭議',8,'It is a controversial topic.'],
    ['comprehensive','complete and including everything','全面',8,'We need a comprehensive review.'],['sophisticated','advanced and complex','精密／老練',9,'It uses sophisticated technology.'],
    ['unprecedented','never happened before','史無前例',9,'Demand reached an unprecedented level.'],['pragmatic','practical rather than theoretical','務實',9,'Take a pragmatic approach.'],
    ['nuance','a small difference in meaning','細微差別',10,'She understands every nuance.'],['ephemeral','lasting a very short time','短暫',10,'Fame can be ephemeral.'],
    ['ubiquitous','found everywhere','無處不在',10,'Smartphones are ubiquitous.'],['diligent','working hard and carefully','勤奮',6,'Diligent students practise daily.'],
    ['humble','not proud or arrogant','謙遜',5,'Despite success, he stayed humble.'],['vivid','bright and clear','生動鮮明',6,'She gave a vivid description.'],
    ['scarce','not available in large amounts','稀缺',7,'Water is scarce in the desert.'],['transparent','easy to see through; open and honest','透明',7,'The process should be transparent.'],
    ['inefficient','wasting time or resources','無效率',6,'The old method is inefficient.'],['relevant','connected to the topic','相關',5,'Please give relevant examples.'],
    ['sufficient','enough','足夠',6,'We have sufficient funds.'],['crucial','extremely important','關鍵',7,'Timing is crucial.'],
    ['tedious','boring and long','沉悶冗長',7,'Copying data is tedious.'],['resilient','able to recover quickly','有韌性',8,'Children are often resilient.'],
    ['arbitrary','based on chance, not reason','任意',9,'The deadline seemed arbitrary.'],['coherent','clear and logical as a whole','連貫',9,'Write a coherent argument.'],
    ['meticulous','very careful about details','一絲不苟',9,'Check the figures meticulously.'],['profound','very deep or intense','深刻',9,'It had a profound effect.'],
    ['versatile','able to do many things','多才多藝／多用途',8,'This tool is versatile.'],['inevitable','certain to happen','不可避免',7,'Mistakes are inevitable.'],
    ['reluctant','not willing','不情願',6,'I am reluctant to agree.'],['ambiguous','unclear in meaning','含糊',8,'Avoid ambiguous wording.']
  ];
  // de-dupe by word keeping first
  const seenW = new Set(); const vocab = VOCAB.filter(v => !seenW.has(v[0]) && seenW.add(v[0]));
  vocab.forEach((v, i) => {
    const others = shuffle(vocab.filter((_, j) => j !== i)).slice(0, 3).map(x => x[1]);
    mcq(v[3], 'Vocabulary', 'What does “' + v[0] + '” mean?', v[1], others,
      '“' + v[0] + '” means ' + v[1] + '.', v[0] + ' = ' + v[2] + '。記住例句，唔好只背中文。', v[4], 'vocab-' + v[0]);
  });
  // vocab in context (second round, cloze)
  vocab.slice(0, 24).forEach((v, i) => {
    const sentence = v[4].replace(new RegExp(v[0], 'i'), '_____');
    if (sentence === v[4]) return;
    const others = shuffle(vocab.filter((_, j) => j !== i)).slice(0, 3).map(x => x[0]);
    mcq(v[3], 'Vocabulary', 'Choose the best word: ' + sentence, v[0], others,
      'Only “' + v[0] + '” (' + v[1] + ') fits the meaning here.', v[0] + ' = ' + v[2] + '。', v[4], 'vocab-context-' + v[0]);
  });

  /* ---------- Grammar: [level, prompt, correct, distractors, explanation, zh, concept] ---------- */
  const GRAMMAR = [
    [1,'She _____ to school every day.','goes',['go','going','gone'],'Third person singular (she) takes -s: goes.','she/he/it 後面動詞加 s。','present-simple'],
    [1,'I _____ a student.','am',['is','are','be'],'Use am with I.','I am, you are, he/she is。','be-verb'],
    [1,'They _____ playing football now.','are',['is','am','be'],'Present continuous with they: are + -ing.','而家做緊：are playing。','present-continuous'],
    [2,'Yesterday we _____ to the beach.','went',['go','goes','gone'],'Yesterday = past simple: went.','yesterday 要用過去式 went。','past-simple'],
    [2,'He has lived here _____ 2020.','since',['for','from','at'],'Since + starting point in time.','since + 起點，for + 一段時間。','since-for'],
    [2,'She has worked here _____ three years.','for',['since','from','in'],'For + length of time.','for three years = 為期三年。','since-for'],
    [2,'This book is _____ than that one.','more interesting',['interestinger','most interesting','interesting'],'Long adjectives use more + adjective + than.','長形容詞比較級用 more。','comparative'],
    [3,'If it rains tomorrow, we _____ at home.','will stay',['stay','stayed','would stayed'],'First conditional: if + present, will + verb.','真實可能：If it rains, we will stay。','conditional-1'],
    [3,'The report _____ by the team yesterday.','was written',['wrote','write','has write'],'Passive past: was + past participle.','被動式：was written by…','passive'],
    [3,'I have never _____ sushi.','eaten',['eat','ate','eating'],'Present perfect: have + past participle (eaten).','have + 過去分詞 eaten，唔係 ate。','present-perfect'],
    [3,'She is good _____ mathematics.','at',['in','on','for'],'Good at + skill.','good at = 擅長，固定配搭。','preposition-collocation'],
    [4,'By the time he arrived, the film _____.','had started',['starts','start','will start'],'Past perfect for the earlier past event.','更早發生用 had started。','past-perfect'],
    [4,'You _____ smoke in the hospital. It is forbidden.','must not',['need not','do not have to','may not to'],'Must not = prohibition. Need not = no necessity.','must not = 禁止；need not = 唔需要。','modals'],
    [4,'He suggested _____ earlier.','leaving',['to leave','leave','left'],'Suggest + -ing.','suggest doing，唔用 to do。','verb-patterns'],
    [4,'She avoided _____ the question.','answering',['to answer','answer','answered'],'Avoid + -ing.','avoid doing。','verb-patterns'],
    [5,'If I _____ rich, I would travel the world.','were',['am','was be','will be'],'Second conditional uses were for unreal present.','假設而家唔係真：If I were…','conditional-2'],
    [5,'The man _____ car was stolen called the police.','whose',['who','which','whom'],'Whose shows possession.','whose = 邊個嘅。','relative-clause'],
    [5,'Hardly _____ arrived when it started to rain.','had we',['we had','did we had','we have'],'Hardly + inversion: Hardly had we arrived…','Hardly 開頭要倒裝。','inversion'],
    [6,'She denied _____ the money.','taking',['to take','take','took'],'Deny + -ing.','deny doing。','verb-patterns'],
    [6,'The project, _____ took six months, was a success.','which',['what','who','where'],'Which refers to a thing (the project).','指事物用 which。','relative-clause'],
    [6,'He is used to _____ early.','getting up',['get up','got up','gets up'],'Be used to + -ing = accustomed to.','be used to doing = 習慣咗。','used-to'],
    [6,'I used to _____ in London, but now I live in Hong Kong.','live',['living','lived','lives'],'Used to + base verb = past habit.','used to live = 以前住。','used-to'],
    [7,'Were it not for your help, I _____ failed.','would have',['will have','would','have'],'Third conditional inversion: Were it not for… would have…','如果唔係你幫忙，我就會失敗。','conditional-3'],
    [7,'The data suggests that demand _____ rising.','is',['are','be','were being'],'Demand is uncountable/singular here.','demand 視為單數。','subject-verb'],
    [7,'Neither the manager nor the assistants _____ aware of the change.','were',['was','is','be'],'Verb agrees with the nearer subject (assistants).','neither…nor 睇最近主語。','subject-verb'],
    [8,'Scarcely had she finished _____ the phone rang.','when',['than','then','that'],'Scarcely…when is the fixed pair.','Scarcely…when 固定配搭。','inversion'],
    [8,'He spoke as if he _____ everything.','knew',['knows','know','will know'],'As if + past for unreal comparison.','as if 後用過去式表示唔真實。','subjunctive'],
    [8,'It is essential that he _____ on time.','be',['is','will be','being'],'Subjunctive after essential that: be.','essential that he be…正式用法。','subjunctive'],
    [9,'The proposal, _____ by the board, will proceed.','having been approved',['approving','approve','has approve'],'Perfect passive participle clause.','被批准之後先進行。','participle-clause'],
    [9,'No sooner had we left _____ it began to snow.','than',['when','then','that'],'No sooner…than fixed pair.','No sooner…than。','inversion'],
    [10,'Had the results been known earlier, the decision _____.','might have differed',['might differ yesterday','will have differed','differs'],'Inverted third conditional + might have + participle.','早知結果，決定可能唔同。','conditional-3'],
    [2,'There _____ many people at the market.','were',['was','is being','be'],'Many people = plural, past = were.','many people 用 were。','be-verb'],
    [3,'My keys are _____ the table.','on',['in','at of','by of'],'On the surface of the table.','on the table = 喺枱面。','prepositions-place'],
    [4,'She has been studying _____ two hours.','for',['since','during of','from'],'For + duration.','for two hours。','since-for'],
    [5,'The more you practise, _____ you become.','the better',['better','the best','more better'],'The more…, the better… correlative.','越練習越好。','comparative'],
    [6,'He regrets _____ so much money.','spending',['to spend only','spend','spent to'],'Regret + -ing = sorry about past action.','regret doing = 後悔做咗。','verb-patterns'],
    [7,'The committee _____ reached its decision.','has',['have reach','are reach','be'],'Committee as one unit takes has.','委員會視為一個單位。','subject-verb'],
    [8,'Only after the meeting _____ the truth.','did we learn',['we learned','we did learn only','learned we'],'Only after + inversion.','Only 開頭要倒裝。','inversion'],
    [9,'Such was her confidence _____ everyone believed her.','that',['than','which','what'],'Such was…that result clause.','Such…that = 如此…以致。','result-clause'],
    [10,'Were she to accept, the team _____ a new leader.','would gain',['will gains','gains yesterday','had gain'],'Were she to accept = if she accepted (formal).','正式假設句。','conditional-2']
  ];
  GRAMMAR.forEach(g => mcq(g[0], 'Grammar', g[1], g[2], g[3], g[4], g[5], g[1].replace('_____', g[2]), g[6]));

  /* ---------- Listening (TTS) ---------- */
  const LISTENING = [
    [1,'The train leaves at nine o’clock.','The train departs at 9.','列車九點開。'],[1,'I would like a cup of tea, please.','The speaker wants tea.','佢想要一杯茶。'],
    [2,'She bought a red bag yesterday.','She purchased a red bag yesterday.','佢琴日買咗紅色袋。'],[2,'Turn left at the bank and walk straight.','Go left by the bank, then straight.','喺銀行轉左直行。'],
    [2,'The meeting has been moved to Friday.','The meeting is now on Friday.','會議改去星期五。'],[3,'He missed the bus because he woke up late.','He was late, so he missed the bus.','佢瞓過頭錯過巴士。'],
    [3,'Please bring your passport and ticket.','You need your passport and ticket.','要帶護照同機票。'],[3,'The shop closes earlier on Sundays.','Sunday closing time is earlier.','星期日早啲閂門。'],
    [4,'Although it was expensive, she decided to buy it.','She bought it despite the price.','雖然貴，佢都買。'],[4,'I have been waiting here for twenty minutes.','The speaker waited 20 minutes.','等咗二十分鐘。'],
    [4,'Could you speak more slowly, please?','The speaker asks for slower speech.','請講慢啲。'],[5,'The deadline was extended by two days.','They have two extra days.','限期延遲兩日。'],
    [5,'He apologised for arriving late to the interview.','He said sorry for being late.','佢為面試遲到道歉。'],[5,'Sales rose sharply after the new product launched.','Sales increased a lot after launch.','新產品後銷售大升。'],
    [6,'Despite the rain, the outdoor concert continued.','The concert went on in the rain.','落雨都繼續音樂會。'],[6,'She is responsible for training new staff.','Training new staff is her job.','佢負責培訓新人。'],
    [6,'The figures suggest a gradual recovery.','Numbers show slow improvement.','數字顯示慢慢復甦。'],[7,'He was reluctant to commit to a long-term contract.','He did not want a long contract.','佢唔想簽長約。'],
    [7,'The proposal was rejected due to budget constraints.','Money limits caused rejection.','因預算限制被拒。'],[7,'Frequent feedback improves team performance.','Regular feedback helps teams.','經常回饋改善表現。'],
    [8,'The findings are consistent with earlier research.','Results match previous studies.','結果同之前研究一致。'],[8,'She negotiated a more flexible schedule.','She agreed a flexible timetable.','佢傾到彈性時間表。'],
    [8,'Demand is expected to remain stable.','Demand should stay steady.','需求預計穩定。'],[9,'The argument rests on a questionable assumption.','The argument depends on a doubtful idea.','論點建基於可疑假設。'],
    [9,'His remarks were deliberately ambiguous.','He spoke unclearly on purpose.','佢故意講得含糊。'],[10,'The policy had unintended consequences.','The policy caused unexpected results.','政策帶來意外後果。'],
    [3,'We need to book tickets in advance.','Book tickets early.','要提早訂票。'],[4,'The library is opposite the post office.','Library faces the post office.','圖書館喺郵局對面。'],
    [5,'She finished the report ahead of schedule.','She completed it early.','佢提早完成報告。'],[6,'Customers complained about the long queue.','Customers disliked waiting long.','客人投訴排長龍。']
  ];
  LISTENING.forEach((L, i) => {
    const correct = L[2];
    const distract = shuffle(LISTENING.filter((_, j) => j !== i)).slice(0, 3).map(x => x[2]);
    const opts = shuffle([correct].concat(distract));
    add({ level: L[0], skill: 'Listening', type: 'listening', prompt: '🎧 Listen, then choose the correct meaning.', audioText: L[1],
      options: opts, answer: opts.indexOf(correct), explanation: 'You heard: “' + L[1] + '” — meaning: ' + correct, zh: L[3], example: L[1], concept: 'listening-meaning', hint: 'Listen for key words: who, what, when.' });
  });

  /* ---------- Reading ---------- */
  const READING = [
    [2,'Mia gets up at six. She runs in the park, then eats breakfast. After that, she goes to work by bus.','What does Mia do before breakfast?','She runs in the park.',['She goes to work.','She sleeps.','She cooks dinner.'],'The passage says she runs, then eats breakfast.','先跑步，後食早餐。'],
    [3,'The library will close early on Friday for cleaning. It will reopen on Saturday at nine.','Why will the library close early?','For cleaning.',['For a party.','Because of rain.','To move house.'],'Reason given: cleaning.','因為清潔。'],
    [4,'Tom saved money for a year. Instead of buying a new phone, he used the money to travel to Japan with his sister.','What did Tom spend his savings on?','A trip to Japan.',['A new phone.','A car.','A house.'],'He travelled instead of buying a phone.','佢去日本旅行。'],
    [5,'Remote work can save commuting time, but some employees miss casual conversations with colleagues. Companies therefore organise regular team lunches.','Why do companies organise team lunches?','To keep social connection.',['To save money.','To replace meetings.','To test cooking.'],'To replace casual conversation.','保持同事聯繫。'],
    [6,'Although the new app attracted many downloads, few users returned after the first week. The team concluded that onboarding was too complicated.','What was the main problem?','Users did not return; onboarding was complex.',['No downloads.','Price too high.','No internet.'],'Retention problem caused by onboarding.','用戶唔回頭，入門太複雜。'],
    [7,'The city planted trees along busy roads. Within two years, summer temperatures on those streets fell slightly, and residents reported cleaner air.','What happened after planting trees?','Streets became cooler with cleaner air.',['Roads closed.','Trees died.','Traffic doubled.'],'Both effects are stated.','街道涼啲，空氣好啲。'],
    [8,'Investors welcomed the announcement, yet analysts warned that growth depended heavily on a single product.','What concerned analysts?','Dependence on one product.',['Low sales.','New competitors only.','Tax changes.'],'Heavy dependence = risk.','太依賴單一產品。'],
    [9,'The author argues that memory is not a recording but a reconstruction, shaped each time we recall an event.','According to the author, memory is…','Rebuilt each time we remember.',['A perfect recording.','Only visual.','Unchangeable.'],'Reconstruction, not recording.','記憶係重構。'],
    [3,'Please keep your ticket until you leave the station. Staff may check it at the exit.','When may staff check your ticket?','At the exit.',['At home.','Before buying.','On the bus only.'],'At the exit.','出口檢查。'],
    [4,'Sara studied design at university. Now she creates websites for small businesses and teaches weekend classes.','What does Sara do now?','Makes websites and teaches.',['Studies full-time.','Sells clothes.','Drives a bus.'],'Both jobs stated.','做網站同教班。'],
    [5,'The hotel offers free breakfast, but parking costs extra. Guests should book parking before arrival.','What is NOT free?','Parking.',['Breakfast.','The room key.','Wi-Fi mention.'],'Parking costs extra.','泊車要另外收費。'],
    [6,'By reducing packaging, the company cut costs and waste. Customers also preferred the simpler design.','What were the benefits?','Lower cost, less waste, happier customers.',['Higher price.','More plastic.','Slower delivery.'],'All three stated.','成本、廢物減少，客人滿意。'],
    [7,'The survey suggests younger workers value flexibility more than a slightly higher salary.','What do younger workers value most here?','Flexibility.',['Higher salary.','Longer hours.','Bigger office.'],'Flexibility over slightly higher pay.','彈性大過少少人工。'],
    [8,'While automation improves consistency, it may remove tasks through which beginners once learned judgement.','What is a possible downside of automation?','Beginners lose learning tasks.',['Consistency falls.','Costs always rise.','Machines judge better.'],'Learning opportunities removed.','新人少咗學習機會。'],
    [10,'The essay contends that originality lies less in inventing from nothing than in recombining influences with intent.','Originality, for the author, is mainly…','Intentional recombination of influences.',['Creating from nothing.','Copying exactly.','Avoiding influences.'],'Recombining with intent.','有意重組影響。'],
    [2,'Ben has a dog called Coco. Coco likes balls and sleeps under Ben’s desk.','Where does Coco sleep?','Under Ben’s desk.',['In the park.','On the bus.','In the kitchen.'],'Stated directly.','喺枱底瞓。'],
    [5,'Tickets bought online are cheaper, but they cannot be refunded.','What is the disadvantage of online tickets?','No refund.',['They cost more.','They arrive late.','They are paper only.'],'Cannot be refunded.','唔可以退款。'],
    [6,'The museum extended its opening hours after visitor numbers rose during the exhibition.','Why did the museum extend hours?','More visitors came.',['Staff requested it.','It rained.','Tickets were free.'],'Visitor numbers rose.','參觀人數上升。'],
    [7,'Good feedback is specific, timely and focused on behaviour rather than personality.','Good feedback should focus on…','Behaviour.',['Personality.','Appearance.','Age.'],'Behaviour, not personality.','專注行為。'],
    [9,'Paradoxically, limiting choices can increase satisfaction, as people compare less and commit more fully.','Limiting choices may…','Increase satisfaction.',['Always frustrate.','Remove commitment.','Increase comparison.'],'Paradox stated.','少選擇反而更滿足。']
  ];
  READING.forEach(r => mcq(r[0], 'Reading', r[2], r[3], r[4], r[5], r[6], r[1], 'reading-detail', { passage: r[1] }));

  /* ---------- Idioms & phrasal verbs ---------- */
  const IDIOMS = [
    [4,'break the ice','start a conversation in a social situation','打破僵局','A game helped break the ice.'],[4,'once in a blue moon','very rarely','千載難逢','We eat out once in a blue moon.'],
    [5,'piece of cake','very easy','易如反掌','The test was a piece of cake.'],[5,'hit the books','start studying','開始溫書','Time to hit the books.'],
    [5,'under the weather','feeling ill','唔舒服','I feel under the weather today.'],[6,'break a leg','good luck (especially before a performance)','祝好運','Break a leg in the show!'],
    [6,'cost an arm and a leg','be very expensive','非常昂貴','That car costs an arm and a leg.'],[6,'let the cat out of the bag','reveal a secret','洩露秘密','He let the cat out of the bag.'],
    [7,'the ball is in your court','it is your turn to act','輪到你行動','I sent the offer; the ball is in your court.'],[7,'burn the midnight oil','work late into the night','開夜車','She burned the midnight oil before the exam.'],
    [7,'a blessing in disguise','a good thing that seemed bad at first','塞翁失馬','Losing that job was a blessing in disguise.'],[8,'beat around the bush','avoid saying what you mean','兜圈子','Stop beating around the bush.'],
    [8,'take with a grain of salt','not fully believe','半信半疑','Take his story with a grain of salt.'],[8,'on thin ice','in a risky situation','如履薄冰','You are on thin ice with the boss.'],
    [9,'read between the lines','understand hidden meaning','聽出弦外之音','Read between the lines of her email.'],[9,'a drop in the ocean','a very small amount compared to need','杯水車薪','The donation is a drop in the ocean.'],
    [5,'look forward to','be excited about a future event','期待','I look forward to seeing you.'],[4,'give up','stop trying','放棄','Do not give up.'],
    [4,'run out of','have none left','用完','We ran out of milk.'],[5,'come up with','think of an idea','諗到','She came up with a plan.'],
    [6,'put off','postpone','推遲','Do not put off your homework.'],[6,'look into','investigate','調查','We will look into the problem.'],
    [7,'carry out','perform or complete','執行','Carry out the survey carefully.'],[7,'bring about','cause to happen','帶來／造成','The policy brought about change.'],
    [8,'account for','explain or form a part of','解釋／佔','Online sales account for half.'],[8,'rule out','exclude as a possibility','排除','We cannot rule out delays.'],
    [9,'boil down to','be summarised as','歸結為','It boils down to trust.'],[10,'weather the storm','survive a difficult period','渡過難關','The firm weathered the storm.'],
    [3,'pick up','collect or learn quickly','拎起／學識','I picked up some Cantonese.'],[3,'turn down','refuse or lower volume','拒絕／調低','She turned down the offer.']
  ];
  IDIOMS.forEach((v, i) => {
    const others = shuffle(IDIOMS.filter((_, j) => j !== i)).slice(0, 3).map(x => x[2]);
    mcq(v[0], 'Idioms', 'What does “' + v[1] + '” mean in: “' + v[4] + '”', v[2], others, '“' + v[1] + '” means ' + v[2] + '.', v[3] + '。成語唔可以逐字譯。', v[4], 'idiom-' + v[1].replace(/\s+/g, '-'));
  });

  /* ---------- Business ---------- */
  const BUSINESS = [
    [5,'Choose the most polite email opening.','I hope you are well. I am writing to enquire about…',['Give me the price now.','Hey, answer me.','You must reply today.'],'Polite, professional opening.','禮貌專業開頭。','email-tone'],
    [5,'“Please find attached the report.” means…','The report is attached to this email.',['Please search for the report.','The report is lost.','Print the report.'],'Standard business phrase.','附件已附上。','email-phrases'],
    [6,'A “deadline” is…','the latest time something must be done',['a starting time','a holiday','a meeting room'],'Deadline = final limit.','限期。','business-vocab'],
    [6,'Choose the best sentence for a meeting.','Could we reschedule the meeting to Thursday?',['Move meeting Thursday you.','Meeting Thursday maybe you do.','You Thursday meeting move.'],'Polite modal question.','Could we reschedule…?','meetings'],
    [7,'“We need to think outside the box” means…','think creatively',['buy a bigger box','work outdoors','avoid ideas'],'Idiom for creative thinking.','跳出框框思考。','business-idiom'],
    [7,'Revenue is…','money a company earns from sales',['money spent on rent','number of staff','office size'],'Revenue = sales income.','收入。','business-vocab'],
    [8,'Choose the most diplomatic sentence.','I see your point, but I have some concerns about the timeline.',['You are wrong about the timeline.','Your timeline is stupid.','No. Timeline bad.'],'Diplomatic disagreement.','外交式反對。','diplomacy'],
    [8,'“Action items” are…','tasks agreed to be done',['items for sale','meeting snacks','old emails'],'Tasks with owners.','待辦事項。','meetings'],
    [5,'I am writing to _____ for the position of analyst.','apply',['applies','applied to yesterday','application'],'Apply for a position.','apply for 職位。','job-application'],
    [6,'She has five years of _____ in marketing.','experience',['experiences many','experiment','experiencing'],'Experience is uncountable here.','experience 唔加 s。','business-vocab'],
    [7,'The meeting was postponed _____ the manager was ill.','because',['because of','despite','unless'],'Because + clause.','because + 句子。','connectors'],
    [7,'The meeting was postponed _____ the manager’s illness.','because of',['because','despite of','unless'],'Because of + noun phrase.','because of + 名詞。','connectors'],
    [8,'We aim to _____ costs by 10% this year.','reduce',['reduction','reduced to yesterday','reducing of'],'Aim to + base verb.','aim to reduce。','verb-patterns'],
    [9,'The figures were _____ than expected.','more encouraging',['encouraginger','most encouraging than','encourage'],'Comparative with than.','more encouraging than。','comparative'],
    [5,'“ASAP” means…','as soon as possible',['as slow as possible','at some average price','after sales and profit'],'Common abbreviation.','盡快。','abbreviations'],
    [6,'Choose the correct closing.','Thank you for your time. I look forward to your reply.',['Reply me fast or else.','Bye bye no thanks.','You must answer.'],'Professional closing.','專業結尾。','email-tone'],
    [7,'A stakeholder is…','a person affected by or interested in a project',['a meat holder','only the CEO','a customer who complains'],'Stakeholder = interested party.','持份者。','business-vocab'],
    [8,'“Let’s circle back” means…','return to this topic later',['walk in a circle','cancel everything','draw a circle'],'Business idiom.','稍後再傾。','business-idiom'],
    [9,'The proposal is viable, meaning it is…','capable of working successfully',['very expensive','already cancelled','secret'],'Viable = feasible.','可行。','business-vocab'],
    [10,'Choose the most precise sentence.','The decline was largely attributable to weaker demand.',['Demand did decline thing.','Decline because stuff.','It went down maybe.'],'Precise formal register.','精確正式。','register'],
    [5,'Can we _____ a call for tomorrow morning?','schedule',['schedules','scheduled yesterday','scheduling of'],'Schedule a call.','schedule a call。','meetings'],
    [6,'Please _____ me in the email.','copy',['copies','copied yesterday','copying of'],'Copy someone in = CC.','cc 俾我。','email-phrases'],
    [7,'Our target audience is young professionals. “Target audience” means…','the group we want to reach',['a shooting target','the sales team','competitors'],'Intended customers/users.','目標受眾。','marketing'],
    [8,'The report highlights a _____ increase in costs.','substantial',['substantially','substance','substantials'],'Adjective before noun.','substantial increase。','word-forms'],
    [9,'We should leverage our strengths. “Leverage” here means…','use to advantage',['lift heavy objects','borrow only','ignore'],'Use strengths effectively.','善用優勢。','business-vocab'],
    [10,'His argument was compelling, so the board…','was persuaded',['was bored','rejected instantly','fell asleep'],'Compelling = convincing.','有說服力。','business-vocab'],
    [6,'I will follow up _____ you next week.','with',['to of','at of','for of'],'Follow up with someone.','follow up with。','phrasal'],
    [7,'The price includes tax, _____ delivery is extra.','but',['because of','unless','despite'],'Contrast connector.','但運費另計。','connectors'],
    [8,'She presented the findings _____ clarity.','with',['by of','in of','at of'],'With clarity = clearly.','with clarity。','collocation'],
    [9,'Demand fluctuated, meaning it…','rose and fell irregularly',['stayed exactly same','disappeared forever','doubled daily'],'Fluctuate = vary.','波動。','business-vocab']
  ];
  BUSINESS.forEach(b => mcq(b[0], 'Business', b[1], b[2], b[3], b[4], b[5], b[2], b[6]));

  /* ---------- Conversation ---------- */
  const CONV = [
    [1,'A: How are you? B: _____','I’m fine, thanks. And you?',['I am a teacher yesterday.','Yes, please tea.','At nine o’clock.'],'Natural reply.','自然回應。','greetings'],
    [1,'A: Would you like some water? B: _____','Yes, please.',['Yes, I am water.','No, I am fine water.','Yesterday please.'],'Polite acceptance.','Yes, please.','offers'],
    [2,'A: Where is the station? B: _____','It’s next to the bank.',['It is station happy.','Yesterday station.','I am station.'],'Giving location.','喺銀行隔離。','directions'],
    [2,'A: I’m sorry I’m late. B: _____','That’s all right.',['You are welcome late.','Yes, late is good.','No sorry please.'],'Accepting apology.','唔緊要。','apologies'],
    [3,'A: What did you do at the weekend? B: _____','I visited my grandparents.',['I visit tomorrow yesterday.','I am weekend.','Yes, weekend.'],'Past simple answer.','過去式回答。','small-talk'],
    [3,'A: Shall we meet at seven? B: _____','Sounds good to me.',['Sounds good yesterday.','I am seven.','Meet is good book.'],'Agreeing to plan.','好呀。','plans'],
    [4,'A: I have a headache. B: _____','You should rest and drink some water.',['You should running fast.','Headache is delicious.','Yes, headache please.'],'Giving advice with should.','應該休息飲水。','advice'],
    [4,'A: How long have you lived here? B: _____','For five years.',['Since five years.','At five years.','Five years ago live.'],'For + duration.','for five years。','since-for'],
    [5,'A: I’m thinking of changing jobs. B: _____','What kind of role are you looking for?',['Job is yesterday.','Change is blue.','Yes, thinking job.'],'Follow-up question.','追問細節。','small-talk'],
    [5,'A: The traffic was terrible. B: _____','No wonder you were late.',['Wonder late is.','Traffic delicious.','Yes, terrible thanks.'],'No wonder = unsurprising.','難怪你遲到。','reactions'],
    [6,'A: I failed my driving test. B: _____','I’m sorry to hear that. You’ll pass next time.',['Great! Fail is best.','Driving test is tasty.','Yes, fail please.'],'Sympathy + encouragement.','安慰鼓勵。','empathy'],
    [6,'A: Would you mind opening the window? B: _____','Not at all.',['Yes, mind window.','Window is open yesterday.','I mind not.'],'Not at all = happy to.','唔介意。','requests'],
    [7,'A: The presentation went better than expected. B: _____','That’s a relief!',['Relief is table.','Expected is blue.','Yes, presentation please.'],'Expressing relief.','鬆一口氣。','reactions'],
    [7,'A: I’m not sure about this plan. B: _____','What concerns you most?',['Plan is sure yesterday.','Sure is plan.','Yes, plan.'],'Exploring concern.','你最擔心咩？','discussion'],
    [8,'A: He tends to exaggerate. B: _____','So we should take his figures with a grain of salt.',['So figures are salt.','Exaggerate is delicious.','Yes, tend.'],'Idiom in context.','半信半疑。','idiom-use'],
    [2,'A: Can I help you? B: _____','Yes, I’m looking for a gift.',['Yes, help is gift.','I am help yesterday.','Gift looking me.'],'Shopping reply.','我想買禮物。','shopping'],
    [3,'A: How much is this jacket? B: _____','It’s two hundred dollars.',['It is jacket happy.','Much jacket yesterday.','Yes, dollars please.'],'Price answer.','二百蚊。','shopping'],
    [4,'A: I missed the last bus. B: _____','You could take a taxi.',['Bus is missed delicious.','Last bus is blue.','Yes, missed.'],'Suggestion with could.','可以搭的士。','advice'],
    [5,'A: Have you tried the new café? B: _____','Not yet, but I’d love to.',['Not yet café yesterday.','Yes, tried tomorrow.','Café is love.'],'Natural reply.','未試，但想試。','small-talk'],
    [6,'A: Sorry, I didn’t catch that. B: _____','No problem, I’ll say it again.',['Catch is problem.','Again is blue.','Yes, catch.'],'Repeating politely.','我再講一次。','clarification'],
    [7,'A: The results were disappointing. B: _____','Still, we learned a lot from the process.',['Disappointing is tasty.','Results are table.','Yes, learn yesterday.'],'Positive reframing.','仍然學到好多。','discussion'],
    [8,'A: She’s very diplomatic. B: _____','Yes, she handles conflict calmly.',['Diplomatic is food.','Conflict is blue.','Yes, calm yesterday.'],'Agreeing with evidence.','冷靜處理衝突。','discussion'],
    [9,'A: The evidence is inconclusive. B: _____','Then we shouldn’t draw firm conclusions yet.',['Conclusive is delicious.','Evidence is table.','Yes, firm.'],'Cautious conclusion.','唔好太早下結論。','academic'],
    [10,'A: His proposal is ambitious but flawed. B: _____','Agreed — the vision is strong, yet the costing is unrealistic.',['Flawed is tasty.','Proposal is blue.','Yes, ambitious.'],'Nuanced agreement.','有遠見但成本唔現實。','discussion'],
    [1,'A: What’s your name? B: _____','My name is Alex.',['I am name happy.','Name is yesterday.','Yes, name.'],'Introducing yourself.','我叫 Alex。','greetings'],
    [2,'A: Do you like spicy food? B: _____','Yes, I love it.',['Yes, spicy is yesterday.','I am spicy food.','Like is blue.'],'Preference reply.','我好鍾意。','preferences'],
    [3,'A: Why were you absent? B: _____','Because I was ill.',['Because ill is.','Absent yesterday blue.','Yes, absent.'],'Giving reason.','因為病咗。','reasons'],
    [4,'A: Let’s order pizza. B: _____','Good idea. I’m hungry.',['Pizza is idea yesterday.','Hungry is blue.','Yes, order table.'],'Agreeing.','好主意。','plans'],
    [5,'A: I’ve just passed my exam! B: _____','Congratulations! That’s wonderful news.',['Exam is tasty.','Passed is blue.','Yes, exam.'],'Congratulating.','恭喜！','reactions'],
    [6,'A: The wifi isn’t working. B: _____','Have you tried restarting the router?',['Wifi is delicious.','Router is yesterday.','Yes, working.'],'Troubleshooting suggestion.','試下重啟路由器。','advice']
  ];
  CONV.forEach(c => mcq(c[0], 'Conversation', c[1], c[2], c[3], c[4], c[5], c[2], c[6]));

  /* ---------- Spelling / word forms ---------- */
  const SPELL = [
    [2,'necessary',['neccessary','necesary','necessery'],'Necessary: one c, double s.','necessary 一個 c 兩個 s。'],
    [3,'accommodation',['accomodation','accommadation','acommodation'],'Double c, double m.','accommodation 雙 c 雙 m。'],
    [4,'environment',['enviroment','environement','enviornment'],'Environ-ment.','environment。'],
    [4,'government',['goverment','governement','govenment'],'Govern-ment keeps the n.','government 有 n。'],
    [5,'occasionally',['occassionally','occasionaly','ocassionally'],'Double c, double s, -ally.','occasionally。'],
    [5,'separate',['seperate','separete','seprate'],'Sep-a-rate: a in the middle.','separate 中間 a。'],
    [6,'definitely',['definately','definitly','definetely'],'Definite + ly.','definitely。'],
    [6,'embarrass',['embarass','embarrasss','emberrass'],'Double r, double s.','embarrass 雙 r 雙 s。'],
    [7,'maintenance',['maintainance','maintenence','maintanance'],'Maintain → maintenance (a).','maintenance。'],
    [7,'pronunciation',['pronounciation','pronuncation','pronounciaton'],'Pronunciation, not pronoun-ciation.','pronunciation。'],
    [8,'liaison',['liason','liaision','liasionn'],'Liaison has i-a-i.','liaison。'],
    [8,'questionnaire',['questionaire','questionnair','quesionnaire'],'Double n.','questionnaire 雙 n。'],
    [3,'beautiful',['beautifull','beutiful','beautyful'],'Beauty → beautiful (y→i).','beautiful。'],
    [3,'happiness',['happyness','happines','happynesss'],'Happy → happiness.','happiness。'],
    [4,'successful',['succesful','successfull','sucessful'],'Double c, double s, one l at end.','successful。'],
    [5,'immediately',['immediatly','imediately','immediatelly'],'Immediate + ly, double m.','immediately。'],
    [6,'independent',['independant','indepedent','independnet'],'Independent ends -ent.','independent。'],
    [7,'conscience',['concience','consciense','conscence'],'Con-science.','conscience。'],
    [8,'rhythm',['rythm','rhythym','rhytm'],'Rhythm: rh-y-thm.','rhythm。'],
    [9,'bureaucracy',['bureaucasy','burocracy','bureaucrasy'],'Bureau-cracy.','bureaucracy。'],
    [2,'friend',['freind','frend','friende'],'I before e in friend.','friend。'],
    [2,'because',['becouse','becaus','becuase'],'Be-cause.','because。'],
    [3,'different',['diffrent','differant','diferent'],'Different ends -ent.','different。'],
    [4,'language',['langauge','languge','languige'],'Lang-u-age.','language。'],
    [5,'business',['bussiness','busness','busines'],'Busi-ness, one s after bu.','business。'],
    [6,'colleague',['collegue','coleague','colleage'],'Col-league.','colleague。'],
    [7,'guarantee',['garantee','guarentee','gaurantee'],'Guar-antee.','guarantee。'],
    [8,'millennium',['millenium','milennium','millennum'],'Double l, double n.','millennium。'],
    [9,'onomatopoeia',['onomatopeia','onomatopia','onomatopoea'],'Onomatopoeia spelling.','onomatopoeia。'],
    [10,'idiosyncrasy',['idiosyncracy','idiosyncrasie','idiosyncrasyy'],'Idiosyncrasy ends -asy.','idiosyncrasy。']
  ];
  SPELL.forEach(s => mcq(s[0], 'Spelling', 'Which spelling is correct?', s[1], s[2], s[3], s[4], 'Correct spelling: ' + s[1], 'spelling-' + s[1]));
  // word forms
  const FORMS = [
    [4,'She made a _____ decision. (care)','careful',['carefully','care','caringly'],'Adjective before noun.','careful decision。'],
    [5,'He spoke _____ during the interview. (confident)','confidently',['confident','confidence','confidentness'],'Adverb modifies spoke.','confidently 講。'],
    [6,'The _____ of the plan surprised us. (simple)','simplicity',['simple','simply','simplify'],'Noun after The.','simplicity 名詞。'],
    [7,'This method is highly _____. (effect)','effective',['effectively','effect','effecting'],'Adjective after is.','effective。'],
    [8,'They reached an _____ after long talks. (agree)','agreement',['agreeable','agreeably','agreedly'],'Noun object.','agreement。'],
    [5,'Her _____ improved with practice. (fluent)','fluency',['fluent','fluently','fluentness'],'Noun subject.','fluency。'],
    [6,'The results were _____. (impress)','impressive',['impressively','impression','impressing of'],'Adjective complement.','impressive。'],
    [9,'His _____ to detail is remarkable. (attend)','attention',['attentive','attentively','attend'],'Attention to detail.','attention to detail。']
  ];
  FORMS.forEach(f => mcq(f[0], 'Spelling', 'Choose the correct word form: ' + f[1], f[2], f[3], f[4], f[5], f[1].replace('_____', f[2]), 'word-form'));

  /* ---------- Prepositions / articles (HK pain points) ---------- */
  const PREP = [
    [2,'I am interested _____ music.','in',['on','at','for'],'Interested in.','interested in。','prep-interested'],
    [2,'She arrived _____ Hong Kong yesterday.','in',['at','to','on'],'Arrive in a city/country.','arrive in 香港。','prep-arrive'],
    [2,'He arrived _____ the airport at six.','at',['in','to','on'],'Arrive at a specific place.','arrive at 機場。','prep-arrive'],
    [3,'We discussed _____ the plan. (choose best)','— no preposition —',['about','on','for'],'Discuss takes a direct object, no about.','discuss 直接加賓語，唔加 about。','hk-pain-discuss'],
    [3,'She married _____ a doctor. (choose best)','— no preposition —',['with','to','by'],'Marry someone, no with.','marry 直接加人。','hk-pain-marry'],
    [3,'I have been learning English _____ five years.','for',['since','from','in'],'For + duration.','for five years。','since-for'],
    [4,'He is afraid _____ spiders.','of',['from','with','by'],'Afraid of.','afraid of。','prep-afraid'],
    [4,'She is responsible _____ the project.','for',['of','to of','with'],'Responsible for.','responsible for。','prep-responsible'],
    [4,'I look forward _____ seeing you.','to',['for','at','on'],'Look forward to + -ing.','look forward to seeing。','phrasal'],
    [5,'He succeeded _____ passing the exam.','in',['to','at of','for'],'Succeed in + -ing.','succeed in doing。','prep-succeed'],
    [5,'She insisted _____ paying the bill.','on',['to','in of','for'],'Insist on + -ing.','insist on doing。','prep-insist'],
    [5,'The book consists _____ ten chapters.','of',['in','with','by'],'Consist of.','consist of。','prep-consist'],
    [6,'He is capable _____ solving complex problems.','of',['to','for of','in'],'Capable of + -ing.','capable of doing。','prep-capable'],
    [6,'She apologised _____ being late.','for',['to of','about of','with'],'Apologise for + -ing.','apologise for doing。','prep-apologise'],
    [7,'The decision depends _____ the budget.','on',['of','in','at'],'Depend on.','depend on。','prep-depend'],
    [7,'He was accused _____ stealing data.','of',['for','with','by'],'Accused of.','accused of。','prep-accused'],
    [8,'She is accustomed _____ working at night.','to',['with','for','in'],'Accustomed to + -ing.','accustomed to doing。','prep-accustomed'],
    [3,'_____ university in Hong Kong is famous. (general statement)','The',['A of','An of','— no article — of'],'The for a specific known university in context; here The fits the sentence as given.','特定大學用 The。','articles'],
    [2,'She is _____ honest person.','an',['a','the of','— no article —'],'An before vowel sound (honest).','an honest，h 唔發音。','articles'],
    [2,'He plays _____ piano very well.','the',['a of','an of','— no article — of'],'Play the + instrument.','play the piano。','articles'],
    [3,'I go to _____ school by bus. (as a student)','— no article —',['the','a','an'],'Go to school (purpose) no article.','返學 go to school。','articles'],
    [4,'_____ information you gave me was useful.','The',['A','An','— no article — of'],'Specific information = The.','特定資料用 The。','articles'],
    [5,'She gave me _____ advice.','some',['an','a','many'],'Advice is uncountable: some advice.','advice 唔可數。','uncountable'],
    [5,'How _____ furniture do we need?','much',['many','few','several'],'Furniture uncountable: much.','furniture 唔可數。','uncountable'],
    [6,'He made _____ progress this term.','great',['a great of','many','few'],'Progress uncountable.','progress 唔可數。','uncountable'],
    [4,'I need _____ time to think.','some',['a of','an of','many'],'Time uncountable here.','some time。','uncountable'],
    [7,'She has a talent _____ languages.','for',['in of','at of','with'],'Talent for.','talent for。','prep-talent'],
    [8,'He was deprived _____ his rights.','of',['from','with','by'],'Deprived of.','deprived of。','prep-deprived'],
    [9,'The theory is consistent _____ the evidence.','with',['to of','of','in'],'Consistent with.','consistent with。','prep-consistent'],
    [10,'She is impervious _____ criticism.','to',['of','with','for'],'Impervious to.','impervious to。','prep-impervious']
  ];
  PREP.forEach(p => mcq(p[0], 'Prepositions', p[1], p[2], p[3], p[4], p[5], p[1].replace('_____', p[2] === '— no preposition —' || p[2] === '— no article —' ? '' : p[2]).replace(/\s+/g, ' '), p[6]));

  /* ---------- Sentence building ---------- */
  const BUILD = [
    [1,['I','like','apples'],'我鍾意蘋果。'],[1,['She','is','my','friend'],'佢係我朋友。'],
    [2,['We','went','to','the','park','yesterday'],'我哋琴日去公園。'],[2,['He','does','not','like','coffee'],'佢唔鍾意咖啡。'],
    [3,['I','have','lived','here','for','five','years'],'我住咗呢度五年。'],[3,['She','is','going','to','study','tonight'],'佢今晚會溫書。'],
    [4,['If','it','rains','we','will','stay','home'],'如果落雨我哋留喺屋企。'],[4,['The','report','was','written','by','the','team'],'報告由團隊寫。'],
    [5,['I','look','forward','to','seeing','you','soon'],'期待快啲見你。'],[5,['She','has','been','working','hard','all','week'],'佢成星期努力工作。'],
    [6,['The','more','you','practise','the','better','you','become'],'越練習越好。'],[6,['He','suggested','leaving','earlier','to','avoid','traffic'],'佢建議早走避塞車。'],
    [7,['Despite','the','rain','the','event','continued','successfully'],'雖然落雨活動成功繼續。'],[7,['The','proposal','was','rejected','due','to','budget','limits'],'建議因預算被拒。'],
    [8,['Only','after','the','meeting','did','we','learn','the','truth'],'會議後先知真相。'],[8,['She','negotiated','a','more','flexible','schedule','for','the','team'],'佢傾到彈性時間表。'],
    [9,['The','argument','rests','on','a','questionable','assumption'],'論點建基於可疑假設。'],[9,['Memory','is','reconstructed','each','time','we','recall','an','event'],'記憶每次回想都重構。'],
    [10,['Originality','lies','in','recombining','influences','with','intent'],'原創在於有意重組。'],[10,['The','policy','had','unintended','consequences','for','small','businesses'],'政策對小企有意外後果。'],
    [2,['Can','you','help','me','please'],'可唔可以幫我？'],[3,['Where','did','you','buy','that','bag'],'你喺邊買個袋？'],
    [4,['I','used','to','live','in','London'],'我以前住倫敦。'],[5,['We','need','to','finish','this','by','Friday'],'我哋星期五前要完成。']
  ];
  BUILD.forEach(b => {
    add({ level: b[0], skill: 'Sentence Building', type: 'build', prompt: 'Tap the words in the correct order.', words: shuffle(b[1]), correctOrder: b[1],
      options: b[1], answer: b[1].join(' '), explanation: 'Correct order: ' + b[1].join(' ') + '.', zh: b[2], example: b[1].join(' ') + '.', concept: 'word-order', hint: 'Start with the subject, then the verb.' });
  });

  /* ---------- Parametric grammar/vocab generators (verified) ---------- */
  // Comparatives generator
  const ADJ = [['big','bigger',2],['happy','happier',2],['fast','faster',1],['easy','easier',2],['strong','stronger',2],['bright','brighter',3],['careful','more careful',4],['expensive','more expensive',4],['important','more important',5],['efficient','more efficient',6]];
  ADJ.forEach(a => mcq(a[2], 'Grammar', 'Choose the comparative: This one is _____ than that one. (' + a[0] + ')', a[1],
    ['most ' + a[0], a[0] + 'er than of', 'more ' + a[0] + 'er'], 'Comparative of ' + a[0] + ' is ' + a[1] + '.', a[0] + ' 比較級係 ' + a[1] + '。', 'This one is ' + a[1] + ' than that one.', 'comparative'));
  // Past tense generator
  const VERBS = [['go','went',2],['buy','bought',2],['teach','taught',3],['catch','caught',3],['bring','brought',3],['think','thought',2],['write','wrote',2],['speak','spoke',3],['choose','chose',4],['forget','forgot',4]];
  VERBS.forEach(v => mcq(v[2], 'Grammar', 'Past tense of “' + v[0] + '” is…', v[1], [v[0] + 'ed', v[0] + 's', 'has ' + v[0]], v[0] + ' → ' + v[1] + ' (irregular).', v[0] + ' 過去式 ' + v[1] + '。', 'Yesterday I ' + v[1] + ' …', 'irregular-past'));
  // Synonym generator from vocab definitions already covered; antonyms
  const ANT = [['brave','cowardly',3],['ancient','modern',3],['generous','selfish',4],['fragile','sturdy',5],['temporary','permanent',5],['obvious','hidden',4],['wealthy','poor',2],['accurate','incorrect',5],['flexible','rigid',6],['scarce','plentiful',7]];
  ANT.forEach(a => {
    const others = shuffle(ANT.filter(x => x[0] !== a[0])).slice(0, 3).map(x => x[1]);
    mcq(a[2], 'Vocabulary', 'Opposite of “' + a[0] + '” is…', a[1], others, a[0] + ' ↔ ' + a[1] + '.', a[0] + ' 反義詞 ' + a[1] + '。', a[0] + ' vs ' + a[1], 'antonym-' + a[0]);
  });

  const api = { bank, count: bank.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.NgQuestBank = api;
})(typeof self !== 'undefined' ? self : this);
