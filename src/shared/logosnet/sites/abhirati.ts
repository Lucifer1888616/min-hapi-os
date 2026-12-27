import { SUTRA } from '../../content/abhirati';
import { type Page, type Site, h, p, q, art, widget } from '../types';

const BY = 'The Sūtra of Compassion Unboundless';
const said = (lines: readonly string[]) => q(lines.join(' … '), BY);
const onward = '[Back to the assembly](logos://abhirati)';

const assembly: Page = { title: 'The assembly', blocks: [
  art('abhirati', 'Abhirati: lotus lakes under a sapphire sky'), h('Abhirati, the eastern Buddha-field'),
  said(SUTRA.assembly),
  p('A terminal has no road to a Pure Land. This node is a telling of one, and the telling has three gates. Take them in order, and take as long as you like.'),
  p('[The First Gate: Compassion](logos://abhirati/compassion) · [The Second Gate: Wisdom](logos://abhirati/wisdom) · [The Third Gate: Imperturbable Suchness](logos://abhirati/suchness)'),
  p('[The garden](logos://abhirati/garden) · [The verse of the three gates](logos://abhirati/verse)'),
  widget('read', 'unboundless:Read the whole sūtra'),
] };

export const abhirati: Site = {
  host: 'abhirati', name: 'Abhirati', motto: 'Three gates, never separate.', skin: 'abhirati', icon: '🪷',
  requires: 'ch13', lockedNotice: 'No road runs east from here yet. It opens after the Seventh Terminal has been decided.',
  pages: {
    '': assembly,
    compassion: { title: 'First Gate', blocks: [h('The First Great Gate: Compassion'), said(SUTRA.friends), widget('gate-compassion'), said(SUTRA.enemies), said(SUTRA.oneself), p(onward + ' · [On to the Second Gate](logos://abhirati/wisdom)')] },
    wisdom: { title: 'Second Gate', requires: 'solved:gate-compassion', blocks: [h('The Second Great Gate: Wisdom'), widget('gate-wisdom'), said(SUTRA.flame), p(onward + ' · [On to the Third Gate](logos://abhirati/suchness)')] },
    suchness: { title: 'Third Gate', requires: 'solved:gate-wisdom', blocks: [h('The Third Great Gate: Imperturbable Suchness'), p('The mirror of Akṣobhya. Imperturbable does not mean unfeeling: what arrives is seen, and answered when it needs answering.'), widget('gate-suchness'), said(SUTRA.mirror), p(onward + ' · [To the garden](logos://abhirati/garden)')] },
    garden: { title: 'The garden', requires: 'answered:matangi1', blocks: [h('The garden'), p('The guide is gone. An old gardener comes in with a basket of seeds and asks:'), said([SUTRA.garden[0]]), widget('garden'), said(SUTRA.together), said([SUTRA.garden[1]]), p(onward)] },
    verse: { title: 'The verse', blocks: [h('The three gates'), ...SUTRA.verse.map((line) => p(line)), p('Selected lines from ' + BY + ', by The Logos / Moshe Reed (CC BY-SA 4.0). ' + onward)] },
  },
};
