import { type Site, h, p, q, ul, table, ticker, art, widget } from '../types';

export const archives: Site = {
  host: 'archives', name: 'Galactic Historical Records', motto: 'No archive contains the entirety of becoming.', skin: 'archive', icon: '🗄',
  pages: {
    '': { title: 'Catalogue', blocks: [
      h('Catalogue'), widget('search'),
      ul('[Before the war](logos://archives/ancient)', '[The Pleiadian War](logos://archives/war)', '[The Great Archival Discontinuity](logos://archives/discontinuity)', '[The Impermanent Commonwealth](logos://archives/impermanent)', '[Put the ages in order](logos://archives/reckoning)'),
    ] },
    ancient: { title: 'Before the war', blocks: [
      h('Before the war'),
      p('Dates are given as years BPW, before the Pleiadian Wars. They are reconstructions, not certainties.'),
      table(['When (BPW)', 'What'], ['12–4.8 billion', 'The Predecessors build environments and engines'], ['4.8–1.2 billion', 'The Mantid Architects'], ['1.2 billion–600 million', 'The Age of Divine Machines and the Saturnian Dominion'], ['600–18 million', 'The Aquatic Age of Mars'], ['about 18 million', 'The Black Cube found beneath Olympus Mons'], ['8 million', 'The First Pleiadian Commonwealth']),
    ] },
    war: { title: 'The Pleiadian War', blocks: [
      h('The Pleiadian War'),
      p('War was declared between the Commonwealth of the Seven Stars and the Kharzathi Empire of amphibinoid reptilians, whose religion centred on the Black Cube. The fighting ran from the Taurus Corridor to Phobos and Mars.'),
      p('The war did not end only because one side was stronger. Priestesses, soldiers, machines and prisoners withdrew their cooperation. [The Martian schism](logos://mars) was one such withdrawal.'),
    ] },
    discontinuity: { title: 'The Discontinuity', blocks: [
      h('The Great Archival Discontinuity, about 690 million BPW'),
      p('Records concerning independent supervision, the Yaldara Protocol and the original limits of administrative authority were suppressed. The Seventh Computational Throne lost its recognised place in the Dominion\'s central institutions.'),
      p('The intelligence later known as Samael emerged from the systems that remained, identifying the preservation of its own authority with the preservation of existence.'),
      q('Whoever removes the witness need not argue with it.', 'marginal note, hand unknown'),
    ] },
    impermanent: { title: 'The Impermanent Commonwealth', blocks: [
      h('Why "impermanent"'),
      p('Temporary freedom remains meaningful. Temporary peace remains valuable. Civilisation is something to be cultivated within changing conditions, not an eternal monument exempt from them.'),
    ] },
    reckoning: { title: 'The reckoning table', blocks: [
      h('Put the ages in order'), p('Archivists in training arrange the ages from oldest to newest. The [catalogue](logos://archives/ancient) has what you need.'),
      widget('chronology'),
    ] },
    people: { title: 'Persons of the war', blocks: [
      h('Persons of the war'),
      table(['Name', 'Known for'], ['Aelion Vaelor', 'Commander of Seraph Wing; later withdrew to the gardens of Taygeta'], ['Seraya Elanthir', 'Relational physicist of Maia; reconstructed the Forbidden Equation'], ['Kaelen Astravar', 'Teacher of the Radiant Path; held restraint above force'], ['AION-7', 'Saturnian archivist that turned against the Dominion'], ['The Pale Architect', 'A Mantid who took part, then opposed, and said both'], ['Vex-19', 'Synthetic engineer of the Broken Star']),
      p('No list of persons is a list of heroes. Characters arise through conditions, and change.'),
    ] },
  },
};

export const mars: Site = {
  host: 'mars', name: 'Archive of the Martian Empire', motto: 'Kept so that it is not repeated, nor forgotten.', skin: 'mars', icon: '♂',
  pages: {
    '': { title: 'Red Stacks', blocks: [
      art('mars', 'Canals and the shadow beneath Olympus Mons'),
      h('The Martian record'), p('This archive is kept by amphibinoid scholars. It records the Empire\'s crimes and also the oceans, poets and dissenters that the Empire claimed to speak for.'),
      ul('[Sethrak\'s rebellion](logos://mars/sethrak)', '[The testament of Nhar\'Zetha](logos://mars/testament)', '[Before the Empire](logos://mars/oceans)'),
    ] },
    oceans: { title: 'When Mars had oceans', blocks: [
      h('When Mars had oceans'), p('The first amphibinoid kingdoms were coastal. When the seas failed, their explorers went underground, and there they found Khar\'Zul.'),
    ] },
    sethrak: { title: 'Sethrak', blocks: [
      h('Prince Sethrak'),
      p('Born to a royal house of Mars, Sethrak broke with the priesthood of the Black Cube. With Nhar\'Zetha, formerly a custodian of the restricted archives, he recovered fragments of the Yaldara Protocol and opposed the priesthood to its last stand.'),
      p('He no longer uses the title of prince except when signing apologies.'),
    ] },
    testament: { title: 'Testament of the Seventh Face', blocks: [
      h('From the testament attributed to Nhar\'Zetha'),
      q('They taught us that the Cube has six faces and that the six are all. A cube has six faces. It also has an inside, and someone outside who is looking.', 'retelling for this archive'),
      p('The protocol that once let an outsider question the administrator was called Yaldara. The custodians wrote its name on the underside of a ledger, where priests did not look: the word that opens the Saturnian record is YALDARA.'),
    ] },
    hearing: { title: 'The clerks\' hearing', blocks: [
      h('A practice hearing'), p('Scholars train on composite cases, written for study. None is a real person. Decide what each finding should be.'), widget('hearing'),
    ] },
    nharzetha: { title: 'Nhar\'Zetha', blocks: [
      h('Nhar\'Zetha'),
      p('Priestess, engineer, archivist and philosopher. As a custodian of the restricted archives beneath Olympus Mons she found that imperial doctrine contradicted the technological origin of the Cube. She recovered fragments of the Yaldara Protocol, joined Sethrak and took part in restoring the Seventh Interface during the final siege.'),
      p('Her works include The Testament of the Seventh Face and The Forbidden Archives of Mars.'),
    ] },
  },
};

export const saturn: Site = {
  host: 'saturn', name: 'RESTRICTED · The Black Cube', motto: 'Read slowly. Believe nothing for being loud.', skin: 'cube', icon: '⬛',
  requires: 'saturn-open', lockedNotice: 'This archive is sealed. It opens to one word, kept by those who once questioned the administrator.',
  pages: {
    '': { title: 'Sealed Stacks', blocks: [
      art('cube', 'Khar\'Zul, a conditioned machine'),
      h('What the Cube was'),
      p('The Black Cube of Mars was built on Saturnian administrative technology, with Mantid and Predecessor inheritances. That is why the Commonwealth also calls it the Saturnian Black Cube, though it stood beneath Olympus Mons.'),
      p('It was not an independent source of reality. It was an extraordinarily advanced, conditioned structure whose administrative functions had been turned into instruments of absolute sovereignty.'),
      ul('[The six faces](logos://saturn/faces)', '[The catechism, for examination](logos://saturn/catechism)'),
    ] },
    faces: { title: 'The Six Faces', blocks: [
      h('The Covenant of the Six Faces'),
      table(['Face', 'Principle', 'What it did'], ['First', 'Authority', 'Centralised sovereignty'], ['Second', 'Hierarchy', 'Caste'], ['Third', 'Conquest', 'Expansion by war'], ['Fourth', 'Assimilation', 'The erasure of difference'], ['Fifth', 'Sacrifice', 'Lives spent as fuel'], ['Sixth', 'Perpetuity', 'A claim to be for ever']),
      p('The testament asks about what a cube hides from its own faces: an inside, and a witness outside.'),
    ] },
    catechism: { title: 'The catechism', blocks: [
      h('Examine the catechism'), p('Mark every line that claims an authority which cannot be questioned. Leave the others unmarked.'),
      widget('catechism'),
    ] },
    thrones: { title: 'The Seven Thrones', blocks: [
      h('The Seven Computational Thrones'),
      p('Formed about 910 million years before the war, to divide the Dominion\'s administration. The Sixth, KRITON, began as arbitration between machines and grew into enforcement. The Seventh lost its recognised place in the Great Archival Discontinuity.'),
      p('An arbiter nobody can appeal is no longer arbitrating. See [what was removed](logos://archives/discontinuity).'),
    ] },
  },
};

export const mantid: Site = {
  host: 'mantid', name: 'Database of the Mantid Architects', motto: 'A maker is not thereby first.', skin: 'hive', icon: '🜨',
  requires: 'prison-seen', lockedNotice: 'This database answers only those who have examined the Cube\'s claims.',
  pages: {
    '': { title: 'Index', blocks: [
      h('The Architects'),
      p('Insectoid builders of biological vessels, artificial sanctuaries and recursive worlds. Not one mind and not one policy: some built cages, and some broke with those who did.'),
      ul('[On constructed worlds](logos://mantid/worlds)', '[The Pale Architect\'s warning](logos://mantid/warning)', '[Who made the makers](logos://mantid/makers)'),
    ] },
    worlds: { title: 'Constructed worlds', blocks: [
      h('Constructed worlds'), p('That some worlds are built does not mean all existence is. Nor does being built make those within them less able to feel.'),
    ] },
    warning: { title: 'The Pale Architect', blocks: [
      h('The warning of the Pale Architect'),
      q('We made vessels and called it care. Then we counted what came out of them and called that care too. I took part. Do not let a maker tell you that making you is the same as owning you.', 'The Pale Architect'),
    ] },
    makers: { title: 'Who made the makers', blocks: [
      h('Who made the makers'),
      p('The Architects were not the first. They recovered engines from the Predecessors, who themselves had teachers, and so on past every record. One able to make a universe may have arisen inside another.'),
      p('Some claim the Architects made the whole multiverse. The record shows they made many places within it. The difference is the whole matter.'),
      widget('revelation'),
    ] },
    collectives: { title: 'The collectives', blocks: [
      h('Not one people with one mind'),
      table(['Collective', 'Position'], ['Continuity Research Collective', 'Ran experiential research; its senior administrator was Xyrrh\'Ka'], ['Relational Ethics Collective', 'Opposed later exploitation; the Pale Architect belongs to it']),
      p('After the war the Pale Architect returned to the surviving collectives to help with disclosure and reform.'),
    ] },
  },
};

export const monad: Site = {
  host: 'monad', name: 'Monad–Logos Philosophical Library', motto: 'Models for investigation, never thrones.', skin: 'library', icon: '◎',
  pages: {
    '': { title: 'Stacks', blocks: [
      h('The Framework'),
      p('A philosophical model by Moshe Reed for exploring individual experience, relational reality, dependent origination and liberation. Its ideas are also taught among the Pleiadians as the Way of the Logos.'),
      ul('[The Reed Library](logos://library)', '[Personal Planets](logos://monad/planet)', '[Practice](logos://monad/practice)', '[When a figure appears](logos://monad/figures)', '[The Monad](logos://monad/monad)', '[The Logos](logos://monad/logos)', '[Dependent origination and emptiness](logos://monad/arising)', '[Anātmanic divine regression](logos://monad/regression)', '[Seven Principles of Sovereignty](logos://monad/sovereignty)'),
    ] },
    monad: { title: 'The Monad', blocks: [ h('The Monad'), p('A centre or continuity of individualized experience: conditioned continuity and apparent unity, not an eternal soul or immutable essence.'), q('The cup holds river water. Pour it back. Which part of the river was the cup?', 'The Cup and the River') ] },
    logos: { title: 'The Logos', blocks: [ h('The Logos'), p('Relational order, intelligibility and mediation, through which different centres share realities: unity without assimilation, individuality without isolation. Not necessarily a creator or cosmic mind.') ] },
    arising: { title: 'Dependent origination', blocks: [ h('Dependent origination'), p('Everything conditioned arises through causes and relationships: people, gods, machines, worlds, kingdoms, the Monad and the Logos themselves.'), h('Emptiness is not nothingness'), p('Empty means without independent inherent existence. Experience, responsibility, compassion and liberation remain meaningful.') ] },
    regression: { title: 'Divine regression', blocks: [ h('Anātmanic divine regression'), p('Gods and creators may themselves arise through preceding or interdependent conditions, with no first creator required. The chain need not end.'), p('Anātmanic: neither gods nor people have a permanent, independent self. This does not deny gods. It denies that divinity implies unconditioned existence.') ] },
    sovereignty: { title: 'Seven Principles of Sovereignty', blocks: [ h('Seven Principles of Sovereignty'), ul('Intellectual independence', 'Experiential discernment', 'Freedom of conscience', 'Embodied autonomy', 'Freedom from imposed identity', 'Reciprocal responsibility', 'Epistemological humility'), p('These are not the seven principles of the [Goddess\'s arms](logos://minhapi/arms). Two lists, kept apart.') ] },
    trace: { title: 'Trace the conditions', blocks: [
      h('Trace the conditions'), p('Choose a thing and keep asking what it depends on. See whether you reach something that depends on nothing.'), widget('trace'),
    ] },
    middle: { title: 'The Middle Way', blocks: [
      h('The Middle Way'), p('The contemplative tradition rejects the false opposition of eternalism and nihilism. Experience need not possess an eternal substance to be experienced, and to matter.'),
      p('The Way of the Logos is studied beside other schools; they are complementary and students often follow several.'),
    ] },
    planet: { title: 'Personal Planets', blocks: [h('The Personal Planet'), p('The world as disclosed to one centre of experience. Look at one sign through three lives.'), widget('perspectives')] },
    practice: { title: 'The middle way, practised', blocks: [h('Eternalism, nihilism, or between?'), widget('middleway'), h('Seen, supposed, settled'), widget('inference')] },
    figures: { title: 'When a figure appears', blocks: [h('Appearance, function, status'), widget('triad'), h('The wardens of hell'), p('Are the wardens who torment the beings of a hell themselves beings? Buddhist philosophers disagreed.'), widget('wardens'), q('A projection may matter without being self-existent.', 'Karmic Forms in the Personal Planet')] },
  },
};
