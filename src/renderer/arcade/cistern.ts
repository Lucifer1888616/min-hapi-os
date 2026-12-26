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
