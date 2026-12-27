import { BOOKS } from '../../content/library';
import { type Page, type Site, h, p, q, ul, table, art, widget } from '../types';

const VOLUMES: Record<string, string[]> = { wars: ['wars1', 'wars2', 'wars3'], vishnushiva: ['vs1', 'vs2'], sapphire: ['sapphire1', 'sapphire2'], idealism: ['idealism1', 'idealism2'], atman: ['atman1', 'atman2'], antichrist: ['antichrist1', 'antichrist2', 'antichrist3', 'antichrist4'], mway: ['mway1', 'mway2'], origin: ['origin1', 'origin2'], philosophy: ['philosophy1', 'philosophy2'], openmiddle: ['openmiddle1', 'openmiddle2'], heaven: ['heaven1', 'heaven2', 'heaven3'], lurianic2v: ['lurianic1', 'lurianic2'], grace: ['grace1', 'grace2', 'grace3'], tree: ['tree1', 'tree2'], syndic: ['syndic1', 'syndic2', 'syndic3'], heavens: ['heavens1', 'heavens2'], gnostics: ['gnostics1', 'gnostics2'], suchness: ['suchness1', 'suchness2'], martia: ['martia1', 'martia2'], faith: ['faith1', 'faith2', 'faith3', 'faith4', 'faith5'], disease: ['disease1', 'disease2', 'disease3', 'disease4'], larp: ['larp1', 'larp2', 'larp3', 'larp4'], androgyne: ['androgyne1', 'androgyne2', 'androgyne3'], demiurge: ['demiurge1', 'demiurge2', 'demiurge3'], lastdeath: ['lastdeath1', 'lastdeath2', 'lastdeath3', 'lastdeath4'], light: ['light1', 'light2'], kali: ['kali1', 'kali2'], bridal: ['bridal1', 'bridal2', 'bridal3', 'bridal4'], others: ['others1', 'others2'], angels: ['angels1', 'angels2'], eternal: ['eternal1', 'eternal2'], nazarene: ['nazarene1', 'nazarene2'], vault: ['vault1', 'vault2'] };
const fullText = (id: string) => { const ids = VOLUMES[id] ?? [id]; return ids.map((v, i) => widget('read', `${v}:${ids.length > 1 ? `Read volume ${i + 1} in full` : 'Read the book in full'}`)); };

const bookPages: Record<string, Page> = Object.fromEntries(BOOKS.map((b) => [b.id, { title: b.title, blocks: [
  h(b.title), p(b.about), ...fullText(b.id), q(b.quote, 'from the book'), h('Ideas to carry'), ul(...b.ideas), h('A question to keep'), widget('reflect', b.id),
  p('By The Logos / Moshe Reed · CC BY-SA 4.0 · [Back to the shelf](logos://library)'),
] } satisfies Page]));

export const library: Site = {
  host: 'library', name: 'The Reed Library', motto: 'A map, not a prison.', skin: 'library', icon: '📚',
  pages: {
    '': { title: 'The Shelf', blocks: [
      h('The shelf'), p('Every book can be read in full in the Commonwealth Library. These pages are summaries of the books that the Commonwealth’s philosophy draws on. Read, question, and write your own answer. Where a book compares real religious traditions, the comparison is the author’s and not those traditions’ doctrine. The political manifestos argue the author’s own positions; the Commonwealth requires no one to hold them.'),
      ul(...BOOKS.map((b) => `[${b.title}](logos://library/${b.id})`)),
    ] },
    ...bookPages,
  },
};

export const commons: Site = {
  host: 'commons', name: 'The Commons of the Logos', motto: 'Let the work travel.', skin: 'market', icon: '🌱',
  pages: {
    '': { title: 'The Commons', blocks: [
      h('A shared inheritance'), p('After the war the Commons of the Logos expanded across the free worlds. A work carries its maker’s choices and enters a world that no one made alone.'),
      p('Here you may set down something for others. Keep credit honest, and respect people’s privacy and consent.'), widget('guestbook', 'commons'),
      ul('[How a commons is kept](logos://commons/keeping)', '[Against enclosure](logos://commons/enclosure)', '[The argument about copyright](logos://library/commons)'),
    ] },
    keeping: { title: 'Keeping it', blocks: [h('How a commons is kept'), ul('Keep culture accessible.', 'Credit contributions clearly.', 'Support creators through many channels.', 'Share the gains from automation.', 'Prevent platform capture.', 'Use AI transparently, and check before release.', 'Respect people and communities.')] },
    enclosure: { title: 'Against enclosure', blocks: [h('Provisioning beyond enclosure'), p('Cooperatives, shared workshops, libraries and care networks show how people can meet needs together. None is automatically just.'), table(['Ask of any arrangement'], ['Who has access?'], ['Who decides?'], ['Who does the necessary work?'], ['Who benefits, and who bears the cost?'])] },
  },
};

export const wars: Site = {
  host: 'wars', name: 'War Records of the Seven Stars', motto: 'Fought in phases; remembered without idols.', skin: 'stars', icon: '🛡',
  pages: {
    '': { title: 'Overview', blocks: [
      art('mars', 'The Red Desert, before Olympus Mons'),
      h('The Great Pleiadian–Martian War'), p('A succession of campaigns rather than one battle. Exact durations are not uniformly recorded.'),
      ul('[How it began](logos://wars/prelude)', '[First phase: the offensive](logos://wars/offensive)', '[Second phase: Orion](logos://wars/orion)', '[Third phase: the Mantid investigations](logos://wars/mantid)', '[Fourth phase: the Saturnian revolt](logos://wars/saturnian)', '[The fall of Samael](logos://wars/fall)', '[After](logos://wars/after)', '[Peoples of the war](logos://wars/peoples)'),
    ] },
    prelude: { title: 'How it began', blocks: [h('The immediate prewar events'), table(['When', 'Event'], ['Three days before', 'The Black Cube receives the transmission from E-Null-Seventeen and speaks the forbidden designation Yaldara'], ['Two days before', 'A Commonwealth survey expedition disappears near Aravel'], ['Last days of peace', 'The destroyed colony is investigated; confrontation in the Elysion Nebula'], ['Year Zero', 'War declared after the Imperial ultimatum']), p('Behind it: conquest, compulsory tribute, unregulated experiments on the living and the suppression of independent research.')] },
    offensive: { title: 'The offensive', blocks: [h('First phase'), ul('Battle of the Taurus Corridor', 'Mobilisation of the Radiant Armada', 'Siege of the Crystal Moon', 'Battle of the Asteroid Labyrinth', 'Confrontation with Varkhul’s dreadnought', 'Fall of Outpost Elysion', 'Defence and liberation of Nereus')] },
    orion: { title: 'Orion', blocks: [h('Second phase'), p('The crew of the Broken Star joined the expedition.'), ul('The City of a Thousand Species investigated', 'Merchant guild cooperation with the Empire exposed', 'Prisoners freed on Vhalos', 'Records of the Far Meridian expedition recovered', 'Nhar’Vel defects', 'Routes toward the Sunless World found')] },
    mantid: { title: 'Mantid investigations', blocks: [h('Third phase'), p('On the Sunless World the expedition met the Pale Architect. Xyrrh’Ka then betrayed it into restricted experiential environments. The companions restored independent supervisory relationships and escaped.')] },
    saturnian: { title: 'Saturnian revolt', blocks: [h('Fourth phase'), p('In the Saturnian Dominion the expedition met AION-7. The archives showed the computational origins of Samael and the suppression of the [Seventh Computational Throne](logos://archives/discontinuity).')] },
    fall: { title: 'The fall of Samael', blocks: [h('The final sequence'), ul('The Red Desert Offensive opens the approaches to Olympus Mons', 'The allies enter the Grand Obsidian Sanctuary', 'The Six Imperial Guardians are defeated or deactivated', 'The priesthood surrenders', 'Aelion, Seraya, Nhar’Zetha, AION-7 and Vex-19 enter the Demiurgic Engine', 'The restored Seventh Interface separates maintenance from administrative authority', 'The Black Cube shatters')] },
    after: { title: 'After', blocks: [h('The Impermanent Commonwealth'), p('Mars formed a decentralised federation. A New Covenant of the Seven Stars recognised conditional authority and independent oversight, and rejected another universal empire. Some alliances later dissolved.'), q('You have destroyed the throne. You have not discovered the kingdom.', 'heard at the Seventh Structure, 473 APW')] },
    peoples: { title: 'Peoples', blocks: [h('Peoples of the records'), ul('Pleiadian humanoids', 'Amphibinoid reptilians, including the aquatic subspecies and royal castes', 'Mantid Architects', 'Orion humanoids', 'Saturnian machine intelligences', 'Artificial biological vessels', 'Terran humanity', 'Hybrids, higher-dimensional entities and civilisations still unknown'), p('A people is not an empire, and no name on this list tells what one member will do.')] },
  },
};
