export type ItemKind = 'theme' | 'wallpaper' | 'artifact' | 'music' | 'software' | 'portrait' | 'document' | 'game';
export interface MarketItem { id: string; kind: ItemKind; name: string; price: number; blurb: string; value: string; }

/** Credits are earned in play only. There is no way to spend real money. */
export const MARKET: MarketItem[] = [
  { id: 'th-lapis', kind: 'theme', name: 'Lapis Night theme', price: 120, blurb: 'Deep blue panels with silver trim.', value: 'lapis' },
  { id: 'th-mars', kind: 'theme', name: 'Red Canal theme', price: 120, blurb: 'Martian ochre and copper.', value: 'mars' },
  { id: 'th-amber', kind: 'theme', name: 'Amber Phosphor theme', price: 200, blurb: 'The look of the first relay consoles.', value: 'amber' },
  { id: 'wp-agartha', kind: 'wallpaper', name: 'Agarthan Lamps wallpaper', price: 80, blurb: 'A city under stone.', value: 'agartha' },
  { id: 'wp-mars', kind: 'wallpaper', name: 'Canals of Mars wallpaper', price: 80, blurb: 'Before the seas failed.', value: 'mars' },
  { id: 'wp-minhapi', kind: 'wallpaper', name: 'Goddess of Seven Arms wallpaper', price: 150, blurb: 'Her image, as the Sanctuary keeps it.', value: 'minhapi' },
  { id: 'ar-lamp', kind: 'artifact', name: 'Emberholm clay lamp', price: 60, blurb: 'It has a crack. Obol told you so.', value: 'A small lamp, honestly cracked.' },
  { id: 'ar-key', kind: 'artifact', name: 'Custodian\'s ledger key', price: 180, blurb: 'Opened a cabinet beneath Olympus Mons, once.', value: 'On its bow is scratched: 7.' },
  { id: 'mu-canals', kind: 'music', name: 'Radio: Canal Songs station', price: 100, blurb: 'A fourth station for the tuner.', value: 'canals' },
  { id: 'ga-ledger', kind: 'game', name: 'The Night Ledger', price: 160, blurb: 'A text adventure for the Arcade.', value: 'ledger' },
  { id: 'sw-weather', kind: 'software', name: 'Aurora Cursor', price: 90, blurb: 'A turquoise pointer trail.', value: 'trail' },
  { id: 'po-gallery', kind: 'portrait', name: 'Portrait Gallery', price: 100, blurb: 'Portraits of the people you write to, in Explorer.', value: 'gallery' },
  { id: 'do-yaldara', kind: 'document', name: 'Commentary on the Yaldara Protocol', price: 140, blurb: 'A scholar\'s notes, in Explorer.', value: 'yaldara-notes' },
];
