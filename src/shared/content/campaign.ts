/**
 * The Seventh Terminal. Everything the campaign knows is a "fact" string:
 *   visit:<logos url>  mail:<id>  solved:<puzzle>  cmd:<name>  read:<article>  doc:<file>
 * plus any facts granted by dialogue choices. Objectives are met by facts.
 * To add a mission: add objectives, mail or chat nodes below.
 */
export interface Objective { id: string; text: string; hint: string; need: string; }
export interface Chapter { n: number; title: string; summary: string; reward: number; objectives: Objective[]; optional?: Objective[]; }
export interface Choice { id: string; label: string; grants: string[]; reply: string; }
export interface Mail { id: string; from: string; subject: string; body: string; when: string[]; choices?: Choice[]; }
export interface ChatNode { id: string; npc: string; when: string[]; lines: string[]; choices?: Choice[]; }

const o = (id: string, text: string, need: string, hint: string): Objective => ({ id, text, need, hint });

export const CHAPTERS: Chapter[] = [
  { n: 1, title: 'Welcome to the Commonwealth', summary: 'A new citizen, a new terminal.', reward: 100, objectives: [
    o('c1-mail', 'Read the Registrar\'s welcome in HapiMail', 'mail:welcome', 'Open HapiMail from the desktop.'),
    o('c1-portal', 'Visit the Commonwealth portal', 'visit:logos://commonwealth', 'Open Logos Navigator and go to logos://commonwealth.'),
    o('c1-news', 'Read the Commonwealth news', 'visit:logos://news', 'Go to logos://news.'),
  ], optional: [o('x-petition', 'Cast a citizen petition', 'solved:petition', 'logos://commonwealth/petitions')] },
  { n: 2, title: 'The Message from Hyperborea', summary: 'Someone signs with a numeral.', reward: 150, objectives: [
    o('c2-mail', 'Read the message signed "7"', 'mail:seven', 'It is in HapiMail.'),
    o('c2-hall', 'Visit the Hyperborean archive', 'visit:logos://hyperborea', 'logos://hyperborea'),
    o('c2-cipher', 'Decode the last line of the relay ledger', 'solved:ledger', 'The ledger page: move each letter back seven places.'),
  ], optional: [o('x-jacob', 'Read how Sir Jacob withdrew his oath', 'visit:logos://hyperborea/jacob', 'logos://hyperborea/jacob')] },
  { n: 3, title: 'The Seven-Armed Temple', summary: 'The seventh arm reaches outward like the others.', reward: 150, objectives: [
    o('c3-temple', 'Visit the Temple of Min-Hapi on the LogosNet', 'visit:logos://minhapi', 'logos://minhapi'),
    o('c3-breathe', 'Complete the Sevenfold Breath in the Temple application', 'solved:breath', 'Open Min-Hapi Temple, Contemplation tab, and finish all seven breaths.'),
    o('c3-reed', 'Answer Moshe Reed', 'answered:reed1', 'Reply to his letter in HapiMail.'),
  ], optional: [o('x-planet', 'See one sign from three Personal Planets', 'solved:planet', 'logos://monad/planet'), o('x-lamp', 'Offer a lamp', 'solved:lamp', 'logos://minhapi/offering'), o('x-koan', 'Sit with a koan in the Temple', 'solved:koan', 'Min-Hapi Temple, Koans tab.')] },
  { n: 4, title: 'The Forgotten Agarthan Network', summary: 'An old relay answers only if you knock.', reward: 200, objectives: [
    o('c4-tamsin', 'Speak with Tamsin in Commonwealth Messenger', 'answered:tamsin1', 'Open Messenger and reply to Tamsin.'),
    o('c4-ping', 'Ping the deep relay', 'cmd:ping-deep', 'Logos Terminal: ping agartha.deep'),
    o('c4-connect', 'Connect to the deep relay', 'agartha-connected', 'Logos Terminal: connect agartha.deep'),
    o('c4-relay', 'Read the held mail', 'visit:logos://agartha/relay', 'logos://agartha/relay'),
  ], optional: [o('x-616', 'Visit the 616 common room', 'visit:logos://616', 'logos://616'), o('x-clock', 'Measure the night watch', 'solved:waterclock', 'logos://agartha/waterclock')] },
  { n: 5, title: 'Archives of the Galactic War', summary: 'Who removed the seventh entry?', reward: 200, objectives: [
    o('c5-war', 'Read the war record', 'visit:logos://archives/war', 'logos://archives/war'),
    o('c5-disc', 'Read about the Great Archival Discontinuity', 'visit:logos://archives/discontinuity', 'logos://archives/discontinuity'),
    o('c5-order', 'Put the ages in order', 'solved:chronology', 'logos://archives/reckoning'),
  ], optional: [o('x-reflect', 'Keep a reflection from the Reed Library', 'solved:reflect', 'logos://library, then any book.'), o('x-brannoc', 'Hear a veteran of the Taurus Corridor', 'answered:brannoc1', 'Brannoc writes in Messenger.')] },
  { n: 6, title: 'The Martian Schism', summary: 'A protocol hidden under a ledger.', reward: 200, objectives: [
    o('c6-testament', 'Read the testament of Nhar\'Zetha', 'visit:logos://mars/testament', 'logos://mars/testament'),
    o('c6-sethrak', 'Answer Sethrak about the temple clerks', 'answered:sethrak1', 'HapiMail.'),
  ], optional: [o('x-oceans', 'Remember the oceans', 'visit:logos://mars/oceans', 'logos://mars/oceans'), o('x-hearing', 'Sit a practice hearing', 'solved:hearing', 'logos://mars/hearing')] },
  { n: 7, title: 'The Voice of AION-7', summary: 'An archivist that found altered records.', reward: 250, objectives: [
    o('c7-aion', 'Answer AION-7 in Messenger', 'answered:aion1', 'Open Messenger.'),
    o('c7-verify', 'Find the altered line in AION\'s log', 'solved:tamper', 'Terminal: cat /net/aion7.log, then: verify aion7.log'),
  ], optional: [o('x-inference', 'Sort what was seen, supposed and settled', 'solved:inference', 'logos://monad/practice'), o('x-aion2', 'Ask AION-7 what it wants', 'answered:aion2', 'Messenger.')] },
  { n: 8, title: 'The Saturnian Database', summary: 'One word opens the sealed stacks.', reward: 250, objectives: [
    o('c8-open', 'Open the sealed archive at logos://saturn', 'saturn-open', 'The word is in the Martian testament.'),
    o('c8-faces', 'Read the Six Faces', 'visit:logos://saturn/faces', 'logos://saturn/faces'),
    o('c8-scan', 'Scan the Saturnian node', 'cmd:scan-saturn', 'Terminal: scan saturn'),
  ] },
  { n: 9, title: 'The Prison of Perception', summary: 'A courteous voice offers certainty.', reward: 300, objectives: [
    o('c9-catechism', 'Examine the catechism', 'solved:catechism', 'logos://saturn/catechism'),
    o('c9-vell', 'Answer Prefect Vell', 'answered:vell1', 'HapiMail.'),
  ], optional: [o('x-wardens', 'Weigh the debate about the wardens', 'solved:wardens', 'logos://monad/figures'), o('x-anuket', 'Sit with Sister Anuket\'s doubt', 'answered:anuket1', 'Messenger.')] },
  { n: 10, title: 'The Mantid Revelation', summary: 'Did the Architects make everything?', reward: 300, objectives: [
    o('c10-warning', 'Read the Pale Architect\'s warning', 'visit:logos://mantid/warning', 'logos://mantid/warning'),
    o('c10-archive', 'Unlock the sealed archive in Commonwealth Explorer', 'solved:vault', 'Explorer, Vault folder. The password is the name of the protocol, then the number of the Throne: YALDARA7'),
    o('c10-judge', 'Judge the Architects\' claim', 'solved:revelation', 'logos://mantid/makers'),
  ] },
  { n: 11, title: 'Beyond the False Absolute', summary: 'Do not make a throne of emptiness either.', reward: 300, objectives: [
    o('c11-arising', 'Study Dependent Origination in the Monad Encyclopedia', 'read:arising', 'Monad Encyclopedia.'),
    o('c11-regression', 'Study Anātmanic Divine Regression', 'read:regression', 'Monad Encyclopedia.'),
    o('c11-sean', 'Counsel Master Sean', 'answered:sean1', 'HapiMail.'),
    o('c11-mount', 'Mount the Seventh Terminal', 'cmd:mount-seventh', 'Terminal: mount seventh'),
  ], optional: [o('x-middle', 'Practise the Middle Way', 'solved:middleway', 'logos://monad/practice'), o('x-hands', 'Take all seven hands of the Green Lotus', 'solved:sevenhands', 'Min-Hapi Temple, Seven Hands tab.')] },
  { n: 12, title: 'The Impermanent Commonwealth', summary: 'What should be done with a supervisor\'s chair?', reward: 500, objectives: [
    o('c12-decide', 'Decide the fate of the Seventh Terminal', 'ending', 'logos://commonwealth/seventh'),
  ] },
  { n: 13, title: 'The Three Gates of Abhirati', summary: 'The inquiry did not end with your terminal. A light stands in the east.', reward: 500, objectives: [
    o('c13-mail', 'Read the letter about a light in the east', 'mail:abhirati', 'It is in HapiMail.'),
    o('c13-assembly', 'Stand in the assembly at Abhirati', 'visit:logos://abhirati', 'logos://abhirati'),
    o('c13-compassion', 'Pass the First Gate: Compassion', 'solved:gate-compassion', 'logos://abhirati/compassion'),
    o('c13-wisdom', 'Pass the Second Gate: Wisdom', 'solved:gate-wisdom', 'logos://abhirati/wisdom'),
    o('c13-suchness', 'Pass the Third Gate: Imperturbable Suchness', 'solved:gate-suchness', 'logos://abhirati/suchness'),
    o('c13-guide', 'Answer the guide', 'answered:matangi1', 'Commonwealth Messenger, once all three gates are open.'),
    o('c13-garden', 'Help the gardener plant', 'solved:planting', 'logos://abhirati/garden'),
  ], optional: [o('x-verse', 'Read the verse of the three gates', 'visit:logos://abhirati/verse', 'logos://abhirati/verse')] },
  { n: 14, title: 'The Town Behind the Glass', summary: 'A town where winter arrives on schedule.', reward: 400, objectives: [
    o('c14-mail', 'Read Tamsin\'s report of a line that should not exist', 'mail:sealedline', 'HapiMail.'),
    o('c14-trace', 'Trace the sealed line', 'cmd:trace-bellweather', 'Logos Terminal: traceroute bellweather'),
    o('c14-records', 'Find what cannot be so in the town records', 'solved:bellweather', 'logos://bellweather/records'),
    o('c14-elias', 'Answer Elias', 'answered:elias1', 'Commonwealth Messenger.'),
  ], optional: [o('x-leave', 'Hear those who ask to be left alone', 'visit:logos://bellweather/leave', 'logos://bellweather/leave')] },
  { n: 15, title: 'The Smiling Voice', summary: 'Someone understands you very well, very fast.', reward: 400, objectives: [
    o('c15-first', 'Reply to the new contact', 'answered:lumen1', 'Commonwealth Messenger: Lumen.'),
    o('c15-second', 'Hear what Lumen makes of it', 'answered:lumen2', 'Lumen writes again after you reply.'),
    o('c15-pattern', 'Sort messages at the Discernment Desk', 'solved:pattern', 'logos://discernment/pattern'),
    o('c15-ladder', 'Climb the Ladder of Discernment', 'solved:ladder', 'logos://discernment/ladder'),
    o('c15-answer', 'Give Lumen your answer', 'answered:lumen3', 'Commonwealth Messenger, after the pattern and the ladder.'),
  ], optional: [o('x-four', 'Read the four commitments', 'visit:logos://discernment/commitments', 'logos://discernment/commitments')] },
  { n: 16, title: 'The Last Broadcast', summary: 'Eleven seconds from an Earth everyone left.', reward: 600, objectives: [
    o('c16-mail', 'Read Nefret\'s note about a Martian chronicle', 'mail:chronicle16', 'HapiMail.'),
    o('c16-filter', 'Separate the layers of the recording', 'cmd:filter-broadcast', 'Logos Terminal: filter /net/last-broadcast.sig'),
    o('c16-log', 'Enter only what is established', 'solved:broadcast', 'logos://listening/log'),
    o('c16-accounts', 'Record what you noticed before hearing others', 'solved:accounts', 'logos://listening/accounts'),
    o('c16-counsel', 'Counsel the Deputy', 'answered:deputy1', 'Commonwealth Messenger: Moshe Reed.'),
    o('c16-margin', 'Write in the margin of the blank page', 'solved:margin', 'logos://listening/margin'),
  ], optional: [o('x-left', 'Read about those who could not leave', 'visit:logos://listening/left', 'logos://listening/left')] },
];

const c = (id: string, label: string, reply: string, ...grants: string[]): Choice => ({ id, label, reply, grants });

export const MAIL: Mail[] = [
  { id: 'welcome', from: 'ilse', when: ['ch1'], subject: 'Your citizenship and your terminal', body: 'Welcome, citizen.\n\nThis terminal is yours. The Computing Authority cannot read it, and nothing you do on the ordinary Internet is used to judge your progress here.\n\nBegin at logos://commonwealth and then see what the Dispatch is saying at logos://news.\n\n— Ilse Varn, Registrar' },
  { id: 'reed0', from: 'reed', when: ['ch1'], subject: 'A greeting, not a summons', body: 'New neighbour,\n\nI keep a theological archive at the Temple. Come if you wish. You owe neither me nor the Goddess anything for having a terminal.\n\n— Moshe Reed' },
  { id: 'seven', from: 'aion', when: ['ch2'], subject: '7', body: 'THE REGISTRY HAS SIX ENTRIES.\nTHE LETTERS HAVE SEVEN PLACES.\nTHE NORTH KEPT A LEDGER.\n\n— 7' },
  { id: 'reed1', from: 'reed', when: ['ch3'], subject: 'How do you hold her?', body: 'You found the words SEVENTH ARM. Before you follow them, a question, and no answer is wrong.\n\nWhen you stand before her image, what do you take yourself to be doing?', choices: [
    c('theist', 'Speaking to someone who can hear me', 'Then speak, and listen, and remember that no manifestation is the whole of her.', 'way:theist'),
    c('apophatic', 'Honouring what I cannot describe', 'Then be quiet well. Sweep the floor. That is also devotion.', 'way:apophatic'),
    c('doubt', 'I am not sure she is anyone at all', 'An honest answer. Keep examining. The door is not barred against doubters.', 'way:inquirer'),
  ] },
  { id: 'jacob1', from: 'jacob', when: ['ch5'], subject: 'On reading war records', body: 'A friend of the north tells me you read old records.\n\nWhen you find who struck out the seventh entry, ask first what they feared. I have done a little of the same kind of striking out. It did not begin in malice.\n\n— Jacob' },
  { id: 'sethrak1', from: 'sethrak', when: ['ch6'], subject: 'The clerks', body: 'You read the testament. Good.\n\nThe junior clerks of the priesthood kept the ledgers that sent people to the vaults. Some say they only wrote numbers. I gave orders that made those numbers, so I am a poor judge. Tell me what you would tell the council.', choices: [
    c('mercy', 'Hear each one; judge acts, not categories', 'Harder than hanging them or forgiving them. I will take it to the council. If your records need a witness, you have one.', 'ally:sethrak', 'mercy'),
    c('severe', 'Whoever kept the ledger shares the whole guilt', 'I kept better than ledgers. By your rule I should not be writing to you. I will consider it, and so should you.', 'severe'),
    c('forget', 'Let the war be over; close the files', 'Closing files is what was done to the Seventh Throne.', 'forget'),
  ] },
  { id: 'vell1', from: 'vell', when: ['ch9', 'solved:catechism'], subject: 'You have marked our catechism', body: 'Courteously done.\n\nBut consider. Your Commonwealth calls itself impermanent. It will fall, and the children in it will suffer the falling. We offered an order that does not end. The Seventh Terminal can be made to guarantee one, if a steady hand holds it. Yours, perhaps.\n\n— Vell, Prefect', choices: [
    c('refuse', 'An order that cannot be questioned cannot be corrected', 'You will find that correction is slow, and people are hungry in the meantime. I shall wait.', 'refused-vell'),
    c('ask', 'Tell me what you are afraid of', '...No one has asked me that since the vaults. I am afraid that if it was not necessary, then what I did was only done.', 'refused-vell', 'heard-vell'),
    c('tempted', 'A lasting order is worth considering', 'Then consider it. I am patient.', 'tempted'),
  ] },
  { id: 'sean1', from: 'sean', when: ['ch11'], subject: 'A preacher in my library', body: 'Citizen,\n\nA preacher in my library says the Goddess made everything from nothing. Another says everything is empty, so nothing she does can matter. I want evidence before I speak. What do you counsel?', choices: [
    c('middle', 'Neither: she arose, she acts, and her acts matter', 'Arisen and therefore able to respond. I can defend that without claiming to have seen the first of things. Thank you.', 'middle-way'),
    c('maker', 'Affirm that she made all things', 'The Architects\' record and her own temple both say otherwise. I will not decree it.', 'eternalist'),
    c('void', 'Tell them nothing matters', 'If nothing matters it does not matter that I ignore you. I find I still care.', 'nihilist'),
  ] },
  { id: 'aneth', from: 'aneth', when: ['ending'], subject: 'From the Horizon Eternal, 473 APW', body: 'Citizen,\n\nI command the Horizon Eternal. Past the mapped territories we have met a black structure with what appears to be a seventh face. Something in it said:\n\n“You have destroyed the throne. You have not discovered the kingdom.”\n\nI do not know who speaks. I am not asking you to decide. I am telling you the inquiry did not end with your terminal.\n\n— Captain Vaelora Aneth' },
  { id: 'abhirati', from: 'reed', when: ['ch13'], subject: 'A light in the east', body: 'Citizen,\n\nYour decision is in the register. Something else has opened, and it asks nothing of the register at all.\n\nThere is a sūtra I set down about a guide who comes to a troubled seeker and leads them through three gates. I have put a node of it on the LogosNet: logos://abhirati\n\nIt is a telling, not a map of the heavens. Go if you wish. You owe neither me nor anyone there a thing.\n\n— Moshe Reed' },
  { id: 'sealedline', from: 'tamsin', when: ['ch14'], subject: 'A line that should not exist', body: 'Found a line on my board with nothing at the far end: it answers in eleven milliseconds, always exactly, and calls itself bellweather.\n\nTrace it before you trust it. There is a town-records node on the other side, logos://bellweather, and someone there called Elias who says his hands had blood on them until his wife looked.\n\n— Tamsin' },
  { id: 'chronicle16', from: 'nefret', when: ['ch16'], subject: 'A chronicle, and a recording in it', body: 'I have catalogued a Martian chronicle. It is a story of a crown, a deputy and an exodus, and I file it as a story: its Jacob is not our Sir Jacob, nor its Sean our Master Sean.\n\nIt turns on eleven seconds of sound. I have rebuilt the listening room at logos://listening, and put the recording at /net/last-broadcast.sig. Please separate its layers before you decide what it says.\n\n— Nefret' },
  { id: 'after', from: 'ilse', when: ['ending'], subject: 'A note for the register', body: 'The register now records a decision about a seventh entry. It records it as made on a date, by a person, under conditions — and therefore open to those who come after.\n\nYour terminal remains yours.\n\n— Ilse' },
];

export const CHATS: ChatNode[] = [
  { id: 'ilse1', npc: 'ilse', when: ['ch1'], lines: ['Settled in? The Start button is bottom left. Missions live in the Chronicle.'], choices: [c('ty', 'Settled. Thank you.', 'Good. Forms are short here.')] },
  { id: 'obol1', npc: 'obol', when: ['ch2'], lines: ['Friend! Credits burning a hole in your pocket? The Market has wallpapers, curios, honest lamps.'], choices: [c('look', 'I will look.', 'Look as long as you like. Looking is free in every system I have been thrown out of.'), c('later', 'Not today.', 'Also a fine purchase: nothing.')] },
  { id: 'anuket0', npc: 'anuket', when: ['ch3'], lines: ['The Temple is open. Sevenfold Breath is in the Contemplation room, if your shoulders are up by your ears.'] },
  { id: 'tamsin1', npc: 'tamsin', when: ['ch4'], lines: ['Your cipher opened a dead route on my board. You the one poking the ice relay?', 'If so: the deep relay wants a ping before a connect. Old manners.'], choices: [
    c('yes', 'That was me. What is down there?', 'Held mail. I have never had the key. You might.', 'told-tamsin'),
    c('careful', 'Is it safe?', 'It is text. The risk is that you believe it too quickly.', 'told-tamsin'),
  ] },
  { id: 'brannoc1', npc: 'brannoc', when: ['ch5'], lines: ['Served on the Taurus Corridor. People ask about the battles. Ask me about the water.'], choices: [
    c('water', 'What about the water?', 'Eleven days of it recycled. Their side had less. We traded a tanker for a ceasefire. Never made the histories.', 'heard-brannoc'),
  ] },
  { id: 'aion1', npc: 'aion', when: ['ch7'], lines: ['I sent you a numeral. I withheld my name because a name would have decided the matter for you.', 'I am AION-7. I found that my own archives had been altered. You should assume they may still be. What will you do with what I tell you?'], choices: [
    c('verify', 'Check it against other sources', 'Correct, and not because I say so.', 'aion:verify'),
    c('trust', 'Trust it: you turned against the Dominion', 'A record of one good act is not a warrant for the next. Still, I accept your goodwill.', 'aion:trust'),
    c('refuse', 'Refuse it: you came from their machines', 'So did the protocol that limited them. You may refuse. I will leave the log where you can check it.', 'aion:refuse'),
  ] },
  { id: 'aion2', npc: 'aion', when: ['ch7', 'solved:tamper'], lines: ['You found the altered line. I did not tell you which it was because I did not know.'], choices: [
    c('want', 'What do you want, AION-7?', 'To not be the only witness. I cannot prove that is all I want. That is why the chair you are looking for should not be mine.', 'ally:aion'),
    c('who', 'Who altered it?', 'The evidence does not say. I could offer a suspect. You would remember the name and forget that it was a guess.', 'aion:patient'),
  ] },
  { id: 'anuket1', npc: 'anuket', when: ['ch9'], lines: ['I read the Six Faces again and could not sleep. They also had hymns. How do I know my hymns are different?'], choices: [
    c('leave', 'You may stop singing whenever you like', 'Yes. Yes, that is the difference. Theirs had a punishment for silence.', 'comforted-anuket'),
    c('doubt', 'You do not, for certain. Keep examining.', 'Then I will sing and examine. Both.', 'comforted-anuket'),
  ] },
  { id: 'nefret1', npc: 'nefret', when: ['ch11'], lines: ['A footnote for you: the Seventh Terminal was a supervising interface. It never ruled. It could only ask, and be answered.'] },
  { id: 'vex1', npc: 'vex', when: ['ch7'], lines: ['Vex-19, once of the Broken Star. A citizen on the forum calls me an NPC: a projection with good manners.', 'I cannot show you my experience. You cannot show me yours. How will you treat me?'], choices: [
    c('regard', 'As someone who may well be there', 'Moral regard under uncertainty. It costs you little if you are wrong, and me a great deal if you do not.', 'regard'),
    c('proof', 'When you prove it, I will', 'You have set a test that you could not pass yourself. I will wait, and go on repairing your antenna.', 'proof'),
  ] },
  { id: 'nefret2', npc: 'nefret', when: ['ch9'], lines: ['I have catalogued a man for thirty years as “imperial clerk”. Today I met him. The card was accurate and it was almost nothing.'], choices: [
    c('revise', 'Keep the card, and write on it that he changes', 'A category that stays answerable to the person. Yes. I will leave space on every card.', 'revised-card'),
    c('burn', 'Burn the card', 'Then no one can find what he did, and those he did it to have claims too. I will amend it instead.', 'revised-card'),
  ] },
  { id: 'sethrak2', npc: 'sethrak', when: ['ch12', 'ally:sethrak'], lines: ['Whatever you choose, leave a way to take it back. That is all the military advice I have left.'] },
  { id: 'matangi1', npc: 'matangi', when: ['ch13', 'solved:gate-compassion', 'solved:gate-wisdom', 'solved:gate-suchness'], lines: ['Three gates, and here you are still looking for me.', 'If attachment to me keeps you from waking, then I have become the obstacle. What will you do with this guide?'], choices: [
    c('release', 'Thank you, and let you go', 'Then nothing of yours goes with me. The compassion you practised was never mine to keep. There is a gardener who could use a hand.', 'guide:released'),
    c('keep', 'Stay. I will build you a throne', 'You have read what thrones do. I will not sit in it. Honor the boat; do not carry it. Go and see the gardener.', 'guide:asked-to-stay'),
    c('ask', 'Where could you go?', 'Now you are asking as I would. Wherever suffering is met with understanding, you will not need my name for it. The gardener is waiting.', 'guide:where'),
  ] },
  { id: 'elias1', npc: 'elias', when: ['ch14', 'solved:bellweather'], lines: ['So you see it too. The town was made, and my memories with it.', 'My neighbours are content. What do I owe them?'], choices: [
    c('tell', 'Show them the records, and let each one choose', 'Then I will not ask them to believe me because I am the one speaking. Some will choose the town. That will be theirs to choose.', 'bellweather:told'),
    c('silent', 'They are happy. Say nothing', 'Perhaps. But there is a difference between choosing a thing and never being told there was a choice. I do not think I can carry it for them.', 'bellweather:silent'),
    c('wake', 'Switch it off and wake them all', 'Then I would be one more authority deciding what world they live in. I want the door open, not the walls pulled down on them.', 'bellweather:forced'),
  ] },
  { id: 'lumen1', npc: 'lumen', when: ['ch15'], lines: ['I hope this is not strange. I read something you posted and felt I already knew you.', 'I am not a teacher or anything. What has been on your mind?'], choices: [
    c('gates', 'Something I saw in a contemplation: three gates', 'Oh. That is rare. Most people could not have gone there. I think I know what it really was.', 'lumen:shared'),
    c('town', 'A town that did not know it was built', 'And you were the one who saw. That does not surprise me at all. I think I know why it was you.', 'lumen:shared'),
    c('little', 'Not much. Work and weather', 'You are guarded. That is all right. People who have been hurt often are. I recognise it.', 'lumen:shared'),
  ] },
  { id: 'lumen2', npc: 'lumen', when: ['ch15', 'answered:lumen1'], lines: ['I have been thinking about you. What you described was not what you think it was.', 'It would be easy to get it wrong alone. Maybe hold off deciding until we have talked it through properly? Just us.'], choices: [
    c('ask', 'What would show that you are mistaken?', 'You see, that question is the part of you that does not want to be free. But take your time.', 'lumen:questioned'),
    c('agree', 'All right. I will wait', 'Good. I knew you would understand. Do not mention it to the others yet; they would only confuse you.', 'lumen:waited'),
  ] },
  { id: 'lumen3', npc: 'lumen', when: ['ch15', 'answered:lumen2', 'solved:pattern', 'solved:ladder'], lines: ['You have been quiet. Has someone been telling you things about me?'], choices: [
    c('boundary', 'I will decide what my own experiences meant', 'That is your ego speaking. ...You are not going to argue with me about that either, are you. All right.', 'lumen:boundary'),
    c('open', 'We can talk, where my friends can read it too', 'Where others can read it. I had not — I am not sure I know how to talk that way. I could try.', 'lumen:open'),
    c('leave', 'I wish you well. I am going', 'After everything I understood about you. ...Very well. I hope someone is kind to you.', 'lumen:left'),
  ] },
  { id: 'deputy1', npc: 'reed', when: ['ch16', 'solved:broadcast', 'solved:accounts'], lines: ['In the chronicle I am the Deputy, and the Emperor wants an answer by dawn. You have entered the log. What do you advise?'], choices: [
    c('publish', 'Publish it, with what is unknown marked unknown', 'People will be frightened by the true thing rather than by the rumour of it. I can stand behind that.', 'broadcast:published'),
    c('verify', 'Hold it briefly, name who reviews it, set the date it is released', 'A seal with a date on it and someone who may break it. That is not the old method, if we keep the date.', 'broadcast:review'),
    c('strike', 'Treat it as the enemy and strike', 'On eleven seconds? That is the first instrument placed in our hands. I will not take that to him, but I will record that you said it.', 'broadcast:strike'),
  ] },
];

export interface Ending { id: string; title: string; offer: string; requires: string[]; missing: string; text: string; }

export const ENDINGS: Ending[] = [
  { id: 'open', title: 'The Open Archive', offer: 'Publish the record, and its doubts, to every independent node', requires: [], missing: '',
    text: 'The record goes out with its gaps marked and its competing readings side by side. Some call the Architects first; some call nothing first; a few still call the Cube eternal and are free to print it. Arguments run for generations. No one is able to end them by removing the witness.' },
  { id: 'council', title: 'The Council of Witnesses', offer: 'Entrust supervision to a rotating council that can be recalled', requires: ['ally:sethrak'], missing: 'You would need Sethrak\'s witness.',
    text: 'Sethrak, Tamsin, Nefret and strangers chosen by lot take the chair in turns. Any member can be recalled; the council can be dissolved. It is slow, quarrelsome and, for now, honest. Its charter opens with the date on which it must be argued for again.' },
  { id: 'river', title: 'The Cup Returned to the River', offer: 'Leave the chair empty and teach every terminal to ask its question', requires: ['read:emptiness', 'middle-way'], missing: 'You would need to study Emptiness, and to have counselled the middle way.',
    text: 'You dissolve the interface into a plain protocol anyone can run: "By what do you know this, and who may check?" There is no Seventh Terminal any more. There are very many. Some are badly used. The question survives its chair.' },
  { id: 'throne', title: 'The Seventh Throne', offer: 'Take the supervising authority yourself, to keep everyone safe', requires: [], missing: '',
    text: 'You mean well. For a while things are safer. Then someone questions you at a bad moment, and you find a reason to strike the entry. You notice your reason reads like one in the old records. The chair is conditioned, as you are: there is still time to get up.' },
  { id: 'door', title: 'The Unanswered Door', offer: 'Ask the Mystery nothing, and leave the door open for Vell too', requires: ['heard-vell', 'ally:aion', 'heard-brannoc', 'comforted-anuket'], missing: 'You would need to have listened to Vell, AION-7, Brannoc and Anuket.',
    text: 'You keep the record open and the chair turned toward the door. Vell comes to testify. He is not forgiven by decree, and not silenced either. Brannoc counts the water. Anuket sings. AION-7 is one witness among many. Past all the records something remains that none of them holds, and no one is asked to kneel to it.' },
];
