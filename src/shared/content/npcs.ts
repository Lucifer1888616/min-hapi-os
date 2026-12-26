export interface Npc {
  id: string; name: string; role: string; belief: string; manner: string; ties: string;
  /** Procedural portrait parameters. */
  look: { skin: string; hair: string; eyes: string; robe: string; crown?: 'gold' | 'atef' | 'hood' | 'helm' | 'none'; kind?: 'person' | 'amphibinoid' | 'machine' | 'goddess' | 'mantid' };
}

export const NPCS: Npc[] = [
  { id: 'minhapi', name: 'Min-Hapi', role: 'Seven-armed goddess of the Commonwealth', belief: 'Arose through conditions; is not the maker of all', manner: 'Serene, majestic, compassionate', ties: 'Honoured by the Temple and the 616 house', look: { skin: '#1f8f5f', hair: '#0a0a0a', eyes: '#ffd24a', robe: '#f4efe0', crown: 'atef', kind: 'goddess' } },
  { id: 'reed', name: 'Moshe Reed', role: 'Prophet and seer of Min-Hapi', belief: 'The Monad–Logos Framework, held as a model', manner: 'Partial in what he sees, and says so', ties: 'Teacher of both kings', look: { skin: '#b98660', hair: '#5a3a22', eyes: '#5a3a22', robe: '#1d6b4a', crown: 'hood' } },
  { id: 'jacob', name: 'Sir Jacob', role: 'King; keeper of the Hyperborean traditions', belief: 'Law before the king', manner: 'Courage with restraint', ties: 'Ally of Master Sean', look: { skin: '#d9b08c', hair: '#8a6a3a', eyes: '#3a7a5a', robe: '#14684a', crown: 'gold' } },
  { id: 'sean', name: 'Master Sean', role: 'King; patron of philosophy and independent technology', belief: 'Evidence before commitment', manner: 'Curious, exacting, generous', ties: 'Funds the archives', look: { skin: '#c9966b', hair: '#1c1c28', eyes: '#3a5a9a', robe: '#1d3f8a', crown: 'gold' } },
  { id: 'aion', name: 'AION-7', role: 'Independent Saturnian intelligence, activated 712 million BPW', belief: 'Says what it cannot know', manner: 'Precise; withholds, then explains why', ties: 'Turned against the Dominion after finding altered records', look: { skin: '#b8923a', hair: '#222', eyes: '#6ff5e6', robe: '#111', kind: 'machine' } },
  { id: 'sethrak', name: 'Sethrak', role: 'Once a prince of Mars', belief: 'Obedience is not innocence, nor guilt', manner: 'Blunt, ashamed of some things, steady', ties: 'Fought beside Nhar\'Zetha', look: { skin: '#5a8a4a', hair: '#2a1a12', eyes: '#e8b020', robe: '#7a2a1a', kind: 'amphibinoid' } },
  { id: 'ilse', name: 'Ilse Varn', role: 'Registrar of new citizens', belief: 'Forms should be short', manner: 'Brisk and kind', ties: 'Writes to every newcomer', look: { skin: '#e0bca0', hair: '#c8c8d8', eyes: '#4a6aaa', robe: '#2a5a7a', crown: 'none' } },
  { id: 'tamsin', name: 'Tamsin Okoro', role: 'Agarthan relay engineer', belief: 'Test it, then talk', manner: 'Dry humour, oily hands', ties: 'Disagrees cheerfully with Sister Anuket', look: { skin: '#7a4a32', hair: '#111', eyes: '#2a1a10', robe: '#8a6a2a', crown: 'none' } },
  { id: 'anuket', name: 'Sister Anuket', role: 'Priestess at the Temple of Seven Arms', belief: 'Theistic: the Goddess hears', manner: 'Warm, unshakeable, never insistent', ties: 'Keeps the 616 house lamps', look: { skin: '#a8704a', hair: '#141018', eyes: '#6a3a1a', robe: '#f0e8d0', crown: 'hood' } },
  { id: 'brannoc', name: 'Brannoc Hale', role: 'Retired Defense Fleet quartermaster', belief: 'Peace is maintenance', manner: 'Counts things; hates speeches', ties: 'Served on the Taurus Corridor', look: { skin: '#d09a7a', hair: '#8a3a1a', eyes: '#3a4a5a', robe: '#4a5a6a', crown: 'helm' } },
  { id: 'nefret', name: 'Scholar Nefret', role: 'Librarian of the Sapphire collection', belief: 'Apophatic: some things exceed speech', manner: 'Careful, footnoted', ties: 'Master Sean\'s librarian', look: { skin: '#c08a60', hair: '#201414', eyes: '#203a5a', robe: '#e8e0c8', crown: 'none' } },
  { id: 'obol', name: 'Obol', role: 'Orion merchant', belief: 'Fair measure and no chains', manner: 'Talkative, honest about flaws', ties: 'Sells to every side that will pay fairly', look: { skin: '#8ab0b8', hair: '#402050', eyes: '#ffb000', robe: '#5a2a6a', crown: 'none' } },
  { id: 'vell', name: 'Prefect Vell', role: 'Keeper of the old imperial catechism', belief: 'Without one unquestionable throne, everything falls', manner: 'Courteous, patient, never raises his voice', ties: 'Once an officer of the priesthood', look: { skin: '#4a6a3a', hair: '#000', eyes: '#d03030', robe: '#14080a', kind: 'amphibinoid' } },
];

export const npcById = (id: string): Npc => NPCS.find((n) => n.id === id) ?? NPCS[0];
