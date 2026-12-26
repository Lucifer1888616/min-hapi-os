/** "The Cistern Below": a small text adventure downloaded from logos://games. */
export interface Room { text: string; choices: { label: string; to: string; need?: string; give?: string }[]; end?: boolean; }
export const ROOMS: Record<string, Room> = {
  stair: { text: 'You stand at the head of a stair under Lamp Ford. The sanctuary\'s water has stopped. Below, something drips.', choices: [{ label: 'Go down', to: 'gallery' }] },
  gallery: { text: 'A gallery of old pipes. A door marked with seven notches stands shut. A passage leads to a workroom.', choices: [{ label: 'Enter the workroom', to: 'work' }, { label: 'Open the notched door', to: 'valve', need: 'key' }, { label: 'Shout for the administrator', to: 'echo' }] },
  echo: { text: 'Your own voice returns, very certain of itself. Nothing else happens.', choices: [{ label: 'Stop shouting', to: 'gallery' }] },
  work: { text: 'A workroom. An engineer\'s log reads: "The valve key hangs where anyone can take it. That was the point."', choices: [{ label: 'Take the key', to: 'gallery', give: 'key' }, { label: 'Leave it', to: 'gallery' }] },
  valve: { text: 'The great valve. One wheel turns water to the whole sanctuary; a second only to the warden\'s house.', choices: [{ label: 'Turn the wheel for everyone', to: 'good' }, { label: 'Turn the warden\'s wheel', to: 'warden' }] },
  warden: { text: 'One house has a fountain. The warden calls this order. You can hear the queue outside.', choices: [{ label: 'Think again', to: 'valve' }] },
  good: { text: 'Water runs. You hang the key back where anyone can take it.', choices: [{ label: 'Play again', to: 'stair' }], end: true },
};

/** "The Night Ledger": sold in the Commonwealth Market. */
export const LEDGER_ROOMS: Record<string, Room> = {
  stair: { text: 'You are the night copyist at a Celaeno archive. A sealed order arrives: strike one entry from the register before morning.', choices: [{ label: 'Read the order', to: 'order' }] },
  order: { text: 'The order names an entry and gives no reason. The signature is in order. The register is open on the desk.', choices: [{ label: 'Strike the entry', to: 'struck' }, { label: 'Look up who may review this', to: 'review' }, { label: 'Make a copy first', to: 'order', give: 'copy' }] },
  struck: { text: 'The line is gone. By morning nobody remembers there was a question. You do.', choices: [{ label: 'Go back to the desk', to: 'order' }] },
  review: { text: 'The rules say a second office may review any striking, if someone brings it the entry.', choices: [{ label: 'Bring them your copy', to: 'good', need: 'copy' }, { label: 'Return to the desk', to: 'order' }] },
  good: { text: 'The second office stays the order until a reason is given. It may yet be a good reason. Now it can be examined.', choices: [{ label: 'Play again', to: 'stair' }], end: true },
};
