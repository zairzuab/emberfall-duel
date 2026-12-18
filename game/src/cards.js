// EMBERFALL DUEL — the four elements and every card in the lantern deck.
// A card is a creature (attack / health on the table) or a spell (one bright
// moment, then ash). Keywords: guard (must be attacked first), swift (may
// attack the turn it lands), burn (2 damage to the rival hero when played),
// tide (draw a card when played), strike (2 damage to any enemy when played),
// mend (heal your hero 4 when played).

export const ELEMENTS = {
  fire:  { name: 'Fire',  glyph: 'flame', deep: '#7a1d08', mid: '#c73e12', bright: '#ff8a3c', pale: '#ffd9a8' },
  water: { name: 'Water', glyph: 'drop',  deep: '#0b3550', mid: '#14608c', bright: '#3fb6d9', pale: '#c4ecf7' },
  storm: { name: 'Storm', glyph: 'bolt',  deep: '#3a2a63', mid: '#6a4fc4', bright: '#b79cff', pale: '#e6ddff' },
  earth: { name: 'Earth', glyph: 'leaf',  deep: '#274a1c', mid: '#4c7d33', bright: '#93c75f', pale: '#e2f2c8' },
};

// [name, element, cost, attack, health, keyword, rules line, art kind]
const POOL = [
  ['Cinder Imp',      'fire',  1, 2, 1, '',       'Small, loud, flammable.', 'imp'],
  ['Ember Fox',       'fire',  2, 3, 2, 'swift',  'Swift — strikes at once.', 'fox'],
  ['Lantern Wraith',  'fire',  3, 3, 3, 'burn',   'Burn — deal 2 to the rival.', 'wraith'],
  ['Ashwing Drake',   'fire',  5, 5, 4, 'burn',   'Burn — deal 2 to the rival.', 'drake'],
  ['Pyre Colossus',   'fire',  7, 7, 7, 'guard',  'Guard — foes must face it.', 'golem'],
  ['Flame Lash',      'fire',  2, 0, 0, 'spell-burn', 'Spell — deal 3 to the rival.', 'spell'],
  ['Tide Minnow',     'water', 1, 1, 2, 'tide',   'Tide — draw a card.', 'fish'],
  ['Mist Heron',      'water', 2, 2, 3, 'tide',   'Tide — draw a card.', 'heron'],
  ['Reef Guardian',   'water', 3, 2, 5, 'guard',  'Guard — foes must face it.', 'turtle'],
  ['Moonlit Leviathan','water',6, 6, 6, 'tide',   'Tide — draw a card.', 'whale'],
  ['Second Rain',     'water', 3, 0, 0, 'spell-mend', 'Spell — heal 5, draw 1.', 'spell'],
  ['Spark Sprite',    'storm', 1, 2, 1, 'swift',  'Swift — strikes at once.', 'sprite'],
  ['Gale Archer',     'storm', 3, 3, 2, 'strike', 'Strike — deal 2 to a foe.', 'archer'],
  ['Thunder Roc',     'storm', 4, 4, 3, 'swift',  'Swift — strikes at once.', 'roc'],
  ['Storm Herald',    'storm', 6, 5, 5, 'strike', 'Strike — deal 2 to a foe.', 'herald'],
  ['Chain Lightning', 'storm', 4, 0, 0, 'spell-strike', 'Spell — deal 4 to a foe.', 'spell'],
  ['Mossback Cub',    'earth', 1, 1, 3, '',       'Slow roots, deep patience.', 'cub'],
  ['Thornback Boar',  'earth', 2, 3, 3, '',       'Charges through brambles.', 'boar'],
  ['Stone Sentinel',  'earth', 4, 3, 6, 'guard',  'Guard — foes must face it.', 'sentinel'],
  ['Elder Treant',    'earth', 6, 5, 8, 'mend',   'Mend — heal your hero 4.', 'treant'],
  ['Verdant Blessing','earth', 2, 0, 0, 'spell-mend', 'Spell — heal 5, draw 1.', 'spell'],
];

let nextId = 1;

export function makeCard(row) {
  const [name, element, cost, attack, health, keyword, text, art] = row;
  return {
    id: nextId++, name, element, cost, attack, health, maxHealth: health,
    keyword, text, art, spell: keyword.startsWith('spell'),
    ready: false, kindled: false, bornAt: 0,
  };
}

// A 26-card deck: the whole pool plus a second copy of the cheap cards, so
// the early turns always offer a real choice between elements.
export function buildDeck(rand) {
  const rows = [...POOL, ...POOL.filter((r) => r[2] <= 2)];
  const deck = rows.map(makeCard);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardByName(name) {
  return makeCard(POOL.find((r) => r[0] === name));
}
