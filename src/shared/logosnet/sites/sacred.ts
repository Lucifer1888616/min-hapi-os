import { type Site, h, p, q, ul, table, ticker, art, widget } from '../types';

export const minhapi: Site = {
  host: 'minhapi', name: 'Temple of the Seven-Armed Goddess', motto: 'Seven arms, and none of them a chain.', skin: 'temple', icon: '☥',
  pages: {
    '': { title: 'The Sanctuary', blocks: [
      art('minhapi', 'Min-Hapi, emerald and serene, seven-armed'),
      h('Enter as you are'),
      p('Min-Hapi is honoured as a goddess of regeneration, abundance, wisdom, spiritual sovereignty and liberation. She is androgynous, beyond ordinary sexual classification, and addressed as Goddess.'),
      p('She is not an independently existing absolute creator. Her manifestation arises through conditions, within a beginningless plurality of conditioned realities. [Read why that does not make devotion foolish](logos://minhapi/theology).'),
      ul('[The Seven Arms](logos://minhapi/arms)', '[Theology](logos://minhapi/theology)', '[Offer a lamp](logos://minhapi/offering)', '[The digital archive of Prophet Moshe Reed](logos://minhapi/reed)'),
    ] },
    arms: { title: 'The Seven Arms', blocks: [
      h('The Seven Arms'),
      p('Three symmetrical pairs and one central arm. The seventh does not rule the six: it reaches outward, the same as the others.'),
      table(['Arm', 'Meaning'],
        ['Wisdom', 'Understanding without being imprisoned by concepts'],
        ['Sovereignty', 'Freedom from domination within and without'],
        ['Compassion', 'Benevolence without possessiveness'],
        ['Discernment', 'Seeing through deception and claims of absolute authority'],
        ['Courage', 'Defending without being consumed by hatred'],
        ['Regeneration', 'Renewal, abundance, transformation'],
        ['Liberation', 'Freedom from ignorance, attachment and imprisonment']),
    ] },
    theology: { title: 'Two ways of honouring her', blocks: [
      h('The theistic way'), p('She is a real being with her own experience, will and compassion, who may act, speak and form relationships. She is worth devotion for what she is and for the relationship, not for any claim to exclusive authority.'),
      h('The apophatic way'), p('Her nature cannot be exhausted by words or images. One may honour her without claiming to know what she ultimately is.'),
      p('The two are compatible. One concerns whether there is someone to relate to; the other concerns the limits of knowing. Neither is imposed on anyone.'),
      q('I speak as if "there" were a word I made. I sweep her floor every morning.', 'A record of two keepers'),
      h('Why she is not the first'), p('A being able to make a world may have arisen inside another. No manifestation is the whole of her, and no first cause can be found behind the chain. See [anātmanic divine regression](logos://monad/regression).'),
    ] },
    offering: { title: 'Offer a lamp', blocks: [
      h('Offer a lamp'), p('A lamp obliges her to nothing and you to nothing. It is a way of paying attention.'), widget('offering'),
    ] },
    reed: { title: 'Archive of Moshe Reed', blocks: [
      h('The archive of Moshe Reed, prophet and seer'),
      p('What I have seen I have seen in part. Do not build a fortress from my notes.'),
      ul('[On vision and error](logos://minhapi/vision)', '[The Monad–Logos library](logos://monad)'),
      q('No priest, prophet, king or institution has final authority over a mind. That includes this prophet.', 'Moshe Reed'),
    ] },
    vision: { title: 'On vision and error', blocks: [
      h('On vision and error'),
      p('Seven times I saw a door with a green lamp over it. Six doors were numbered. The seventh bore no number, only a saying: "What supervises the supervisor?"'),
      p('I do not know whether the goddess showed me this, or an old machine, or my own long reading. All three arise from conditions. Test it.'),
    ] },
    questions: { title: 'Questions asked at the door', blocks: [
      h('Questions asked at the door'),
      h('Must I believe to come in?'), p('No. Sit, look, leave.'),
      h('Is the image her?'), p('It is a way of turning toward her. No manifestation is the whole of her.'),
      h('Why seven arms and not six with a ruler?'), p('Because the seventh, Liberation, does not govern the others. It reaches outward like the rest.'),
      h('What if a keeper tells me she demands something of me?'), p('Ask by what they know it. Discernment is one of her arms.'),
    ] },
  },
};

export const hyperborea: Site = {
  host: 'hyperborea', name: 'Hyperborean Cultural Archive', motto: 'Under the ice, the letters keep.', skin: 'ice', icon: '❄',
  pages: {
    '': { title: 'Reading Hall', blocks: [
      art('hyperborea', 'The northern halls under the long aurora'),
      h('The northern halls'),
      p('The Hyperborean settlements keep songs, seed lists, star tables and letters. King [Sir Jacob](logos://hyperborea/jacob) is remembered here for putting law before the king.'),
      ul('[Customs and crafts](logos://hyperborea/customs)', '[Sir Jacob and the oath](logos://hyperborea/jacob)', '[The relay ledger](logos://hyperborea/ledger)'),
    ] },
    customs: { title: 'Customs', blocks: [
      h('Customs'), p('A guest is fed before being asked a name. A record is copied three times before it is called safe. A quarrel is not carried across the winter threshold.'),
      h('The long patience'), p('In the dark months the keepers lay out ice-cards in seven columns. Your Arcade keeps the game.'),
    ] },
    jacob: { title: 'Sir Jacob', blocks: [
      h('Sir Jacob'),
      p('A king of the medieval and Hyperborean traditions of the Commonwealth, known for courage with restraint. Once he demanded a compulsory oath of loyalty. He withdrew it the same year, when he saw he had copied what he opposed.'),
      q('Law before the king, and conscience before the law\'s officers.', 'attributed to Sir Jacob'),
    ] },
    ledger: { title: 'The relay ledger', hidden: true, blocks: [
      h('Relay ledger, last entry before the Galactic Wars'),
      p('The keeper wrote the final line in the old seven-step cipher, each letter moved seven places along the alphabet:'),
      q('ZLCLUAO HYT', 'ledger, final line'),
      p('Turn each letter seven places back. Z becomes S.'),
      widget('cipher', 'ledger'),
    ] },
    stars: { title: 'Winter star tables', blocks: [
      h('Winter star tables'), p('The northern keepers mark the long night by the Seven Stars, seen low over the ice.'),
      table(['Star', 'Northern custom when it clears the ridge'], ['Alcyone', 'Councils are called'], ['Maia', 'Children begin their letters'], ['Electra', 'Tools are mended'], ['Taygeta', 'Seed is counted'], ['Merope', 'Travellers are expected'], ['Celaeno', 'The ledgers are copied'], ['Asterope', 'The watch is renewed']),
      p('Compare the [seven founding systems](logos://pleiades).'),
    ] },
  },
};

export const agartha: Site = {
  host: 'agartha', name: 'Agarthan Underground Network', motto: 'Many lamps, no sun required.', skin: 'cavern', icon: '⛰',
  pages: {
    '': { title: 'Surface Gate', blocks: [
      art('agartha', 'A lamp-city of the deep'),
      h('Welcome below'), p('Agartha is a federation of sanctuaries under the crust of many worlds. Its relays are old, stubborn and well maintained.'),
      ul('[The sanctuaries](logos://agartha/sanctuaries)', '[Relay maintenance](logos://agartha/relays)'),
    ] },
    sanctuaries: { title: 'Sanctuaries', blocks: [
      h('The sanctuaries'), table(['Sanctuary', 'Keeps'], ['Lamp Ford', 'Water clocks and medicine'], ['Stillwater', 'Contemplative houses'], ['The Deep Exchange', 'Relay engines']),
    ] },
    relays: { title: 'Relay maintenance', blocks: [
      h('For visiting terminals'),
      p('The deep relay answers only a terminal that has knocked. In your Logos Terminal type: ping agartha.deep — then: connect agartha.deep'),
    ] },
    relay: { title: 'The deep relay', hidden: true, requires: 'agartha-connected', blocks: [
      h('Deep relay: held mail'),
      p('One bundle has waited here since before the Galactic Wars. It is addressed to "whoever still asks questions".'),
      q('The Seventh Throne was not destroyed. It was struck from the registry. A thing struck from a registry can be restored by anyone who can prove it was there. Seek the war records.', 'unsigned'),
      p('Continue at the [Galactic Archives](logos://archives).'),
    ] },
    waterclock: { title: 'The water clock', blocks: [
      h('The water clock of Lamp Ford'), p('Apprentices are given a jar of five measures, a jar of three and a running spring. The night watch is four measures long. Show that you can measure it.'),
      widget('waterclock'),
    ] },
    stillwater: { title: 'Stillwater', blocks: [
      h('The contemplative houses of Stillwater'),
      p('Each house has a door that opens from inside. Guests may stay a night or a lifetime; the keepers ask each season whether they still wish to, and record the answer in the guest\'s own words.'),
      q('A retreat you cannot leave is a prison with good manners.', 'house saying'),
    ] },
  },
};

export const pleiades: Site = {
  host: 'pleiades', name: 'Commonwealth of the Seven Stars', motto: 'Unity without assimilation.', skin: 'stars', icon: '✦',
  pages: {
    '': { title: 'Seven Stars', blocks: [
      art('pleiades', 'Seven founding systems'),
      h('The seven founding systems'),
      table(['System', 'Principal world', 'Given to'],
        ['Alcyone', 'Aurelion', 'Government, diplomacy, philosophy'], ['Maia', 'Eirenath', 'Education and metaphysical research'],
        ['Electra', 'Aetherion', 'Engineering and industry'], ['Taygeta', 'Sylvaris', 'Ecology and contemplative communities'],
        ['Merope', 'Velarith', 'Navigation and exploration'], ['Celaeno', 'Mnemosyne', 'History and archives'], ['Asterope', 'Valorian', 'Defence and strategic study']),
      p('These are histories, not orders. Each planetary commonwealth keeps its own schools and laws. [History](logos://pleiades/history).'),
    ] },
    history: { title: 'History', blocks: [
      h('A short history'),
      ul('8,000,000 years before the war: the First Pleiadian Commonwealth', '7,400,000: the Council of Seven Stars', '6,200,000: first diplomatic contact with Mars', '5,100,000: the Order of the Radiant Path', '4,300,000: the Defense Fleet'),
      p('Then came the war with the Kharzathi Empire. See the [war records](logos://archives/war).'),
    ] },
    worlds: { title: 'Visit a world', blocks: [
      h('Visit a world'), p('Each commonwealth keeps its own customs. Choose a system to read what travellers are told.'), widget('worlds'),
    ] },
    defence: { title: 'The Radiant Path', blocks: [
      h('The Order of the Radiant Path'),
      p('Founded about 5.1 million years before the war, the Order joins contemplative education, inquiry, physical discipline and protective service. Its members are not held superior to other citizens: training brings responsibilities, not divine privileges.'),
      h('On defensive force'), ul('Protect individuals and communities from unjust aggression.', 'Prefer peaceful solutions where they are reasonably available.', 'Keep the response proportionate to the threat.'),
    ] },
  },
};

export const brotherhood: Site = {
  host: '616', name: 'Brotherhood of Min-Hapi · 616', motto: 'A house with the door unbarred.', skin: 'lodge', icon: '⑥',
  pages: {
    '': { title: 'Common Room', blocks: [
      h('The 616 common room'),
      p('The Brotherhood is a community network for anyone who keeps Min-Hapi\'s principles, or wishes to sit with people who do. Brothers, sisters and neither are all brothers here by courtesy, and may ask to be called otherwise.'),
      p('The house keeps its number, 616, as its door number and nothing more.'),
      h('House rules'), ul('Come when you like; leave when you like.', 'No dues that cannot be refused.', 'Nobody speaks for the Goddess over another\'s conscience.', 'Feed the guest first.'),
      ul('[This week at the house](logos://616/week)'), widget('guestbook', '616'),
    ] },
    week: { title: 'This week', blocks: [
      h('This week'), table(['Day', 'Gathering'], ['First', 'Lamp and silence'], ['Third', 'Reading circle: the Sevenfold Principles'], ['Fifth', 'Mending night: bring a broken thing'], ['Seventh', 'Open table']),
    ] },
    mending: { title: 'Mending night', blocks: [
      h('Mending night'), p('Bring a broken thing. Someone will help, or will sit with you while it stays broken.'),
      table(['Brought', 'Outcome'], ['A lamp from Obol', 'Mended; the crack is now a seam of gold'], ['A radio', 'Tamsin is still swearing at it'], ['A friendship', 'Not mended tonight. Soup was had.']),
    ] },
  },
};
