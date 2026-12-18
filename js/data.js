// LUMENFALL — static game data: cards, packs, vendors, mystery boxes.

export const SET_NAME = 'First Light';
export const SET_CODE = 'FL01';

export const RARITIES = {
  common: { key: 'common', label: 'Common', short: 'C', rank: 0, color: '#a8b3c7', xp: 6, holo: false },
  rare: { key: 'rare', label: 'Rare', short: 'R', rank: 1, color: '#58a6ff', xp: 12, holo: false },
  sr: { key: 'sr', label: 'Super Rare', short: 'SR', rank: 2, color: '#c17bff', xp: 28, holo: true },
  ur: { key: 'ur', label: 'Ultra Rare', short: 'UR', rank: 3, color: '#ffc24b', xp: 65, holo: true },
  sh: { key: 'sh', label: 'Secret Holo', short: 'SH', rank: 4, color: '#ff7ad9', xp: 140, holo: true },
};

export const RARITY_ORDER = ['common', 'rare', 'sr', 'ur', 'sh'];

export const ELEMENTS = {
  Solar: { icon: 'sun', color: '#ffbd4a' },
  Lunar: { icon: 'moon', color: '#b3a4ff' },
  Verdant: { icon: 'leaf', color: '#7de08a' },
  Ember: { icon: 'flame', color: '#ff7d4d' },
  Tide: { icon: 'wave', color: '#5cd9ff' },
  Storm: { icon: 'bolt', color: '#ffe15c' },
  Aether: { icon: 'star', color: '#f4d8ff' },
  Void: { icon: 'void', color: '#ff6aa8' },
};

// palette: a/b = scene background, c = glow, m = hero colour, d = shadow
// motif maps to a drawing in art.js. exclusive = vendor-only card.
export const CARDS = [
  // ── COMMON ───────────────────────────────────────────────────────────────
  {
    id: 'dewdrop-sprite', num: 'C01', name: 'Dewdrop Sprite', epithet: 'Morning Kissed',
    rarity: 'common', element: 'Verdant', tribe: 'Sprite', cost: 1, power: 1, basePrice: 5,
    ability: { name: 'Morning Dew', text: 'Restore 1 Aura to a friendly Sprite when played.' },
    flavor: 'It has never once been late for sunrise.', motif: 'wisp',
    palette: { a: '#0b3538', b: '#155c4a', c: '#9bffd0', m: '#c9ffe6', d: '#06201f' },
  },
  {
    id: 'pebble-golem', num: 'C02', name: 'Pebble Golem', epithet: 'Small but Stubborn',
    rarity: 'common', element: 'Verdant', tribe: 'Golem', cost: 2, power: 2, basePrice: 5,
    ability: { name: 'Stonewall', text: 'Takes 1 less damage from Ember cards.' },
    flavor: 'Built from a landslide. Mostly the harmless bits.', motif: 'golem',
    palette: { a: '#1c2a29', b: '#354a3f', c: '#a8db91', m: '#7d9185', d: '#111a1a' },
  },
  {
    id: 'ember-pup', num: 'C03', name: 'Ember Pup', epithet: 'Tail of Sparks',
    rarity: 'common', element: 'Ember', tribe: 'Beast', cost: 1, power: 2, basePrice: 6,
    ability: { name: 'Fetch', text: 'Draw a card when this card evolves.' },
    flavor: 'Has chewed through three fireproof sofas.', motif: 'fox',
    palette: { a: '#37130f', b: '#7d2d1c', c: '#ffb65e', m: '#ff8a4c', d: '#260b09' },
  },
  {
    id: 'tidepool-jelly', num: 'C04', name: 'Tidepool Jelly', epithet: 'Softly Glowing',
    rarity: 'common', element: 'Tide', tribe: 'Drifter', cost: 2, power: 1, basePrice: 6,
    ability: { name: 'Drift', text: 'Cannot be blocked by grounded cards.' },
    flavor: 'Ninety-eight percent water. Two percent vibes.', motif: 'jelly',
    palette: { a: '#0a2944', b: '#134f68', c: '#7ef0ff', m: '#b6f6ff', d: '#061827' },
  },
  {
    id: 'lamplight-moth', num: 'C05', name: 'Lamplight Moth', epithet: 'Porch Phantom',
    rarity: 'common', element: 'Solar', tribe: 'Insect', cost: 2, power: 1, basePrice: 6,
    ability: { name: 'Flicker', text: 'Gain +1 Power during daylight.' },
    flavor: 'Drawn to anything warm. Especially bad decisions.', motif: 'moth',
    palette: { a: '#2a192c', b: '#4b2b3c', c: '#ffd37a', m: '#ffbf69', d: '#190e1c' },
  },
  {
    id: 'mossback-tortoise', num: 'C06', name: 'Mossback Tortoise', epithet: 'Slow and Certain',
    rarity: 'common', element: 'Verdant', tribe: 'Beast', cost: 3, power: 2, basePrice: 7,
    ability: { name: 'Slow & Steady', text: 'Enters play with a Shield.' },
    flavor: 'An entire ecosystem, moving at four feet per hour.', motif: 'tortoise',
    palette: { a: '#1a2f1c', b: '#33573b', c: '#b9e38a', m: '#83ad70', d: '#0f1d12' },
  },
  {
    id: 'gale-finch', num: 'C07', name: 'Gale Finch', epithet: 'Pocket Hurricane',
    rarity: 'common', element: 'Storm', tribe: 'Avian', cost: 1, power: 2, basePrice: 6,
    ability: { name: 'Tailwind', text: 'Move to another lane after attacking.' },
    flavor: 'Weighs less than a rumour and twice as fast.', motif: 'bird',
    palette: { a: '#142a3c', b: '#2a5367', c: '#c3ecff', m: '#83cde9', d: '#0b1a27' },
  },
  {
    id: 'rubble-crab', num: 'C08', name: 'Rubble Crab', epithet: 'Claw of the Curb',
    rarity: 'common', element: 'Tide', tribe: 'Beast', cost: 2, power: 2, basePrice: 7,
    ability: { name: 'Shell Guard', text: '+1 Armor while on a Coast lane.' },
    flavor: 'Finds treasure in gutters. Mostly bottle caps.', motif: 'crab',
    palette: { a: '#2c1a25', b: '#57313e', c: '#ffb199', m: '#f27d62', d: '#1a0e15' },
  },
  {
    id: 'candle-wisp', num: 'C09', name: 'Candle Wisp', epithet: 'A Little Light',
    rarity: 'common', element: 'Ember', tribe: 'Spirit', cost: 1, power: 1, basePrice: 7,
    ability: { name: 'Kindle', text: 'Sacrifice to deal 2 damage to a target.' },
    flavor: 'It only wants to keep you company. And maybe your eyebrows.', motif: 'lantern',
    palette: { a: '#291910', b: '#4f2c15', c: '#ffd27d', m: '#ff9f45', d: '#190d07' },
  },
  {
    id: 'dust-bunny', num: 'C10', name: 'Dust Bunny', epithet: 'Under the Sofa',
    rarity: 'common', element: 'Lunar', tribe: 'Beast', cost: 1, power: 1, basePrice: 7,
    ability: { name: 'Burrow', text: 'Cannot be targeted while face-down.' },
    flavor: 'Collects lost coins and the occasional sock.', motif: 'rabbit',
    palette: { a: '#1b203f', b: '#363d6d', c: '#cbd4ff', m: '#e3e7ff', d: '#10132a' },
  },
  {
    id: 'puddle-koi', num: 'C11', name: 'Puddle Koi', epithet: 'After the Rain',
    rarity: 'common', element: 'Tide', tribe: 'Beast', cost: 2, power: 1, basePrice: 8,
    ability: { name: 'Ripple', text: 'Heal 1 Aura when a spell is cast.' },
    flavor: 'Dreams of rivers it has only heard about.', motif: 'koi',
    palette: { a: '#102a44', b: '#2b3c6d', c: '#ffb3c7', m: '#ff93ab', d: '#091727' },
  },

  // ── RARE ─────────────────────────────────────────────────────────────────
  {
    id: 'twilight-fox', num: 'R01', name: 'Twilight Fox', epithet: 'Nine Glimmers',
    rarity: 'rare', element: 'Lunar', tribe: 'Beast', cost: 3, power: 3, basePrice: 24,
    ability: { name: 'Nine Glimmers', text: 'Create an illusion copy when played.' },
    flavor: 'Count its tails twice. You will still be wrong.', motif: 'fox',
    palette: { a: '#1b1446', b: '#4c207e', c: '#ff9ef2', m: '#c084fc', d: '#0d0928' },
  },
  {
    id: 'clockwork-owl', num: 'R02', name: 'Clockwork Owl', epithet: 'Wound at Midnight',
    rarity: 'rare', element: 'Storm', tribe: 'Automaton', cost: 4, power: 4, basePrice: 26,
    ability: { name: 'Precision', text: 'Reveal one enemy card at the start of each turn.' },
    flavor: 'It does not ask who. It asks when.', motif: 'owl',
    palette: { a: '#0f2b32', b: '#1e4c54', c: '#ffd166', m: '#c9a25b', d: '#08181c' },
  },
  {
    id: 'tidecaller-koi', num: 'R03', name: 'Tidecaller Koi', epithet: 'Voice of the Deep',
    rarity: 'rare', element: 'Tide', tribe: 'Beast', cost: 4, power: 3, basePrice: 30,
    ability: { name: 'Rising Tide', text: 'Give all Tide allies +1 Power.' },
    flavor: 'When it leaps, the harbour holds its breath.', motif: 'koi',
    palette: { a: '#071f3e', b: '#0d3d71', c: '#5ff2ff', m: '#ff9a62', d: '#041124' },
  },
  {
    id: 'cinder-stag', num: 'R04', name: 'Cinder Stag', epithet: 'Antlers Aflame',
    rarity: 'rare', element: 'Ember', tribe: 'Beast', cost: 4, power: 4, basePrice: 32,
    ability: { name: 'Blaze Charge', text: 'Deal 2 damage to the lane ahead.' },
    flavor: 'Where it walks, the forest floor remembers summer.', motif: 'stag',
    palette: { a: '#3a0f0f', b: '#7f2013', c: '#ffb347', m: '#ff7a3d', d: '#1c0707' },
  },
  {
    id: 'dune-tortoise', num: 'R05', name: 'Dune Tortoise', epithet: 'The Walking Oasis',
    rarity: 'rare', element: 'Verdant', tribe: 'Beast', cost: 4, power: 3, basePrice: 28,
    ability: { name: 'Oasis', text: 'Allies in this lane heal 2 Aura each turn.' },
    flavor: 'Travellers follow it. So do palms.', motif: 'tortoise',
    palette: { a: '#392912', b: '#5f4d1f', c: '#ffe08a', m: '#cbab50', d: '#1f1608' },
  },
  {
    id: 'stormcrest-falcon', num: 'R06', name: 'Stormcrest Falcon', epithet: 'Rider of Squalls',
    rarity: 'rare', element: 'Storm', tribe: 'Avian', cost: 4, power: 5, basePrice: 36,
    ability: { name: 'Dive', text: 'Attack without retaliation once per turn.' },
    flavor: 'The thunder is not following it. It is keeping up.', motif: 'bird',
    palette: { a: '#0d1b3e', b: '#22427d', c: '#ffe45e', m: '#74adff', d: '#071027' },
  },
  {
    id: 'luminous-jelly', num: 'R07', name: 'Luminous Jelly', epithet: 'Lantern of the Reef',
    rarity: 'rare', element: 'Tide', tribe: 'Drifter', cost: 3, power: 3, basePrice: 34,
    ability: { name: 'Bioluminescence', text: 'Blind the strongest enemy card.' },
    flavor: 'The deep ocean keeps its own streetlights.', motif: 'jelly',
    palette: { a: '#25124d', b: '#5d1c79', c: '#7df9ff', m: '#ff9cf5', d: '#130826' },
  },
  {
    id: 'thornhide-golem', num: 'R08', name: 'Thornhide Golem', epithet: 'Grown, Not Built',
    rarity: 'rare', element: 'Verdant', tribe: 'Golem', cost: 5, power: 5, basePrice: 38,
    ability: { name: 'Overgrowth', text: 'Gain +1 Power for each fallen ally.' },
    flavor: 'Every rose has its thorns. This one has a whole personality.', motif: 'golem',
    palette: { a: '#0f281b', b: '#244e2b', c: '#ff8fa3', m: '#6f9c63', d: '#08160d' },
  },
  {
    id: 'moonlit-hare', num: 'R09', name: 'Moonlit Hare', epithet: 'Keeper of Quiet',
    rarity: 'rare', element: 'Lunar', tribe: 'Beast', cost: 3, power: 4, basePrice: 30,
    ability: { name: 'Leap', text: 'Swap lanes before combat.' },
    flavor: 'It once outran an eclipse. Just to see if it could.', motif: 'rabbit',
    palette: { a: '#0b1537', b: '#1e2e64', c: '#ffe6a7', m: '#fff1cf', d: '#060c21' },
  },

  // ── SUPER RARE ───────────────────────────────────────────────────────────
  {
    id: 'aurora-moth', num: 'SR01', name: 'Aurora Moth', epithet: 'Weaver of Skies',
    rarity: 'sr', element: 'Lunar', tribe: 'Insect', cost: 5, power: 5, basePrice: 62,
    ability: { name: 'Prism Wing', text: 'Reflect the first spell cast each turn.' },
    flavor: 'On clear nights, the northern lights are just its wake.', motif: 'moth',
    palette: { a: '#062b3c', b: '#2c1b60', c: '#7df9ff', m: '#b8ffe9', d: '#041724' },
  },
  {
    id: 'blazehorn-kirin', num: 'SR02', name: 'Blazehorn Kirin', epithet: 'Crown of Cinders',
    rarity: 'sr', element: 'Ember', tribe: 'Beast', cost: 6, power: 7, basePrice: 78,
    ability: { name: 'Cinder Crown', text: 'Your Ember spells cost 1 less.' },
    flavor: 'It walks on embers and leaves flowers behind.', motif: 'stag',
    palette: { a: '#220a0a', b: '#671313', c: '#ffd166', m: '#ffb347', d: '#100404' },
  },
  {
    id: 'celestine-whale', num: 'SR03', name: 'Celestine Whale', epithet: 'Swimmer Between Stars',
    rarity: 'sr', element: 'Aether', tribe: 'Drifter', cost: 6, power: 6, basePrice: 95,
    ability: { name: 'Song of Stars', text: 'Draw a card for each Aether ally.' },
    flavor: 'Its song is why sailors used to believe in heaven.', motif: 'whale',
    palette: { a: '#050e2d', b: '#162c73', c: '#6ee7ff', m: '#7aa7ff', d: '#03071a' },
  },
  {
    id: 'golden-canopy', num: 'SR04', name: 'Golden Canopy', epithet: 'The Generous Grove',
    rarity: 'sr', element: 'Verdant', tribe: 'Spirit', cost: 4, power: 4, basePrice: 72,
    ability: { name: 'Golden Canopy', text: 'Create a Treasure token when played.' },
    flavor: 'Every acorn is a promise of something shiny.', motif: 'dryad',
    palette: { a: '#0f2b1e', b: '#205231', c: '#ffd76a', m: '#ffc857', d: '#081910' },
  },
  {
    id: 'tempest-serpent', num: 'SR05', name: 'Tempest Serpent', epithet: 'Live Wire',
    rarity: 'sr', element: 'Storm', tribe: 'Serpent', cost: 5, power: 6, basePrice: 82,
    ability: { name: 'Chain Lightning', text: 'Deal 2 damage to two random enemies.' },
    flavor: 'Do not unplug it. Do not plug it in.', motif: 'serpent',
    palette: { a: '#081b3a', b: '#133d70', c: '#ffe45e', m: '#4cc9f0', d: '#040e20' },
  },
  {
    id: 'shallows-siren', num: 'SR06', name: 'Siren of the Shallows', epithet: 'Sweetest Undertow',
    rarity: 'sr', element: 'Tide', tribe: 'Oracle', cost: 5, power: 4, basePrice: 88,
    ability: { name: "Siren's Call", text: 'Charm an enemy card with 4 or less Power.' },
    flavor: 'Her lullabies have claimed more ships than rocks ever did.', motif: 'siren',
    palette: { a: '#072438', b: '#104360', c: '#7df9ff', m: '#7ef0d0', d: '#04141f' },
  },
  {
    id: 'lantern-lost-hours', num: 'SR07', name: 'Lantern of Lost Hours', epithet: 'Borrowed Time',
    rarity: 'sr', element: 'Aether', tribe: 'Relic', cost: 3, power: 0, basePrice: 150,
    exclusive: 'mags', ability: { name: 'Borrowed Time', text: 'Return a fallen ally to your hand.' },
    flavor: 'Every hour it burns has already happened somewhere.', motif: 'lantern',
    palette: { a: '#171911', b: '#2e4238', c: '#ffcf7a', m: '#d9a45b', d: '#0c0e0a' },
  },
  {
    id: 'saffron-sphinx', num: 'SR08', name: 'Saffron Sphinx', epithet: 'Asker of Riddles',
    rarity: 'sr', element: 'Solar', tribe: 'Oracle', cost: 5, power: 5, basePrice: 92,
    ability: { name: 'Riddle', text: 'Opponent discards a card at random.' },
    flavor: 'The answer is always "a metaphor". It is still annoyed you guessed.', motif: 'sphinx',
    palette: { a: '#382510', b: '#6c4717', c: '#ffe08a', m: '#ffc857', d: '#1d1208' },
  },

  // ── ULTRA RARE ───────────────────────────────────────────────────────────
  {
    id: 'solara-dawnwing', num: 'UR01', name: 'Solara, Dawnwing', epithet: 'The First Morning',
    rarity: 'ur', element: 'Solar', tribe: 'Phoenix', cost: 7, power: 8, basePrice: 190,
    ability: { name: 'Daybreak', text: 'Revive with +2 Power the first time this falls.' },
    flavor: 'Every sunrise is a feather she forgot to take with her.', motif: 'phoenix',
    palette: { a: '#2a0b1f', b: '#7c201f', c: '#ffe66d', m: '#ff9f1c', d: '#14050f' },
  },
  {
    id: 'nyxar-eclipse-stag', num: 'UR02', name: 'Nyxar, the Eclipse Stag', epithet: 'Devourer of Noon',
    rarity: 'ur', element: 'Lunar', tribe: 'Beast', cost: 7, power: 8, basePrice: 220,
    ability: { name: 'Eclipse', text: 'Negate all healing until your next turn.' },
    flavor: 'When its antlers cross the sun, even shadows hold their breath.', motif: 'stag',
    palette: { a: '#06060f', b: '#1d1144', c: '#c4b5fd', m: '#8b7cf6', d: '#03030a' },
  },
  {
    id: 'glass-leviathan', num: 'UR03', name: 'Leviathan of Glass', epithet: 'The Shattered Deep',
    rarity: 'ur', element: 'Tide', tribe: 'Leviathan', cost: 8, power: 9, basePrice: 240,
    ability: { name: 'Maelstrom', text: 'Return all cards with 3 or less Power to their hands.' },
    flavor: 'You see it before you hear it. That is already too late.', motif: 'kraken',
    palette: { a: '#031a2e', b: '#0b3e58', c: '#7ef9ff', m: '#75d5f0', d: '#02101f' },
  },
  {
    id: 'verdant-colossus', num: 'UR04', name: 'Verdant Colossus', epithet: 'The Worldroot Wakes',
    rarity: 'ur', element: 'Verdant', tribe: 'Golem', cost: 8, power: 9, basePrice: 210,
    ability: { name: 'Worldroot', text: 'Summon a 2/2 Sapling in each empty lane.' },
    flavor: 'It has been asleep for a thousand years. It is just stretching.', motif: 'golem',
    palette: { a: '#071f14', b: '#13482c', c: '#ffe08a', m: '#54b56f', d: '#03110a' },
  },
  {
    id: 'gilded-chimera', num: 'UR05', name: 'Gilded Chimera', epithet: 'Zolt\'s Pride and Joy',
    rarity: 'ur', element: 'Solar', tribe: 'Beast', cost: 7, power: 8, basePrice: 360,
    exclusive: 'zolt', ability: { name: 'Alchemy', text: 'Transform any token into a 5/5 Golden Ox.' },
    flavor: '"One previous owner. Very careful. Mostly." — Zolt', motif: 'lion',
    palette: { a: '#1c1024', b: '#421d2e', c: '#ffd166', m: '#ffc857', d: '#0f0813' },
  },

  // ── SECRET HOLO ──────────────────────────────────────────────────────────
  {
    id: 'ouroboros-first-light', num: 'SH01', name: 'Ouroboros of the First Light', epithet: 'End Without End',
    rarity: 'sh', element: 'Aether', tribe: 'Serpent', cost: 9, power: 10, basePrice: 620,
    ability: { name: 'Eternal Return', text: 'When discarded, return this to your hand.' },
    flavor: 'Before the first star opened its eye, it was already circling.', motif: 'ouroboros',
    palette: { a: '#05060f', b: '#1b1638', c: '#ffe66d', m: '#7df9ff', d: '#02030a' },
  },
  {
    id: 'star-eater', num: 'SH02', name: 'Star-Eater, the Hollow King', epithet: 'Hunger Beyond Night',
    rarity: 'sh', element: 'Void', tribe: 'Sovereign', cost: 10, power: 12, basePrice: 760,
    ability: { name: 'Devour', text: 'Consume a card from the market to gain its Power.' },
    flavor: 'The constellations are not patterns. They are places it has already been.', motif: 'voidking',
    palette: { a: '#090416', b: '#2b0c42', c: '#ff5d8f', m: '#b388ff', d: '#04020c' },
  },
  {
    id: 'nyx-unseen', num: 'SH03', name: 'Nyx, The Unseen', epithet: 'Behind the Veil',
    rarity: 'sh', element: 'Lunar', tribe: 'Oracle', cost: 9, power: 9, basePrice: 1150,
    exclusive: 'nyx', ability: { name: 'Behind the Veil', text: "Look at your opponent's hand and steal a card." },
    flavor: 'You have met her before. You just cannot remember when.', motif: 'cat',
    palette: { a: '#06060c', b: '#25113a', c: '#5ff2ff', m: '#c084fc', d: '#030308' },
  },

  // ── SERIES 01 · SECOND LIGHT EXPANSION ───────────────────────────────────
  {
    id: 'lantern-mouse', num: 'C12', name: 'Lantern Mouse', epithet: 'Pocket Ember',
    rarity: 'common', element: 'Ember', tribe: 'Beast', cost: 2, power: 1, basePrice: 7,
    ability: { name: 'Warm Glow', text: 'Adjacent allies gain +1 Power while this card is in play.' },
    flavor: 'It hoards birthday candles. Nobody knows where it finds them.', motif: 'rabbit',
    palette: { a: '#2b160c', b: '#5c2b17', c: '#ffd98a', m: '#e8a06c', d: '#1a0b06' },
  },
  {
    id: 'tide-shell-crab', num: 'C13', name: 'Tide Shell Crab', epithet: 'Carries the Sea',
    rarity: 'common', element: 'Tide', tribe: 'Beast', cost: 2, power: 2, basePrice: 8,
    ability: { name: 'Tide Guard', text: 'Takes 1 less damage on the turn it is played.' },
    flavor: 'Its shell has survived nine summers and one very determined gull.', motif: 'crab',
    palette: { a: '#08263a', b: '#124b63', c: '#8cf2ff', m: '#ff9b7a', d: '#041521' },
  },
  {
    id: 'rain-courier', num: 'C14', name: 'Rain Courier', epithet: 'Neither Sleet Nor Gloom',
    rarity: 'common', element: 'Storm', tribe: 'Avian', cost: 2, power: 1, basePrice: 8,
    ability: { name: 'Second Wind', text: 'When played, draw a card if you control another Storm card.' },
    flavor: 'The forecast is a suggestion. The parcel is not.', motif: 'bird',
    palette: { a: '#101a38', b: '#243a74', c: '#ffe98a', m: '#8fb4ff', d: '#080d20' },
  },
  {
    id: 'grove-fox', num: 'C15', name: 'Grove Fox', epithet: 'Hides in Plain Sight',
    rarity: 'common', element: 'Verdant', tribe: 'Beast', cost: 3, power: 2, basePrice: 9,
    ability: { name: 'Camouflage', text: 'Cannot be targeted on the turn it is played.' },
    flavor: 'You have walked past it every day. It has been keeping count.', motif: 'fox',
    palette: { a: '#0d2e22', b: '#1f5b3c', c: '#c9ffa6', m: '#8fe08a', d: '#06180f' },
  },
  {
    id: 'sapphire-heron', num: 'R10', name: 'Sapphire Heron', epithet: 'Still as Glass',
    rarity: 'rare', element: 'Tide', tribe: 'Avian', cost: 4, power: 4, basePrice: 40,
    ability: { name: 'Patient Strike', text: 'Deals +2 damage to cards that have already attacked.' },
    flavor: 'It waits for the tide. The tide waits for no one, which is awkward.', motif: 'bird',
    palette: { a: '#071c3b', b: '#123d78', c: '#9be7ff', m: '#4b8dff', d: '#040f22' },
  },
  {
    id: 'cinder-lion', num: 'R11', name: 'Cinder Lion', epithet: 'Mane of Falling Stars',
    rarity: 'rare', element: 'Ember', tribe: 'Beast', cost: 4, power: 4, basePrice: 42,
    ability: { name: 'Roaring Blaze', text: 'Deal 1 damage to all opposing cards when played.' },
    flavor: 'The pride calls it "the warm one".', motif: 'lion',
    palette: { a: '#34110b', b: '#7a2a14', c: '#ffd27a', m: '#ff9a45', d: '#1e0805' },
  },
  {
    id: 'mirror-sphinx', num: 'R12', name: 'Mirror Sphinx', epithet: 'Answers With Questions',
    rarity: 'rare', element: 'Aether', tribe: 'Oracle', cost: 4, power: 3, basePrice: 44,
    ability: { name: 'Reflection', text: 'Copy the last ability an opponent played this turn.' },
    flavor: 'It asked the mirror who was fairest. The mirror is still thinking.', motif: 'sphinx',
    palette: { a: '#21143a', b: '#4a2c74', c: '#f0d5ff', m: '#c59bff', d: '#120a20' },
  },
  {
    id: 'stormscale-koi', num: 'SR09', name: 'Stormscale Koi', epithet: 'Thunder in the Shallows',
    rarity: 'sr', element: 'Storm', tribe: 'Beast', cost: 5, power: 6, basePrice: 105,
    ability: { name: 'Chain Lightning', text: 'Deal 2 damage to a random opposing card whenever this attacks.' },
    flavor: 'When it jumps, the clouds applaud.', motif: 'koi',
    palette: { a: '#0b1636', b: '#1c3c84', c: '#ffe66d', m: '#67d8ff', d: '#050a1e' },
  },
  {
    id: 'emberwing-sphinx', num: 'SR10', name: 'Emberwing Sphinx', epithet: 'Keeper of the Last Gate',
    rarity: 'sr', element: 'Solar', tribe: 'Oracle', cost: 5, power: 5, basePrice: 112,
    ability: { name: 'Sunlit Riddle', text: 'Restore 2 Aura whenever you play an Oracle card.' },
    flavor: 'Every door opens for it. Mostly because it is on fire.', motif: 'sphinx',
    palette: { a: '#3a1c08', b: '#8a4416', c: '#fff0b0', m: '#ffc24b', d: '#1f0d04' },
  },
  {
    id: 'aurelia-sunlion', num: 'UR06', name: 'Aurelia, the Sunlion', epithet: 'Crown of High Noon',
    rarity: 'ur', element: 'Solar', tribe: 'Beast', cost: 8, power: 9, basePrice: 330,
    ability: { name: 'Daybreak', text: 'All friendly Solar cards gain +2 Power while Aurelia is in play.' },
    flavor: 'The sun does not rise. It simply gets out of her way.', motif: 'lion',
    palette: { a: '#3d2206', b: '#9a5a12', c: '#fff4c2', m: '#ffd166', d: '#241204' },
  },
  {
    id: 'voltaic-serpent', num: 'UR07', name: 'Voltaic Serpent', epithet: 'The Storm That Coils',
    rarity: 'ur', element: 'Storm', tribe: 'Serpent', cost: 8, power: 9, basePrice: 345,
    ability: { name: 'Overcharge', text: 'Deal 3 damage to a random opposing card at the end of your turn.' },
    flavor: 'The forecast said "scattered showers". The forecast was being optimistic.', motif: 'serpent',
    palette: { a: '#120a33', b: '#2f1c7a', c: '#7df9ff', m: '#b58cff', d: '#07041a' },
  },
  {
    id: 'aeon-dreaming-deep', num: 'SH04', name: 'Aeon, the Dreaming Deep', epithet: 'Where Every Star Goes to Sleep',
    rarity: 'sh', element: 'Aether', tribe: 'Drifter', cost: 10, power: 11, basePrice: 940,
    ability: { name: 'Dream Tide', text: 'Return all cards with Power 4 or less to their owners\' hands.' },
    flavor: 'It has swallowed a thousand suns and still says goodnight to each one.', motif: 'whale',
    palette: { a: '#050a1e', b: '#18245c', c: '#a9f6ff', m: '#7b8cff', d: '#02040f' },
  },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const PACK_ELIGIBLE = CARDS.filter(c => !c.exclusive);

export const PACKS = {
  spark: {
    id: 'spark', name: 'Spark Pack', series: 'Ember Series', price: 45, cards: 3,
    guarantee: 'rare', guaranteeLabel: 'Rare+ guaranteed', tag: 'Budget pick',
    odds: { common: 76, rare: 20, sr: 3.5, ur: 0.4, sh: 0.1 },
    blurb: 'Three bright cards for the price of a sandwich. A guaranteed Rare or better and boosted odds on something shiny.',
    perks: ['3 cards per pack', 'Rare or better guaranteed', 'Lowest entry price'],
    accent: '#ffd166', accent2: '#ff7a59', artSuper: 'EMBER', artBig: 'Spark',
  },
  standard: {
    id: 'standard', name: 'Standard Pack', series: 'Aurora Series', price: 75, cards: 5,
    guarantee: 'rare', guaranteeLabel: 'Rare+ guaranteed', tag: 'Fan favourite',
    odds: { common: 77, rare: 18, sr: 3.9, ur: 0.85, sh: 0.25 },
    blurb: 'Five cards from the Aurora Series with a guaranteed Rare or better. The people\'s pack, now with friendlier odds.',
    perks: ['5 cards per pack', 'Rare or better guaranteed', 'Aurora Series artwork'],
    accent: '#5fe0c2', accent2: '#2b7fff', artSuper: 'AURORA', artBig: 'Standard',
  },
  premium: {
    id: 'premium', name: 'Premium Pack', series: 'Obsidian Series', price: 240, cards: 5,
    guarantee: 'sr', guaranteeLabel: 'Super Rare+ guaranteed', tag: 'SR+ guaranteed',
    odds: { common: 34, rare: 38, sr: 21, ur: 5.5, sh: 1.5 },
    blurb: 'Five cards. One Super Rare or better guaranteed. For hunters who dislike leaving things to chance.',
    perks: ['5 cards per pack', 'Super Rare or better guaranteed', 'Obsidian Series artwork'],
    accent: '#ff7b54', accent2: '#b05cff', artSuper: 'OBSIDIAN', artBig: 'Premium',
  },
  vintage: {
    id: 'vintage', name: 'Vintage Pack', series: 'First Light · 1998', price: 450, cards: 7,
    guarantee: 'sr', guaranteeLabel: 'Super Rare+ guaranteed', tag: '7 cards',
    odds: { common: 18, rare: 36, sr: 36, ur: 8, sh: 2 },
    blurb: 'Seven cards from the original 1998 print run. Thick packs, deep odds, and a real shot at the rainbow.',
    perks: ['7 cards per pack', 'Super Rare or better guaranteed', '1998 First Light foil treatment'],
    accent: '#f4c95d', accent2: '#c4472f', artSuper: 'FIRST LIGHT', artBig: 'Vintage',
  },
  celestial: {
    id: 'celestial', name: 'Celestial Pack', series: 'Celestial Vault', price: 680, cards: 8,
    guarantee: 'ur', guaranteeLabel: 'Ultra Rare+ guaranteed', tag: 'Top-tier pulls',
    odds: { common: 11, rare: 28, sr: 44, ur: 14, sh: 3 },
    blurb: 'Eight vault-sealed cards with an Ultra Rare or better guaranteed. The Archive\'s most generous pack.',
    perks: ['8 cards per pack', 'Ultra Rare or better guaranteed', '44% Super Rare per card'],
    accent: '#b388ff', accent2: '#5ff2ff', artSuper: 'CELESTIAL VAULT', artBig: 'Celestial',
  },
};

export const PACK_ORDER = ['spark', 'standard', 'premium', 'vintage', 'celestial'];

// Pity meter: unlucky packs build charge; a full meter guarantees SR+ on the next rip.
export const PITY = { threshold: 10 };

// Rotating quests — paid in cash + XP. Each active quest tracks progress from a stats baseline.
export const QUESTS = [
  { id: 'q-open-2', title: 'Pack Therapy', desc: 'Open 2 card packs', metric: 'packsOpened', target: 2, cash: 70, xp: 40, icon: 'cards' },
  { id: 'q-open-4', title: 'Foil Frenzy', desc: 'Open 4 card packs', metric: 'packsOpened', target: 4, cash: 150, xp: 80, icon: 'cards' },
  { id: 'q-find-2', title: 'Fresh Ink', desc: 'Discover 2 new cards', metric: 'newDiscoveries', target: 2, cash: 80, xp: 45, icon: 'eye' },
  { id: 'q-find-4', title: 'Binder Bloom', desc: 'Discover 4 new cards', metric: 'newDiscoveries', target: 4, cash: 180, xp: 95, icon: 'binder' },
  { id: 'q-sell-3', title: 'Clear the Spares', desc: 'Quick-sell 3 duplicates', metric: 'dupesSold', target: 3, cash: 60, xp: 35, icon: 'coin' },
  { id: 'q-trade-1', title: 'Handshake Deal', desc: 'Accept 1 collector trade', metric: 'tradesDone', target: 1, cash: 95, xp: 50, icon: 'swap' },
  { id: 'q-trade-2', title: 'Dealmaker', desc: 'Accept 2 collector trades', metric: 'tradesDone', target: 2, cash: 190, xp: 95, icon: 'swap' },
  { id: 'q-bounty-1', title: 'Bounty Hunter', desc: 'Claim 1 bounty reward', metric: 'bountiesClaimed', target: 1, cash: 110, xp: 55, icon: 'crown' },
  { id: 'q-box-1', title: 'Curiosity Killed the Wallet', desc: 'Open 1 mystery box', metric: 'boxesOpened', target: 1, cash: 120, xp: 60, icon: 'box' },
  { id: 'q-stall-1', title: 'Night Shopper', desc: 'Buy 1 card from a Night Market stall', metric: 'vendorBought', target: 1, cash: 90, xp: 45, icon: 'moon' },
  { id: 'q-market-1', title: 'Market Sniping', desc: 'Buy 1 single from the Trade Market', metric: 'marketBought', target: 1, cash: 80, xp: 40, icon: 'market' },
  { id: 'q-list-1', title: 'Stall Owner', desc: 'Sell 1 card from your stall', metric: 'listingsSold', target: 1, cash: 100, xp: 50, icon: 'tag' },
  { id: 'q-rare-1', title: 'Lucky Glimmer', desc: 'Obtain a Super Rare or better card', metric: 'rarePlusFound', target: 1, cash: 90, xp: 50, icon: 'sparkle' },
  { id: 'q-ur-1', title: 'Crown Jewel', desc: 'Obtain an Ultra Rare or better card', metric: 'urPlusFound', target: 1, cash: 200, xp: 110, icon: 'star' },
  { id: 'q-spend-150', title: 'Support the Shop', desc: 'Spend $150 at shops and stalls', metric: 'spent', target: 150, cash: 65, xp: 35, icon: 'bag' },
];

// Permanent achievements — one-time coin + XP payouts.
export const ACHIEVEMENTS = [
  { id: 'a-first-rip', name: 'First Tear', desc: 'Open your first pack', icon: 'cards', cash: 50, xp: 25,
    check: s => s.stats.packsOpened >= 1 },
  { id: 'a-rip-10', name: 'Foil Habit', desc: 'Open 10 packs', icon: 'cards', cash: 150, xp: 70,
    check: s => s.stats.packsOpened >= 10 },
  { id: 'a-rip-25', name: 'Ripmaster', desc: 'Open 25 packs', icon: 'cards', cash: 400, xp: 180,
    check: s => s.stats.packsOpened >= 25 },
  { id: 'a-sr', name: 'Rare Air', desc: 'Discover a Super Rare or better card', icon: 'sparkle', cash: 100, xp: 50,
    check: s => CARDS.some(c => RARITIES[c.rarity].rank >= 2 && s.collection[c.id]?.seen) },
  { id: 'a-ur', name: 'Ultra Instinct', desc: 'Discover an Ultra Rare or better card', icon: 'star', cash: 260, xp: 120,
    check: s => CARDS.some(c => RARITIES[c.rarity].rank >= 3 && s.collection[c.id]?.seen) },
  { id: 'a-sh', name: 'Rainbow Hunter', desc: 'Discover a Secret Holo card', icon: 'crown', cash: 800, xp: 300,
    check: s => CARDS.some(c => RARITIES[c.rarity].rank >= 4 && s.collection[c.id]?.seen) },
  { id: 'a-binder-25', name: 'Quarter Binder', desc: 'Discover 25% of the set', icon: 'binder', cash: 150, xp: 80,
    check: s => CARDS.filter(c => s.collection[c.id]?.seen).length >= Math.ceil(CARDS.length * 0.25) },
  { id: 'a-binder-50', name: 'Halfway to Glory', desc: 'Discover 50% of the set', icon: 'binder', cash: 450, xp: 200,
    check: s => CARDS.filter(c => s.collection[c.id]?.seen).length >= Math.ceil(CARDS.length * 0.5) },
  { id: 'a-binder-100', name: 'Master Curator', desc: 'Discover every card in the set', icon: 'crown', cash: 2500, xp: 800,
    check: s => CARDS.every(c => s.collection[c.id]?.seen) },
  { id: 'a-trade-1', name: 'Good Handshake', desc: 'Accept your first collector trade', icon: 'swap', cash: 100, xp: 50,
    check: s => s.stats.tradesDone >= 1 },
  { id: 'a-trade-5', name: 'Deal Broker', desc: 'Accept 5 collector trades', icon: 'swap', cash: 320, xp: 150,
    check: s => s.stats.tradesDone >= 5 },
  { id: 'a-bounty-1', name: 'On the Board', desc: 'Claim a bounty reward', icon: 'crown', cash: 120, xp: 60,
    check: s => s.stats.bountiesClaimed >= 1 },
  { id: 'a-bounty-5', name: 'Bounty Legend', desc: 'Claim 5 bounty rewards', icon: 'crown', cash: 420, xp: 190,
    check: s => s.stats.bountiesClaimed >= 5 },
  { id: 'a-box-1', name: 'Night Owl', desc: 'Open a Night Market mystery box', icon: 'box', cash: 85, xp: 45,
    check: s => s.stats.boxesOpened >= 1 },
  { id: 'a-exclusive', name: 'Off the Books', desc: 'Own a vendor-exclusive card', icon: 'moon', cash: 350, xp: 160,
    check: s => CARDS.some(c => c.exclusive && (s.collection[c.id]?.count || 0) > 0) },
  { id: 'a-dupes-10', name: 'Dupe Dealer', desc: 'Quick-sell 10 duplicates', icon: 'coin', cash: 150, xp: 70,
    check: s => s.stats.dupesSold >= 10 },
  { id: 'a-list-5', name: 'Market Mogul', desc: 'Sell 5 listings from your stall', icon: 'tag', cash: 300, xp: 140,
    check: s => s.stats.listingsSold >= 5 },
  { id: 'a-buff', name: 'Blessed', desc: 'Claim a free Lumen Blessing', icon: 'sparkle', cash: 50, xp: 25,
    check: s => (s.buff?.claimed || 0) >= 1 },
  { id: 'a-earn-2500', name: 'Coin Collector', desc: 'Earn $2,500 in total', icon: 'coin', cash: 220, xp: 100,
    check: s => s.stats.earned >= 2500 },
  { id: 'a-level-5', name: 'Seasoned Hunter', desc: 'Reach collector level 5', icon: 'bolt', cash: 200, xp: 0,
    check: s => levelInfo(s.xp).level >= 5 },
];

// Free shop item: a recurring no-cost buff that blesses the next few pack rips.
export const FREE_BUFF = {
  id: 'lumen-blessing',
  name: 'Lumen Blessing',
  tagline: 'A free favor from the Archive',
  description: 'Arms a Lucky Streak: your next 3 pack rips roll boosted Rare+ odds. Costs nothing — just claim it when the charm recharges.',
  cooldownMs: 90000,
  packs: 3,
  maxStreak: 9,
};

export const VENDORS = {
  mags: {
    id: 'mags', name: 'Mags Copperpot', stall: "Mags' Copper Cart", species: 'Raccoon magnate',
    quote: 'It fell off a wagon. Which wagon? All of them.',
    color: '#e69a64', color2: '#5fe0c2', avatar: 'raccoon',
    blurb: 'Copper trinkets, questionable provenance, and one very shiny box.',
  },
  zolt: {
    id: 'zolt', name: 'Zolt Goldwhisker', stall: "Zolt's Golden Emporium", species: 'Frog of leisure',
    quote: 'Gold buys gold. That is just science, friend.',
    color: '#f4c95d', color2: '#7de08a', avatar: 'frog',
    blurb: 'Everything is gold-plated, including some of the actual gold.',
  },
  nyx: {
    id: 'nyx', name: 'Madame Nyx', stall: "Nyx's Veiled Bazaar", species: 'Cat, probably',
    quote: 'The box chooses you. I merely take your money.',
    color: '#cf8bff', color2: '#5ff2ff', avatar: 'cat',
    blurb: 'No refunds. No questions. No witnesses. Exclusive cards live here.',
  },
};

export const BOXES = {
  bronze: {
    id: 'bronze', name: 'Bronze Mystery Box', vendor: 'mags', price: 45, tier: 'I',
    tagline: 'Mostly junk. Occasionally brilliant.',
    blurb: 'A dented copper box tied with three kinds of string. Mags swears one of them is lucky.',
    highlights: ['Standard pack · 14%', 'Loose card · 20%', 'Exclusive card chance'],
    accent: '#e69a64', accent2: '#8c5a3c',
    odds: [
      ['Junk', 34], ['Pocket cash · $20–$95', 28], ['Loose card', 20],
      ['Standard pack', 14], ['Hidden $120 bill', 4],
    ],
  },
  gold: {
    id: 'gold', name: 'Gold Mystery Box', vendor: 'zolt', price: 190, tier: 'II',
    tagline: 'Heavy. Shiny. Suspiciously warm.',
    blurb: 'Zolt assures you the gold paint is "mostly decorative" and the contents are "mostly legal".',
    highlights: ['Premium pack · 21%', 'Vintage pack · 9%', 'Chance at Gilded Chimera'],
    accent: '#f4c95d', accent2: '#b47b1c',
    odds: [
      ['Junk', 12], ['Cash · $70–$360', 26], ['Loose card (R–UR)', 24],
      ['Premium pack', 21], ['Vintage pack', 9], ['Golden windfall · $380–$560', 8],
    ],
  },
  black: {
    id: 'black', name: 'Black Market Box', vendor: 'nyx', price: 480, tier: 'III',
    tagline: 'High risk. Higher roll.',
    blurb: 'A velvet-black cube that hums when you hold it. Contains vendor-exclusive cards — or a sock.',
    highlights: ['Exclusive card · 22%', 'Vintage pack · 16%', 'Junk risk · 14%'],
    accent: '#cf8bff', accent2: '#4c1d95',
    odds: [
      ['Junk', 14], ['Big cash · $300–$900', 22], ['Vendor-exclusive card', 22],
      ['Vintage pack', 16], ['High-rarity card', 16], ['Premium pack', 10],
    ],
  },
};

export const BOX_ORDER = ['bronze', 'gold', 'black'];

export const JUNK_ITEMS = {
  bronze: ['One left boot, slightly cursed', 'Bent bottlecap, "vintage"', 'Lucky button (unconfirmed)', 'Bag of warm pocket lint'],
  gold: ['Gold-painted potato', 'Suspicious pocket watch (sticky)', 'Certificate of Almost Authenticity', 'One (1) golden toenail clipping'],
  black: ['Jar of haunted fog', 'Taxidermied pigeon named Greg', 'Sock of Whispers', 'Cursed snow globe (no snow)', 'Mirror that only shows your regrets'],
};

export const CONDITIONS = ['Ungraded · Near Mint', 'Ungraded · Lightly Played', 'Ungraded · Well Loved', 'Ungraded · Mint', 'Ungraded · Slightly Haunted'];

export const TRADE_NPCS = [
  { name: 'Odette Voss', role: 'Lunar Archivist', color: '#8b7cf6' },
  { name: 'Bram "Two-Packs"', role: 'Market Regular', color: '#ff9f45' },
  { name: 'Juniper Quill', role: 'Bounty Broker', color: '#58d6b0' },
  { name: 'The Collector', role: 'Knows Your Binder', color: '#ff6a9a' },
  { name: 'Old Morrow', role: 'Retired Champion', color: '#6eb4ff' },
  { name: 'Tessa Vane', role: 'Fence & Philanthropist', color: '#ffd166' },
];

export const RARITY_WEIGHTS = {
  bronze: { common: 55, rare: 33, sr: 10 },
  gold: { rare: 48, sr: 38, ur: 8 },
  black: { sr: 55, ur: 45 },
};

export const XP_TABLE = [0, 100, 220, 380, 580, 820, 1100, 1420, 1780, 2180, 2620, 3100, 3620];
export const LEVEL_TITLES = [
  'Novice Hunter', 'Curio Collector', 'Card Sniper', 'Binder Scholar', 'Aether Trader',
  'Market Regular', 'Vault Keeper', 'Holo Chaser', 'Night Market Legend', 'Master Curator',
  'Grand Archivist', 'Living Myth',
];

export function levelInfo(totalXp) {
  let level = 1;
  while (level < XP_TABLE.length && totalXp >= XP_TABLE[level]) level++;
  const base = XP_TABLE[level - 1] || 0;
  const next = XP_TABLE[level] ?? (base + 500);
  const maxed = level >= XP_TABLE.length && totalXp >= next;
  return {
    level,
    title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)],
    into: Math.max(0, totalXp - base),
    need: next - base,
    next,
    maxed: level >= XP_TABLE.length,
  };
}

export function packSecretChance(pack) {
  const per = (pack.odds.sh || 0) / 100;
  return 1 - Math.pow(1 - per, pack.cards);
}

export function packSrPlusChance(pack) {
  const per = ((pack.odds.sr || 0) + (pack.odds.ur || 0) + (pack.odds.sh || 0)) / 100;
  return 1 - Math.pow(1 - per, pack.cards);
}
