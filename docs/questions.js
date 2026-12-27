/* PawLevel English question bank — 100% original content, generated + curated.
   Browser: window.PawLevelBank. Node: module.exports. */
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


  /* ---------- Listening 2: speed/length/difficulty scale with level ----------
     L1-3: 1-2 sentences, catch a detail. L4-6: dialogue/announcement 3-4 sentences.
     L7-10: longer, numbers/names/plan-change traps, inference & attitude. */
  const LISTENING2 = [
    // L1 (10)
    [1,'The library opens at ten. It closes at six.','🎧 Listen: when does the library open?','At ten o’clock.',['At six o’clock.','At nine o’clock.','At twelve o’clock.'],'It opens at ten and closes at six.','圖書館十點開，六點閂。','The library opens at ten.','listening-time','Listen for opens vs closes.'],
    [1,'My sister has two cats. They sleep on her bed.','🎧 Listen: how many cats does his sister have?','Two cats.',['One cat.','Three cats.','No cats.'],'She has two cats.','佢家姐有兩隻貓。','My sister has two cats.','listening-number','Listen for the number.'],
    [1,'The bus stop is near the school. Wait there, please.','🎧 Listen: where should you wait?','Near the school.',['Inside the school.','Near the hospital.','At the station.'],'Wait at the bus stop near the school.','喺學校附近巴士站等。','The bus stop is near the school.','listening-place','Listen for near.'],
    [1,'I eat rice and fish for lunch. I drink water too.','🎧 Listen: what does the speaker drink?','Water.',['Tea.','Milk.','Coffee.'],'He drinks water with lunch.','佢飲水。','I drink water too.','listening-detail','Food vs drink.'],
    [1,'Today is sunny and warm. Let us play in the park.','🎧 Listen: what is the weather like?','Sunny and warm.',['Rainy and cold.','Windy and dark.','Snowy and cold.'],'Sunny and warm today.','今日晴天溫暖。','Today is sunny and warm.','listening-weather','Listen for sunny.'],
    [1,'The red pen is on the desk. The blue pen is in my bag.','🎧 Listen: where is the blue pen?','In the bag.',['On the desk.','Under the desk.','In the box.'],'Blue pen is in the bag; red is on the desk.','藍筆喺袋入面。','The blue pen is in my bag.','listening-detail','Match colour to place.'],
    [1,'We have English class on Monday. It starts at nine.','🎧 Listen: when is English class?','On Monday at nine.',['On Tuesday at nine.','On Monday at ten.','On Friday at nine.'],'Monday, starting at nine.','星期一九點英文堂。','We have English class on Monday.','listening-time','Day + time.'],
    [1,'Please close the door. It is cold outside.','🎧 Listen: why close the door?','Because it is cold outside.',['Because it is noisy.','Because it is late.','Because it is raining inside.'],'Cold outside is the reason.','外面凍，所以閂門。','It is cold outside.','listening-reason','Listen for the reason.'],
    [1,'Her birthday is in May. She will be ten.','🎧 Listen: how old will she be?','Ten years old.',['Nine years old.','Eleven years old.','Five years old.'],'She will be ten in May.','佢五月十歲。','She will be ten.','listening-number','May is the month, ten is the age.'],
    [1,'The shop sells bread and milk. It opens every day.','🎧 Listen: what does the shop sell?','Bread and milk.',['Bread and eggs.','Milk and rice.','Fruit and milk.'],'Bread and milk.','賣麵包同牛奶。','The shop sells bread and milk.','listening-detail','Listen for both items.'],
    // L2 (10)
    [2,'The train to Central leaves at eight fifteen. Please arrive ten minutes early.','🎧 Listen: when should you arrive?','By eight oh five.',['At eight fifteen.','At eight twenty-five.','At seven fifteen.'],'Ten minutes before 8:15 is 8:05.','提早十分鐘，即八點零五分。','Please arrive ten minutes early.','listening-time','Do the maths: 8:15 minus 10.'],
    [2,'I bought this jacket for two hundred dollars. It was cheaper than the black one.','🎧 Listen: how much was the jacket?','Two hundred dollars.',['One hundred dollars.','Three hundred dollars.','Two hundred pounds.'],'Two hundred dollars, cheaper than the black one.','二百蚊。','I bought this jacket for two hundred dollars.','listening-number','Listen for the price.'],
    [2,'Maria cannot come on Saturday. She has to visit her grandmother in hospital.','🎧 Listen: why can Maria not come?','She must visit her grandmother.',['She is working.','She is travelling.','She feels sick herself.'],'Her grandmother is in hospital.','佢要探醫院嘅嫲嫲。','She has to visit her grandmother in hospital.','listening-reason','Who is in hospital?'],
    [2,'Turn right after the supermarket. The clinic is next to the post office.','🎧 Listen: where is the clinic?','Next to the post office.',['Inside the supermarket.','Opposite the school.','Next to the bank.'],'Next to the post office.','診所喺郵局隔籬。','The clinic is next to the post office.','listening-place','Next to = beside.'],
    [2,'He usually cycles to work. Today, however, he took the bus because of the rain.','🎧 Listen: how did he go to work today?','By bus.',['By bicycle.','On foot.','By train.'],'Today he took the bus; cycling is his usual way.','今日搭巴士，平時踩單車。','Today he took the bus because of the rain.','listening-trap','Usually vs today.'],
    [2,'The film starts at seven thirty. We should meet outside the cinema at seven.','🎧 Listen: when should they meet?','At seven o’clock.',['At seven thirty.','At six thirty.','At eight o’clock.'],'Meet at seven, film at seven thirty.','七點集合，七點半開場。','We should meet outside the cinema at seven.','listening-time','Meet time vs start time.'],
    [2,'She speaks Cantonese and English. Now she is learning Japanese on weekends.','🎧 Listen: which language is she learning now?','Japanese.',['Cantonese.','English.','French.'],'Japanese is the new language.','佢而家學日文。','She is learning Japanese on weekends.','listening-detail','Already speaks vs learning.'],
    [2,'Please put the milk in the fridge. The eggs can stay on the table for now.','🎧 Listen: what goes in the fridge?','The milk.',['The eggs.','Both milk and eggs.','Nothing.'],'Only the milk goes in the fridge.','牛奶放入雪櫃。','Please put the milk in the fridge.','listening-detail','Milk vs eggs.'],
    [2,'Our team won the match three to one. Tom scored two of the goals.','🎧 Listen: how many goals did Tom score?','Two goals.',['One goal.','Three goals.','Four goals.'],'Tom scored two of the three.','Tom 入咗兩球。','Tom scored two of the goals.','listening-number','Team score vs Tom.'],
    [2,'The hotel room has a sea view. Breakfast is included in the price.','🎧 Listen: what is included in the price?','Breakfast.',['Parking.','Dinner.','A sea view boat trip.'],'Breakfast is included.','包早餐。','Breakfast is included in the price.','listening-detail','Included = no extra cost.'],
    // L3 (10)
    [3,'The museum is free on Wednesdays, but you still need to book a ticket online before you visit.','🎧 Listen: what must visitors still do on Wednesdays?','Book a ticket online.',['Pay at the door.','Bring a student card.','Arrive before noon.'],'Free entry, but online booking is still required.','星期三免費，但要網上訂票。','You still need to book a ticket online.','listening-trap','Free does not mean no ticket.'],
    [3,'I was going to take the ferry, but it was cancelled because of strong winds, so I took the train instead.','🎧 Listen: how did the speaker travel in the end?','By train.',['By ferry.','By bus.','By taxi.'],'Ferry cancelled, so train instead.','渡輪取消，改搭火車。','I took the train instead.','listening-trap','Plan vs final action.'],
    [3,'The course lasts eight weeks, with classes every Tuesday evening. There is no class in the final week.','🎧 Listen: on which day are classes?','Tuesday evenings.',['Thursday evenings.','Tuesday mornings.','Every evening.'],'Tuesday evenings for eight weeks.','星期二晚堂。','Classes every Tuesday evening.','listening-time','Listen for Tuesday.'],
    [3,'She saved enough money for a new phone, but she decided to repair her old one and keep the rest for travel.','🎧 Listen: what did she decide to do?','Repair her old phone.',['Buy a new phone.','Sell her old phone.','Spend all the money on travel.'],'Repair, and keep the rest for travel.','維修舊電話，留錢旅行。','She decided to repair her old one.','listening-trap','Saved for vs decided.'],
    [3,'Passengers for flight CX872 should go to gate twenty-three. Boarding will begin in fifteen minutes.','🎧 Listen: which gate should passengers use?','Gate twenty-three.',['Gate thirty-two.','Gate twenty.','Gate fifteen.'],'Gate 23; boarding in 15 minutes.','23號閘口。','Go to gate twenty-three.','listening-number','Gate number vs minutes.'],
    [3,'He speaks English quite well, although he sometimes mixes up past and present tenses when he is nervous.','🎧 Listen: what does he sometimes mix up?','Past and present tenses.',['English and Cantonese.','Names and dates.','Questions and answers.'],'Past and present tenses when nervous.','緊張時混淆時態。','He mixes up past and present tenses.','listening-detail','Listen after although.'],
    [3,'The restaurant was fully booked on Friday, so we reserved a table for Saturday at eight instead.','🎧 Listen: when is their reservation?','Saturday at eight.',['Friday at eight.','Saturday at seven.','Friday at seven.'],'Friday full, so Saturday eight.','訂咗星期六八點。','We reserved a table for Saturday at eight.','listening-trap','Wanted Friday, booked Saturday.'],
    [3,'Please remember to bring your umbrella tomorrow. The weather report says heavy rain in the afternoon.','🎧 Listen: when is heavy rain expected?','Tomorrow afternoon.',['Tomorrow morning.','This evening.','All day today.'],'Heavy rain tomorrow afternoon.','聽日下午大雨。','Heavy rain in the afternoon.','listening-weather','Afternoon, not morning.'],
    [3,'My grandfather worked as a teacher for forty years. He still helps children with reading every weekend.','🎧 Listen: how long did he work as a teacher?','Forty years.',['Fourteen years.','Four years.','Thirty years.'],'Forty years as a teacher.','教咗四十年書。','He worked as a teacher for forty years.','listening-number','Forty vs fourteen.'],
    [3,'Tickets cost eighty dollars for adults and forty for children under twelve. Babies travel free.','🎧 Listen: how much is a child ticket?','Forty dollars.',['Eighty dollars.','Twelve dollars.','Free for all children.'],'Children under twelve: forty dollars.','小童四十蚊。','Forty for children under twelve.','listening-number','Adult vs child price.'],
    // L4 (5)
    [4,'Good morning, everyone. The workshop will start in room B, not room A as printed. Please bring your laptops, because we will practise the new system together after the introduction.','🎧 Listen: where will the workshop start?','In room B.',['In room A.','Online.','In the main hall.'],'Room changed from A to B.','改去 B 房，唔係 A 房。','The workshop will start in room B, not room A.','listening-trap','Not A — B.'],
    [4,'A: Shall we meet at six? B: Six is too early for me. I finish work at six thirty, so can we meet at seven outside the station instead?','🎧 Listen: when will they meet?','At seven.',['At six.','At six thirty.','At seven thirty.'],'Seven, outside the station.','七點喺車站外見。','Can we meet at seven outside the station?','listening-dialogue','Final agreed time.'],
    [4,'The library will close early this Friday for cleaning. It will reopen as usual on Saturday morning at nine, and all books due on Friday can be returned on Monday without a fine.','🎧 Listen: what happens to books due on Friday?','They can be returned Monday without a fine.',['They must be returned Friday morning.','There will be a double fine.','They cannot be returned.'],'Monday return, no fine.','星期五到期嘅書可星期一還，免罰款。','Books due on Friday can be returned on Monday without a fine.','listening-detail','Listen for without a fine.'],
    [4,'I ordered the blue shoes online, but they sent me black ones in the wrong size. Customer service apologised and promised a replacement within three working days.','🎧 Listen: what did customer service promise?','A replacement within three working days.',['A full refund today.','A discount on black shoes.','Delivery tomorrow morning.'],'Replacement in three working days.','三個工作天內換貨。','They promised a replacement within three working days.','listening-detail','Replacement, not refund.'],
    [4,'Our flight lands at midnight, so we have booked a hotel near the airport for the first night. The next morning we will take a train into the city centre.','🎧 Listen: why is the first hotel near the airport?','Because the flight lands at midnight.',['Because the city is expensive.','Because the train is cancelled.','Because they love airports.'],'Midnight landing is the reason.','半夜到埗，所以住機場附近。','Our flight lands at midnight.','listening-reason','Listen for so.'],
    // L5 (5)
    [5,'Attention, passengers. The train to the airport is delayed by approximately twenty minutes because of a signal problem. We apologise for the inconvenience and will update you again in ten minutes.','🎧 Listen: why is the train delayed?','A signal problem.',['Bad weather.','A passenger emergency.','Planned repairs all day.'],'Signal problem, about twenty minutes.','訊號問題延誤約二十分鐘。','Delayed because of a signal problem.','listening-announcement','Cause vs duration.'],
    [5,'A: I thought the report was due on Thursday. B: It was, but the manager moved the deadline to Monday because two team members are on leave this week.','🎧 Listen: when is the report due now?','On Monday.',['On Thursday.','On Friday.','Next Thursday.'],'Deadline moved Thursday to Monday.','限期由星期四改到星期一。','The manager moved the deadline to Monday.','listening-trap','Was Thursday, now Monday.'],
    [5,'She joined the company as an assistant five years ago. After leading several successful projects, she was promoted to manager last month and now supervises a team of eight.','🎧 Listen: how many people does she supervise now?','Eight people.',['Five people.','Several people, number unknown.','Eighteen people.'],'A team of eight.','而家管理八個人。','She now supervises a team of eight.','listening-number','Five years vs eight people.'],
    [5,'The new café on King Street offers free Wi-Fi and quiet study corners. However, laptops are not allowed after six in the evening, when it becomes a wine bar.','🎧 Listen: when are laptops not allowed?','After six in the evening.',['Before six in the evening.','All day on weekends.','Only in study corners.'],'After six it becomes a wine bar.','晚上六點後唔可以用手提電腦。','Laptops are not allowed after six in the evening.','listening-trap','Allowed before, not after.'],
    [5,'We expected about fifty people at the talk, but nearly ninety turned up, so staff had to bring in extra chairs from the room next door.','🎧 Listen: about how many people came?','Nearly ninety.',['About fifty.','Exactly ninety chairs.','Fifteen people.'],'Expected fifty, nearly ninety came.','預計五十，嚟咗近九十人。','Nearly ninety turned up.','listening-number','Expected vs actual.'],
    // L6 (5)
    [6,'The survey found that most employees prefer flexible hours, although managers worry that teams may communicate less if everyone chooses different schedules. A trial will run for three months before a final decision.','🎧 Listen: what do managers worry about?','Teams may communicate less.',['Employees will work fewer hours.','The trial costs too much.','Customers will complain.'],'Communication is the concern.','管理層擔心溝通減少。','Managers worry that teams may communicate less.','listening-inference','Preference vs worry.'],
    [6,'A: The client wants the design by Friday, but the photos will not arrive until Thursday afternoon. B: Then send the layout first and add the photos on Friday morning.','🎧 Listen: what will they send first?','The layout without photos.',['The final design.','The photos.','An apology only.'],'Layout first, photos Friday morning.','先交版面，後加相。','Send the layout first.','listening-dialogue','Sequence matters.'],
    [6,'Although ticket prices rose by ten percent this year, attendance increased, suggesting that visitors value the exhibition enough to pay more for a better experience.','🎧 Listen: what happened to attendance?','It increased despite higher prices.',['It fell by ten percent.','It stayed exactly the same.','It rose only for members.'],'Attendance rose despite a ten percent price rise.','加價一成，入場人數仍升。','Attendance increased.','listening-inference','Although signals contrast.'],
    [6,'The hotel confirmed our booking for two nights, but breakfast is only included on the second morning because the restaurant is closed for renovation on the first day.','🎧 Listen: when is breakfast included?','On the second morning only.',['On both mornings.','On the first morning only.','Never; it costs extra.'],'Second morning only; restaurant closed day one.','只包第二朝早餐。','Breakfast is only included on the second morning.','listening-trap','Only second morning.'],
    [6,'He used to dislike public speaking, but after joining a weekly practice group, he volunteered to present the results to the whole department last week.','🎧 Listen: how has he changed?','He now volunteers to present.',['He still avoids speaking.','He left the department.','He presents every day.'],'From disliking to volunteering.','由怕演講到主動匯報。','He volunteered to present the results.','listening-inference','Used to vs now.'],
    // L7 (4)
    [7,'The committee originally planned to announce the results on Monday, but after discovering an error in the scoring spreadsheet, they postponed the announcement until Wednesday and apologised to all forty-two candidates for the delay.','🎧 Listen: why was the announcement postponed?','An error was found in the scoring spreadsheet.',['Candidates complained about Monday.','The committee room was unavailable.','Results were too close to call.'],'Spreadsheet error; Monday to Wednesday.','計分表出錯，延至星期三公佈。','After discovering an error in the scoring spreadsheet, they postponed the announcement.','listening-trap','Original plan vs new date.'],
    [7,'Sales of electric cars rose sharply in the first half of the year, yet analysts caution that the growth was driven mainly by one popular model, while other brands saw only modest increases.','🎧 Listen: what caution do analysts give?','Growth depended mainly on one model.',['Electric cars are unsafe.','Prices will fall sharply.','All brands grew equally.'],'One model drove the growth.','增長主要靠一款車型。','Growth was driven mainly by one popular model.','listening-inference','Yet signals caution.'],
    [7,'A: I booked the venue for three hundred guests. B: Three hundred? The invitation list is only one hundred and eighty, and last year just one hundred and fifty actually attended. A: Then I had better reduce the booking before we pay the deposit.','🎧 Listen: how many attended last year?','One hundred and fifty.',['Three hundred.','One hundred and eighty.','Eighty people.'],'Booked 300, list 180, attended 150 last year.','舊年實際到場一百五十人。','Last year just one hundred and fifty actually attended.','listening-number','Three numbers — pick attended.'],
    [7,'The author argues that remote work does not automatically improve productivity. In her study, output rose only in teams that held brief daily check-ins, while isolated workers reported more distractions at home.','🎧 Listen: when did output rise?','In teams with brief daily check-ins.',['In all remote teams.','Only among isolated workers.','When meetings were cancelled.'],'Daily check-ins made the difference.','有每日簡短會議嘅團隊產出上升。','Output rose only in teams that held brief daily check-ins.','listening-inference','Only in teams that…'],
    // L8 (4)
    [8,'Although the new policy was intended to cut waiting times, hospitals reported that paperwork actually increased during the first month, forcing nurses to spend less time with patients and more time completing duplicate forms for two separate computer systems.','🎧 Listen: what was the unintended result?','Paperwork increased and nurses had less patient time.',['Waiting times fell immediately.','Nurses welcomed duplicate forms.','Two systems were merged.'],'Intended to cut waits; paperwork rose instead.','原意減少等候，反而文件增加。','Paperwork actually increased during the first month.','listening-inference','Intended vs actual.'],
    [8,'The witness first said the car was dark blue, then corrected herself: it was black, she insisted, and the number plate ended in seven, not one as she had told the officer earlier that evening.','🎧 Listen: what colour was the car, finally?','Black, with a plate ending in seven.',['Dark blue, ending in one.','Black, ending in one.','Dark blue, ending in seven.'],'She corrected both colour and plate.','更正為黑色，車牌尾數七。','It was black, and the number plate ended in seven.','listening-trap','Self-correction trap.'],
    [8,'Investors initially welcomed the merger, but shares slipped later in the day after analysts questioned whether the combined company could cut costs without losing the specialist staff who made the smaller firm valuable in the first place.','🎧 Listen: why did shares slip?','Analysts doubted cost cuts without losing key staff.',['The merger was cancelled.','Investors hated the merger from the start.','Specialist staff resigned immediately.'],'Doubt about cutting costs while keeping specialists.','分析員質疑裁減成本會否流失專才。','Analysts questioned whether the company could cut costs without losing specialist staff.','listening-inference','Initially vs later.'],
    [8,'She speaks with the calm confidence of someone who has rehearsed every answer, yet when asked about funding, she hesitated, glanced at her notes, and admitted the figures were, in her words, still being finalised.','🎧 Listen: how did she react to the funding question?','She hesitated and said figures were not final.',['She gave exact figures confidently.','She refused to answer.','She blamed her team.'],'Hesitation contrasts with earlier confidence.','問到資金時猶豫，數字未定。','She hesitated and admitted the figures were still being finalised.','listening-attitude','Yet signals the turn.'],
    // L9 (4)
    [9,'It would be simplistic to blame the decline solely on rising rents. While costs have certainly squeezed small shops, changing shopping habits, online competition and an ageing local population have each played a part, and in some districts footfall had been falling long before rents increased.','🎧 Listen: what is the speaker’s main point?','The decline has several causes, not rent alone.',['Rising rents are the only cause.','Online shopping is harmless.','Footfall rose before rents increased.'],'Multiple causes; rent is only one.','衰退有多個原因，唔只租金。','It would be simplistic to blame the decline solely on rising rents.','listening-inference','Solely is the key word.'],
    [9,'The minister insisted the timetable remained achievable, though she conceded that recruitment had fallen behind and that, unless training places doubled by spring, the promised expansion would have to be scaled back rather than delivered late and understaffed.','🎧 Listen: what may happen if training places do not double?','The expansion will be scaled back.',['The timetable is already cancelled.','Recruitment will stop.','Expansion will be delivered late.'],'Scaled back rather than late and understaffed.','培訓名額唔倍增，擴張要縮減。','The promised expansion would have to be scaled back.','listening-inference','Unless = if not.'],
    [9,'His review was generous about the acting but quietly devastating about the script, praising the cast for, as he put it, making even the clumsiest lines sound almost believable, a compliment that says rather more about the performers than the playwright.','🎧 Listen: what does the reviewer really think of the script?','He thinks it is poor, despite praising the actors.',['He thinks the script is excellent.','He dislikes the acting most.','He praises the playwright above all.'],'Praise for actors implies a weak script.','讚演員，其實批評劇本差。','Making even the clumsiest lines sound almost believable.','listening-attitude','Implied criticism.'],
    [9,'Data from three hospitals suggest the treatment shortens recovery by about two days on average, although the benefit was far smaller for patients over seventy-five, and the study excluded those with the most serious complications, so wider claims would be premature.','🎧 Listen: why would wider claims be premature?','The study excluded the most serious cases.',['Recovery was not shortened at all.','Only one hospital took part.','Patients over seventy-five benefited most.'],'Exclusions limit general claims.','研究排除最嚴重病例，唔可過早推論。','The study excluded those with the most serious complications.','listening-inference','Excluded = not included.'],
    // L10 (3)
    [10,'There is a temptation, whenever a technology disappoints, to declare the underlying idea bankrupt, rather than to ask whether the disappointment stems from immature tools, perverse incentives, or simply expectations inflated beyond anything the evidence ever justified. The history of innovation suggests the second question is usually the more productive one, even if it makes for a less satisfying headline.','🎧 Listen: what does the speaker recommend?','Ask why it disappointed instead of declaring the idea bankrupt.',['Abandon disappointing technologies immediately.','Blame the tools in every case.','Trust headlines over evidence.'],'Diagnose causes rather than dismiss the idea.','應探究失望原因，而非全盤否定。','Ask whether the disappointment stems from immature tools or perverse incentives.','listening-inference','Rather than signals preference.'],
    [10,'The report stops short of accusing officials of deliberate deception, noting instead a pattern of selective emphasis: favourable figures were released promptly and in detail, whereas unfavourable ones emerged late, aggregated, and accompanied by explanations that, while not strictly false, were plainly designed to discourage further scrutiny.','🎧 Listen: what pattern does the report describe?','Good figures highlighted, bad figures buried and obscured.',['Officials openly admitted deception.','All figures were released together.','Explanations were strictly false.'],'Selective emphasis, not proven deliberate deception.','有利數字高調，不利數字低調含糊。','Favourable figures were released promptly, whereas unfavourable ones emerged late.','listening-attitude','Stops short of = does not quite say.'],
    [10,'What looks, from a distance, like stubbornness may on closer inspection be a rational response to uncertainty: when the cost of reversing a decision is high and the evidence is still arriving, delay preserves options that premature commitment would destroy, provided, of course, that delay itself does not quietly become the decision.','🎧 Listen: when is delay rational, according to the speaker?','When reversal is costly and evidence is still arriving.',['Whenever a decision feels difficult.','Only when evidence is complete.','When delay becomes the decision itself.'],'Delay preserves options under uncertainty.','逆轉成本高、證據未齊時，延遲可保留選擇。','Delay preserves options that premature commitment would destroy.','listening-inference','Provided that = condition.']
  ];
  LISTENING2.forEach(q => {
    const opts = shuffle([q[3]].concat(q[4]));
    add({ level: q[0], skill: 'Listening', type: 'listening', prompt: q[2], audioText: q[1],
      options: opts, answer: opts.indexOf(q[3]), explanation: 'You heard: “' + q[1] + '” — ' + q[5], zh: q[6], example: q[7], concept: q[8], hint: q[9] });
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
    [6,'He is capable _____ solving complex problems.','of',['to','for of','in'],'❌ capable to → ✅ capable of + -ing.','capable of doing。','prep-capable'],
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

  /* ---------- Business English for free Levels 1-3: emails, meetings, phone, deadlines ---------- */
  const BUSINESS_EASY = [
    [1,'Email greeting: “_____ Ms Chan,”','Dear',['Hello to','Dear to','Hi dear'],'Start a polite email with Dear + name.','正式電郵用 Dear Ms Chan,','business-email-greeting'],
    [1,'Choose the polite request: “_____ you send me the file, please?”','Could',['Send','You send','Give to'],'Could you…? is polite for requests at work.','Could you…? 係有禮貌請求。','business-polite-request'],
    [1,'The meeting is _____ 3 p.m.','at',['in','on','by of'],'Use at with clock times: at 3 p.m.','時間點用 at 3 p.m.','business-meeting-time'],
    [1,'The meeting is _____ Monday.','on',['at','in','to'],'Use on with days: on Monday.','星期幾用 on Monday。','business-meeting-day'],
    [1,'Phone: “Hello, _____ is Alex speaking.”','this',['here is I','I am here','me is'],'On the phone, say “This is Alex speaking.”','電話自我介紹：This is Alex speaking.','business-phone'],
    [1,'Please reply _____ Friday.','by',['until to','at of','in to'],'By Friday means no later than Friday.','by Friday = 最遲星期五前。','business-deadline'],
    [1,'“Thank you _____ your help.”','for',['to','of','with to'],'Thank you for + noun/-ing.','thank you for your help 固定配搭。','business-thanks'],
    [1,'Email ending: “Best _____,”','regards',['regard','regarding','regards to'],'Best regards is a standard polite email ending.','Best regards 係常用電郵結尾。','business-email-ending'],
    [1,'“I am writing _____ ask about the price.”','to',['for ask','because ask','ask to'],'I am writing to + verb gives the purpose.','I am writing to ask… 講明目的。','business-email-purpose'],
    [1,'The office opens at nine _____ the morning.','in',['at','on','to'],'In the morning, but at 9 o’clock.','in the morning；at nine。','business-time'],
    [2,'“Could we _____ the meeting to Thursday?”','move',['make move','change to move','put move'],'Move a meeting to another day = reschedule it.','move the meeting to Thursday = 改期。','business-reschedule'],
    [2,'“Please find the report _____.” (in this email)','attached',['attach','attaching to','attachment is'],'Please find the report attached is standard email English.','附件電郵常用 attached。','business-attachment'],
    [2,'“I look forward _____ hearing from you.”','to',['for hear','to hear of','hear'],'Look forward to + -ing/noun.','look forward to hearing，to 後用 -ing。','business-look-forward'],
    [2,'The deadline is 5 June, so please send it _____ 4 June.','by',['until of','at','since'],'By 4 June = on or before 4 June.','by = 最遲嗰日之前／當日。','business-deadline'],
    [2,'“Sorry, I cannot _____ the meeting tomorrow.”','attend',['join to','go attend to','present at'],'Attend a meeting is the natural verb.','attend the meeting = 出席會議。','business-meeting-verb'],
    [2,'Phone: “Could you speak _____ slowly, please?”','more',['much','very slow','slowly more'],'More slowly is the comparative adverb form.','more slowly = 講慢啲。','business-phone'],
    [2,'“The price is HK$1,200 _____ month.”','per',['every of','a months','by month of'],'Per month means each month.','per month = 每個月。','business-numbers'],
    [2,'Choose the clear subject line for asking about a meeting time.','Meeting time on Thursday?',['Hello hello hello','Important!!!','Question question'],'A clear subject line says the topic at once.','主旨要一眼睇明主題。','business-subject'],
    [2,'“I will send the invoice _____ afternoon.”','this',['today in','on this','at this'],'This afternoon needs no preposition.','this afternoon 前面唔加 in/on/at。','business-time'],
    [2,'“Please let me know _____ you can come.”','if',['that come','for come','you if'],'Let me know if… asks for a yes/no answer.','let me know if… = 話我知可唔可以。','business-polite-request'],
    [3,'“I apologise _____ the late reply.”','for',['to late','of reply late','because late'],'Apologise for + noun/-ing.','apologise for the late reply。','business-apology'],
    [3,'“We need to finish this _____ the end of the week.”','by',['until end','at end of','in end'],'By the end of the week sets a deadline.','by the end of… = 最遲…完結前。','business-deadline'],
    [3,'“The meeting will last _____ one hour.”','about',['around of','near to','almost of'],'About one hour gives an approximate length.','about = 大約。','business-meeting-length'],
    [3,'“Could you _____ me the updated figures?”','send',['send to me of','give send','mail to send'],'Send me + thing is natural and clear.','send me the figures。','business-polite-request'],
    [3,'“Our sales rose _____ 10% last month.”','by',['with 10% of','to up','of'],'Rise by + amount/percentage.','rose by 10% = 上升咗一成。','business-numbers'],
    [3,'“I am available _____ Tuesday morning.”','on',['at Tuesday','in Tuesday of','to'],'On Tuesday morning.','on + 星期 + morning。','business-meeting-day'],
    [3,'Polite email: “Please do not _____ to contact me.”','hesitate',['mind to contact','wait contact','stop to contact of'],'Please do not hesitate to contact me is a polite formula.','唔使客氣，隨時聯絡我。','business-email-formula'],
    [3,'“The report is due _____ 30 June.”','on',['at date','in 30','by of'],'On + a specific date: on 30 June.','具體日期用 on。','business-deadline'],
    [3,'Phone: “I will call you _____ later today.”','back',['return back','again back to','back to call'],'Call back means return a phone call.','call back = 回電。','business-phone'],
    [3,'“Thank you for _____ the meeting.”','attending',['attend to','attended of','to attend of'],'Thank you for + -ing.','thank you for attending。','business-thanks']
  ];
  BUSINESS_EASY.forEach(b => mcq(b[0], 'Business', b[1], b[2], b[3], b[4], b[5], b[1].replace('_____', b[2]), b[6],
    { hint: 'Think like a polite Hong Kong office email: short, clear, and with the fixed phrase.' }));

  /* ---------- HK Mistake Fixer: common Cantonese-transfer traps, fixed kindly ----------
     [level, wrong, right, two more wrong variants, zh transfer note, concept] */
  const HK_FIXER = [
    [2,'We discussed about the plan yesterday.','We discussed the plan yesterday.',['We discussed on the plan yesterday.','We discussed with the plan yesterday.'],'中文「討論關於」令好多人加 about；discuss 本身已解討論，唔使 about。','hk-discuss-about'],
    [3,'She married with a doctor.','She married a doctor.',['She married to a doctor.','She married with doctor.'],'中文「同…結婚」唔等於 with；marry 直接加人。','hk-marry-with'],
    [2,'Please return back my book.','Please return my book.',['Please return back to my book.','Please return my book back to me again.'],'return 已有「歸還」意思，再加 back 就重複。','hk-return-back'],
    [2,'Can you repeat again, please?','Can you repeat that, please?',['Can you repeat again that, please?','Can you repeat it again once more, please?'],'repeat 已係「再講一次」，唔使 again。','hk-repeat-again'],
    [2,'This bag is more better than that one.','This bag is better than that one.',['This bag is more good than that one.','This bag is bester than that one.'],'better 已係比較級，唔好再加 more。','hk-more-better'],
    [1,'I very like Hong Kong.','I like Hong Kong very much.',['I very much like Hong Kong a lot very.','I am very like Hong Kong.'],'中文「我好鍾意」語序唔同；very much 放句尾。','hk-very-like'],
    [2,'I am agree with you.','I agree with you.',['I am agree to you.','I agree with you am.'],'agree 係動詞，前面唔使 am。','hk-am-agree'],
    [1,"He don't like coffee.","He doesn't like coffee.",["He don't likes coffee.","He doesn't likes coffee."],'he/she/it 用 doesn’t，後面動詞用原形 like。','hk-he-dont'],
    [1,'Yesterday I go to school.','Yesterday I went to school.',['Yesterday I goes to school.','Yesterday I gone to school.'],'中文動詞唔變形，但 yesterday 要用過去式 went。','hk-yesterday-go'],
    [3,'I have lived here since three years.','I have lived here for three years.',['I have lived here since three year.','I have lived here for 2020.'],'一段時間用 for，起點先用 since。','hk-since-for'],
    [3,'Thank you for your advices.','Thank you for your advice.',['Thank you for your adviceses.','Thank you for an advice.'],'advice 不可數，唔加 s；一件建議用 a piece of advice。','hk-advice'],
    [3,'The furnitures are new.','The furniture is new.',['The furnitures is new.','A furniture is new.'],'furniture 不可數，唔加 s，動詞用 is。','hk-furniture'],
    [3,'I need more informations.','I need more information.',['I need an information.','I need informations more.'],'information 不可數，唔加 s。','hk-information'],
    [2,'Many peoples live in Hong Kong.','Many people live in Hong Kong.',['Many peoples lives in Hong Kong.','Much people live in Hong Kong.'],'一般指人用 people，唔加 s。','hk-peoples'],
    [1,'The childrens are playing.','The children are playing.',['The childs are playing.','The children is playing.'],'children 本身已係複數，唔再加 s。','hk-childrens'],
    [3,'I want to loose weight.','I want to lose weight.',['I want to lost weight.','I want to loose my weight off.'],'lose = 失去／減肥；loose = 鬆。串法好易撈亂。','hk-lose-loose'],
    [2,'Can you borrow me your pen?','Can you lend me your pen?',['Can you borrow to me your pen?','Can you lend your pen to borrow me?'],'借出用 lend，借入用 borrow。中文同一個「借」要分方向。','hk-borrow-lend'],
    [3,'Please bring this file to the office when you go there.','Please take this file to the office when you go there.',['Please bring this file to there office.','Please take this file here to the office go.'],'帶去別處用 take；帶嚟說話者處先用 bring。','hk-bring-take'],
    [2,'She said me the news.','She told me the news.',['She said to me the news said.','She told to me the news.'],'tell + 人；say 唔可以直接加人做受詞。','hk-say-tell'],
    [1,'I need to make my homework.','I need to do my homework.',['I need to make homework do.','I need do make my homework.'],'homework 用 do；make 多數係製造／整出嚟。','hk-make-do'],
    [1,'The meeting is in Monday.','The meeting is on Monday.',['The meeting is at Monday.','The meeting is Monday in.'],'星期幾用 on，唔用 in。','hk-on-monday'],
    [1,'I sleep in night.','I sleep at night.',['I sleep on night.','I sleep in the night time at.'],'at night 係固定講法。','hk-at-night'],
    [3,'I went there by my own.','I went there by myself.',['I went there by own myself.','I went there myself by own.'],'by myself 或 on my own，唔好溝埋做 by my own。','hk-by-myself'],
    [4,'Despite of the rain, we went out.','Despite the rain, we went out.',['Despite of raining, we went out.','In despite the rain, we went out.'],'despite 後面直接加名詞；in spite of 先有 of。','hk-despite-of'],
    [4,'Although he was tired, but he kept working.','Although he was tired, he kept working.',['Although he was tired, but still he kept working but.','He was although tired, but kept working.'],'中文「雖然…但是」英文只用一個連接詞。','hk-although-but'],
    [3,'Because it rained, so we stayed home.','Because it rained, we stayed home.',['Because of it rained, so we stayed home.','It because rained, so we stayed home.'],'中文「因為…所以」英文只揀 because 或 so 一個。','hk-because-so'],
    [4,'He was very tired that he fell asleep.','He was so tired that he fell asleep.',['He was too tired that he fell asleep so.','He was such tired that he fell asleep.'],'so + 形容詞 + that 表結果。','hk-so-that'],
    [3,'The soup is very hot to drink.','The soup is too hot to drink.',['The soup is too much hot to drink.','The soup is very too hot to drink.'],'too…to… = 太…以致唔能夠。','hk-too-very'],
    [3,"I haven't finished already.","I haven't finished yet.",["I haven't yet finished already.","I didn't finished yet already."],'否定句「仲未」用 yet；already 多用肯定句。','hk-already-yet'],
    [3,"I haven't never been to Japan.","I have never been to Japan.",["I haven't ever never been to Japan.","I never haven't been to Japan."],'never 已係否定，唔好再加 haven’t。','hk-ever-never'],
    [1,'There are much people here.','There are many people here.',['There is many people here.','There are much peoples here.'],'可數複數 people 用 many。','hk-much-many'],
    [2,'I have few money left.','I have little money left.',['I have a few money left.','I have fews money left.'],'money 不可數，用 little。','hk-few-little'],
    [3,'She is elder than me.','She is older than me.',['She is more elder than me.','She is elderer than me.'],'比較年齡用 older than；elder 唔用 than。','hk-elder-older'],
    [2,'We had a funny time at the party.','We had a fun time at the party.',['We had a funnily time at the party.','We had fun time funny at party.'],'fun = 好玩開心；funny = 好笑／奇怪。','hk-funny-fun'],
    [2,'I am boring in class.','I am bored in class.',['I am bore in class.','I am boringly in class.'],'人嘅感受用 bored；boring 形容事物悶。','hk-boring-bored'],
    [2,'I am interesting in music.','I am interested in music.',['I am interest in music.','I am interesting to music in.'],'人感到有興趣用 interested in。','hk-interested'],
    [2,'She is afraid from dogs.','She is afraid of dogs.',['She is afraid to dogs of.','She is afraid with dogs.'],'afraid of 係固定配搭。','hk-afraid-of'],
    [2,'He is good in English.','He is good at English.',['He is good on English.','He is good for English at.'],'good at = 擅長。','hk-good-at'],
    [3,'This is different with that.','This is different from that.',['This is different than with that.','This is different to from that.'],'different from 係最穩陣配搭。','hk-different-from'],
    [3,'It depends of the weather.','It depends on the weather.',['It depends with the weather.','It depends from the weather.'],'depend on 固定配搭。','hk-depend-on'],
    [2,'We arrived to Hong Kong at night.','We arrived in Hong Kong at night.',['We arrived Hong Kong to at night.','We arrived at Hong Kong city in night.'],'arrive in + 城市／國家；arrive at + 細地點。','hk-arrive-in'],
    [1,'Please wait me here.','Please wait for me here.',['Please wait to me here.','Please wait me for here.'],'wait for + 人，唔好漏 for。','hk-wait-for'],
    [1,'Listen me carefully.','Listen to me carefully.',['Listen at me carefully.','Listen me to carefully.'],'listen to 固定配搭。','hk-listen-to'],
    [1,'Look the picture, please.','Look at the picture, please.',['Look to picture please at.','Look picture at please.'],'look at = 睇住。','hk-look-at'],
    [2,'She smiled to me.','She smiled at me.',['She smiled for me at.','She smiled me to.'],'smile at + 人。','hk-smile-at'],
    [3,'He is angry to his brother.','He is angry with his brother.',['He is angry of his brother.','He is angry to with brother.'],'angry with + 人。','hk-angry-with'],
    [3,'I am proud for you.','I am proud of you.',['I am proud to you of.','I am proud with you for.'],'proud of 固定配搭。','hk-proud-of'],
    [3,'The bottle is full with water.','The bottle is full of water.',['The bottle is full from water.','The bottle is full water with.'],'full of；filled with 先用 with。','hk-full-of'],
    [5,'We are lack of time.','We lack time.',['We are lack time of.','We lack of time are.'],'lack 可以做動詞：We lack time；或 a lack of time。','hk-lack-of'],
    [5,'The reason why is because he was late.','The reason is that he was late.',['The reason why because is he late.','The reason is because why he late.'],'reason is that…，唔好 reason why + because 重複。','hk-reason-why'],
    [3,'Your bag is the same like mine.','Your bag is the same as mine.',['Your bag is same like mine as.','Your bag is the same with like mine.'],'the same as 固定配搭。','hk-same-as'],
    [3,'He is as tall than me.','He is as tall as me.',['He is as taller as me.','He is so tall than me as.'],'as…as 表一樣，唔用 than。','hk-as-as'],
    [2,'This exercise is more easier.','This exercise is easier.',['This exercise is more easyer.','This exercise is easiest than.'],'easier 已係比較級，唔加 more。','hk-more-easier'],
    [3,"I don't know nothing about it.","I don't know anything about it.",["I don't know nothing anything about it.","I know don't nothing about it."],'英文否定句用 anything，唔好雙重否定。','hk-double-negative'],
    [3,'Everyone are here today.','Everyone is here today.',['Everyone be here today are.','Everyone are is here today.'],'everyone 視為單數，用 is。','hk-everyone-is'],
    [2,'I bought a bread this morning.','I bought some bread this morning.',['I bought a breads this morning.','I bought bread a this morning.'],'bread 不可數；一條麵包用 a loaf of bread。','hk-a-bread'],
    [1,'She is teacher.','She is a teacher.',['She is teacher a.','She teacher is.'],'中文冇冠詞，但英文職業前要用 a/an。','hk-article-teacher'],
    [1,'Please open the light.','Please turn on the light.',['Please open on the light.','Please light open.'],'中文「開燈」英文用 turn on，唔用 open。','hk-open-light'],
    [1,'You should eat medicine after lunch.','You should take medicine after lunch.',['You should eat a medicine after lunch.','You should medicine eat after lunch.'],'中文「食藥」英文用 take medicine。','hk-eat-medicine'],
    [2,'Stop playing phone in class.','Stop playing on your phone in class.',['Stop play phone in class on.','Stop playing with phone class in.'],'玩手機用 play on your phone 或 use your phone。','hk-play-phone'],
    [6,'He suggested me to go earlier.','He suggested that I go earlier.',['He suggested me going earlier to.','He suggested to me go earlier.'],'suggest 唔用 suggest somebody to do；用 suggest that…／suggest doing。','hk-suggest'],
    [4,'Please explain me this question.','Please explain this question to me.',['Please explain to me this question explain.','Please explain me to this question.'],'explain something to somebody，次序唔好調轉。','hk-explain-me'],
    [6,'We reached to a conclusion.','We reached a conclusion.',['We reached at a conclusion to.','We reached conclusion to a.'],'reach 直接加結論，唔使 to。','hk-reach-conclusion'],
    [7,'The team comprises of five people.','The team comprises five people.',['The team comprises with five people.','The team is comprise of five people.'],'comprise 唔加 of；consist of 先有 of。','hk-comprise-of'],
    [6,'In spite he was tired, he finished.','In spite of being tired, he finished.',['In spite he tired, he finished.','Despite of being tired, he finished.'],'in spite of / despite 後加名詞或 -ing。','hk-in-spite'],
    [5,'According to me, this is better.','In my opinion, this is better.',['According to my opinion me, this is better.','According me, this is better.'],'according to 用喺其他來源；自己意見用 in my opinion。','hk-according-to-me'],
    [7,"I don't like coffee. On the contrary, I like tea.","I don't like coffee. On the other hand, I like tea.",['I don’t like coffee. On contrary hand, I like tea.','I don’t like coffee. In the contrary, I like tea.'],'on the contrary 用嚟否定前句；對比兩樣嘢用 on the other hand。','hk-on-the-contrary'],
    [7,'The accident resulted of bad weather.','The accident resulted from bad weather.',['The accident resulted of from bad weather.','The accident was resulted bad weather.'],'result from = 由…引起；result in = 導致。','hk-result-from']
  ];
  HK_FIXER.forEach((h, i) => {
    const wrong = h[1], right = h[2];
    const prompts = [
      'HK trap — choose the correct sentence:',
      'Spot the mistake — which sentence is correct?',
      'Fix it: ❌ “' + wrong + '” — choose the ✅ version:'
    ];
    mcq(h[0], 'HK Mistake Fixer', prompts[i % 3], right, [wrong].concat(h[3]),
      '❌ ' + wrong + ' → ✅ ' + right + ' A very common Hong Kong trap — fix it once, remember it forever.',
      h[4], right, h[5],
      { hint: 'Say both versions aloud. The correct one usually drops the extra word Cantonese makes us add.' });
  });

  /* ---------- 🚀 Phrasal Verbs: the verbs natives actually use ----------
     [level, sentence with _____, phrasal verb, distractors, meaning EN, zh, concept] */
  const PHRASAL = [
    [1,'Please _____ at 7 a.m. tomorrow.','wake up',['wake on','sleep up','get wake'],'wake up = stop sleeping','wake up = 瞓醒','pv-wake-up'],
    [2,'I will _____ you at the station at six.','pick up',['pick on','take pick','bring up to'],'pick up = collect someone','pick up = 接人／攞起','pv-pick-up'],
    [2,'Can you _____ the kids at school?','drop off',['drop on','leave off to','put drop'],'drop off = leave someone somewhere','drop off = 送到／放低','pv-drop-off'],
    [2,'Please _____ with your email and password.','log in',['log on to in','enter log','sign in to log'],'log in = enter an account','log in = 登入','pv-log-in'],
    [2,'You can _____ for the course online.','sign up',['sign on up','write up sign','join up sign'],'sign up = register','sign up = 報名','pv-sign-up'],
    [2,'He did not _____ for the meeting.','show up',['show on','come show','appear up to'],'show up = arrive / appear','show up = 出現／到場','pv-show-up'],
    [3,'She did not _____ until midnight.','turn up',['turn on up','arrive up','come turn'],'turn up = arrive, often late','turn up = 到達（常指遲）','pv-turn-up'],
    [2,'_____! There is a car coming.','Watch out',['Watch on','Look out watch','See out'],'watch out = be careful','Watch out! = 小心！','pv-watch-out'],
    [3,'Do not _____; keep practising every day.','give up',['give on','stop up give','quit up'],'give up = stop trying','give up = 放棄','pv-give-up'],
    [3,'Please _____ this form with your name.','fill in',['fill on','write in fill','complete in fill'],'fill in = write information in blanks','fill in = 填寫表格','pv-fill-in'],
    [3,'Please _____ the application form online.','fill out',['fill off','complete out fill','write out form fill'],'fill out = complete a form','fill out = 填好表格','pv-fill-out'],
    [3,'Students must _____ their homework on Friday.','hand in',['hand on','give in hand','pass in hand to'],'hand in = submit','hand in = 交功課／文件','pv-hand-in'],
    [2,'We need to _____ at the hotel before 3 p.m.','check in',['check on in','enter check','register in check'],'check in = register on arrival','check in = 登記入住／報到','pv-check-in'],
    [3,'Guests must _____ by noon.','check out',['check off out','leave out check','go check'],'check out = leave a hotel / pay and leave','check out = 退房','pv-check-out'],
    [3,'The plane will _____ at 9:30.','take off',['take on off','fly off take','leave off'],'take off = leave the ground','take off = 起飛','pv-take-off'],
    [3,'Tickets _____ quickly, so book early.','sell out',['sell off out','sold out sell','finish sell'],'sell out = all be sold','sell out = 售罄','pv-sell-out'],
    [3,'I will _____ you the money tomorrow.','pay back',['pay on back','return pay back to','give back pay'],'pay back = return money owed','pay back = 還錢','pv-pay-back'],
    [3,'Please _____ practising; you are improving.','keep on',['keep up on','continue on keep','go keep'],'keep on = continue','keep on = 繼續','pv-keep-on'],
    [3,'I _____ an old friend in Central yesterday.','ran into',['ran on','met into run','bumped run'],'run into = meet by chance','run into = 偶遇','pv-run-into'],
    [3,'Do you _____ your colleagues?','get along with',['get on along','along get with','be along with get'],'get along with = have a good relationship','get along with = 相處融洽','pv-get-along'],
    [3,'I _____ seeing you next week.','look forward to',['look for forward','forward look to','expect look'],'look forward to + -ing = be excited about future','look forward to = 期待','pv-look-forward'],
    [3,'Always _____ your files before updating.','back up',['back on','save up back','copy back up to'],'back up = make a copy for safety','back up = 備份','pv-back-up'],
    [3,'Exercise helps you _____ stress.','work out',['work on out','solve out work','do work out of'],'work out can mean exercise or solve','work out = 做運動／解決','pv-work-out'],
    [4,'We need to _____ this problem today.','sort out',['sort on','fix out sort','arrange out sort'],'sort out = solve / organise','sort out = 處理好／解決','pv-sort-out'],
    [4,'They will _____ a new office in Kowloon.','set up',['set on up','build up set','open set'],'set up = establish / arrange','set up = 設立／安排','pv-set-up'],
    [4,'Please _____ with the client after the meeting.','follow up',['follow on up','chase up follow','after follow'],'follow up = check progress later','follow up = 跟進','pv-follow-up'],
    [4,'How do you _____ difficult customers?','deal with',['deal on','handle with deal','cope deal'],'deal with = handle','deal with = 處理／應付','pv-deal-with'],
    [4,'I cannot _____ why the app crashed.','figure out',['figure on','think out figure','find figure'],'figure out = understand / solve','figure out = 諗通／找出原因','pv-figure-out'],
    [4,'We had to _____ the meeting until Friday.','put off',['put on off','delay off put','move off put'],'put off = postpone','put off = 推遲','pv-put-off'],
    [4,'She _____ an interesting point in the meeting.','brought up',['brought on','raised up bring','mentioned up bring'],'bring up = mention a topic','bring up = 提出話題','pv-bring-up'],
    [4,'Our car _____ on the highway.','broke down',['broke on','stopped down break','failed down'],'break down = stop working','break down = 壞咗／拋錨','pv-break-down'],
    [4,'We have _____ milk; please buy some.','run out of',['run off of','finished out of run','used out'],'run out of = have none left','run out of = 用晒／冇晒','pv-run-out'],
    [4,'He made up a story to explain his lateness. Here, “made up” means…','invented',['reconciled','applied cosmetics','prepared a bed'],'make up a story = invent it','make up a story = 作故仔','pv-make-up'],
    [5,'The manager _____ the main risk in her report.','pointed out',['pointed on','showed out point','noted out point'],'point out = draw attention to','point out = 指出','pv-point-out'],
    [5,'The team will _____ a survey next month.','carry out',['carry on out','do out carry','conduct out carry'],'carry out = conduct / complete','carry out = 進行／執行','pv-carry-out'],
    [5,'Police will _____ the complaint.','look into',['look on into','check into look','see into look'],'look into = investigate','look into = 調查','pv-look-into'],
    [5,'It took her months to _____ the illness.','get over',['get on over','recover over get','pass over get'],'get over = recover from','get over = 康復／克服','pv-get-over'],
    [5,'She agreed to _____ more responsibility.','take on',['take up on','accept on take','carry take'],'take on = accept work/responsibility','take on = 承擔','pv-take-on'],
    [5,'Can you _____ a better idea?','come up with',['come on with','think up with come','make up with come'],'come up with = invent / suggest an idea','come up with = 諗出','pv-come-up-with'],
    [5,'Let us _____ the report together before Friday.','go through',['go on through','read through go','pass go'],'go through = examine carefully','go through = 仔細睇／審閱','pv-go-through'],
    [5,'He _____ the job offer because of the long hours.','turned down',['turned off down','refused down turn','rejected down'],'turn down = refuse','turn down = 拒絕','pv-turn-down'],
    [6,'I cannot _____ this noise any longer.','put up with',['put on with','bear up with put','stand up with'],'put up with = tolerate','put up with = 忍受','pv-put-up-with'],
    [6,'The new policy will _____ next month.','come into effect',['come on effect','take into effect come','go into effect come to'],'come into effect = start to apply','come into effect = 生效','pv-come-into-effect'],
    [7,'Her argument does not _____ under close examination.','hold up',['hold on up','stand up hold','keep up hold'],'hold up = remain valid / strong','hold up = 經得起考驗','pv-hold-up']
  ];
  PHRASAL.forEach(p => {
    const isMeaning = p[1].includes('means…');
    mcq(p[0], 'Phrasal Verbs', (isMeaning ? '🚀 ' : '🚀 Choose the phrasal verb: ') + p[1], p[2], p[3],
      '✅ ' + p[4] + '. Phrasal verbs are how natives really speak — learn the whole chunk, not word by word.',
      p[5] + '。成個片語一齊記，唔好逐字譯。',
      isMeaning ? p[1] : p[1].replace('_____', p[2]), p[6],
      { hint: 'Think of the particle: up often means complete, out means finish, off means away.' });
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


  /* ---------- Placement-grade discriminating questions (L4-L10) ----------
     Close distractors on purpose: these separate real levels, so placement
     prefers them. Tagged placement:true; also usable in normal Premium quests. */
  const PLACEMENT = [
    // Grammar: tense/aspect, conditionals, inversion, register
    [4,'Grammar','She ___ here since 2021, so she knows every client.','has worked',['works','worked yesterday','has been work'],'Since + a starting point needs the present perfect: has worked.','since + 起點要用現在完成式 has worked。','She has worked here since 2021.','placement-present-perfect'],
    [4,'Grammar','If it rains tomorrow, we ___ indoors.','will stay',['would stayed','stay yesterday','would have stay'],'First conditional: If + present, will + verb.','第一條件句：If + 現在式，will + 動詞。','If it rains tomorrow, we will stay indoors.','placement-conditional-1'],
    [5,'Grammar','The report must ___ before Friday.','be submitted',['be submit','submitting','to be submitted'],'Modal + passive: must be + past participle.','情態動詞 + 被動：must be submitted。','The report must be submitted before Friday.','placement-passive'],
    [5,'Grammar','He said yesterday that he ___ busy that day.','was',['be','has be','will be yesterday'],'Reported speech shifts back: is → was.','間接引語時態後移：is → was。','He said yesterday that he was busy that day.','placement-reported'],
    [6,'Grammar','If she had taken the job in 2020, she ___ in London now.','would be living',['would have lived now','will live','lived'],'Mixed conditional: past condition, present result: would be living now.','混合條件句：過去假設，現在結果 would be living。','If she had taken the job, she would be living in London now.','placement-mixed-conditional'],
    [6,'Grammar','Rarely ___ such a clear explanation.','have I heard',['I have heard rarely','did I heard','I hear rarely'],'After Rarely, invert: have I heard.','Rarely 放句首要倒裝：have I heard。','Rarely have I heard such a clear explanation.','placement-inversion'],
    [7,'Grammar','The manager insisted that the report ___ revised before it was sent.','be',['is being revise','was revise','to be revise'],'After insisted that, use the subjunctive base form: be revised.','insisted that 後用原形 be revised。','The manager insisted that the report be revised.','placement-subjunctive'],
    [8,'Grammar','___ the data twice, she finally spotted the error.','Having reviewed',['Having been reviewed the data','Reviewing to the data','To reviewed'],'Having reviewed = after she reviewed it herself.','Having reviewed 表示她自己睇完之後。','Having reviewed the data twice, she spotted the error.','placement-participle'],
    [9,'Grammar','It was only after the audit that the team ___ the scale of the problem.','realised',['did realised','has realise','realise'],'Cleft sentence keeps normal past tense: realised.','強調句後用正常過去式 realised。','It was only after the audit that the team realised the scale of the problem.','placement-cleft'],
    [10,'Grammar','Choose the correct sentence.','The extent to which the policy succeeds depends on funding.',['The extent of which the policy succeeds depends funding.','The extent to that the policy succeeds depends on funding.','The extent which the policy succeeds depends of funding.'],'The fixed pattern is the extent to which … depends on.','固定配搭：the extent to which … depends on。','The extent to which the policy succeeds depends on funding.','placement-extent'],
    // Vocabulary / collocation
    [4,'Vocabulary','We made good ___ on the project today.','progress',['a progress','progresses','progression of work'],'Progress is uncountable: make progress, never a progress.','progress 不可數：make progress，唔講 a progress。','We made good progress today.','placement-collocation-progress'],
    [5,'Vocabulary','The new law will ___ effect next month.','take',['make','get','do'],'Laws take effect (or come into effect).','法例生效：take effect。','The new law will take effect next month.','placement-take-effect'],
    [5,'Vocabulary','Sales fell ___ after the price rise.','sharply',['sharp','sharpen','sharpness'],'Modify the verb fell with the adverb sharply.','修飾動詞要用副詞 sharply。','Sales fell sharply after the price rise.','placement-adverb'],
    [6,'Vocabulary','The charity aims to raise ___ of mental health.','awareness',['aware','awarenesses','awaring'],'Raise awareness is the collocation; awareness is uncountable here.','raise awareness = 提高意識。','The charity aims to raise awareness of mental health.','placement-awareness'],
    [7,'Vocabulary','She gave a ___ argument that changed several minds.','compelling',['compulsive','compulsory','compensating'],'Compelling = convincing; compulsive = unable to stop; compulsory = required.','compelling = 有說服力；compulsory = 強制。','She gave a compelling argument.','placement-compelling'],
    [7,'Vocabulary','The evidence was purely ___, so the case was weak.','circumstantial',['circumstance','circumstanced','circumstantially'],'Circumstantial evidence is indirect, not direct proof.','circumstantial evidence = 間接證據。','The evidence was purely circumstantial.','placement-circumstantial'],
    [8,'Vocabulary','New controls should ___ the risk of fraud.','mitigate',['militate','meditate','migrate'],'Mitigate = make less severe.','mitigate = 減輕（風險）。','New controls should mitigate the risk of fraud.','placement-mitigate'],
    [9,'Vocabulary','His ___ answer left both sides unsure what he meant.','equivocal',['equivalent','equivocally','equalised'],'Equivocal = deliberately unclear, open to two meanings.','equivocal = 模稜兩可。','His equivocal answer left both sides unsure.','placement-equivocal'],
    [10,'Vocabulary','The report was ___ in its criticism of the delays.','scathing',['scalding','scathing of','scathe'],'Scathing criticism is harsh and severe.','scathing criticism = 嚴厲批評。','The report was scathing in its criticism.','placement-scathing'],
    [10,'Vocabulary','A ___ of complaints forced the company to act.','deluge',['delusion','dilute','delight'],'A deluge of complaints = a flood of them.','a deluge of = 大量湧入。','A deluge of complaints forced the company to act.','placement-deluge'],
    // HK Mistake Fixer, higher levels
    [4,'HK Mistake Fixer','HK trap — choose the correct sentence:','We need to discuss the issue today.',['We need to discuss about the issue today.','We need discuss about issue today.','We need to discussion the issue today.'],'❌ discuss about → ✅ discuss. Discuss already means talk about — no about after it.','discuss 本身已係「討論」，後面唔加 about。','We need to discuss the issue today.','placement-hk-discuss'],
    [5,'HK Mistake Fixer','HK trap — choose the correct sentence:','Please return the form by Friday.',['Please return back the form by Friday.','Please return back form Friday.','Please to return the form by Friday.'],'❌ return back → ✅ return. Return already means give back — return back repeats the idea.','return 已有「交回」意思，唔好加 back。','Please return the form by Friday.','placement-hk-return'],
    [6,'HK Mistake Fixer','HK trap — choose the correct sentence:','In my opinion, the plan is too risky.',['According to me, the plan is too risky.','According my opinion, the plan is too risky.','In my opinions, the plan is too risky.'],'❌ according to me → ✅ in my opinion. Say in my opinion, not according to me.','講自己意見用 in my opinion，唔用 according to me。','In my opinion, the plan is too risky.','placement-hk-opinion'],
    [7,'HK Mistake Fixer','HK trap — choose the correct sentence:','He is senior to me, so he signs first.',['He is more senior than me, so he signs first.','He is senior than me, so he signs first.','He is most senior to me, so he signs first.'],'❌ senior than → ✅ senior to. Senior takes to, not than: senior to me.','senior 後面用 to，唔用 than。','He is senior to me.','placement-hk-senior'],
    [7,'HK Mistake Fixer','HK trap — choose the correct sentence:','The team comprises five analysts and two managers.',['The team comprises of five analysts and two managers.','The team is comprise five analysts and two managers.','The team comprising of five analysts and two managers.'],'❌ comprises of → ✅ comprises. Comprise never takes of: the team comprises five analysts.','comprise 後面唔加 of。','The team comprises five analysts.','placement-hk-comprise'],
    [8,'HK Mistake Fixer','HK trap — choose the correct sentence:','The reason is that costs rose sharply.',['The reason why is because costs rose sharply.','The reason is because costs rose sharply why.','Reason why costs rose is because sharply.'],'❌ reason why … because → ✅ reason is that. Avoid reason why … is because — it repeats the same idea twice.','reason why 同 because 唔好一齊用。','The reason is that costs rose sharply.','placement-hk-reason'],
    [8,'HK Mistake Fixer','HK trap — choose the correct sentence:','She is capable of handling the account alone.',['She is capable to handle the account alone.','She is capable in handling the account alone.','She is capable for handle the account alone.'],'❌ capable to → ✅ capable of + -ing.','capable of + -ing。','She is capable of handling the account alone.','placement-hk-capable'],
    [9,'HK Mistake Fixer','HK trap — choose the correct sentence:','Please reply to this email at your convenience.',['Please kindly revert back to this email at your convenience.','Please revert back this email kindly.','Please kindly reply back to this email revert.'],'❌ revert back → ✅ reply. Reply is enough; revert back is a common HK office trap.','reply 就夠，revert back 係常見港式錯誤。','Please reply to this email at your convenience.','placement-hk-revert'],
    // Phrasal verbs in context
    [4,'Phrasal Verbs','🚀 Choose the phrasal verb: We had to ___ the meeting until Monday.','put off',['put on','put up','put in'],'Put off = postpone.','put off = 延期。','We had to put off the meeting until Monday.','placement-pv-put-off'],
    [5,'Phrasal Verbs','🚀 Choose the phrasal verb: She finally ___ writing the report.','got round to',['got over to','got up to','got in to'],'Get round to = finally find time to do something.','get round to = 終於抽到時間做。','She finally got round to writing the report.','placement-pv-get-round'],
    [6,'Phrasal Verbs','🚀 Choose the phrasal verb: The delay was ___ a system failure.','put down to',['put up to','put in to','put over to'],'Put something down to = explain it as caused by.','put down to = 歸因於。','The delay was put down to a system failure.','placement-pv-put-down'],
    [6,'Phrasal Verbs','🚀 Choose the phrasal verb: We need to ___ a few details before signing.','iron out',['iron in','iron up','iron over'],'Iron out details = resolve small problems.','iron out = 解決小問題。','We need to iron out a few details.','placement-pv-iron-out'],
    [7,'Phrasal Verbs','🚀 Choose the phrasal verb: The old system will be ___ over six months.','phased out',['phased in out','phased up','phased over'],'Phase out = gradually stop using.','phase out = 逐步淘汰。','The old system will be phased out.','placement-pv-phase-out'],
    [7,'Phrasal Verbs','🚀 Choose the phrasal verb: He promised to help, but he did not ___.','follow through',['follow up through','follow in','follow over'],'Follow through = do what you promised.','follow through = 講到做到。','He promised to help, but he did not follow through.','placement-pv-follow-through'],
    [8,'Phrasal Verbs','🚀 Choose the phrasal verb: We ___ strong resistance from senior staff.','came up against',['came up with against','came in against','came over against'],'Come up against = face a problem or opposition.','come up against = 遇到阻力。','We came up against strong resistance.','placement-pv-come-against'],
    [9,'Phrasal Verbs','🚀 Choose the phrasal verb: She talked him ___ resigning.','out of',['out from','off of','away of'],'Talk someone out of something = persuade them not to do it.','talk someone out of = 說服佢唔好做。','She talked him out of resigning.','placement-pv-talk-out'],
    // Business / conversation register
    [4,'Business','Choose the most professional email line.','Could you send me the file by Friday?',['Send me the file Friday.','You send file Friday please.','File by Friday, you send.'],'Could you … by Friday? is polite and clear.','Could you … by Friday? 禮貌又清楚。','Could you send me the file by Friday?','placement-biz-polite'],
    [5,'Business','“I’ll get back to you” means…','I will reply later.',['I will return your body.','I will go behind you.','I will call yesterday.'],'Get back to you = reply later.','get back to you = 之後回覆你。','I’ll get back to you tomorrow.','placement-biz-get-back'],
    [6,'Business','Choose the best meeting line.','Let’s park that point and return to it later.',['Let’s parking that point later return.','Let’s park car that point.','Park point we return yesterday.'],'Park a point = leave it for later discussion.','park that point = 暫時擱置，稍後再談。','Let’s park that point and return to it later.','placement-biz-park'],
    [7,'Business','“The figures don’t add up” means…','The numbers do not make sense.',['The numbers are too tall.','The numbers need a calculator only.','The numbers are finished.'],'Don’t add up = do not make sense / seem wrong.','don’t add up = 數字唔合理。','The figures don’t add up.','placement-biz-add-up'],
    [8,'Business','Choose the most diplomatic line.','I see your point, but I’m concerned about the timeline.',['Your point is wrong about timeline.','Timeline concern, your point no.','I concerned timeline, point yours.'],'Acknowledge first, then raise the concern.','先認同，再提出擔憂，最外交。','I see your point, but I’m concerned about the timeline.','placement-biz-diplomatic'],
    [9,'Business','“We need to manage expectations” means…','We should be honest about what is realistic.',['We should promise everything.','We should hide all problems.','We should expect managers only.'],'Manage expectations = prepare people for a realistic outcome.','manage expectations = 管理期望，講清楚現實。','We need to manage expectations.','placement-biz-expectations'],
    [5,'Conversation','“I’m tied up this afternoon” means…','I am busy this afternoon.',['I am wearing a tie.','I am lost this afternoon.','I am free this afternoon.'],'Tied up = busy, unavailable.','tied up = 好忙，冇時間。','I’m tied up this afternoon.','placement-conv-tied-up'],
    [6,'Conversation','“It slipped my mind” means…','I forgot it.',['It fell on the floor.','I remembered it clearly.','My mind is slippery.'],'It slipped my mind = I forgot.','It slipped my mind = 我唔記得咗。','Sorry, it slipped my mind.','placement-conv-slipped'],
    [7,'Conversation','“Let’s not jump the gun” means…','Let’s not act too early.',['Let’s not run with a gun.','Let’s act immediately.','Let’s jump over it.'],'Jump the gun = start before the right time.','jump the gun = 太早行動。','Let’s not jump the gun.','placement-conv-jump-gun'],
    [8,'Conversation','“She has a lot on her plate” means…','She has many things to deal with.',['She eats a lot.','Her plate is expensive.','She is cooking for many people.'],'A lot on your plate = many responsibilities.','a lot on her plate = 好多嘢要處理。','She has a lot on her plate.','placement-conv-plate'],
    // Listening: detail, plan change, inference
    [4,'Listening','🎧 Listen. When is the meeting?','Tuesday at 3',['Tuesday at 2','Thursday at 3','Tuesday at 4'],'The meeting moved from 2 to 3 on Tuesday.','會議由星期二 2 點改到 3 點。','The meeting is on Tuesday at 3.','placement-listen-meeting',{type:'listening',audioText:'The meeting was at two on Tuesday, but we moved it to three. Same day, just one hour later.'}],
    [5,'Listening','🎧 Listen. How much will she pay?','HK$450',['HK$400','HK$500','HK$540'],'HK$500 minus a HK$50 discount = HK$450.','500 減 50 = 450。','She will pay HK$450.','placement-listen-price',{type:'listening',audioText:'The course costs five hundred dollars, but students get fifty dollars off, so she will pay four hundred and fifty.'}],
    [6,'Listening','🎧 Listen. Why is he late?','His train was delayed',['He missed the bus','His car broke down','He forgot the meeting'],'He says the train was delayed by twenty minutes.','火車延誤咗二十分鐘。','His train was delayed.','placement-listen-late',{type:'listening',audioText:'Sorry I am late. I left home on time, but my train was delayed by twenty minutes.'}],
    [7,'Listening','🎧 Listen. What will they do first?','Check the budget',['Book the venue','Send invitations','Hire a speaker'],'Budget first, then venue — order matters.','先睇預算，先至訂場地。','They will check the budget first.','placement-listen-order',{type:'listening',audioText:'Before we book the venue or send invitations, we need to check the budget. That comes first.'}],
    [8,'Listening','🎧 Listen. What does the speaker imply?','The plan is risky',['The plan is perfect','The plan is finished','The plan is cheap'],'“Brave” here is a polite warning: the plan is risky.','brave 喺度係婉轉警告：計劃有風險。','The plan is risky.','placement-listen-imply',{type:'listening',audioText:'Calling that timeline brave is one way to put it. We have never delivered anything that fast before.'}],
    [9,'Listening','🎧 Listen. What is the speaker’s attitude?','Cautiously positive',['Completely opposed','Bored','Angry'],'Encouraging signs, but too early to celebrate = cautiously positive.','有好跡象但未可以慶祝 = 謹慎樂觀。','She is cautiously positive.','placement-listen-attitude',{type:'listening',audioText:'The early numbers are encouraging, although it is far too soon to declare success.'}],
    // Reading: inference with close distractors
    [4,'Reading','Why did Ben take the bus?','His car was being repaired',['He loves buses','The bus was free','He lost his keys'],'His car was at the garage, so he took the bus.','架車整緊，所以搭巴士。','Ben took the bus because his car was being repaired.','placement-read-bus',{passage:'Ben usually drives to work. On Monday his car was at the garage, so he took the bus and arrived ten minutes early.'}],
    [5,'Reading','What can we infer about the shop?','It is becoming more popular',['It is closing soon','It only sells online','It has no customers'],'Longer queues every week suggest growing popularity.','排隊越嚟越長，生意越嚟越好。','The shop is becoming more popular.','placement-read-shop',{passage:'When the bakery opened, only a few neighbours came. Now the queue reaches the corner every Saturday morning.'}],
    [6,'Reading','What is the writer’s main point?','Working from home helps some people but not everyone',['Everyone should work from home','Offices should close','Meetings are useless'],'The writer balances benefits and drawbacks.','作者平衡講好處同壞處。','Working from home helps some people but not everyone.','placement-read-wfh',{passage:'Working from home saves commuting time and helps parents. Yet new staff often learn faster beside experienced colleagues, and some people simply focus better in an office.'}],
    [7,'Reading','Why does the author mention the survey?','To support the claim with evidence',['To tell a funny story','To sell a product','To change the topic'],'The survey numbers back up the claim.','調查數字支持作者論點。','The author mentions the survey as evidence.','placement-read-survey',{passage:'Many managers say flexibility improves retention. A 2025 survey supports this: firms offering hybrid work lost 18% fewer staff than those that did not.'}],
    [8,'Reading','What does “this” refer to in the last sentence?','The rise in remote work',['The office building','The survey company','The train timetable'],'This = the rise in remote work described before.','this 指前文講嘅遙距工作增加。','This refers to the rise in remote work.','placement-read-reference',{passage:'Remote work has risen sharply since 2020. City-centre cafés feel the effect every weekday. This has changed where people spend their money.'}],
    [10,'Reading','What is the author’s attitude to the policy?','Sceptical but fair',['Fully supportive','Furious','Indifferent'],'The author praises the aim but questions the evidence.','作者認同目標，但質疑證據。','The author is sceptical but fair.','placement-read-attitude',{passage:'The policy’s aim is admirable, and early results are not without promise. Whether it can survive contact with real budgets, however, remains an open question.'}],
    // Idioms
    [5,'Idioms','“Break the ice” means…','Help people relax and start talking',['Break frozen water','End a friendship','Start an argument'],'Break the ice = ease initial social awkwardness.','break the ice = 打破僵局。','A game helped break the ice.','placement-idiom-ice'],
    [6,'Idioms','“Costs an arm and a leg” means…','Very expensive',['Very painful','Very cheap','Very heavy'],'Costs an arm and a leg = very expensive.','costs an arm and a leg = 好貴。','That bag costs an arm and a leg.','placement-idiom-arm'],
    [8,'Idioms','“Read between the lines” means…','Understand the hidden meaning',['Read very slowly','Skip the difficult parts','Memorise every word'],'Read between the lines = find the implied meaning.','read between the lines = 睇出弦外之音。','Read between the lines of her email.','placement-idiom-lines'],
    [9,'Idioms','“A blessing in disguise” is…','Something good that first seemed bad',['A hidden present','A religious costume','A lucky guess'],'A blessing in disguise = a hidden benefit.','a blessing in disguise = 因禍得福。','Losing that job was a blessing in disguise.','placement-idiom-blessing'],
    // Harder L8-L10 confirmation set: close distractors, register and inference.
    [8,'Grammar','Only when the figures were reconciled ___ the discrepancy.','did we notice',['we noticed','had we noticed','did we noticed'],'Only when … triggers inversion: did we notice.','Only when 放句首要倒裝：did we notice。','Only when the figures were reconciled did we notice the discrepancy.','placement-hard-only-when'],
    [8,'Grammar','___ the instructions been clearer, fewer errors would have occurred.','Had',['Were','Should had','If had'],'Had the instructions been clearer = If the instructions had been clearer.','Had … been = 倒裝條件句，唔使 if。','Had the instructions been clearer, fewer errors would have occurred.','placement-hard-had-inversion'],
    [8,'Vocabulary','The committee gave a ___ endorsement, praising the aims but questioning the cost.','qualified',['unqualified','qualitative','qualifiable'],'A qualified endorsement is support with reservations, not full support.','qualified endorsement = 有保留嘅支持。','The committee gave a qualified endorsement.','placement-hard-qualified'],
    [8,'Vocabulary','Without presenting evidence, the article ___ that funds were misused.','insinuates',['infers','deduces','concludes'],'Insinuate = suggest something unpleasant indirectly. Infer/deduce/conclude are what a reader or investigator does.','insinuate = 暗示負面嘢；infer 係讀者推斷。','The article insinuates that funds were misused.','placement-hard-insinuate'],
    [8,'HK Mistake Fixer','HK trap — choose the correct sentence:','Neither the manager nor the assistants were aware of the change.',['Neither the manager nor the assistants was aware of the change.','Neither the manager or the assistants were aware of the change.','Neither the manager nor the assistants is aware yesterday.'],'❌ assistants was → ✅ assistants were. With neither … nor, the verb agrees with the nearer subject.','neither … nor 跟最近主語：assistants were。','Neither the manager nor the assistants were aware of the change.','placement-hard-neither-nor'],
    [8,'Phrasal Verbs','🚀 Choose the phrasal verb: How do you ___ the discrepancy in the totals?','account for',['account to','account with','account on'],'Account for = explain the reason for something.','account for = 解釋原因。','How do you account for the discrepancy?','placement-hard-account-for'],
    [8,'Business','Choose the most diplomatic line.','I wonder whether we might revisit the timeline, given the new constraints.',['The timeline is impossible and must change.','We need to revisit the timeline because yours is wrong.','Given the constraints, revisit the timeline.'],'I wonder whether we might … softens the request while naming the reason.','I wonder whether we might … 婉轉提出要求。','I wonder whether we might revisit the timeline.','placement-hard-diplomatic-revisit'],
    [8,'Listening','🎧 Listen. What should participants bring?','Draft figures',['The final signed figures','Draft figures for Thursday','A signed copy for Room A'],'The session moved to Friday in Room B, and she asks for draft figures, not the final signed copy.','改到星期五 Room B，要草稿數字，唔係簽署版。','Participants should bring draft figures.','placement-hard-listen-draft',{type:'listening',audioText:'The workshop was planned for Thursday at ten in Room A. It will now be on Friday at half past two in Room B. Please bring the draft figures, not the final signed copy.'}],
    [8,'Reading','What is the writer’s main point?','Free entry attracted more visitors but did not raise shop income',['Free entry failed to attract visitors','The museum shop became more profitable','Visitors refused to enter the museum'],'Visitor numbers rose, yet shop income fell, so popularity did not mean more shop revenue.','參觀人數升，但商店收入跌。','Free entry attracted more visitors but did not raise shop income.','placement-hard-read-museum',{passage:'After the museum made entry free, visitor numbers rose by a third. Donations increased slightly, but the shop took less money than before, partly because crowds made browsing difficult.'}],
    [8,'Idioms','“We are not out of the woods yet” means…','The difficulty is not over yet',['We are lost in a forest','The hardest part is finished','We should stop working'],'Not out of the woods = still in difficulty or danger.','not out of the woods = 困難未過去。','Sales improved, but we are not out of the woods yet.','placement-hard-woods'],
    [9,'Grammar','Hardly had the meeting begun ___ the alarm sounded.','when',['than','then','that'],'Hardly had … when is the fixed pattern; no sooner takes than.','Hardly had … when；no sooner … than。','Hardly had the meeting begun when the alarm sounded.','placement-hard-hardly-when'],
    [9,'Grammar','___ the demand that tickets sold out within an hour.','Such was',['So was','Such demand was','Demand such was'],'Such was the demand that … emphasises how great the demand was.','Such was the demand that … = 需求大到……','Such was the demand that tickets sold out within an hour.','placement-hard-such-was'],
    [9,'Vocabulary','He gave the forms only a ___ inspection, signing them without reading the details.','perfunctory',['meticulous','provisional','peremptory'],'Perfunctory = done with little care or interest.','perfunctory = 敷衍、求其做。','He gave the forms only a perfunctory inspection.','placement-hard-perfunctory'],
    [9,'Vocabulary','“Ostensibly to save money, the firm moved offices” suggests…','Saving money was the stated reason, but may not have been the real one',['Saving money was certainly the only reason','The move was kept completely secret','The firm reluctantly saved money'],'Ostensibly = apparently, according to what is claimed.','ostensibly = 表面上聲稱，未必係真正原因。','Ostensibly to save money, the firm moved offices.','placement-hard-ostensibly'],
    [9,'HK Mistake Fixer','HK trap — choose the correct sentence:','Her role consists mainly in advising clients on risk.',['Her role consists mainly of advising clients on risk.','Her role consists mainly with advising clients on risk.','Her role consists mainly by advising clients on risk.'],'❌ consists of advising → ✅ consists in advising. Consist in = essential activity; consist of lists parts.','consist in = 主要在於；consist of = 由……組成。','Her role consists mainly in advising clients on risk.','placement-hard-consist-in'],
    [9,'Phrasal Verbs','🚀 Choose the phrasal verb: The minister ___ criticism for the delay.','came in for',['came up with','came down on','came out against'],'Come in for criticism = receive criticism.','come in for criticism = 受到批評。','The minister came in for criticism for the delay.','placement-hard-come-in-for'],
    [9,'Business','“Several directors pushed back on the proposal” means they…','challenged or resisted it',['delayed presenting it','approved it after discussion','presented it again more clearly'],'Push back on = challenge or resist an idea.','push back on = 反對／提出質疑。','Several directors pushed back on the proposal.','placement-hard-push-back'],
    [9,'Listening','🎧 Listen. What is the speaker willing to support?','A small pilot with clear safeguards',['An immediate company-wide rollout','Cancelling the idea completely','A pilot without any safeguards'],'She supports testing the idea carefully, not rolling it out everywhere at once.','支持有保障嘅小規模試行，唔係即刻全面推行。','She supports a small pilot with clear safeguards.','placement-hard-listen-pilot',{type:'listening',audioText:'I am not against the idea itself. I could support a small pilot, provided we set clear safeguards and review the results. What I cannot support is an immediate company-wide rollout.'}],
    [9,'Reading','The author would most likely agree that…','a policy can be well intentioned yet still create harmful incentives',['good intentions guarantee good outcomes','incentives never affect behaviour','the policy should be expanded without review'],'The author separates intention from effect: incentives can undermine the aim.','出發點好，唔代表誘因設計冇問題。','A policy can be well intentioned yet still create harmful incentives.','placement-hard-read-incentives',{passage:'The subsidy was designed to help small firms hire trainees. In practice, some firms replaced experienced staff with subsidised trainees, suggesting that the incentive rewarded the appearance of training more than its substance.'}],
    [9,'Idioms','“They keep moving the goalposts” means they…','keep changing the rules or requirements',['keep improving the target','refuse to set any target','make the task easier each time'],'Moving the goalposts = unfairly changing what is required.','move the goalposts = 不斷改規則／要求。','They keep moving the goalposts.','placement-hard-goalposts'],
    [10,'Grammar','___ for her intervention, the talks would have collapsed.','Had it not been',['Were it not been','If not it had been','Had not been it'],'Had it not been for … is the inverted form of If it had not been for ….','Had it not been for = 如果唔係因為……','Had it not been for her intervention, the talks would have collapsed.','placement-hard-had-it-not-been'],
    [10,'Grammar','Choose the correct sentence.','Be that as it may, the evidence remains inconclusive.',['Be it as that may, the evidence remains inconclusive.','That be as it may, the evidence remains inconclusive.','May that be as it, the evidence remains inconclusive.'],'Be that as it may is a fixed concessive expression meaning despite that.','Be that as it may = 即使如此。','Be that as it may, the evidence remains inconclusive.','placement-hard-be-that-as-it-may'],
    [10,'Vocabulary','His argument was ___, sounding convincing while resting on a false premise.','specious',['cogent','tenuous','redundant'],'Specious = apparently plausible but actually false or misleading.','specious = 似是而非。','His argument was specious.','placement-hard-specious'],
    [10,'Vocabulary','Years of conflict had ___ a heavy toll on the region.','exacted',['exerted','exalted','exempted'],'Exact a toll = cause suffering or damage over time.','exact a heavy toll = 造成沉重代價。','Years of conflict had exacted a heavy toll on the region.','placement-hard-exact-toll'],
    [10,'HK Mistake Fixer','HK trap — choose the correct sentence:','The system was redesigned with a view to improving reliability.',['The system was redesigned with a view to improve reliability.','The system was redesigned with a view to improved reliability.','The system was redesigned with a view to be improved reliability.'],'❌ with a view to improve → ✅ with a view to improving. With a view to is followed by -ing.','with a view to + -ing。','The system was redesigned with a view to improving reliability.','placement-hard-view-to'],
    [10,'Phrasal Verbs','🚀 Choose the phrasal verb: She eventually talked the sceptical director ___.','round',['over','through','down'],'Talk someone round = persuade them to change their opinion. Talk over = discuss.','talk someone round = 說服佢改變立場；talk over = 商討。','She eventually talked the sceptical director round.','placement-hard-talk-round'],
    [10,'Business','“The offer is subject to board approval” means the offer…','depends on the board approving it',['is the topic of board approval','is controlled by the board already','will certainly be approved by the board'],'Subject to approval = conditional on approval being given.','subject to approval = 須經批准先成立。','The offer is subject to board approval.','placement-hard-subject-to'],
    [10,'Listening','🎧 Listen. How has the speaker’s position changed?','She now accepts the plan if safeguards are added',['She still rejects the plan in all circumstances','She accepts the plan without conditions','She wants the safeguards removed'],'She opposed the original plan but now accepts a safeguarded version.','由反對原方案，變成有保障就接受。','She now accepts the plan if safeguards are added.','placement-hard-listen-safeguards',{type:'listening',audioText:'I opposed the original proposal because it left too much to chance. With independent checks and a right of appeal, however, I am prepared to accept it. My support depends on those safeguards staying in place.'}],
    [10,'Reading','What best describes the author’s stance?','Supportive of the aim, but doubtful that the measure will achieve it',['Opposed to both the aim and the measure','Confident that the measure will succeed','Uncertain what the measure is trying to do'],'The author endorses the objective while questioning the mechanism.','認同目標，但懷疑措施成效。','The author supports the aim but doubts the measure.','placement-hard-read-stance',{passage:'Reducing food waste is plainly desirable. Yet fining households for unavoidable spoilage may simply encourage concealment rather than better planning. A worthy objective does not rescue a poorly targeted instrument.'}],
    [10,'Idioms','“This could be the thin end of the wedge” warns that…','a small change may lead to larger, undesirable changes',['a small tool will solve the problem','the first step is always the hardest','a narrow argument is usually strongest'],'The thin end of the wedge = a small beginning that may lead to more serious consequences.','thin end of the wedge = 小改變可能引致更大後果。','This could be the thin end of the wedge.','placement-hard-wedge']
  ];
  PLACEMENT.forEach(p => mcq(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8],
    Object.assign({ placement: true, hint: 'Two options look close. Check the whole sentence and the trap.' }, p[9] || {})));


  const api = { bank, count: bank.length };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PawLevelBank = api;
})(typeof self !== 'undefined' ? self : this);
