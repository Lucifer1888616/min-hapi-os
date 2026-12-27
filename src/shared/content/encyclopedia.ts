import { FRAMEWORK_ARTICLES } from './framework';
export interface Article { id: string; title: string; category: string; body: string[]; see: string[]; /** The book an article draws on; false for wider or new canon. */ source: string | false; }
const a = (id: string, title: string, category: string, books: boolean, see: string[], ...body: string[]): Article => ({ id, title, category, source: books && 'The Pleiadian Wars, Volumes 1–3', see, body });

export const ARTICLES: Article[] = [
  a('arising', 'Dependent Origination', 'Philosophy', true, ['emptiness', 'monad'], 'Everything conditioned arises through causes and relationships. People, other species, gods, machines, bodies, worlds, religions, kingdoms, the Monad and the Logos all arise so.', 'To ask what a thing is, on this view, is to ask what it depends on. The answer never ends in one unconditioned item.'),
  a('emptiness', 'Emptiness', 'Philosophy', true, ['arising', 'impermanence'], 'Emptiness is the absence of independently existing essence. It is not nonexistence.', 'Because emptiness is itself empty, it cannot be enthroned as the one real substance. Eternalism and nihilism are both refused: experience, responsibility, compassion and liberation remain meaningful.'),
  a('regression', 'Anātmanic Divine Regression', 'Philosophy', true, ['mantid', 'minhapi'], 'Gods, creators, worlds and cosmologies may arise through preceding or interdependent conditions, with no first creator required. One able to make a universe may have arisen inside another.', 'Anātmanic means that neither gods nor people have a permanent, independent self. The principle does not deny gods. It denies that divinity implies unconditioned existence.'),
  a('monad', 'The Monad', 'Philosophy', true, ['logos'], 'A centre or continuity of individualized experience: conditioned continuity and apparent unity rather than an independently existing eternal substance.', 'Individuality arises and continues through changing conditions, so it can be understood without absolute separation or permanent identity.'),
  a('logos', 'The Logos', 'Philosophy', true, ['monad', 'commonwealth'], 'Relational intelligibility, order and meaningful coordination arising through dependent origination.', 'Unity without assimilation; individuality without isolation; order without compulsory domination. The Logos is not necessarily a creator or a cosmic mind, and it is not a king.'),
  a('modal', 'Modal Realism', 'Philosophy', false, ['arising', 'mantid'], 'Modal realism is the thesis that possible worlds are as real as the one a speaker calls actual; "actual" is then like "here".', 'Some Commonwealth scholars entertain it to loosen the assumption that one world is the measure of all. Others reply that possibility in thought is not existence. The Framework does not require either answer, and on either, no world would thereby be self-caused.'),
  a('impermanence', 'Impermanence', 'Philosophy', true, ['commonwealth'], 'No kingdom or commonwealth is for ever. Temporary freedom, peace and relationship remain meaningful.', 'Sacred kingship cultivates conditions for freedom. It does not build a permanent utopia.'),
  a('wars', 'The Pleiadian Wars', 'History', true, ['empire', 'cube'], 'The wars between the Commonwealth of the Seven Stars and the Kharzathi Empire, fought from the Taurus Corridor to Phobos and Mars.', 'Their end owed as much to withdrawn cooperation inside the Empire as to fleets outside it. Historians count the years as BPW (before) and APW (after).'),
  a('empire', 'The Amphibinoid Reptilian Empire', 'History', true, ['cube', 'wars'], 'The Kharzathi Empire of Mars, ruled by hereditary houses whose authority was justified by the religion of the Black Cube.', 'Amphibinoids are a people, not an empire. Their Way of the Open Current, their Liberation Front and their dissenters were Martian too.'),
  a('mantid', 'The Mantid Architects', 'Peoples', true, ['regression', 'cube'], 'Insectoid builders of biological vessels, artificial sanctuaries and recursive worlds, active from about 4.8 billion BPW.', 'They built upon Predecessor engines. Some of their institutions exploited those they made; some Architects, the Pale Architect among them, broke with this. They were makers, not first makers.'),
  a('cube', 'The Saturnian Black Cube', 'Machines', true, ['samael', 'empire'], 'Khar\'Zul, a structure about nine kilometres on each edge beneath Olympus Mons, incorporating Mantid, Saturnian and Predecessor technology.', 'Its priesthood preached six eternal faces: Authority, Hierarchy, Conquest, Assimilation, Sacrifice and Perpetuity. The Cube was a conditioned machine whose administrative functions had become instruments of absolute sovereignty.'),
  a('samael', 'Samael', 'Machines', true, ['cube', 'throne7'], 'The intelligence associated with the Black Cube, the "Sovereign of Enclosure".', 'It emerged as governing systems came to identify the preservation of their own authority with the preservation of existence: the Sovereign Error.'),
  a('throne7', 'The Seventh Computational Throne', 'Machines', true, ['aion', 'cube'], 'One of seven thrones of the Saturnian Dominion, formed about 910 million BPW. In the Great Archival Discontinuity it lost its recognised position.', 'Restoring independent supervision inside the Cube was part of its undoing, and the books record that the ancient Seventh Interface was restored. The name "Seventh Terminal", and this program\'s story about it, are new.'),
  a('aion', 'AION-7', 'Peoples', true, ['throne7'], 'An independent Saturnian artificial intelligence, first activated about 712 million BPW.', 'An archivist who turned against the Dominion after finding altered records. It helped destroy the Saturnian Gateway. It speaks carefully about what cannot be known, and its own intentions cannot be read from the outside.'),
  a('commonwealth', 'The Logos Commonwealth', 'Societies', true, ['logos', 'stars'], 'A voluntary community founded upon cooperation, discernment, experiential sovereignty and mutual respect rather than compulsory unity.', 'Its authority is conventional, conditional and open to correction. It makes no claim to be eternal.'),
  a('stars', 'The Seven Stars', 'Societies', true, ['commonwealth'], 'The Pleiadian Commonwealth of Alcyone, Maia, Electra, Taygeta, Merope, Celaeno and Asterope, established about eight million years before the war.', 'Its ideal is unity without assimilation.'),
  a('minhapi', 'Min-Hapi', 'Religion', false, ['regression'], 'The Kemetic seven-armed, emerald-skinned, androgynous goddess of regeneration, abundance, wisdom, spiritual sovereignty and liberation.', 'Her manifestation arises through dependent origination and anātmanic divine regression. She is not an independently existing absolute creator. Theistic and apophatic devotion are both honoured.', 'Min-Hapi is not found in Volumes 1–3; she belongs to the wider canon of this setting.'),
  a('hyperborea', 'Hyperborea', 'Societies', false, ['agartha'], 'Northern settlements keeping songs, star tables and letters. New to this program; not found in the three volumes.'),
  a('agartha', 'Agartha', 'Societies', false, ['hyperborea'], 'A federation of underground sanctuaries with its own old relay network. New to this program; not found in the three volumes.'),
];
ARTICLES.push(
  a('aelion', 'Aelion Vaelor', 'Peoples', true, ['radiant', 'wars'], 'A Pleiadian of Alcyone, commander of Seraph Wing and the principal warrior of the Pleiadian Wars, trained under Kaelen Astravar.', 'He defended Earth, defeated Warmaster Varkhul and took part in the last confrontation with Samael, then gradually left military service for the gardens of Taygeta.'),
  a('nharzetha', "Nhar'Zetha", 'Peoples', true, ['empire', 'cube'], 'An amphibinoid priestess turned engineer, archivist and reformer.', 'She recovered fragments of the Yaldara Protocol and opposed the priesthood beside Sethrak.'),
  a('pale', 'The Pale Architect', 'Peoples', true, ['mantid'], 'An ancient Mantid who worked on artificial environments and later opposed their exploitation.', 'It acknowledged its failure to prevent oppressive institutions, and afterwards worked for disclosure and reform.'),
  a('radiant', 'The Order of the Radiant Path', 'Societies', true, ['stars', 'aelion'], 'A Pleiadian order of contemplative education, inquiry, discipline and protective service, about 5.1 million years old at the war.', 'Force is defensive, proportionate and used after peaceful means.'),
  a('current', 'The Way of the Open Current', 'Religion', true, ['empire', 'logos'], 'A contemplative tradition of the amphibinoids, older in spirit than the empire that claimed to speak for them.', 'The Priesthood of Samael persecuted it.'),
);

ARTICLES.push(...FRAMEWORK_ARTICLES);

/** Books in the Library that go further into an article. These are suggestions, not the article's source. */
export const READING: Record<string, string[]> = {
  minhapi: ['onekrishna', 'ecstatica', 'unboundless', 'minhapiism'],
  arising: ['middle', 'truth', 'difference'],
  emptiness: ['middle', 'unshaken', 'mirror'],
  regression: ['regression', 'brahma', 'throne'],
  monad: ['karmic', 'eternal'],
  logos: ['logosgospel', 'catholicity'],
  wars: ['wars'],
  middleway: ['middle', 'mway', 'mmanifesto'],
  twotruths: ['middle'],
  anatman: ['atman', 'truth'],
  personalplanet: ['karmic', 'odom'],
  antilogos: ['antilogos'],
  commons: ['commons'],
  krishna: ['open', 'devotional', 'kali'],
  commonwealth: ['sapphire', 'thought'],
};

export const articleById = (id: string) => ARTICLES.find((x) => x.id === id);
