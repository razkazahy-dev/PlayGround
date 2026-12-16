/* ============================================================
   ASTRAL FRACTURE — Card Data
   Semua teks permainan dalam Bahasa Indonesia.
   ============================================================ */
window.AF = (function () {
  const RARITIES = {
    fracture: { key: 'fracture', name: 'Fracture', tier: 'Common', color: '#7fd8d2', glow: 'rgba(127,216,210,.55)', rank: 1 },
    riftborn: { key: 'riftborn', name: 'Riftborn', tier: 'Rare', color: '#9b8cff', glow: 'rgba(155,140,255,.6)', rank: 2 },
    voidmarked: { key: 'voidmarked', name: 'Voidmarked', tier: 'Epic', color: '#ff5f8f', glow: 'rgba(255,95,143,.6)', rank: 3 },
    sovereign: { key: 'sovereign', name: 'Astral Sovereign', tier: 'Legendary', color: '#f2cf86', glow: 'rgba(242,207,134,.65)', rank: 4 },
  };

  const TYPES = {
    entity: { key: 'entity', name: 'Entity', glyph: '◈', desc: 'Makhluk yang menyeberang dari sisi astral. Hidup di lane, menyerang, dan bisa berevolusi lewat Awaken.' },
    rift: { key: 'rift', name: 'Rift', glyph: '⌁', desc: 'Retakan realitas yang dirumuskan menjadi efek sekali pakai. Selalu menambah Fracture.' },
    relic: { key: 'relic', name: 'Relic', glyph: '◇', desc: 'Artefak yang menempel pada Warden. Memberi efek terus-menerus selama berada di Relic Row.' },
    echo: { key: 'echo', name: 'Echo', glyph: '≈', desc: 'Gema, kutukan, dan litani. Ditempelkan pada Entity untuk mengubah takdirnya.' },
  };

  /* ---------- 22 kartu ---------- */
  const CARDS = {
    /* ===== ENTITIES ===== */
    veyra: {
      id: 'veyra', name: 'Veyra, the Hollow Saint', type: 'entity', rarity: 'sovereign', cost: 5, atk: 4, hp: 5,
      text: 'Saat Veyra melukai Warden musuh, Fracture +1.',
      awaken: '+2/+2 dan Bulwark.',
      flavor: 'Ia berdoa pada langit yang tak lagi menjawab. Langit, karena kebiasaan, tetap mendengar.',
      featured: true, art: 'saint',
    },
    choir: {
      id: 'choir', name: 'Choir of the Broken Sky', type: 'entity', rarity: 'riftborn', cost: 2, atk: 1, hp: 3,
      text: 'Setiap kali sebuah Entity mati, Choir mendapat +1/+1.',
      awaken: '+1/+2. Hymn: akhir giliranmu, 1 damage ke Warden musuh.',
      flavor: 'Mereka menyanyikan nama-nama bintang yang sudah lama padam.',
      featured: true, art: 'choir', flags: ['hymn'],
    },
    nyx: {
      id: 'nyx', name: 'Nyx, the Riftborn Blade', type: 'entity', rarity: 'voidmarked', cost: 3, atk: 3, hp: 2,
      text: 'Riftstep. (Bisa menyerang saat dipanggil.)',
      awaken: 'Beri 2 damage ke Entity di lane seberang.',
      flavor: 'Bilahnya ditempa dari celah di antara dua malam.',
      featured: true, art: 'blade', flags: ['riftstep'],
    },
    gatewarden: {
      id: 'gatewarden', name: 'Warden of the Cracked Gate', type: 'entity', rarity: 'fracture', cost: 2, atk: 2, hp: 3,
      text: 'Bulwark. (Musuh harus menyerangnya lebih dulu.)',
      awaken: '+1/+2.',
      flavor: 'Gerbang itu sudah runtuh. Ia tetap berjaga, karena tak tahu harus ke mana.',
      art: 'warden', flags: ['bulwark'],
    },
    penitent: {
      id: 'penitent', name: 'Penitent of the Ninth Hour', type: 'entity', rarity: 'fracture', cost: 1, atk: 1, hp: 2,
      text: 'Saat mati: Fracture +1 dan draw 1.',
      awaken: '+1/+1.',
      flavor: 'Jam kesembilan tidak pernah berakhir di kota ini.',
      art: 'penitent',
    },
    seraph: {
      id: 'seraph', name: 'Thorn-Crowned Seraph', type: 'entity', rarity: 'riftborn', cost: 4, atk: 4, hp: 4,
      text: 'Saat dipanggil: 1 damage ke semua Entity musuh.',
      awaken: '+2/+2.',
      flavor: 'Mahkotanya duri. Sayapnya retakan.',
      art: 'seraph',
    },
    nullith: {
      id: 'nullith', name: 'Nullith, the Silent Chorus', type: 'entity', rarity: 'voidmarked', cost: 4, atk: 3, hp: 6,
      text: 'Echo yang kamu mainkan berbiaya 1 lebih murah.',
      awaken: 'Draw 2 kartu.',
      flavor: 'Ia tidak berbicara. Ia hanya membuat dunia ikut bergetar.',
      art: 'nullith',
    },
    bride: {
      id: 'bride', name: 'The Hollow Bride', type: 'entity', rarity: 'voidmarked', cost: 3, atk: 2, hp: 4,
      text: 'Saat kamu Seal sebuah kartu, gain 1 Aether.',
      awaken: '2 damage ke Warden musuh dan heal 2.',
      flavor: 'Gaunnya dijahit dari janji-janji yang batal.',
      art: 'bride',
    },
    leviathan: {
      id: 'leviathan', name: 'Astral Leviathan', type: 'entity', rarity: 'sovereign', cost: 6, atk: 7, hp: 7,
      text: 'Biaya 1 lebih murah untuk setiap 2 Fracture.',
      awaken: '3 damage ke semua Entity lain.',
      flavor: 'Ia berenang di ruang kosong, dan ruang kosong itu yang tenggelam.',
      art: 'leviathan',
    },

    /* ===== RIFTS ===== */
    sundering: {
      id: 'sundering', name: 'The Sundering', type: 'rift', rarity: 'sovereign', cost: 6,
      text: '3 damage ke semua Entity. Fracture +2. Jika Fracture ≥ 7, 3 damage ke Warden musuh.',
      flavor: 'Langit tidak runtuh. Langit dibuka.',
      featured: true, art: 'rift',
    },
    lance: {
      id: 'lance', name: 'Fracture Lance', type: 'rift', rarity: 'fracture', cost: 1,
      text: '3 damage ke satu Entity. Fracture +1.',
      flavor: 'Satu tusukan. Satu retakan. Satu nama yang terhapus.',
      art: 'rift', target: { side: 'any', kind: 'entity' },
    },
    vespers: {
      id: 'vespers', name: 'Starfall Vespers', type: 'rift', rarity: 'riftborn', cost: 3,
      text: '2 damage ke semua Entity musuh. Fracture +1.',
      flavor: 'Doa malam yang dijawab oleh bintang jatuh.',
      art: 'rift',
    },
    riftwalk: {
      id: 'riftwalk', name: 'Riftwalk', type: 'rift', rarity: 'riftborn', cost: 2,
      text: 'Kembalikan satu Entity ke tangan pemiliknya. Fracture +1.',
      flavor: 'Langkah kecil ke samping realitas.',
      art: 'rift', target: { side: 'any', kind: 'entity' },
    },
    remembers: {
      id: 'remembers', name: 'The Sky Remembers', type: 'rift', rarity: 'voidmarked', cost: 4,
      text: 'Draw 3 kartu, lalu discard 1 secara acak. Fracture +1.',
      flavor: 'Langit menyimpan setiap luka. Ia hanya tidak pernah memaafkan.',
      art: 'rift',
    },
    unmaking: {
      id: 'unmaking', name: 'Chorus of Unmaking', type: 'rift', rarity: 'voidmarked', cost: 5,
      text: 'Hancurkan satu Entity. Fracture +2.',
      flavor: 'Nyanyian yang menghapus penyanyinya.',
      art: 'rift', target: { side: 'any', kind: 'entity' },
    },

    /* ===== RELICS ===== */
    crown: {
      id: 'crown', name: 'Crown of the Blind Star', type: 'relic', rarity: 'voidmarked', cost: 2,
      text: 'Awal giliranmu: Fracture +1 dan gain 1 Aether.',
      awaken: 'Draw 2 kartu.',
      flavor: 'Siapa pun yang memakainya melihat segalanya — kecuali dirinya.',
      featured: true, art: 'crown',
    },
    sextant: {
      id: 'sextant', name: 'Sextant of Dead Stars', type: 'relic', rarity: 'fracture', cost: 1,
      text: 'Awal giliranmu: jika Fracture ≥ 5, draw 1 kartu.',
      awaken: 'Gain 2 Aether.',
      flavor: 'Ia menunjuk ke arah bintang yang sudah mati ribuan tahun.',
      art: 'sextant',
    },
    mirror: {
      id: 'mirror', name: 'Mirror of the First Wound', type: 'relic', rarity: 'riftborn', cost: 3,
      text: 'Saat Warden-mu menerima damage: Fracture +1 dan 1 damage ke Warden musuh.',
      awaken: 'Heal 3 Vitality.',
      flavor: 'Luka pertama tidak pernah sembuh. Ia hanya berpindah.',
      art: 'mirror',
    },

    /* ===== ECHOES ===== */
    echoLast: {
      id: 'echoLast', name: 'Echo of the Last Warden', type: 'echo', rarity: 'riftborn', cost: 1,
      text: 'Tempelkan ke Entity: +1/+2. Saat Entity itu mati: Fracture +2 dan draw 1.',
      flavor: 'Warden terakhir tidak mati. Ia hanya dipecah menjadi gema.',
      featured: true, art: 'echo', target: { side: 'ally', kind: 'entity' }, attach: { atk: 1, hp: 2 },
    },
    whisper: {
      id: 'whisper', name: 'Whisper of the Void', type: 'echo', rarity: 'fracture', cost: 1,
      text: 'Kutuk Entity musuh: -1/-1. Saat Entity itu mati: Fracture +1.',
      flavor: 'Bisikan itu tidak datang dari luar. Ia selalu ada di dalam.',
      art: 'echo', target: { side: 'enemy', kind: 'entity' }, attach: { atk: -1, hp: -1 }, curse: true,
    },
    litany: {
      id: 'litany', name: 'Litany of Broken Names', type: 'echo', rarity: 'riftborn', cost: 2,
      text: 'Tempelkan ke Entity: +2/+0 dan dapat menyerang segera.',
      flavor: 'Setiap nama yang diucapkan membuat satu bintang lupa cara bersinar.',
      art: 'echo', target: { side: 'ally', kind: 'entity' }, attach: { atk: 2, hp: 0 },
    },
    hollowChorus: {
      id: 'hollowChorus', name: 'The Hollow Chorus', type: 'echo', rarity: 'voidmarked', cost: 3,
      text: 'Tempelkan ke Entity: saat ia menyerang, Fracture +1 dan 1 damage ke Warden musuh.',
      flavor: 'Suara ratusan yang tidak pernah dilahirkan.',
      art: 'echo', target: { side: 'ally', kind: 'entity' }, attach: { atk: 0, hp: 0 },
    },
  };

  /* Deck 28 kartu — kurva biaya 1..6 */
  const DECK_LIST = [
    'penitent', 'penitent', 'lance', 'lance', 'sextant', 'echoLast', 'whisper', 'whisper',
    'gatewarden', 'gatewarden', 'choir', 'choir', 'riftwalk', 'crown', 'litany',
    'nyx', 'nyx', 'bride', 'mirror', 'hollowChorus', 'vespers',
    'seraph', 'nullith', 'remembers',
    'veyra', 'unmaking',
    'leviathan', 'sundering',
  ];

  /* Link: kombinasi kartu di papan */
  const LINKS = [
    {
      id: 'hollowHymn', name: 'Hollow Hymn', cards: ['veyra', 'choir'],
      desc: 'Akhir giliranmu: 2 damage ke semua Entity musuh dan heal Warden 2.',
      lore: 'Ketika orang suci yang kosong bertemu paduan suara yang patah, langit menyanyikan satu bait terakhir.',
      color: '#9b8cff',
    },
    {
      id: 'eventide', name: 'Eventide Convergence', cards: ['nyx', 'crown'],
      desc: 'Serangan Nyx juga memberi 2 damage ke Warden musuh.',
      lore: 'Mahkota menuntun bilah; bilah menemukan jantung dunia.',
      color: '#ff5f8f',
    },
    {
      id: 'lastLitany', name: 'The Last Litany', cards: ['seraph', 'bride', 'echoLast'],
      desc: 'Awal giliranmu: heal 2 dan Fracture +1.',
      lore: 'Tiga suara yang seharusnya tidak pernah bertemu, menyanyikan nama Warden terakhir.',
      color: '#f2cf86',
    },
  ];

  const FRACTURE_STEPS = [
    { at: 3, name: 'Starfall', desc: '1 damage ke semua Entity.' },
    { at: 6, name: 'Void Tithe', desc: 'Kedua pemain draw 1, lalu discard 1 acak.' },
    { at: 9, name: 'Sovereign’s Descent', desc: 'Setiap pemain memanggil Entity acak dari deck ke lane kosong.' },
    { at: 10, name: 'Astral Collapse', desc: '6 damage ke Warden lawan dari pemain terakhir yang menaikkan gauge. Gauge kembali ke 0.' },
  ];

  function card(id) { return CARDS[id]; }

  return { RARITIES, TYPES, CARDS, DECK_LIST, LINKS, FRACTURE_STEPS, card };
})();
