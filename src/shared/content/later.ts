/**
 * Chapters 14 to 16, after three books by The Logos / Moshe Reed (CC BY-SA 4.0): The Glass Vault, The Smiling Archon
 * and The Crown Beyond Earth. Every string in QUOTES is the named book's own; a test holds them to it. The puzzles,
 * messages and choices are written for the game.
 */
export const QUOTES = {
  vault1: ['Bellweather had never known a real winter.', 'No one in the town knew this.', 'And, most importantly:', 'Why did nobody ever ask?'],
  vault2: ['Because there is a difference between choosing an illusion and being deceived about one.', 'Because silence is also a choice.'],
  smiling: ['Trust often precedes influence.', 'Influence often precedes authority.', 'Authority often precedes dependence.', 'The question is whether interpretation leaves room for the other person\'s own judgment.'],
  crown: ['Jacob’s people are not alone. The ones you left beneath the ash are still alive. You have carried their oldest mistake to Mars.', 'WE HEAR YOUR CROWN.', 'Can a people escape its enemy if it carries the enemy’s methods with it?', 'The methods we inherit are also choices we may refuse.', 'We hear the ships at night. Tell the children they are not forgotten.'],
} as const;

/** Chapter 14: which of the town's records cannot be so as they stand? */
export const RECORDS: { id: string; text: string; wrong: boolean }[] = [
  { id: 'ages', text: 'One man’s certificate, school file, mother’s diary and family Bible give four different ages.', wrong: true },
  { id: 'parking', text: 'Two neighbours have argued about a parking space since spring.', wrong: false },
  { id: 'clock', text: 'The clock tower loses eleven seconds every morning and regains them every evening.', wrong: true },
  { id: 'festival', text: 'The Winter Festival is held every December.', wrong: false },
  { id: 'photos', text: 'Photographs taken decades apart show identical people.', wrong: true },
  { id: 'school', text: 'Children are taught at school how water freezes.', wrong: false },
  { id: 'grandparents', text: 'Nobody remembers a grandparent dying.', wrong: true },
  { id: 'shop', text: 'The baker shuts early on Sundays.', wrong: false },
  { id: 'centre', text: 'Every map puts the town at the exact centre of the countryside.', wrong: true },
];

/** Chapter 15: what is each message doing? "Just talk" is a real answer: not all interpretation is manipulation. */
export const STEPS = ['Trust', 'Influence', 'Authority', 'Dependence', 'Just talk'] as const;
export const MESSAGES: { text: string; step: (typeof STEPS)[number] }[] = [
  { text: '“You are the first person in a long while who really understands.”', step: 'Trust' },
  { text: '“That sounds like a hard week. Are you sleeping all right?”', step: 'Just talk' },
  { text: '“Let me tell you what your experience actually was.”', step: 'Influence' },
  { text: '“Disagreeing is only your ego. I have seen this many times.”', step: 'Authority' },
  { text: '“Don’t decide what it meant until you have talked to me.”', step: 'Dependence' },
  { text: '“Here is a book I liked. Argue with it if you want.”', step: 'Just talk' },
];

/** The Ladder of Discernment, in order. */
export const LADDER = ['Observation', 'Documentation', 'Interpretation', 'Alternative hypotheses', 'Corroboration', 'Provisional judgment', 'Revision'];

/** Chapter 16: what does the record establish? */
export const CLAIMS: { text: string; established: boolean }[] = [
  { text: 'A signal lasting eleven seconds was received.', established: true },
  { text: 'It arrived by way of a dead communications array.', established: true },
  { text: 'The voice is a survivor still living on Earth.', established: false },
  { text: 'Beneath the voice a pulse repeats: three beats, a pause, three more.', established: true },
  { text: 'It is a lure sent by the hidden enemy.', established: false },
  { text: 'Someone sealed it in order to deceive the Emperor.', established: false },
];
export const IMPRESSIONS = ['Grief', 'Fear', 'A voice giving me orders', 'Nothing I can name'];
