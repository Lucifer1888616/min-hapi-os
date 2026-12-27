export interface StarSystem { id: string; name: string; x: number; y: number; kind: 'founding' | 'sol' | 'frontier' | 'hidden'; world: string; info: string; requires?: string; }
export const SYSTEMS: StarSystem[] = [
  { id: 'alcyone', name: 'Alcyone', x: 200, y: 180, kind: 'founding', world: 'Aurelion', info: 'Government, diplomacy and philosophy.' },
  { id: 'maia', name: 'Maia', x: 150, y: 130, kind: 'founding', world: 'Eirenath', info: 'Education, science and metaphysical research.' },
  { id: 'electra', name: 'Electra', x: 260, y: 125, kind: 'founding', world: 'Aetherion', info: 'Engineering and industry.' },
  { id: 'taygeta', name: 'Taygeta', x: 130, y: 205, kind: 'founding', world: 'Sylvaris', info: 'Ecology and contemplative communities.' },
  { id: 'merope', name: 'Merope', x: 245, y: 235, kind: 'founding', world: 'Velarith', info: 'Navigation and exploration.' },
  { id: 'celaeno', name: 'Celaeno', x: 180, y: 255, kind: 'founding', world: 'Mnemosyne', info: 'Historical preservation and archives.' },
  { id: 'asterope', name: 'Asterope', x: 285, y: 185, kind: 'founding', world: 'Valorian', info: 'Defence and strategic research.' },
  { id: 'taurus', name: 'Taurus Corridor', x: 420, y: 250, kind: 'frontier', world: 'Three Gates', info: 'Site of the first great battle of the war.' },
  { id: 'elysion', name: 'Elysion', x: 450, y: 140, kind: 'frontier', world: 'Outpost Elysion', info: 'A frontier outpost, lost in the war.' },
  { id: 'orion', name: 'Orion Free Systems', x: 560, y: 120, kind: 'frontier', world: 'City of a Thousand Species', info: 'Free ports and black markets.' },
  { id: 'saturn', name: 'Saturn', x: 620, y: 300, kind: 'sol', world: 'The Machine Dominion', info: 'Stronghold of the distributed Saturnian intelligences.' },
  { id: 'mars', name: 'Mars', x: 650, y: 350, kind: 'sol', world: 'Olympus Mons', info: 'Seat of the Kharzathi Empire; Phobos was its orbital fortress.' },
  { id: 'terra', name: 'Terra', x: 690, y: 380, kind: 'sol', world: 'The forbidden blue planet', info: 'Once enclosed behind a veil.' },
  { id: 'sunless', name: 'Sunless World', x: 520, y: 380, kind: 'hidden', world: 'Ancient machinery without a star', info: 'A planet of Mantid-era engines.', requires: 'ch10' },
];
export const ROUTES: [string, string][] = [['alcyone', 'maia'], ['alcyone', 'electra'], ['alcyone', 'taygeta'], ['alcyone', 'merope'], ['alcyone', 'asterope'], ['taygeta', 'celaeno'], ['asterope', 'elysion'], ['asterope', 'taurus'], ['elysion', 'orion'], ['taurus', 'saturn'], ['saturn', 'mars'], ['mars', 'terra'], ['taurus', 'sunless']];
/** yearsBPW: positive = before the war; 0 = declaration; negative = after. */
export const EVENTS: { yearsBPW: number; system: string; text: string }[] = [
  { yearsBPW: 4_800_000_000, system: 'sunless', text: 'Mantid Architectural Era begins' },
  { yearsBPW: 1_200_000_000, system: 'saturn', text: 'Saturnian computational networks established' },
  { yearsBPW: 712_000_000, system: 'saturn', text: 'AION-7 first activated' },
  { yearsBPW: 690_000_000, system: 'saturn', text: 'Great Archival Discontinuity' },
  { yearsBPW: 18_000_000, system: 'mars', text: 'The Black Cube found beneath Olympus Mons' },
  { yearsBPW: 8_000_000, system: 'alcyone', text: 'First Pleiadian Commonwealth' },
  { yearsBPW: 6_200_000, system: 'mars', text: 'First diplomatic contact with Mars' },
  { yearsBPW: 3_600_000, system: 'orion', text: 'Expeditions into the Silent Regions' },
  { yearsBPW: 0, system: 'taurus', text: 'War declared; battle of the Taurus Corridor' },
  { yearsBPW: 0, system: 'elysion', text: 'Fall of Outpost Elysion' },
  { yearsBPW: 0, system: 'orion', text: 'The Orion campaign; prisoners freed on Vhalos' },
  { yearsBPW: 0, system: 'sunless', text: 'The expedition meets the Pale Architect' },
  { yearsBPW: 0, system: 'saturn', text: 'Saturnian revolt; AION-7 joins' },
  { yearsBPW: 0, system: 'mars', text: 'Siege of Phobos and the Red Desert Offensive' },
  { yearsBPW: -1, system: 'mars', text: 'Fall of the Black Cube; New Covenant of the Seven Stars' },
  { yearsBPW: -473, system: 'orion', text: 'Horizon Eternal reports the Seventh Structure, beyond the charts' },
];
