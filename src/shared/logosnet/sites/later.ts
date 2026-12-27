import { QUOTES } from '../../content/later';
import { type Site, h, p, q, art, widget } from '../types';

const VAULT = 'The Glass Vault', ARCHON = 'The Smiling Archon', CROWN = 'The Crown Beyond Earth';

export const bellweather: Site = {
  host: 'bellweather', name: 'Bellweather Town Records', motto: 'A peaceful, prosperous, safe town.', skin: 'winter', icon: '🔔',
  requires: 'ch14', lockedNotice: 'No such town answers yet.',
  pages: {
    '': { title: 'Town hall', blocks: [art('bellweather', 'Bellweather in December'), h('Welcome to Bellweather'), p('Nothing truly unexpected has ever happened here.'), q(`${QUOTES.vault1[0]} ${QUOTES.vault1[1]}`, VAULT), p('A man named Elias has asked for someone outside to look at the [town records](logos://bellweather/records).'), widget('read', 'vault1:Read The Glass Vault')] },
    records: { title: 'Records', blocks: [h('The records'), widget('bell-records'), q(`${QUOTES.vault1[2]} ${QUOTES.vault1[3]}`, VAULT)] },
    leave: { title: 'Those who say leave us alone', blocks: [h('Outside the town hall'), p('Some who were told carry signs: LEAVE US ALONE. WE DID NOT ASK TO BE AWAKENED. They are not fools, and it is their life.'), q(QUOTES.vault2[0], VAULT), q(QUOTES.vault2[1], VAULT), p('[Town hall](logos://bellweather)')] },
  },
};

export const discernment: Site = {
  host: 'discernment', name: 'The Discernment Desk', motto: 'How do you know?', skin: 'library', icon: '🪜',
  requires: 'ch15', lockedNotice: 'The desk is not yet staffed.',
  pages: {
    '': { title: 'The desk', blocks: [h('The Discernment Desk'), p('For citizens who have met someone who understands them very well, very fast. Most such people are only kind. The desk does not diagnose anyone.'), q(`${QUOTES.smiling[0]} … ${QUOTES.smiling[1]} … ${QUOTES.smiling[2]}`, ARCHON), p('[Sort some messages](logos://discernment/pattern) · [Climb the ladder](logos://discernment/ladder) · [Four commitments](logos://discernment/commitments)'), widget('read', 'smiling:Read The Smiling Archon')] },
    pattern: { title: 'The pattern', blocks: [h('Trust, influence, authority, dependence'), widget('pattern'), q(QUOTES.smiling[3], ARCHON)] },
    ladder: { title: 'The ladder', blocks: [h('The Ladder of Discernment'), widget('ladder')] },
    commitments: { title: 'Four commitments', blocks: [h('What to live by instead of a verdict'), p('Truth, which is not the same as feeling certain. Wisdom, which asks whether a thing should be done. Compassion, which keeps its boundaries. Inner freedom, which hands its judgment to no one.'), p('[The desk](logos://discernment)')] },
  },
};

export const listening: Site = {
  host: 'listening', name: 'The Listening Room', motto: 'Heard is not yet known.', skin: 'redsand', icon: '📡',
  requires: 'ch16', lockedNotice: 'The observatory is dark.',
  pages: {
    '': { title: 'The observatory', blocks: [art('observatory', 'The Crown Observatory at dawn'), h('A reconstruction from a Martian chronicle'), p('This room is rebuilt from a chronicle in the archive. Sit where the listening crew sat, twelve years after the last ships left Earth.'), q(QUOTES.crown[0], CROWN), p('[Enter the log](logos://listening/log) · [Compare what was noticed](logos://listening/accounts) · [Those who could not leave](logos://listening/left) · [The blank page](logos://listening/margin)'), widget('read', 'crown:Read The Crown Beyond Earth')] },
    log: { title: 'The log', blocks: [h('What does the record establish?'), widget('claims16'), q(QUOTES.crown[1], `the translated pulse, ${CROWN}`)] },
    accounts: { title: 'Accounts', blocks: [h('Separate accounts first'), widget('accounts')] },
    left: { title: 'Those left', blocks: [h('Those who could not leave'), p('Some never reached a launch field. Some were too ill to move. Some stayed with people they would not leave. From a coastal shelter:'), q(QUOTES.crown[4], CROWN), p('[The observatory](logos://listening)')] },
    margin: { title: 'The blank page', blocks: [h('The Emperor’s final order'), p('The page is blank. In the margin, a question in another hand:'), q(QUOTES.crown[2], CROWN), widget('margin'), q(QUOTES.crown[3], CROWN)] },
  },
};
