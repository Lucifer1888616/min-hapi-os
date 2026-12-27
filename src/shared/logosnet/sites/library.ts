import { BOOKS, type Book } from '../../content/library';
import { SHELVES, shelfOf, volumesOf } from '../../content/shelves';
import { type Page, type Site, h, p, q, ul, table, art, widget } from '../types';

const fullText = (id: string) => { const ids = volumesOf(id); return ids.map((v, i) => widget('read', `${v}:${ids.length > 1 ? `Read volume ${i + 1} in full` : 'Read the book in full'}`)); };

const byTitle = [...BOOKS].sort((a, b) => a.title.localeCompare(b.title));
const entry = (b: Book) => `[${b.title}](logos://library/${b.id})`;

const bookPages: Record<string, Page> = Object.fromEntries(BOOKS.map((b) => { const shelf = shelfOf(b.id)!; return [b.id, { title: b.title, unlisted: true, blocks: [
  h(b.title), p(b.about), ...fullText(b.id), q(b.quote, 'from the book'), h('Ideas to carry'), ul(...b.ideas), h('A question to keep'), widget('reflect', b.id),
  p(`By The Logos / Moshe Reed · CC BY-SA 4.0 · Shelf: [${shelf.name}](logos://library/shelf-${shelf.id}) · [All shelves](logos://library)`),
] } satisfies Page]; }));

const shelfPages: Record<string, Page> = Object.fromEntries(SHELVES.map((s) => [`shelf-${s.id}`, { title: s.name, blocks: [
  h(s.name), p(s.blurb),
  table(['Book', 'About'], ...byTitle.filter((b) => s.books.includes(b.id)).map((b) => [entry(b), b.about.split(/(?<=[.?!])\s/)[0]])),
  p('[All shelves](logos://library) · [All titles A–Z](logos://library/titles)'),
] } satisfies Page]));

export const library: Site = {
  host: 'library', name: 'The Reed Library', motto: 'A map, not a prison.', skin: 'library', icon: '📚',
  pages: {
    '': { title: 'The Shelves', blocks: [
      h('The shelves'), p('Every book can be read in full in the Commonwealth Library. These pages are summaries. Read, question, and write your own answer. Where a book compares real religious traditions, the comparison is the author’s and not those traditions’ doctrine.'),
      table(['Shelf', 'What is on it', 'Books'], ...SHELVES.map((s) => [`[${s.name}](logos://library/shelf-${s.id})`, s.blurb, String(s.books.length)])),
      p('[All titles A–Z](logos://library/titles)'),
    ] },
    titles: { title: 'All titles A–Z', blocks: [h('All titles A–Z'), ul(...byTitle.map(entry)), p('[All shelves](logos://library)')] },
    ...shelfPages,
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
