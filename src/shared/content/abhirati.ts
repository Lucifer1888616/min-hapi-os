/**
 * Chapter 13: the Three Gates of Abhirati, after The Sūtra of Compassion Unboundless by The Logos / Moshe Reed
 * (CC BY-SA 4.0). Every string in SUTRA is the book's own; a test holds them to it. The rest is written for the game.
 */
export const SUTRA = {
  assembly: ['The light you behold does not arise from Abhirati.', 'Rather, it arises from the cry of suffering.'],
  friends: ['Compassion toward friends means remaining present when suffering appears.', 'Many wish to fix suffering.', 'Few are willing simply to accompany it.'],
  enemies: ['Compassion sees clearly.', 'Compassion refuses hatred.', 'Compassion recognizes harm and responds wisely.'],
  oneself: ['But cruelty toward oneself is still cruelty.'],
  flame: ['Yet no fixed essence passes unchanged from moment to moment.'],
  mirror: ['Experience arises within it.', 'Experience does not wound it.'],
  boat: ['Honor the boat.', 'Do not carry it forever.'],
  together: ['Compassion without wisdom becomes exhaustion.', 'Wisdom without compassion becomes isolation.', 'Suchness without either becomes indifference.'],
  verse: ['The First Great Gate is Compassion.', 'It opens not through sentiment alone,', 'The Second Great Gate is Wisdom.', 'It opens when certainty loosens,', 'The Third Great Gate is Imperturbable Suchness.', 'are met without losing the heart of compassion.', 'Whoever walks through one gate sincerely', 'draws near to the others.'],
  garden: ['Would you help me plant?', 'He trusted the unseen work.'],
} as const;

export interface Situation { id: string; who: string; scene: string; choices: { label: string; opens: boolean; answer: string }[]; }

/** The First Gate: a friend, an enemy and oneself. A choice that does not open it teaches, and may be taken again. */
export const SITUATIONS: Situation[] = [
  { id: 'friend', who: 'A friend', scene: 'A friend sits down beside you. Something has gone badly wrong and nothing you know will mend it. They have started to talk.', choices: [
    { label: 'Lay out three things they should do', opens: false, answer: 'Good plans, and the trouble is unchanged. What was missing?' },
    { label: 'Stay, and listen', opens: true, answer: 'You have no solution and you have not left. That was what could be given.' },
    { label: 'Come back when it is easier', opens: false, answer: 'That is company for fair weather.' },
  ] },
  { id: 'enemy', who: 'Someone who harmed you', scene: 'Someone who did you real harm asks to be let back in, and will not say what they did.', choices: [
    { label: 'Say it did not matter', opens: false, answer: 'It did. Compassion does not ask you to deny the wound.' },
    { label: 'Hold the boundary, without wishing them ill', opens: true, answer: 'The door stays shut for now, and there is no curse on it.' },
    { label: 'Make them suffer as you did', opens: false, answer: 'Another arrow, and now there are two wounds.' },
  ] },
  { id: 'oneself', who: 'Yourself', scene: 'You remember a mistake that nobody else still remembers.', choices: [
    { label: 'Go over it again; that is only honesty', opens: false, answer: 'Would you speak so to a stranger?' },
    { label: 'Decide it never happened', opens: false, answer: 'Then it cannot teach you anything.' },
    { label: 'Take what it teaches, and set down the rest', opens: true, answer: 'You would have said as much to a friend. You may say it to yourself.' },
  ] },
];

/** The Second Gate: look for a permanent owner among what changes. */
export const LAMPS: { look: string; found: string }[] = [
  { look: 'The body', found: 'It grows, tires and ages. No single body stays unchanged.' },
  { look: 'The feelings', found: 'Each arrives, lingers and departs.' },
  { look: 'The thoughts', found: 'You reach for one and it has already gone.' },
  { look: 'The memories', found: 'They fade, and are told differently each time.' },
  { look: 'The labels', found: 'Child, student, believer, skeptic. None stayed.' },
];
export const FLAMES: { label: string; opens: boolean; answer: string }[] = [
  { label: 'One unchanging flame travels from lamp to lamp', opens: false, answer: 'Watch the first lamp. It is still burning where it was.' },
  { label: 'The second lamp has nothing to do with the first', opens: false, answer: 'Without the first it would not have been lit.' },
  { label: 'Neither: causes carry on, and no fixed thing is carried across', opens: true, answer: 'Lit from another, answerable for its own light.' },
];

/** The Third Gate: six arrivals at the mirror. */
export const ARRIVALS = ['Praise', 'Blame', 'Gain', 'Loss', 'Joy', 'Sorrow'];

export const SEEDS = ['Compassion', 'Wisdom', 'Imperturbable Suchness'];
