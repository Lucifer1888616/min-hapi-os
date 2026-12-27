import { type Site, h, p, q, ul, table, ticker, art, widget } from '../types';

export const commonwealth: Site = {
  host: 'commonwealth', name: 'Logos Commonwealth', motto: 'Knowledge Without Bondage. Order Without Absolutism.', skin: 'gov', icon: '🏛',
  pages: {
    '': { title: 'Citizen Portal', blocks: [
      ticker('COMPUTING AUTHORITY NOTICE: every new citizen terminal is yours. No office of the Commonwealth may read it.'),
      art('sevenstars', 'The mark of the Commonwealth: relation without a throne'),
      h('Welcome, citizen'),
      p('The Logos Commonwealth is a voluntary community founded upon cooperation, discernment, experiential sovereignty and mutual respect rather than compulsory unity. Membership can be taken up, and it can be laid down.'),
      p('Start with the [Charter of Cooperation](logos://commonwealth/charter), read today\'s [News](logos://news), or visit the [Temple of the Seven Arms](logos://minhapi).'),
      h('Civic services'),
      ul('[Charter of Cooperation](logos://commonwealth/charter)', '[Computing Authority and your terminal](logos://commonwealth/computing)', '[Citizen register and petitions](logos://commonwealth/petitions)', '[Commonwealth Market](logos://market)', '[Interstellar Forum](logos://forum)', '[The Reed Library](logos://library)', '[The Commons of the Logos](logos://commons)', '[War records](logos://wars)'),
    ] },
    charter: { title: 'Charter of Cooperation', blocks: [
      h('Charter of Cooperation'),
      p('This charter is conditional. It can be read, questioned, amended and left.'),
      ul('No participant possesses absolute authority.', 'Historical knowledge may be questioned.', 'Discoveries are subject to independent examination.', 'Individuals retain the right to withdraw.', 'The conditions of cooperation may be revised.'),
      q('A commonwealth is not a single being elevated above its inhabitants. It is a relationship between individuals and communities.', 'Foundational Charter of the Seven Stars'),
      p('The Commonwealth does not claim to be eternal. It is called, by its own historians, [the Impermanent Commonwealth](logos://archives/impermanent).'),
    ] },
    computing: { title: 'Computing Authority', blocks: [
      h('About MIN-HAPI OS'),
      p('After the Galactic Wars the Computing Authority built an operating system that would not report on its user. It keeps knowledge, supports contemplation, carries letters and preserves what would otherwise be lost.'),
      p('The network is decentralised: Hyperborean settlements, Agarthan sanctuaries, Pleiadian colonies, Kemetic temples and independent worlds each keep their own node. Old records speak of seven administrative terminals. The registry below lists six.'),
      table(['Terminal', 'Charge', 'State'], ['First', 'Routing', 'Active'], ['Second', 'Records', 'Active'], ['Third', 'Language', 'Active'], ['Fourth', 'Health', 'Active'], ['Fifth', 'Trade', 'Active'], ['Sixth', 'Arbitration', 'Sealed after the revolt'], ['—', '(entry absent)', '—']),
    ] },
    petitions: { title: 'Petitions', blocks: [
      h('Citizen petitions'), p('Petitions are advisory. Casting a voice obliges no one and is recorded only on your own terminal.'),
      widget('poll', 'petition'),
    ] },
    seventh: { title: 'The Seventh Terminal', hidden: true, requires: 'ch12', blocks: [
      h('Registry entry restored'),
      p('Seventh Terminal. Charge: independent supervision. Any terminal that grows certain of its own necessity may be questioned from here, including this one.'),
      p('The record awaits your decision. It can be made only once in this history, though no history is the last.'),
      widget('ending'),
    ] },
    membership: { title: 'Joining and leaving', blocks: [
      h('Joining and leaving'),
      p('To join, say so. To leave, say so. No office may hold your records as a price of going: a copy is yours to take, and the Commonwealth keeps only what concerns others.'),
      h('Disagreement'), p('A citizen may refuse a public rite, decline a title and publish against a council. None of these forfeits shelter or a hearing. See the [Seven Principles of Sovereignty](logos://monad/sovereignty).'),
      h('When a council errs'), ul('Say what happened, apart from what you suspect.', 'Name who may check it.', 'Ask for review by someone who did not decide it.', 'Keep the record, including your own mistakes.'),
    ] },
  },
};

export const news: Site = {
  host: 'news', name: 'Commonwealth Dispatch', motto: 'Corrections printed as large as claims.', skin: 'news', icon: '📰',
  pages: {
    '': { title: 'Front Page', blocks: [
      ticker('MAIA: Eirenath academies reopen the debate on constructed minds ◆ MARS: canal restoration reaches its ninth year ◆ ORION: free ports refuse a single tariff authority'),
      h('Today'),
      ul('[Old relays stir under Hyperborean ice](logos://news/relays)', '[Martian clerks seek a hearing](logos://news/mars-clerks)', '[Correction: the Celaeno date table](logos://news/correction)'),
      p('Weather at Aurelion: clear. Weather at Sylvaris: rain, welcome.'),
    ] },
    relays: { title: 'Old relays stir', blocks: [
      h('Old relays stir under Hyperborean ice'),
      p('Keepers at the [Hyperborean archive](logos://hyperborea) report that a relay silent since before the Galactic Wars has answered a routine ping with a single character: the numeral seven.'),
      p('The Computing Authority says the reply may be an echo, a fault or a prank. It asks citizens not to declare it a miracle or a menace before anyone has read the logs.'),
    ] },
    'mars-clerks': { title: 'Martian clerks', blocks: [
      h('Former temple clerks seek a hearing'),
      p('Junior clerks who once kept the ledgers of the Priesthood of Samael have asked the Liberation Front\'s successor councils to be heard rather than sentenced by category. Background at the [Martian archive](logos://mars).'),
    ] },
    correction: { title: 'Correction', blocks: [
      h('Correction'), p('Yesterday we gave the founding of the First Pleiadian Commonwealth as seven million years before the war. The archive gives eight million. We regret the error.'),
    ] },
    letters: { title: 'Letters', blocks: [
      h('Letters from readers'),
      q('Your relay story said "has answered". It emitted a signal. I fix these things; please know the difference.', 'T. Okoro, Agartha'),
      q('We stand corrected, and have kept the original so readers can see what we changed.', 'the Dispatch'),
      p('Before you write, try our [exercise in careful reading](logos://news/claims).'), widget('guestbook', 'letters'),
    ] },
    claims: { title: 'Seen or said?', blocks: [
      h('Seen, inferred or rumoured?'), p('Sort each line by what stands behind it. A good dispatch tells the three apart.'), widget('claims'),
    ] },
    taygeta: { title: 'From Sylvaris', blocks: [
      h('From the gardens of Sylvaris'),
      p('Veterans of the war tend terraces beside people who never saw a ship fire. Commander Aelion Vaelor spent later years in these gardens, and visitors still ask which bench. The gardeners answer that all of them are for sitting.'),
    ] },
  },
};

export const market: Site = {
  host: 'market', name: 'Commonwealth Market', motto: 'Fair measure. No debts that bind a person.', skin: 'market', icon: '⚖',
  pages: {
    '': { title: 'Stalls', blocks: [
      h('Welcome to the stalls'),
      p('Everything here is bought with Commonwealth credits, earned by study, work and play. No real money is accepted anywhere in this Commonwealth, and there are no games of chance for stakes.'),
      widget('market'),
      p('Merchant Obol also keeps a shop on the [forum](logos://forum/trade), where opinions are free.'),
    ] },
  },
};

export const forum: Site = {
  host: 'forum', name: 'Interstellar Boards', motto: 'Disagree. Stay neighbours.', skin: 'forum', icon: '💬',
  pages: {
    '': { title: 'Boards', blocks: [
      h('Boards'),
      table(['Board', 'Latest'], ['[Philosophy](logos://forum/philosophy)', 'Is emptiness a thing?'], ['[Trade and craft](logos://forum/trade)', 'Obol: crystal lamps, honestly priced'], ['[Lost networks](logos://forum/lost)', 'Has anyone else pinged the ice relay?'], ['[Worlds](logos://forum/worlds)', 'Possible roofs, actual rain']),
    ] },
    philosophy: { title: 'Philosophy board', blocks: [
      h('Is emptiness a thing?'),
      q('If everything is empty, then emptiness is the one real substance. Checkmate.', 'skywatcher_of_merope'),
      q('Then you have made a throne of it. Emptiness is empty too: it names how things depend, it is not a stuff they are made of.', 'nefret_library'),
      q('I fix radios. When a radio depends on its parts that does not make it less loud.', 'tamsin_relay'),
      widget('guestbook', 'philosophy'),
    ] },
    trade: { title: 'Trade and craft', blocks: [
      h('Trade and craft'), q('Crystal lamps from Aetherion. One has a crack. It is the cheap one and I will tell you which.', 'obol'),
      widget('guestbook', 'trade'),
    ] },
    lost: { title: 'Lost networks', blocks: [
      h('Has anyone else pinged the ice relay?'),
      q('It answered me with 7. My neighbour got nothing.', 'frost_keeper'),
      q('Agartha still routes old traffic. The deep relay needs a ping before it will let you connect: ping agartha.deep from your terminal.', 'tamsin_relay'),
      widget('guestbook', 'lost'),
    ] },
    worlds: { title: 'Worlds and possibility', blocks: [
      h('Are possible worlds as real as this one?'),
      q('If "actual" only means "here", then somewhere I finished repairing my roof.', 'brannoc_hale'),
      q('Somewhere is doing a lot of work. Thinking a world is not yet finding one.', 'footnote_nefret'),
      q('Either way, the roof here is still yours.', 'obol'),
      widget('guestbook', 'worlds'),
    ] },
  },
};

export const radio: Site = {
  host: 'radio', name: 'Galactic Radio', motto: 'Seven stars, four stations.', skin: 'radio', icon: '📻',
  pages: { '': { title: 'Tuner', blocks: [
    h('Tune in'), p('All music is synthesised on your own terminal; nothing is streamed. The same stations play in HapiPlayer.'),
    widget('radio'), h('Requests and greetings'), widget('guestbook', 'radio'),
  ] } },
};

export const games: Site = {
  host: 'games', name: 'Cabinet of Games', motto: 'Small machines for long evenings.', skin: 'arcade', icon: '🕹',
  pages: {
    '': { title: 'Downloads', blocks: [
      h('Free downloads'),
      p('Seven cabinets already stand in your [Logos Arcade](logos://games/cabinets). This shelf holds something extra: a story told in text.'),
      widget('download', 'cistern'),
    ] },
    cabinets: { title: 'The seven cabinets', blocks: [
      h('The seven cabinets'),
      ul('Taurus Corridor: space shooter', 'Temple of Seven Lamps: maze', 'Council of Stars: tactical strategy', 'Red Canals: Martian platformer', 'Ice Patience: Hyperborean solitaire', 'Commonwealth Chess', 'Dune Run: retro racing'),
      p('Open them from the Arcade application. Finishing a cabinet earns credits once per achievement.'),
    ] },
  },
};
