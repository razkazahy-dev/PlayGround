// ============================================================
// SECOND CHANCE — Data dunia, katalog produk, pasar & NPC
// Semua harga adalah simulasi internal game (IDR).
// ============================================================

export const START_DATE = '2026-12-19';
export const APP_VERSION = 4; // v4: Marketplace App, ekspansi kategori & Random Hunting Encounter
export const SAVE_KEY = 'second-chance-save-v1';
export const NEGOTIATION_ENGINE_VERSION = 3;
export const MARKETPLACE_VERSION = 4;
export const HUNT_ENCOUNTER_VERSION = 4;

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const PHASE_NAMES = ['Pagi', 'Siang', 'Sore', 'Malam'];
export const DAY_START = 7 * 60; // 07:00
export const DAY_END = 23 * 60;  // 23:00

export const CATEGORIES = {
  electronics: { label: 'Elektronik', short: 'Elektronik', icon: '⚡', color: '#6FB7FF' },
  fashion: { label: 'Fashion & Sneakers', short: 'Fashion', icon: '👟', color: '#FF8A3D' },
  watches: { label: 'Jam Tangan', short: 'Jam', icon: '⌚', color: '#D9FF5B' },
  vehicles: { label: 'Kendaraan', short: 'Kendaraan', icon: '🏍️', color: '#FF6B6B' },
  collectibles: { label: 'Kolektibel', short: 'Kolektibel', icon: '🧸', color: '#C79BFF' },
  furniture: { label: 'Furnitur', short: 'Furnitur', icon: '🪑', color: '#E8B26B' },
  bikes: { label: 'Sepeda & E-Bike', short: 'Sepeda', icon: '🚲', color: '#5BE7C4' },
  music: { label: 'Alat Musik', short: 'Musik', icon: '🎸', color: '#FFB86B' },
  outdoor: { label: 'Olahraga & Outdoor', short: 'Outdoor', icon: '🏕️', color: '#8BD17C' },
  tools: { label: 'Peralatan & Bengkel', short: 'Peralatan', icon: '🛠️', color: '#A8B3C4' },
  antiques: { label: 'Antik & Seni', short: 'Antik', icon: '🏺', color: '#D6A96B' },
  office: { label: 'Usaha & Kantor', short: 'Usaha', icon: '🏢', color: '#9AB6FF' },
  aftermarket: { label: 'Aftermarket & Modifikasi', short: 'Aftermarket', icon: '🔧', color: '#FF9F43' },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES);

export const VEHICLE_CONDITION_ORDER = ['Brand New', 'Like New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Project Car', 'Damaged', 'Salvage'];
export const CONDITION_ORDER = ['Brand New', 'Like New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor', 'Project Car', 'Damaged', 'Salvage', 'Parts Only'];
// Nilai relatif terhadap kondisi "Excellent" (basis harga template).
export const CONDITION_FACTOR = {
  'Brand New': 1.2,
  'Like New': 1.1,
  'Excellent': 1.0,
  'Very Good': 0.91,
  'Good': 0.82,
  'Fair': 0.62,
  'Poor': 0.4,
  'Project Car': 0.4,
  'Damaged': 0.27,
  'Salvage': 0.15,
  'Parts Only': 0.15,
};
export const CONDITION_LABELS = {
  'Brand New': 'Baru segel',
  'Like New': 'Mulus seperti baru',
  'Excellent': 'Sangat mulus',
  'Very Good': 'Kondisi sangat baik',
  'Good': 'Pemakaian wajar',
  'Fair': 'Ada minus kosmetik / pemakaian berat',
  'Poor': 'Perlu perbaikan',
  'Project Car': 'Mobil proyek / perlu restorasi',
  'Damaged': 'Rusak / bekas insiden',
  'Salvage': 'Salvage / hanya untuk suku cadang',
  'Parts Only': 'Hanya untuk sparepart',
};

// Musiman: drift target indeks per kategori tiap bulan (Jan–Des).
export const SEASONAL = {
  electronics: [1.0, 0.99, 0.985, 1.0, 1.0, 1.0, 1.005, 1.0, 1.0, 1.01, 1.035, 1.05],
  fashion: [0.98, 0.975, 0.985, 1.0, 1.0, 1.005, 1.01, 1.0, 0.995, 1.0, 1.03, 1.055],
  watches: [1.0, 1.0, 1.0, 1.0, 1.0, 0.995, 1.0, 1.0, 1.0, 1.0, 1.015, 1.025],
  vehicles: [1.0, 0.99, 1.0, 1.0, 1.015, 1.02, 1.005, 0.995, 1.0, 1.0, 1.0, 1.01],
  collectibles: [1.0, 1.0, 0.995, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.01, 1.025, 1.04],
  furniture: [1.0, 0.99, 0.99, 1.0, 1.0, 1.0, 1.005, 1.0, 0.995, 1.0, 1.015, 1.025],
  bikes: [0.99, 0.995, 1.0, 1.005, 1.01, 1.015, 1.02, 1.015, 1.01, 1.005, 1.0, 0.995],
  music: [1.0, 1.0, 1.005, 1.005, 1.0, 1.0, 1.01, 1.01, 1.0, 1.0, 1.01, 1.02],
  outdoor: [0.99, 1.0, 1.0, 1.01, 1.015, 1.02, 1.02, 1.01, 1.0, 1.0, 0.995, 0.99],
  tools: [1.0, 1.0, 1.0, 1.005, 1.005, 1.0, 1.0, 1.0, 1.005, 1.005, 1.01, 1.01],
  antiques: [1.0, 0.995, 1.0, 1.0, 1.005, 1.0, 1.0, 1.0, 1.0, 1.01, 1.02, 1.03],
  office: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.995, 0.995, 1.0, 1.0, 1.0, 1.0],
  aftermarket: [1.0, 0.995, 1.0, 1.005, 1.01, 1.015, 1.01, 1.0, 1.0, 1.01, 1.025, 1.035],
};

// ============================================================
// HUB / LOKASI PASAR
// Koordinat aproximasi (km) untuk menghitung jarak & ongkos jalan.
// sellBoost: peluang pembeli saat Anda berada di hub tersebut.
// supply: bobot kategori barang yang muncul di hub.
// ============================================================
export const HUBS = [
  {
    id: 'senen', name: 'Pasar Barang Bekas Senen', short: 'Pasar Senen', area: 'Jakarta Pusat',
    x: 2, y: 1, tagline: 'Surga barang loak & tawar-menawar keras',
    desc: 'Pasar loak paling ramai di Jakarta. Banyak barang murah, tapi kondisi dan keaslian wajib dicek. Penjualnya berpengalaman menghadapi pemburu barang.',
    askingBias: 0.93, competition: 0.85, inspectBase: 35000,
    supply: { electronics: 1.0, fashion: 0.9, watches: 0.9, vehicles: 0.35, collectibles: 1.1, furniture: 0.8 },
    sellBoost: { electronics: 1.02, fashion: 1.0, watches: 0.95, vehicles: 0.7, collectibles: 1.1, furniture: 0.95 },
    color: '#6FB7FF', accent: 'Loak',
  },
  {
    id: 'glodok', name: 'Electronic District Glodok', short: 'Glodok', area: 'Jakarta Barat',
    x: -1, y: -1, tagline: 'Gadget, laptop, kamera, semua ada',
    desc: 'Pusat elektronik & komputer. Stok paling banyak untuk gadget dan aksesori, persaingan penjual rapat, dan pembeli elektronik sering datang ke sini.',
    askingBias: 0.96, competition: 1.0, inspectBase: 35000,
    supply: { electronics: 1.9, fashion: 0.35, watches: 0.55, vehicles: 0.3, collectibles: 0.6, furniture: 0.45 },
    sellBoost: { electronics: 1.15, fashion: 0.9, watches: 0.95, vehicles: 0.75, collectibles: 0.95, furniture: 0.85 },
    color: '#4EA8FF', accent: 'Elektronik',
  },
  {
    id: 'thrift', name: 'Thrift District Kemang', short: 'Thrift Kemang', area: 'Jakarta Selatan',
    x: -4, y: 8, tagline: 'Thrift kurasi, sneaker, & vintage wear',
    desc: 'Deretan toko thrift dan distro kurasi di Kemang. Barang fashion vintage dan sneaker sering muncul, pembelinya muda dan berani bayar untuk barang autentik.',
    askingBias: 0.95, competition: 0.95, inspectBase: 30000,
    supply: { electronics: 0.35, fashion: 2.0, watches: 0.45, vehicles: 0.2, collectibles: 0.7, furniture: 0.5 },
    sellBoost: { electronics: 0.9, fashion: 1.22, watches: 0.95, vehicles: 0.8, collectibles: 1.0, furniture: 0.95 },
    color: '#FF8A3D', accent: 'Thrift',
  },
  {
    id: 'pik', name: 'Luxury Watch Dealers PIK', short: 'Watch Dealers PIK', area: 'Jakarta Utara',
    x: 0, y: -12, tagline: 'Jam mewah, harga mewah, verifikasi ketat',
    desc: 'Dealer jam tangan mapan di Pantai Indah Kapuk. Barang high-end lebih sering muncul, tapi modal besar dan risiko replika tinggi. Pembeli di sini sangat peduli keaslian dan box & papers.',
    askingBias: 1.03, competition: 1.05, inspectBase: 50000,
    supply: { electronics: 0.25, fashion: 0.8, watches: 2.2, vehicles: 0.45, collectibles: 0.5, furniture: 0.25 },
    sellBoost: { electronics: 0.85, fashion: 1.05, watches: 1.18, vehicles: 0.95, collectibles: 0.9, furniture: 0.8 },
    color: '#D9FF5B', accent: 'Luxury',
  },
  {
    id: 'kemayoran', name: 'Dealer Kendaraan Kemayoran', short: 'Kemayoran', area: 'Jakarta Pusat',
    x: 2, y: -2, tagline: 'Motor & mobil bekas, cek dokumen!',
    desc: 'Kawasan dealer dan showroom kendaraan bekas. Harga bisa sangat menarik kalau Anda jeli, tetapi inspeksi lebih lama dan dokumen (STNK, BPKB, pajak) wajib dicek.',
    askingBias: 1.0, competition: 0.9, inspectBase: 100000,
    supply: { electronics: 0.15, fashion: 0.2, watches: 0.35, vehicles: 2.5, collectibles: 0.25, furniture: 0.2 },
    sellBoost: { electronics: 0.8, fashion: 0.8, watches: 0.9, vehicles: 1.15, collectibles: 0.8, furniture: 0.8 },
    color: '#FF6B6B', accent: 'Otomotif',
  },
  {
    id: 'scbd', name: 'Auction House & SCBD', short: 'Balai Lelang SCBD', area: 'Jakarta Selatan',
    x: -1, y: 4, tagline: 'Lelang, kolektor kakap, & pembeli kelas atas',
    desc: 'Balai lelang dan kawasan bisnis SCBD. Lelang barang langka rutin digelar, harga bisa di atas pasar, dan pembeli kelas atas mencari barang premium.',
    askingBias: 1.06, competition: 1.1, inspectBase: 50000,
    supply: { electronics: 0.5, fashion: 0.9, watches: 1.1, vehicles: 0.45, collectibles: 1.15, furniture: 0.6 },
    sellBoost: { electronics: 0.95, fashion: 1.1, watches: 1.16, vehicles: 1.05, collectibles: 1.1, furniture: 1.0 },
    color: '#C79BFF', accent: 'Premium',
  },
  {
    id: 'cakung', name: 'Warehouse District Cakung', short: 'Gudang Cakung', area: 'Jakarta Timur',
    x: 10, y: -3, tagline: 'Clearance, stok gudang, & barang segera laku',
    desc: 'Gudang distributor dan pusat clearance sale. Harga modal paling rendah, tapi barang umumnya dijual apa adanya dan bisa menumpuk.',
    askingBias: 0.9, competition: 0.75, inspectBase: 40000,
    supply: { electronics: 1.15, fashion: 0.9, watches: 0.35, vehicles: 0.35, collectibles: 0.75, furniture: 1.3 },
    sellBoost: { electronics: 1.05, fashion: 0.95, watches: 0.85, vehicles: 0.8, collectibles: 0.9, furniture: 1.05 },
    color: '#A8B3C4', accent: 'Gudang',
  },
  {
    id: 'kalimalang', name: 'Sentra Furnitur Kalimalang', short: 'Furnitur Kalimalang', area: 'Jakarta Timur',
    x: 9, y: 6, tagline: 'Furnitur kayu, sofa, & barang antik',
    desc: 'Sentra furnitur dan kerajinan kayu. Barang besar, ongkos kirim mahal, tapi pembeli serius dan margin bisa tebal kalau berhasil negosiasi.',
    askingBias: 0.95, competition: 0.7, inspectBase: 45000,
    supply: { electronics: 0.15, fashion: 0.15, watches: 0.2, vehicles: 0.25, collectibles: 0.35, furniture: 2.8 },
    sellBoost: { electronics: 0.7, fashion: 0.75, watches: 0.75, vehicles: 0.75, collectibles: 0.85, furniture: 1.24 },
    color: '#E8B26B', accent: 'Furnitur',
  },
  {
    id: 'collectors', name: 'Komunitas Kolektor Kemang', short: 'Kolektor Kemang', area: 'Jakarta Selatan',
    x: -4, y: 7, tagline: 'Diecast, kartu, figure, & memorabilia',
    desc: 'Titik kumpul kolektor dan penjual barang langka. Barang jarang sering muncul di sini dengan harga wajar, tetapi pembeli sangat paham harga dan keaslian.',
    askingBias: 1.0, competition: 1.0, inspectBase: 30000,
    supply: { electronics: 0.35, fashion: 0.55, watches: 0.5, vehicles: 0.25, collectibles: 2.7, furniture: 0.25 },
    sellBoost: { electronics: 0.9, fashion: 0.95, watches: 0.95, vehicles: 0.8, collectibles: 1.25, furniture: 0.85 },
    color: '#C79BFF', accent: 'Kolektibel',
  },
];

const AFTERMARKET_HUB_SUPPLY = { senen: 0.65, glodok: 0.35, thrift: 0.25, pik: 0.4, kemayoran: 1.9, scbd: 0.8, cakung: 1.35, kalimalang: 0.55, collectors: 0.45 };
const AFTERMARKET_HUB_SELL = { senen: 0.95, glodok: 0.8, thrift: 0.8, pik: 0.95, kemayoran: 1.22, scbd: 1.08, cakung: 1.0, kalimalang: 0.9, collectors: 0.95 };
for (const h of HUBS) {
  h.supply.aftermarket = AFTERMARKET_HUB_SUPPLY[h.id] ?? 0.5;
  h.sellBoost.aftermarket = AFTERMARKET_HUB_SELL[h.id] ?? 1.0;
}

// Suplai & peluang jual untuk enam kategori ekspansi baru.
const EXPANSION_HUB_SUPPLY = {
  bikes:     { senen: 0.8, glodok: 0.45, thrift: 0.85, pik: 0.2, kemayoran: 1.45, scbd: 0.35, cakung: 0.55, kalimalang: 0.4, collectors: 0.35 },
  music:     { senen: 0.6, glodok: 0.5, thrift: 0.75, pik: 0.35, kemayoran: 0.25, scbd: 0.5, cakung: 0.45, kalimalang: 0.65, collectors: 0.55 },
  outdoor:   { senen: 0.75, glodok: 0.35, thrift: 0.5, pik: 0.25, kemayoran: 0.5, scbd: 0.35, cakung: 0.7, kalimalang: 0.4, collectors: 0.3 },
  tools:     { senen: 0.8, glodok: 0.55, thrift: 0.4, pik: 0.25, kemayoran: 0.9, scbd: 0.3, cakung: 1.3, kalimalang: 1.0, collectors: 0.35 },
  antiques:  { senen: 1.0, glodok: 0.25, thrift: 0.65, pik: 0.5, kemayoran: 0.2, scbd: 0.95, cakung: 0.35, kalimalang: 0.85, collectors: 1.35 },
  office:    { senen: 0.5, glodok: 1.1, thrift: 0.45, pik: 0.45, kemayoran: 0.3, scbd: 0.9, cakung: 1.25, kalimalang: 1.1, collectors: 0.3 },
};
const EXPANSION_HUB_SELL = {
  bikes:     { senen: 0.98, glodok: 0.85, thrift: 1.05, pik: 0.9, kemayoran: 1.15, scbd: 0.98, cakung: 0.95, kalimalang: 0.9, collectors: 0.88 },
  music:     { senen: 0.98, glodok: 0.92, thrift: 1.04, pik: 0.9, kemayoran: 0.85, scbd: 1.02, cakung: 0.92, kalimalang: 0.95, collectors: 1.0 },
  outdoor:   { senen: 0.98, glodok: 0.88, thrift: 0.95, pik: 0.95, kemayoran: 0.88, scbd: 1.0, cakung: 0.96, kalimalang: 0.92, collectors: 0.88 },
  tools:     { senen: 1.0, glodok: 0.98, thrift: 0.85, pik: 0.82, kemayoran: 1.05, scbd: 0.88, cakung: 1.02, kalimalang: 0.96, collectors: 0.85 },
  antiques:  { senen: 1.02, glodok: 0.85, thrift: 0.95, pik: 1.0, kemayoran: 0.85, scbd: 1.12, cakung: 0.82, kalimalang: 1.05, collectors: 1.18 },
  office:    { senen: 0.92, glodok: 1.04, thrift: 0.86, pik: 0.86, kemayoran: 0.85, scbd: 0.98, cakung: 1.0, kalimalang: 0.98, collectors: 0.88 },
};
for (const h of HUBS) {
  for (const cat of Object.keys(EXPANSION_HUB_SUPPLY)) {
    h.supply[cat] = EXPANSION_HUB_SUPPLY[cat][h.id] ?? 0.5;
    h.sellBoost[cat] = EXPANSION_HUB_SELL[cat][h.id] ?? 1.0;
  }
}

export const HOME_HUB = {
  id: 'home', name: 'Rumah Razz', short: 'Rumah', area: 'Kemang, Jakarta Selatan',
  x: -5, y: 8, tagline: 'Basis utama', inspectionBase: 0,
  sellBoost: {
    electronics: 1.0, fashion: 1.0, watches: 1.0, vehicles: 1.0, collectibles: 1.0, furniture: 1.0,
    bikes: 1.0, music: 1.0, outdoor: 1.0, tools: 1.0, antiques: 1.0, office: 1.0, aftermarket: 1.0,
  },
  supply: {}, color: '#F5F1E8',
};

export function getHub(id) {
  if (id === 'home') return HOME_HUB;
  return HUBS.find(h => h.id === id) || HOME_HUB;
}

// ============================================================
// TEMPLATE PRODUK
// base = estimasi harga pasar 2026 untuk kondisi Excellent, autentik, cukup lengkap.
// retail = harga ritel saat rilis. rarity/demand 1–5. difficulty 1–5 (makin tinggi makin susah dijual).
// ============================================================
export const TEMPLATES = [
  // ---------------- ELECTRONICS ----------------
  { id: 'ELC-001', category: 'electronics', subcat: 'Smartphone', brand: 'Apple', model: 'iPhone 13 128GB', year: 2021, retail: 14999000, base: 8800000, rarity: 3, demand: 5, difficulty: 1, depreciation: 0.17, size: 'small', icon: '📱', completeness: 0.75 },
  { id: 'ELC-002', category: 'electronics', subcat: 'Smartphone', brand: 'Samsung', model: 'Galaxy S23 256GB', year: 2023, retail: 13499000, base: 9300000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.2, size: 'small', icon: '📱', completeness: 0.8 },
  { id: 'ELC-003', category: 'electronics', subcat: 'Laptop', brand: 'Apple', model: 'MacBook Air M1 2020 8/256', year: 2020, retail: 14900000, base: 8400000, rarity: 3, demand: 5, difficulty: 2, depreciation: 0.15, size: 'medium', icon: '💻', completeness: 0.75 },
  { id: 'ELC-004', category: 'electronics', subcat: 'Laptop', brand: 'Lenovo', model: 'Legion 5 RTX 3060', year: 2022, retail: 16999000, base: 10600000, rarity: 2, demand: 4, difficulty: 3, depreciation: 0.2, size: 'medium', icon: '💻', completeness: 0.7 },
  { id: 'ELC-005', category: 'electronics', subcat: 'PC', brand: 'Custom Build', model: 'PC Rakitan Ryzen 5 + RTX 4060', year: 2024, retail: 11500000, base: 8700000, rarity: 2, demand: 4, difficulty: 3, depreciation: 0.22, size: 'large', icon: '🖥️', completeness: 0.45 },
  { id: 'ELC-006', category: 'electronics', subcat: 'GPU', brand: 'NVIDIA', model: 'GeForce RTX 3070 8GB', year: 2021, retail: 9800000, base: 5100000, rarity: 3, demand: 4, difficulty: 2, depreciation: 0.24, size: 'medium', icon: '🎮', completeness: 0.6 },
  { id: 'ELC-007', category: 'electronics', subcat: 'Kamera', brand: 'Sony', model: 'Alpha A6400 + Kit 16-50mm', year: 2019, retail: 15999000, base: 9700000, rarity: 3, demand: 4, difficulty: 3, depreciation: 0.14, size: 'medium', icon: '📷', completeness: 0.7 },
  { id: 'ELC-008', category: 'electronics', subcat: 'Console', brand: 'Sony', model: 'PlayStation 5 Slim Disc', year: 2023, retail: 9499000, base: 7300000, rarity: 2, demand: 5, difficulty: 1, depreciation: 0.16, size: 'medium', icon: '🕹️', completeness: 0.75 },
  { id: 'ELC-009', category: 'electronics', subcat: 'Console', brand: 'Nintendo', model: 'Switch OLED White', year: 2021, retail: 5999000, base: 4300000, rarity: 2, demand: 4, difficulty: 1, depreciation: 0.13, size: 'small', icon: '🎮', completeness: 0.75 },
  { id: 'ELC-010', category: 'electronics', subcat: 'Monitor', brand: 'LG', model: 'UltraGear 27" 240Hz', year: 2022, retail: 6200000, base: 3800000, rarity: 2, demand: 3, difficulty: 3, depreciation: 0.2, size: 'medium', icon: '🖥️', completeness: 0.65 },
  { id: 'ELC-011', category: 'electronics', subcat: 'Headphones', brand: 'Sony', model: 'WH-1000XM5', year: 2022, retail: 5499000, base: 3400000, rarity: 2, demand: 4, difficulty: 1, depreciation: 0.18, size: 'small', icon: '🎧', completeness: 0.8 },
  { id: 'ELC-012', category: 'electronics', subcat: 'Smartwatch', brand: 'Garmin', model: 'Fenix 7', year: 2022, retail: 9999000, base: 6100000, rarity: 3, demand: 3, difficulty: 2, depreciation: 0.15, size: 'small', icon: '⌚', completeness: 0.75 },
  { id: 'ELC-013', category: 'electronics', subcat: 'Smartwatch', brand: 'Apple', model: 'Watch Series 9 45mm', year: 2023, retail: 7499000, base: 5100000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.22, size: 'small', icon: '⌚', completeness: 0.8 },

  // ---------------- FASHION & SNEAKERS ----------------
  { id: 'FSN-001', category: 'fashion', subcat: 'Sneakers', brand: 'Nike', model: 'Air Jordan 1 Retro High OG Lost & Found', year: 2022, retail: 2999000, base: 5400000, rarity: 4, demand: 5, difficulty: 3, depreciation: 0.04, size: 'medium', icon: '👟', completeness: 0.8 },
  { id: 'FSN-002', category: 'fashion', subcat: 'Sneakers', brand: 'New Balance', model: '990v6 Grey', year: 2023, retail: 3499000, base: 2800000, rarity: 2, demand: 3, difficulty: 2, depreciation: 0.08, size: 'medium', icon: '👟', completeness: 0.75 },
  { id: 'FSN-003', category: 'fashion', subcat: 'Sneakers', brand: 'Adidas', model: 'Samba OG White Black', year: 2023, retail: 1999000, base: 1750000, rarity: 2, demand: 5, difficulty: 1, depreciation: 0.05, size: 'medium', icon: '👟', completeness: 0.75 },
  { id: 'FSN-004', category: 'fashion', subcat: 'Sneakers', brand: 'Nike', model: 'Dunk Low Panda', year: 2021, retail: 1399000, base: 1450000, rarity: 1, demand: 3, difficulty: 1, depreciation: 0.06, size: 'medium', icon: '👟', completeness: 0.75 },
  { id: 'FSN-005', category: 'fashion', subcat: 'Sneakers', brand: 'Asics', model: 'Gel-Kayano 14 Cream', year: 2023, retail: 2499000, base: 2100000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.06, size: 'medium', icon: '👟', completeness: 0.75 },
  { id: 'FSN-006', category: 'fashion', subcat: 'Streetwear', brand: 'Supreme', model: 'Box Logo Hoodie FW22', year: 2022, retail: 3100000, base: 4600000, rarity: 4, demand: 4, difficulty: 4, depreciation: 0.03, size: 'medium', icon: '🧥', completeness: 0.65 },
  { id: 'FSN-007', category: 'fashion', subcat: 'Vintage', brand: 'Carhartt', model: 'Detroit Jacket 1990s', year: 1995, retail: 1800000, base: 2400000, rarity: 4, demand: 4, difficulty: 3, depreciation: 0.0, size: 'medium', icon: '🧥', completeness: 0.4 },
  { id: 'FSN-008', category: 'fashion', subcat: 'Bags', brand: 'Coach', model: 'Tabby 26 Shoulder Bag', year: 2022, retail: 6500000, base: 3200000, rarity: 2, demand: 3, difficulty: 3, depreciation: 0.15, size: 'medium', icon: '👜', completeness: 0.7 },
  { id: 'FSN-009', category: 'fashion', subcat: 'Luxury', brand: 'Louis Vuitton', model: 'Neverfull MM Monogram', year: 2019, retail: 23000000, base: 14500000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.07, size: 'medium', icon: '👜', completeness: 0.75, luxury: true },
  { id: 'FSN-010', category: 'fashion', subcat: 'Vintage', brand: "Levi's", model: '501 Big E Selvedge 1970s', year: 1975, retail: 350000, base: 3800000, rarity: 5, demand: 3, difficulty: 5, depreciation: 0.0, size: 'small', icon: '👖', completeness: 0.2 },
  { id: 'FSN-011', category: 'fashion', subcat: 'Streetwear', brand: 'Stussy', model: '8 Ball Fleece Jacket', year: 2021, retail: 2600000, base: 2300000, rarity: 3, demand: 3, difficulty: 3, depreciation: 0.05, size: 'medium', icon: '🧥', completeness: 0.45 },

  // ---------------- WATCHES ----------------
  { id: 'WTC-001', category: 'watches', subcat: 'Seiko', brand: 'Seiko', model: 'Prospex SRPD51K1', year: 2021, retail: 3600000, base: 2400000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.08, size: 'small', icon: '⌚', completeness: 0.65 },
  { id: 'WTC-002', category: 'watches', subcat: 'Casio', brand: 'Casio', model: 'G-Shock GA-2100 CasiOak', year: 2020, retail: 1699000, base: 1150000, rarity: 2, demand: 5, difficulty: 1, depreciation: 0.04, size: 'small', icon: '⌚', completeness: 0.7 },
  { id: 'WTC-003', category: 'watches', subcat: 'Citizen', brand: 'Citizen', model: 'Tsuyosa NJ0150', year: 2023, retail: 3200000, base: 2100000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.08, size: 'small', icon: '⌚', completeness: 0.75 },
  { id: 'WTC-004', category: 'watches', subcat: 'Tissot', brand: 'Tissot', model: 'PRX Powermatic 80 40mm', year: 2022, retail: 7100000, base: 4700000, rarity: 3, demand: 4, difficulty: 3, depreciation: 0.07, size: 'small', icon: '⌚', completeness: 0.8 },
  { id: 'WTC-005', category: 'watches', subcat: 'Hamilton', brand: 'Hamilton', model: 'Khaki Field Auto 38mm', year: 2021, retail: 9300000, base: 6300000, rarity: 3, demand: 3, difficulty: 3, depreciation: 0.07, size: 'small', icon: '⌚', completeness: 0.7 },
  { id: 'WTC-006', category: 'watches', subcat: 'Longines', brand: 'Longines', model: 'Conquest 2023 41mm', year: 2023, retail: 17500000, base: 12500000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.06, size: 'small', icon: '⌚', completeness: 0.8 },
  { id: 'WTC-007', category: 'watches', subcat: 'Omega', brand: 'Omega', model: 'Seamaster Diver 300M', year: 2019, retail: 68000000, base: 42000000, rarity: 4, demand: 4, difficulty: 4, depreciation: 0.03, size: 'small', icon: '⌚', completeness: 0.78, luxury: true },
  { id: 'WTC-008', category: 'watches', subcat: 'Rolex', brand: 'Rolex', model: 'Datejust 36 Ref. 126234', year: 2021, retail: 128000000, base: 118000000, rarity: 5, demand: 4, difficulty: 5, depreciation: 0.01, size: 'small', icon: '⌚', completeness: 0.85, luxury: true },
  { id: 'WTC-009', category: 'watches', subcat: 'Audemars Piguet', brand: 'Audemars Piguet', model: 'Royal Oak 15500ST', year: 2020, retail: 380000000, base: 420000000, rarity: 5, demand: 4, difficulty: 5, depreciation: 0.0, size: 'small', icon: '⌚', completeness: 0.85, luxury: true },
  { id: 'WTC-010', category: 'watches', subcat: 'Patek Philippe', brand: 'Patek Philippe', model: 'Nautilus 5711/1A', year: 2019, retail: 520000000, base: 1450000000, rarity: 5, demand: 3, difficulty: 5, depreciation: 0.0, size: 'small', icon: '⌚', completeness: 0.85, luxury: true },
  { id: 'WTC-011', category: 'watches', subcat: 'Seiko', brand: 'Seiko', model: '5 Sports SRPD55', year: 2020, retail: 2450000, base: 1650000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.07, size: 'small', icon: '⌚', completeness: 0.6 },

  // ---------------- VEHICLES ----------------
  { id: 'VHC-001', category: 'vehicles', subcat: 'Scooters', brand: 'Honda', model: 'Beat Street 2020', year: 2020, retail: 17500000, base: 10800000, rarity: 1, demand: 5, difficulty: 2, depreciation: 0.1, size: 'vehicle', icon: '🛵', completeness: 0.75 },
  { id: 'VHC-002', category: 'vehicles', subcat: 'Scooters', brand: 'Yamaha', model: 'NMAX 155 Connected 2022', year: 2022, retail: 32500000, base: 24500000, rarity: 2, demand: 4, difficulty: 3, depreciation: 0.1, size: 'vehicle', icon: '🛵', completeness: 0.8 },
  { id: 'VHC-003', category: 'vehicles', subcat: 'Scooters', brand: 'Honda', model: 'Vario 160 CBS 2023', year: 2023, retail: 27000000, base: 22000000, rarity: 1, demand: 4, difficulty: 3, depreciation: 0.1, size: 'vehicle', icon: '🛵', completeness: 0.8 },
  { id: 'VHC-004', category: 'vehicles', subcat: 'Sport Motorcycles', brand: 'Kawasaki', model: 'Ninja 250 SL 2016', year: 2016, retail: 36900000, base: 27000000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.08, size: 'vehicle', icon: '🏍️', completeness: 0.7 },
  { id: 'VHC-005', category: 'vehicles', subcat: 'Used Cars', brand: 'Toyota', model: 'Avanza 1.3 G M/T 2017', year: 2017, retail: 196000000, base: 118000000, rarity: 1, demand: 4, difficulty: 3, depreciation: 0.07, size: 'vehicle', icon: '🚗', completeness: 0.8 },
  { id: 'VHC-006', category: 'vehicles', subcat: 'Performance Cars', brand: 'Honda', model: 'Civic Turbo RS 2018', year: 2018, retail: 447000000, base: 235000000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.07, size: 'vehicle', icon: '🚗', completeness: 0.8 },
  { id: 'VHC-007', category: 'vehicles', subcat: 'Luxury Cars', brand: 'BMW', model: '320i Sport 2016', year: 2016, retail: 589000000, base: 185000000, rarity: 3, demand: 2, difficulty: 5, depreciation: 0.11, size: 'vehicle', icon: '🚗', completeness: 0.75, luxury: true },
  { id: 'VHC-008', category: 'vehicles', subcat: 'Classic Cars', brand: 'Toyota', model: 'Supra A80 RZ 1997', year: 1997, retail: 450000000, base: 1250000000, rarity: 5, demand: 3, difficulty: 5, depreciation: 0.0, size: 'vehicle', icon: '🏎️', completeness: 0.65, luxury: true },
  { id: 'VHC-009', category: 'vehicles', subcat: 'Scooters', brand: 'Vespa', model: 'Primavera 150 2021', year: 2021, retail: 44000000, base: 32000000, rarity: 2, demand: 4, difficulty: 2, depreciation: 0.08, size: 'vehicle', icon: '🛵', completeness: 0.8 },

  // ---------------- COLLECTIBLES ----------------
  { id: 'COL-001', category: 'collectibles', subcat: 'Diecast', brand: 'Hot Wheels', model: 'RLC Datsun 510', year: 2021, retail: 450000, base: 1450000, rarity: 4, demand: 4, difficulty: 3, depreciation: 0.0, size: 'small', icon: '🏎️', completeness: 0.95 },
  { id: 'COL-002', category: 'collectibles', subcat: 'Figures', brand: 'Funko', model: 'Pop! Spider-Man #61', year: 2012, retail: 180000, base: 1800000, rarity: 4, demand: 4, difficulty: 3, depreciation: 0.0, size: 'small', icon: '🕷️', completeness: 0.9 },
  { id: 'COL-003', category: 'collectibles', subcat: 'Trading Cards', brand: 'One Piece Card Game', model: 'Monkey D. Luffy OP01-003 Parallel', year: 2022, retail: 50000, base: 2400000, rarity: 4, demand: 5, difficulty: 4, depreciation: 0.0, size: 'small', icon: '🃏', completeness: 0.35 },
  { id: 'COL-004', category: 'collectibles', subcat: 'Trading Cards', brand: 'Pokémon', model: 'Charizard Base Set Holo PSA 7', year: 1999, retail: 400000, base: 14500000, rarity: 5, demand: 4, difficulty: 5, depreciation: 0.0, size: 'small', icon: '🔥', completeness: 0.4 },
  { id: 'COL-005', category: 'collectibles', subcat: 'Figures', brand: 'Medicom Toy', model: 'Bearbrick 400% KAWS Companion', year: 2020, retail: 5500000, base: 6800000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.0, size: 'medium', icon: '🧸', completeness: 0.85 },
  { id: 'COL-006', category: 'collectibles', subcat: 'Limited Edition', brand: 'LEGO', model: 'Star Wars UCS Millennium Falcon 75192', year: 2017, retail: 10999000, base: 9200000, rarity: 3, demand: 4, difficulty: 4, depreciation: 0.0, size: 'large', icon: '🧱', completeness: 0.85 },
  { id: 'COL-007', category: 'collectibles', subcat: 'Figures', brand: 'Hot Toys', model: 'Iron Man Mark LXXXV 1/6', year: 2019, retail: 5900000, base: 5600000, rarity: 4, demand: 3, difficulty: 4, depreciation: 0.0, size: 'medium', icon: '🦾', completeness: 0.9 },
  { id: 'COL-008', category: 'collectibles', subcat: 'Memorabilia', brand: 'Gundala', model: 'Komik Kalau Bisa Aku Akan... (1970s)', year: 1975, retail: 50000, base: 3200000, rarity: 5, demand: 2, difficulty: 5, depreciation: 0.0, size: 'small', icon: '📚', completeness: 0.25 },
  { id: 'COL-009', category: 'collectibles', subcat: 'Figures', brand: 'Bandai', model: 'MGEX Strike Freedom Gundam', year: 2022, retail: 2600000, base: 3700000, rarity: 3, demand: 4, difficulty: 3, depreciation: 0.0, size: 'medium', icon: '🤖', completeness: 0.9 },

  // ---------------- FURNITURE ----------------
  { id: 'FUR-001', category: 'furniture', subcat: 'Sofa', brand: 'Jepara Custom', model: 'Sofa 3 Seater Minimalis', year: 2020, retail: 6500000, base: 3200000, rarity: 2, demand: 3, difficulty: 4, depreciation: 0.12, size: 'large', icon: '🛋️', completeness: 0.55 },
  { id: 'FUR-002', category: 'furniture', subcat: 'Tables', brand: 'Jepara Custom', model: 'Meja Makan Jati Solid + 6 Kursi', year: 2018, retail: 15000000, base: 8500000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.08, size: 'large', icon: '🪵', completeness: 0.7 },
  { id: 'FUR-003', category: 'furniture', subcat: 'Chairs', brand: 'Herman Miller', model: 'Aeron Size B', year: 2016, retail: 24000000, base: 12500000, rarity: 3, demand: 4, difficulty: 3, depreciation: 0.06, size: 'large', icon: '🪑', completeness: 0.6 },
  { id: 'FUR-004', category: 'furniture', subcat: 'Cabinets', brand: 'Jati Belanda', model: 'Lemari Pakaian Vintage 1960s', year: 1965, retail: 1200000, base: 6200000, rarity: 4, demand: 3, difficulty: 5, depreciation: 0.0, size: 'large', icon: '🚪', completeness: 0.5 },
  { id: 'FUR-005', category: 'furniture', subcat: 'Chairs', brand: 'Jepara Custom', model: 'Set Kursi Tamu Ukir 5 Seater', year: 2015, retail: 9500000, base: 4500000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.08, size: 'large', icon: '🪑', completeness: 0.65 },
  { id: 'FUR-006', category: 'furniture', subcat: 'Tables', brand: 'Scandinavian Teak', model: 'Meja Kopi Teak Oval', year: 2019, retail: 3800000, base: 1800000, rarity: 2, demand: 3, difficulty: 3, depreciation: 0.1, size: 'large', icon: '🪵', completeness: 0.6 },
  { id: 'FUR-007', category: 'furniture', subcat: 'Cabinets', brand: 'Teak Vintage', model: 'Rak Buku Teak 1980s', year: 1982, retail: 1000000, base: 2100000, rarity: 3, demand: 3, difficulty: 4, depreciation: 0.0, size: 'large', icon: '📚', completeness: 0.55 },
  { id: 'FUR-008', category: 'furniture', subcat: 'Chairs', brand: 'Industrial Kayu', model: 'Bar Stool Kayu Jati (2 pcs)', year: 2021, retail: 1400000, base: 900000, rarity: 2, demand: 3, difficulty: 3, depreciation: 0.08, size: 'large', icon: '🪑', completeness: 0.5 },
];

// ============================================================
// KATALOG EKSPANSI BESAR — KENDARAAN, AFTERMARKET, LUXURY & LIFESTYLE
// Semua ID baru ditambahkan setelah template lama; ID lama tidak diubah.
// ============================================================
let _vhcSeq = 10;
function addVehicleGroup(brand, subcat, rows, defaults = {}) {
  for (const row of rows) {
    const [model, base, year = defaults.year ?? 2022, extra = {}] = row;
    const o = { ...defaults, ...extra };
    const id = o.id || `VHC-${String(_vhcSeq++).padStart(3, '0')}`;
    const rarity = o.rarity ?? (base >= 30000000000 ? 5 : base >= 5000000000 ? 4 : base >= 800000000 ? 3 : base >= 200000000 ? 2 : 1);
    const demand = o.demand ?? (base >= 5000000000 ? 3 : base >= 800000000 ? 4 : 5);
    const difficulty = o.difficulty ?? (base >= 5000000000 ? 5 : base >= 800000000 ? 4 : 3);
    TEMPLATES.push({
      id, category: 'vehicles', subcat, brand, model, year,
      retail: o.retail ?? Math.round(base * 1.25 / 1000000) * 1000000,
      base, rarity, demand, difficulty,
      depreciation: o.depreciation ?? (year <= 2000 ? 0 : (base >= 5000000000 ? 0.02 : 0.07)),
      size: 'vehicle', icon: o.icon || (subcat.includes('Motorcycle') || subcat.includes('Scooter') ? '🏍️' : subcat === 'Classic Cars' ? '🏎️' : subcat.includes('SUV') ? '🚙' : '🚗'),
      completeness: o.completeness ?? (year <= 2000 ? 0.65 : 0.82),
      luxury: o.luxury ?? (base >= 800000000 || ['Luxury Cars', 'Luxury SUVs', 'Supercars', 'Hypercars', 'Classic Cars'].includes(subcat)),
      engine: o.engine || '3.0L Twin-Turbo',
      transmission: o.transmission || (subcat === 'Scooters' ? 'CVT' : (subcat.toLowerCase().includes('motorcycle') ? '6-Speed Sequential' : (subcat === 'Classic Cars' ? 'Manual' : 'DCT'))),
      fuel: o.fuel || 'Bensin',
      bodyType: o.bodyType || subcat,
    });
  }
}

// A. BMW
addVehicleGroup('BMW', 'Performance Cars', [
  ['M2', 1450000000, 2023], ['M2 Competition', 1350000000, 2020], ['M2 CS', 2100000000, 2021],
  ['M3', 1950000000, 2024], ['M3 Competition', 2200000000, 2022], ['M3 CS', 3200000000, 2024],
  ['M4', 2000000000, 2021], ['M4 Competition', 2300000000, 2022], ['M4 CSL', 4500000000, 2023],
  ['M4 CS', 3600000000, 2024], ['M5', 3000000000, 2024], ['M5 Competition', 2600000000, 2021],
  ['M5 CS', 4200000000, 2022], ['M8 Competition', 4600000000, 2022], ['M8 Gran Coupe', 4000000000, 2022],
  ['M340i', 1350000000, 2023], ['M440i', 1500000000, 2023], ['M240i', 1150000000, 2023],
], { engine: '3.0L Twin-Turbo I6', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('BMW', 'Luxury SUVs', [
  ['X3 M', 2100000000, 2022], ['X4 M', 2200000000, 2022], ['X5 M', 2900000000, 2022],
  ['X5 M Competition', 3500000000, 2023], ['X6 M', 3100000000, 2022], ['X6 M Competition', 3700000000, 2023],
  ['X7 M60i', 3200000000, 2024], ['XM', 5500000000, 2024], ['XM Label', 7000000000, 2024],
], { engine: '4.4L Twin-Turbo V8', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('BMW', 'Classic Cars', [
  ['M1', 12000000000, 1980], ['E30 M3', 3800000000, 1989], ['E36 M3', 1600000000, 1995],
  ['E46 M3', 1400000000, 2003], ['E92 M3', 1350000000, 2011], ['E39 M5', 1500000000, 2002],
  ['E60 M5', 1100000000, 2008], ['1M Coupe', 2200000000, 2011], ['Z3 M Coupe', 2000000000, 2000],
  ['Z4 M40i', 1300000000, 2022], ['Z8', 8500000000, 2001], ['2002 Turbo', 4800000000, 1974],
  ['507', 35000000000, 1957],
], { transmission: 'Manual', fuel: 'Bensin', completeness: 0.68 });

// B. SUPERCARS & HYPERCARS
addVehicleGroup('Ferrari', 'Supercars', [
  ['458 Italia', 4200000000, 2012], ['458 Speciale', 8500000000, 2015], ['488 GTB', 5200000000, 2017],
  ['488 Pista', 11500000000, 2020], ['F8 Tributo', 8800000000, 2021], ['296 GTB', 10500000000, 2024],
  ['296 Speciale', 14000000000, 2025], ['SF90 Stradale', 15000000000, 2022],
  ['812 Superfast', 11000000000, 2020], ['812 Competizione', 22000000000, 2023],
  ['F12tdf', 15000000000, 2017], ['12Cilindri', 16000000000, 2024],
  ['Daytona SP3', 45000000000, 2023], ['LaFerrari', 48000000000, 2015],
  ['Enzo', 55000000000, 2004], ['F40', 60000000000, 1990], ['F50', 65000000000, 1997],
  ['599 GTO', 18000000000, 2011],
], { engine: 'V8/V12 Naturally Aspirated', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('Lamborghini', 'Supercars', [
  ['Huracan EVO', 6500000000, 2021], ['Huracan STO', 9500000000, 2022],
  ['Huracan Tecnica', 9000000000, 2023], ['Huracan Sterrato', 10000000000, 2023],
  ['Aventador S', 9000000000, 2018], ['Aventador SVJ', 15000000000, 2020],
  ['Aventador Ultimae', 22000000000, 2022], ['Revuelto', 16000000000, 2024],
  ['Temerario', 15000000000, 2025], ['Gallardo Superleggera', 4500000000, 2010],
  ['Murcielago SV', 8500000000, 2010], ['Diablo', 12000000000, 1995],
  ['Countach LPI 800-4', 35000000000, 2022], ['Sian', 40000000000, 2020],
  ['Centenario', 55000000000, 2017], ['Veneno', 75000000000, 2014],
], { engine: 'V10/V12', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('McLaren', 'Supercars', [
  ['570S', 4800000000, 2017], ['600LT', 7500000000, 2019], ['620R', 11000000000, 2021],
  ['650S', 4200000000, 2015], ['675LT', 9000000000, 2016], ['720S', 8500000000, 2019],
  ['750S', 11500000000, 2024], ['765LT', 13000000000, 2022], ['Artura', 6800000000, 2023],
  ['GT', 6200000000, 2021], ['GTS', 7200000000, 2024], ['12C', 3800000000, 2013],
  ['P1', 45000000000, 2014], ['Senna', 48000000000, 2019], ['Speedtail', 55000000000, 2020],
  ['Elva', 65000000000, 2021], ['W1', 80000000000, 2025],
], { engine: 'V8 Twin-Turbo / Hybrid', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('Porsche', 'Supercars', [
  ['911 Carrera', 3500000000, 2022], ['911 Carrera GTS', 4800000000, 2023], ['911 GT3', 6800000000, 2022],
  ['911 GT3 RS', 11000000000, 2023], ['911 GT2 RS', 13000000000, 2019], ['911 Turbo S', 7500000000, 2022],
  ['911 Sport Classic', 13000000000, 2023], ['911 Dakar', 12000000000, 2024],
  ['918 Spyder', 40000000000, 2015], ['Carrera GT', 35000000000, 2005],
  ['718 Cayman GT4 RS', 6200000000, 2023], ['718 Spyder RS', 7000000000, 2023],
  ['Taycan Turbo GT', 5800000000, 2024, { fuel: 'Listrik', engine: 'Dual Motor EV', transmission: 'Single-Speed' }],
], { engine: '3.0L/4.0L Twin-Turbo Flat-6', transmission: 'PDK', fuel: 'Bensin' });
addVehicleGroup('Koenigsegg', 'Hypercars', [
  ['Jesko', 55000000000, 2023], ['Agera RS', 60000000000, 2018], ['Regera', 45000000000, 2019],
  ['Gemera', 35000000000, 2024], ['CC850', 65000000000, 2023],
], { engine: '5.0L Twin-Turbo V8', transmission: 'DCT', fuel: 'Bensin', icon: '🏎️' });
addVehicleGroup('Bugatti', 'Hypercars', [
  ['Chiron', 65000000000, 2018], ['Chiron Super Sport', 75000000000, 2023], ['Divo', 85000000000, 2020],
  ['Bolide', 95000000000, 2024], ['Tourbillon', 110000000000, 2025],
], { engine: '8.0L Quad-Turbo W16 / V16 Hybrid', transmission: 'DCT', fuel: 'Bensin', icon: '🏎️' });
addVehicleGroup('Pagani', 'Hypercars', [
  ['Huayra', 45000000000, 2015], ['Huayra R', 70000000000, 2022], ['Utopia', 55000000000, 2024], ['Zonda', 40000000000, 2005],
], { engine: '6.0L Twin-Turbo V12', transmission: 'Sequential', fuel: 'Bensin', icon: '🏎️' });
addVehicleGroup('Aston Martin', 'Hypercars', [
  ['Valkyrie', 60000000000, 2021], ['Valhalla', 20000000000, 2024],
], { engine: 'V12 Hybrid', transmission: 'Sequential', fuel: 'Hybrid', icon: '🏎️' });
addVehicleGroup('Mercedes-AMG', 'Hypercars', [
  ['One', 75000000000, 2023], ['GT Black Series', 9500000000, 2021],
], { engine: '1.6L V6 Turbo Hybrid / 4.0L V8', transmission: 'DCT', fuel: 'Hybrid', icon: '🏎️' });
addVehicleGroup('Ford', 'Supercars', [
  ['GT', 25000000000, 2018],
], { engine: '3.5L Twin-Turbo V6', transmission: 'DCT', fuel: 'Bensin', icon: '🏎️' });
addVehicleGroup('Chevrolet', 'Supercars', [
  ['Corvette Z06', 3800000000, 2023], ['Corvette ZR1', 5500000000, 2025],
], { engine: '5.5L V8 / 6.2L Supercharged V8', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('Dodge', 'Supercars', [
  ['Viper ACR', 5000000000, 2017],
], { engine: '8.4L V10', transmission: 'Manual', fuel: 'Bensin' });
addVehicleGroup('Cadillac', 'Performance Cars', [
  ['CT5-V Blackwing', 2800000000, 2023],
], { engine: '6.2L Supercharged V8', transmission: 'Manual', fuel: 'Bensin' });
addVehicleGroup('Lotus', 'Hypercars', [
  ['Evija', 45000000000, 2023],
], { engine: 'Quad Motor EV', transmission: 'Single-Speed', fuel: 'Listrik', icon: '🏎️' });
addVehicleGroup('Rimac', 'Hypercars', [
  ['Nevera', 55000000000, 2023],
], { engine: 'Quad Motor EV', transmission: 'Single-Speed', fuel: 'Listrik', icon: '🏎️' });

// C. SUPERMOTO & MOTORCYCLES
addVehicleGroup('BMW', 'Sport Motorcycles', [
  ['S1000RR', 480000000, 2023], ['M1000RR', 950000000, 2023], ['M1000R', 650000000, 2023],
  ['M1000XR', 700000000, 2024], ['S1000R', 380000000, 2022], ['S1000XR', 450000000, 2023],
], { engine: '999cc Inline-4', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('BMW', 'Adventure Motorcycles', [
  ['R1250GS', 520000000, 2022], ['R1300GS', 620000000, 2024], ['R nineT', 420000000, 2022], ['R18', 550000000, 2022],
], { engine: '1250cc/1800cc Boxer Twin', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Ducati', 'Sport Motorcycles', [
  ['Panigale V2', 420000000, 2022], ['Panigale V4', 620000000, 2023], ['Panigale V4 S', 780000000, 2023],
  ['Panigale V4 R', 1200000000, 2023], ['Streetfighter V2', 380000000, 2022],
  ['Streetfighter V4', 520000000, 2023], ['Streetfighter V4 SP2', 850000000, 2023],
  ['Diavel V4', 520000000, 2023], ['Multistrada V4', 480000000, 2022],
  ['Superleggera V4', 1800000000, 2021], ['Desmosedici RR', 2200000000, 2008], ['Monster SP', 320000000, 2023],
], { engine: 'V2/V4 Desmo', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Kawasaki', 'Sport Motorcycles', [
  ['Ninja 400', 95000000, 2022], ['Ninja 650', 145000000, 2022], ['ZX-6R', 230000000, 2022],
  ['ZX-10R', 380000000, 2023], ['ZX-10RR', 520000000, 2023], ['H2', 750000000, 2022], ['H2R', 1100000000, 2022],
  ['Z900', 230000000, 2022], ['Z1000', 280000000, 2020], ['Z H2', 580000000, 2022], ['Versys 1000', 320000000, 2022],
], { engine: '400cc–1000cc Inline-4', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Yamaha', 'Sport Motorcycles', [
  ['R3', 95000000, 2022], ['R6', 210000000, 2020], ['R7', 230000000, 2022], ['R1', 420000000, 2022],
  ['R1M', 620000000, 2022], ['MT-07', 190000000, 2022], ['MT-09', 250000000, 2022],
  ['MT-10 SP', 420000000, 2022], ['TMAX', 320000000, 2022], ['XMAX', 95000000, 2022],
], { engine: '300cc–1000cc CP4/CP2', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Honda', 'Sport Motorcycles', [
  ['CBR250RR', 85000000, 2022], ['CBR600RR', 250000000, 2020], ['CBR1000RR-R', 650000000, 2022],
  ['CBR1000RR-R SP', 850000000, 2022], ['Gold Wing', 780000000, 2022], ['Africa Twin', 450000000, 2022],
  ['CB650R', 220000000, 2022], ['CB1000R', 350000000, 2022],
], { engine: '250cc–1800cc', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Suzuki', 'Sport Motorcycles', [
  ['GSX-R600', 180000000, 2018], ['GSX-R750', 210000000, 2018], ['GSX-R1000R', 380000000, 2022],
  ['Hayabusa', 520000000, 2022], ['GSX-S1000', 280000000, 2022], ['Katana', 320000000, 2022],
], { engine: '600cc–1340cc Inline-4', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Aprilia', 'Sport Motorcycles', [
  ['RSV4 Factory', 520000000, 2022], ['Tuono V4', 420000000, 2022],
], { engine: '1099cc V4', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('MV Agusta', 'Sport Motorcycles', [
  ['F4', 650000000, 2018], ['Superveloce', 580000000, 2022],
], { engine: '998cc Inline-4', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Triumph', 'Sport Motorcycles', [
  ['Speed Triple 1200 RR', 480000000, 2022], ['Daytona 660', 230000000, 2024],
], { engine: '660cc/1160cc Triple', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('KTM', 'Sport Motorcycles', [
  ['1290 Super Duke R', 420000000, 2022], ['1390 Super Duke R', 480000000, 2024],
], { engine: '1301cc/1350cc V-Twin', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Harley-Davidson', 'Cruisers', [
  ['CVO', 850000000, 2022],
], { engine: '1923cc Milwaukee-Eight V-Twin', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });
addVehicleGroup('Indian', 'Cruisers', [
  ['Challenger', 700000000, 2022],
], { engine: '1768cc PowerPlus V-Twin', transmission: '6-Speed Sequential', fuel: 'Bensin', completeness: 0.8 });

// D. LUXURY & DAILY VEHICLES
addVehicleGroup('Mercedes-Benz', 'Luxury Cars', [
  ['C-Class', 1000000000, 2023], ['E-Class', 1400000000, 2023], ['S-Class', 2800000000, 2022],
], { engine: '2.0L/3.0L Turbo', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Mercedes-Maybach', 'Luxury Cars', [
  ['S-Class', 4500000000, 2023],
], { engine: '4.0L Twin-Turbo V8', transmission: 'Automatic', fuel: 'Bensin', completeness: 0.86 });
addVehicleGroup('Mercedes-AMG', 'Luxury SUVs', [
  ['G63', 4800000000, 2022], ['GLC 63', 2200000000, 2022],
], { engine: '4.0L Twin-Turbo V8', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Mercedes-AMG', 'Performance Cars', [
  ['E63', 2600000000, 2021],
], { engine: '4.0L Twin-Turbo V8', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Audi', 'Performance Cars', [
  ['RS3', 1500000000, 2023], ['RS5', 2200000000, 2022], ['RS6 Avant', 3000000000, 2022],
  ['RS7', 3200000000, 2022], ['R8', 5500000000, 2021],
], { engine: '2.5L I5 / 4.0L V8', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Lexus', 'Luxury Cars', [
  ['LC500', 2500000000, 2022], ['LX600', 2600000000, 2023],
], { engine: '5.0L V8 / 3.5L V6 Twin-Turbo', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Toyota', 'Performance Cars', [
  ['GR Supra', 1200000000, 2022], ['GR Yaris', 750000000, 2022],
], { engine: '3.0L Turbo I6 / 1.6L Turbo I3', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Toyota', 'Luxury SUVs', [
  ['Land Cruiser', 2200000000, 2022],
], { engine: '3.5L Twin-Turbo V6', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Nissan', 'Performance Cars', [
  ['GT-R R35', 2200000000, 2020], ['Z', 1000000000, 2023],
], { engine: '3.8L Twin-Turbo V6 / 3.0L V6', transmission: 'DCT', fuel: 'Bensin' });
addVehicleGroup('Mazda', 'Daily Cars', [
  ['MX-5', 550000000, 2022],
], { engine: '2.0L Skyactiv-G', transmission: 'Manual', fuel: 'Bensin' });
addVehicleGroup('Honda', 'Performance Cars', [
  ['Civic Type R', 1000000000, 2023],
], { engine: '2.0L VTEC Turbo', transmission: 'Manual', fuel: 'Bensin' });
addVehicleGroup('Land Rover', 'Luxury SUVs', [
  ['Range Rover Sport', 2600000000, 2023], ['Range Rover Autobiography', 4200000000, 2023],
], { engine: '3.0L/4.4L V8', transmission: 'Automatic', fuel: 'Bensin' });
addVehicleGroup('Bentley', 'Luxury Cars', [
  ['Continental GT', 4500000000, 2022], ['Bentayga', 4800000000, 2022],
], { engine: '4.0L Twin-Turbo V8 / W12', transmission: 'Automatic', fuel: 'Bensin', completeness: 0.85 });
addVehicleGroup('Rolls-Royce', 'Luxury Cars', [
  ['Ghost', 7500000000, 2022], ['Cullinan', 9500000000, 2022],
], { engine: '6.75L Twin-Turbo V12', transmission: 'Automatic', fuel: 'Bensin', completeness: 0.88 });
addVehicleGroup('Rolls-Royce', 'Electric Cars', [
  ['Spectre', 9000000000, 2024, { fuel: 'Listrik', engine: 'Dual Motor EV', transmission: 'Single-Speed' }],
], { transmission: 'Automatic', completeness: 0.9 });

// ---------------- AFTERMARKET & MODIFIKASI (AFT-001+) ----------------
const AFTERMARKET_ROWS = [
  // Automotive brands
  ['Akrapovic', 'Evolution Line Titanium Exhaust (Car)', 'Exhaust', 42000000, 'medium', 4, 4, 3, false],
  ['Armytrix', 'Valvetronic Cat-Back Exhaust', 'Exhaust', 36000000, 'medium', 3, 4, 3, false],
  ['Capristo', 'Stainless Valved Exhaust System', 'Exhaust', 58000000, 'medium', 3, 3, 4, false],
  ['Remus', 'Sport Exhaust With Carbon Tips', 'Exhaust', 22000000, 'medium', 2, 4, 3, false],
  ['Milltek', 'Resonated Cat-Back Exhaust', 'Exhaust', 26000000, 'medium', 2, 4, 3, false],
  ['KW Suspension', 'Variant 3 Coilover Kit', 'Suspension', 38000000, 'large', 3, 4, 3, false],
  ['Bilstein', 'B16 PSS10 Coilover Kit', 'Suspension', 32000000, 'large', 3, 4, 3, false],
  ['Öhlins', 'Road & Track Coilover System', 'Suspension', 65000000, 'large', 4, 4, 4, true],
  ['Brembo', 'GT-R Big Brake Kit 6-Piston', 'Brakes', 48000000, 'large', 4, 4, 3, false],
  ['AP Racing', 'Pro 5000R Big Brake Kit', 'Brakes', 52000000, 'large', 4, 4, 4, true],
  ['BBS', 'RI-D Forged Wheel Set 20"', 'Wheels', 85000000, 'large', 4, 4, 4, true],
  ['HRE', 'P101 Forged Wheel Set 21"', 'Wheels', 92000000, 'large', 4, 3, 4, true],
  ['Rays Engineering', 'Volk Racing TE37 Wheel Set', 'Wheels', 48000000, 'large', 4, 5, 3, false],
  ['Work Wheels', 'Meister S1 3P Wheel Set', 'Wheels', 42000000, 'large', 3, 4, 3, false],
  ['ADV.1', 'ADV05 Track Spec Wheel Set', 'Wheels', 110000000, 'large', 4, 3, 4, true],
  ['Vorsteiner', 'Carbon Aero Front Lip & Diffuser', 'Body Kit', 46000000, 'large', 3, 4, 4, false],
  ['Mansory', 'Carbon Widebody Aero Kit', 'Body Kit', 280000000, 'large', 5, 2, 5, true],
  ['Brabus', 'Performance PowerXtra Module & Aero', 'Performance', 165000000, 'large', 5, 2, 5, true],
  ['Alpina', 'Classic Aero & Wheel Package', 'Performance', 120000000, 'large', 4, 3, 4, true],
  ['AC Schnitzer', 'Aero Kit & Sport Suspension', 'Body Kit', 78000000, 'large', 4, 3, 4, true],
  ['Liberty Walk', 'Silhouette Widebody Kit', 'Body Kit', 195000000, 'large', 4, 3, 5, true],
  ['Rocket Bunny', 'Pandem Widebody Aero Kit', 'Body Kit', 88000000, 'large', 4, 4, 4, false],
  ['RUF', 'RCT Performance Package', 'Performance', 450000000, 'large', 5, 2, 5, true],
  ['TechArt', 'Carbon Aero Kit & Exhaust', 'Body Kit', 145000000, 'large', 4, 2, 5, true],
  // Motorcycle brands
  ['Akrapovic', 'Slip-On Carbon Exhaust (Motorcycle)', 'Motorcycle Parts', 18500000, 'medium', 3, 4, 3, false],
  ['SC Project', 'CR-T Titanium Full Exhaust', 'Motorcycle Parts', 24000000, 'medium', 4, 4, 3, false],
  ['Arrow', 'Pro-Race Titanium Exhaust', 'Motorcycle Parts', 16500000, 'medium', 3, 4, 3, false],
  ['Termignoni', 'Carbon Slip-On Exhaust', 'Motorcycle Parts', 21000000, 'medium', 4, 4, 3, false],
  ['Öhlins', 'NIX30 Fork & TTX Shock Kit', 'Motorcycle Parts', 42000000, 'large', 4, 4, 4, true],
  ['Brembo', 'GP4-RX Radial Brake Caliper Kit', 'Motorcycle Parts', 28000000, 'medium', 4, 4, 3, false],
  ['Rizoma', 'Billet Aluminum Body & Lever Kit', 'Motorcycle Parts', 9500000, 'small', 3, 4, 2, false],
  ['Puig', 'Aero Screen & Frame Slider Kit', 'Motorcycle Parts', 4800000, 'small', 2, 4, 2, false],
  ['Gilles Tooling', 'Adjustable Rearsets & Levers', 'Motorcycle Parts', 12500000, 'small', 3, 3, 3, false],
  ['Marchesini', 'Forged Magnesium Wheel Set', 'Motorcycle Parts', 38000000, 'large', 4, 3, 4, true],
  ['BST Carbon', 'Carbon Fibre Wheel Set', 'Motorcycle Parts', 65000000, 'large', 5, 3, 4, true],
  // Motorcycle exhaust brands requested outside auto list
];
for (const [brand, model, subcat, base, size, rarity, demand, difficulty, luxury] of AFTERMARKET_ROWS) {
  const id = `AFT-${String(TEMPLATES.filter(t => t.category === 'aftermarket').length + 1).padStart(3, '0')}`;
  const fuel = '—';
  const engine = subcat === 'Exhaust' ? 'Titanium / Stainless / Carbon' : subcat === 'Wheels' ? 'Forged Alloy / Carbon' : subcat;
  TEMPLATES.push({
    id, category: 'aftermarket', subcat, brand, model, year: 2024,
    retail: Math.round(base * 1.2 / 100000) * 100000, base, rarity, demand, difficulty,
    depreciation: 0.05, size, icon: subcat === 'Wheels' ? '🛞' : subcat === 'Brakes' ? '🛑' : subcat === 'Suspension' ? '⚙️' : '🔧',
    completeness: 0.85, luxury, authenticitySensitive: true, engine, transmission: '—', fuel,
  });
}
const MOTORCYCLE_BRAND_EXTRAS = [];
void MOTORCYCLE_BRAND_EXTRAS;

// ---------------- JAM TANGAN & LUXURY GOODS (WTC-012+) ----------------
const WATCH_ROWS = [
  ['Rolex', 'Cosmograph Daytona 116500LN', 285000000, 5, 5, 5, true],
  ['Rolex', 'Submariner Date 126610LN', 165000000, 4, 5, 4, true],
  ['Rolex', 'GMT-Master II 126710BLRO', 215000000, 5, 4, 5, true],
  ['Audemars Piguet', 'Royal Oak 15510ST', 360000000, 5, 4, 5, true],
  ['Audemars Piguet', 'Royal Oak Offshore 26470ST', 420000000, 5, 4, 5, true],
  ['Patek Philippe', 'Aquanaut 5167A', 680000000, 5, 4, 5, true],
  ['Richard Mille', 'RM 011 Felipe Massa', 3200000000, 5, 3, 5, true],
  ['Richard Mille', 'RM 35-02 Rafael Nadal', 3800000000, 5, 3, 5, true],
  ['Omega', 'Speedmaster Professional Moonwatch', 68000000, 4, 4, 4, true],
  ['Tudor', 'Black Bay 58 Navy', 42000000, 3, 4, 3, false],
  ['Tudor', 'Pelagos 39', 56000000, 3, 4, 3, false],
  ['Cartier', 'Santos de Cartier Large', 115000000, 4, 4, 4, true],
  ['IWC', 'Portugieser Chronograph', 98000000, 4, 3, 4, true],
  ['Breitling', 'Navitimer B01 Chronograph 43', 72000000, 3, 3, 4, false],
  ['Vacheron Constantin', 'Overseas 4500V', 295000000, 5, 4, 5, true],
  ['A. Lange & Söhne', 'Lange 1', 520000000, 5, 3, 5, true],
  ['Grand Seiko', 'Spring Drive Snowflake SBGA211', 78000000, 4, 4, 3, true],
  ['Casio G-Shock', 'MR-G G-2000', 42000000, 4, 4, 3, true],
];
let _wtcSeq = 12;
for (const [brand, model, base, rarity, demand, difficulty, luxury] of WATCH_ROWS) {
  TEMPLATES.push({
    id: `WTC-${String(_wtcSeq++).padStart(3, '0')}`, category: 'watches', subcat: brand, brand, model,
    year: 2022, retail: Math.round(base * 1.25 / 1000000) * 1000000, base, rarity, demand, difficulty,
    depreciation: luxury ? 0.01 : 0.06, size: 'small', icon: '⌚', completeness: 0.82, luxury,
  });
}

// ---------------- ELEKTRONIK (ELC-014+) ----------------
const ELECTRONICS_ROWS = [
  ['Apple', 'iPad Pro 12.9 M2 256GB', 'Tablet', 11200000, 2, 4, 2, 'medium', '📱'],
  ['Samsung', 'Galaxy Z Fold 6 512GB', 'Foldable', 14500000, 3, 4, 3, 'medium', '📱'],
  ['Samsung', 'Galaxy Z Flip 6 256GB', 'Foldable', 9200000, 2, 4, 2, 'small', '📱'],
  ['Samsung', 'Galaxy S24 Ultra 512GB', 'Smartphone', 13800000, 2, 5, 2, 'small', '📱'],
  ['Apple', 'iPhone 15 Pro Max 256GB', 'Smartphone', 15200000, 3, 5, 2, 'small', '📱'],
  ['Microsoft', 'Xbox Series X 1TB', 'Console', 5200000, 2, 4, 1, 'medium', '🎮'],
  ['Custom Build', 'Gaming PC RTX 4080 Ryzen 7', 'PC', 21500000, 3, 4, 4, 'large', '🖥️'],
  ['Canon', 'EOS R6 Mark II Body', 'Kamera', 18500000, 3, 4, 3, 'medium', '📷'],
  ['Nikon', 'Z6 II Body', 'Kamera', 13200000, 2, 3, 3, 'medium', '📷'],
  ['Sony', 'FE 24-70mm f/2.8 GM II Lens', 'Lensa', 16500000, 3, 4, 3, 'small', '🔭'],
  ['Canon', 'RF 70-200mm f/2.8L IS Lens', 'Lensa', 19800000, 4, 3, 4, 'medium', '🔭'],
  ['DJI', 'Mavic 3 Pro Fly More Combo', 'Drone', 24500000, 3, 4, 3, 'medium', '🚁'],
  ['DJI', 'Mini 4 Pro', 'Drone', 10500000, 2, 4, 2, 'small', '🚁'],
  ['Sonos', 'Era 300 Speaker', 'Audio', 6200000, 2, 4, 2, 'medium', '🔊'],
  ['Marshall', 'Stanmore III Bluetooth Speaker', 'Audio', 3800000, 2, 4, 1, 'medium', '🔊'],
];
let _elcSeq = 14;
for (const [brand, model, subcat, base, rarity, demand, difficulty, size, ico] of ELECTRONICS_ROWS) {
  TEMPLATES.push({
    id: `ELC-${String(_elcSeq++).padStart(3, '0')}`, category: 'electronics', subcat, brand, model,
    year: 2023, retail: Math.round(base * 1.35 / 100000) * 100000, base, rarity, demand, difficulty,
    depreciation: 0.17, size, icon: ico, completeness: 0.76,
  });
}

// ---------------- FASHION & SNEAKERS (FSN-012+) ----------------
const FASHION_ROWS = [
  ['Jordan', 'Air Jordan 4 Retro Bred Reimagined', 'Sneakers', 4200000, 2024, 4, 4, 3, 0.04, 'medium', '👟', false],
  ['Yeezy', 'Boost 350 V2 Onyx', 'Sneakers', 3200000, 2023, 3, 4, 3, 0.04, 'medium', '👟', false],
  ['Balenciaga', 'Triple S Clear Sole', 'Luxury', 9800000, 2022, 4, 3, 4, 0.06, 'medium', '👟', true],
  ['Gucci', 'GG Marmont Matelasse Bag', 'Luxury', 14500000, 2022, 4, 3, 4, 0.07, 'medium', '👜', true],
  ['Prada', 'Re-Nylon Shoulder Bag', 'Luxury', 11200000, 2023, 4, 3, 4, 0.08, 'medium', '👜', true],
  ['Dior', 'Saddle Bag Oblique', 'Luxury', 24000000, 2022, 5, 3, 5, 0.04, 'medium', '👜', true],
  ['Off-White', 'Out Of Office Sneaker', 'Streetwear', 7200000, 2022, 4, 3, 4, 0.06, 'medium', '👟', true],
  ['Stone Island', 'David-TC Nylon Jacket', 'Streetwear', 5200000, 2023, 4, 3, 4, 0.05, 'medium', '🧥', false],
  ['Carhartt WIP', 'Detroit Jacket Dearborn', 'Streetwear', 3600000, 2023, 3, 4, 3, 0.05, 'medium', '🧥', false],
  ['ASICS', 'Gel-Kayano 14 Jesse', 'Sneakers', 2900000, 2022, 3, 4, 3, 0.05, 'medium', '👟', false],
];
let _fsnSeq = 12;
for (const [brand, model, subcat, base, year, rarity, demand, difficulty, depreciation, size, ico, luxury] of FASHION_ROWS) {
  TEMPLATES.push({
    id: `FSN-${String(_fsnSeq++).padStart(3, '0')}`, category: 'fashion', subcat, brand, model, year,
    retail: Math.round(base * 1.15 / 100000) * 100000, base, rarity, demand, difficulty,
    depreciation, size, icon: ico, completeness: 0.72, luxury,
  });
}

// ---------------- COLLECTIBLES (COL-010+) ----------------
const COLLECTIBLE_ROWS = [
  ['Topps', 'Chrome Rookie Card Graded PSA 9', 'Sports Cards', 3500000, 2021, 4, 4, 3, 'small', '⚾'],
  ['PSA', 'Graded Rookie Card Lot PSA 10', 'Graded Cards', 4200000, 2020, 4, 4, 4, 'small', '🃏'],
  ['Kenner', 'Star Wars Vintage Action Figure 1978', 'Vintage Toys', 2800000, 1978, 5, 3, 5, 'small', '🧸'],
  ['Signed Memorabilia', 'Signed Football Jersey With COA', 'Memorabilia', 5200000, 2022, 4, 3, 4, 'medium', '🖊️'],
  ['Hot Wheels', 'Premium Die-Cast Collector Set', 'Diecast', 1800000, 2023, 3, 4, 3, 'small', '🏎️'],
  ['Pokémon', 'Pikachu Illustrator Promo Replica?', 'Trading Cards', 8500000, 1998, 5, 4, 5, 'small', '⚡'],
  ['LEGO', 'Icons Porsche 911 10295', 'LEGO', 3200000, 2021, 3, 4, 3, 'medium', '🧱'],
  ['Bandai', 'Metal Build Gundam Figure', 'Limited Figures', 4800000, 2022, 3, 4, 3, 'medium', '🤖'],
];
let _colSeq = 10;
for (const [brand, model, subcat, base, year, rarity, demand, difficulty, size, ico] of COLLECTIBLE_ROWS) {
  TEMPLATES.push({
    id: `COL-${String(_colSeq++).padStart(3, '0')}`, category: 'collectibles', subcat, brand, model, year,
    retail: Math.round(base * 0.6 / 100000) * 100000, base, rarity, demand, difficulty,
    depreciation: 0.0, size, icon: ico, completeness: 0.85, luxury: false,
  });
}

// ---------------- FURNITUR & LIFESTYLE (FUR-009+) ----------------
const FURNITURE_ROWS = [
  ['Vitra', 'Eames Lounge Chair & Ottoman', 'Designer Chairs', 18500000, 2022, 4, 3, 4, 'large', '🪑', true],
  ['B&B Italia', 'Camaleonda Modular Sofa', 'Luxury Sofas', 42000000, 2022, 5, 2, 5, 'large', '🛋️', true],
  ['Jepara Vintage', 'Credenza Jati 1960s', 'Vintage Furniture', 7500000, 1965, 4, 3, 4, 'large', '🚪', false],
  ['Artemide', 'Nessino Table Lamp', 'Designer Lighting', 3200000, 2021, 3, 4, 3, 'medium', '💡', false],
  ['Flos', 'Arco Floor Lamp', 'Designer Lighting', 11500000, 2020, 4, 3, 4, 'large', '💡', true],
  ['Bang & Olufsen', 'Beosound 9000 Music System', 'Audio Systems', 38000000, 1996, 5, 3, 5, 'large', '🔊', true],
  ['Sonos', 'Arc Soundbar + Sub Gen 3', 'Audio Systems', 14500000, 2022, 3, 4, 3, 'medium', '🔊', false],
  ['LG', 'CordZero A9 Ultimate Vacuum', 'Home Appliances', 4200000, 2023, 2, 4, 2, 'medium', '🧹', false],
  ['Dyson', 'V15 Detect Absolute', 'Home Appliances', 6800000, 2022, 3, 5, 2, 'medium', '🌀', false],
  ['Lokal Art', 'Lukisan Abstrak Framed Original', 'Interior Decor', 4500000, 2023, 3, 3, 3, 'medium', '🖼️', false],
  ['Steelcase', 'Series 1 Ergonomic Desk', 'Office Equipment', 6200000, 2022, 3, 4, 3, 'large', '🪵', false],
  ['Herman Miller', 'Ratio Executive Desk', 'Office Equipment', 14500000, 2021, 4, 3, 4, 'large', '🪵', true],
];
let _furSeq = 9;
for (const [brand, model, subcat, base, year, rarity, demand, difficulty, size, ico, luxury] of FURNITURE_ROWS) {
  TEMPLATES.push({
    id: `FUR-${String(_furSeq++).padStart(3, '0')}`, category: 'furniture', subcat, brand, model, year,
    retail: Math.round(base * 1.25 / 100000) * 100000, base, rarity, demand, difficulty,
    depreciation: year <= 2000 ? 0.0 : 0.08, size, icon: ico, completeness: 0.65, luxury,
  });
}

// ---------------- KATEGORI EKSPANSI: SEPEDA, MUSIK, OUTDOOR, PERALATAN, ANTIK, KANTOR ----------------
function addExpansionTemplates(prefix, category, rows) {
  let seq = 1;
  for (const [brand, model, subcat, base, year, rarity, demand, difficulty, size, ico, luxury = false, completeness = 0.72, depreciation = 0.06] of rows) {
    TEMPLATES.push({
      id: `${prefix}-${String(seq++).padStart(3, '0')}`, category, subcat, brand, model, year,
      retail: Math.round(base * 1.3 / 100000) * 100000, base, rarity, demand, difficulty,
      depreciation, size, icon: ico, completeness, luxury,
    });
  }
}

addExpansionTemplates('BKE', 'bikes', [
  ['Specialized', 'S-Works Tarmac SL8', 'Road Bikes', 145000000, 2024, 5, 4, 4, 'medium', '🚲', true, 0.82, 0.04],
  ['Trek', 'Madone SLR 9 Gen 7', 'Road Bikes', 125000000, 2024, 4, 4, 4, 'medium', '🚲', true, 0.8, 0.05],
  ['Giant', 'TCR Advanced SL 0', 'Road Bikes', 85000000, 2023, 4, 4, 4, 'medium', '🚲', false, 0.78, 0.05],
  ['Cannondale', 'SuperSix EVO Hi-MOD', 'Road Bikes', 78000000, 2023, 4, 4, 4, 'medium', '🚲', false, 0.76, 0.05],
  ['Pinarello', 'Dogma F', 'Road Bikes', 185000000, 2024, 5, 3, 5, 'medium', '🚲', true, 0.84, 0.03],
  ['Bianchi', 'Oltre RC', 'Road Bikes', 135000000, 2024, 4, 3, 4, 'medium', '🚲', true, 0.82, 0.04],
  ['Cervélo', 'R5', 'Road Bikes', 105000000, 2023, 4, 4, 4, 'medium', '🚲', true, 0.8, 0.04],
  ['Colnago', 'C68', 'Road Bikes', 165000000, 2024, 5, 3, 5, 'medium', '🚲', true, 0.86, 0.03],
  ['Brompton', 'C Line Explore', 'Folding Bikes', 38000000, 2023, 3, 4, 2, 'small', '🚲', false, 0.76, 0.05],
  ['Brompton', 'P Line Electric', 'E-Bikes', 78000000, 2024, 4, 4, 3, 'medium', '🚲', true, 0.82, 0.08],
  ['VanMoof', 'S5', 'E-Bikes', 42000000, 2023, 3, 4, 3, 'medium', '🚲', false, 0.76, 0.1],
  ['Specialized', 'Turbo Vado SL 5.0', 'E-Bikes', 52000000, 2023, 3, 4, 3, 'medium', '🚲', false, 0.8, 0.09],
  ['Santa Cruz', 'Hightower CC X0', 'Mountain Bikes', 95000000, 2023, 4, 3, 4, 'large', '🚵', true, 0.8, 0.05],
  ['Trek', 'Fuel EX 9.9 XTR', 'Mountain Bikes', 110000000, 2024, 4, 3, 4, 'large', '🚵', true, 0.82, 0.05],
  ['Canyon', 'Spectral CF 8', 'Mountain Bikes', 65000000, 2023, 3, 4, 3, 'large', '🚵', false, 0.78, 0.06],
  ['Polygon', 'Siskiu T8', 'Mountain Bikes', 18000000, 2022, 2, 4, 3, 'large', '🚵', false, 0.72, 0.07],
  ['Surly', 'Disc Trucker', 'Touring Bikes', 28000000, 2022, 3, 3, 3, 'large', '🚲', false, 0.74, 0.05],
  ['United', 'Recruit BMX', 'BMX', 5500000, 2023, 2, 4, 2, 'small', '🚲', false, 0.7, 0.07],
  ['Colnago', 'Master Piu 1980s', 'Vintage Bikes', 65000000, 1988, 5, 3, 5, 'medium', '🚲', true, 0.68, 0.0],
]);

addExpansionTemplates('MUS', 'music', [
  ['Fender', "American Vintage II '61 Stratocaster", 'Electric Guitars', 52000000, 2023, 4, 4, 4, 'medium', '🎸', true, 0.84, 0.04],
  ['Gibson', "Les Paul Standard '50s", 'Electric Guitars', 48000000, 2022, 4, 4, 4, 'medium', '🎸', true, 0.82, 0.04],
  ['PRS', 'Custom 24-08', 'Electric Guitars', 62000000, 2023, 4, 3, 4, 'medium', '🎸', true, 0.82, 0.04],
  ['Ibanez', 'RG550 Genesis', 'Electric Guitars', 18000000, 2022, 3, 4, 3, 'medium', '🎸', false, 0.78, 0.05],
  ['Yamaha', 'Pacifica 612VIIX', 'Electric Guitars', 10500000, 2023, 2, 4, 2, 'medium', '🎸', false, 0.74, 0.06],
  ['Fender', 'American Professional II Precision Bass', 'Bass Guitars', 38000000, 2023, 4, 4, 3, 'medium', '🎸', false, 0.82, 0.04],
  ['Music Man', 'StingRay Special', 'Bass Guitars', 42000000, 2022, 4, 3, 4, 'medium', '🎸', true, 0.8, 0.04],
  ['Martin', 'D-28', 'Acoustic Guitars', 56000000, 2023, 4, 4, 4, 'large', '🎸', true, 0.84, 0.03],
  ['Taylor', '814ce', 'Acoustic Guitars', 62000000, 2023, 4, 3, 4, 'large', '🎸', true, 0.84, 0.03],
  ['Yamaha', 'FG5 Red Label', 'Acoustic Guitars', 18000000, 2022, 3, 4, 3, 'large', '🎸', false, 0.78, 0.05],
  ['Korg', 'Minilogue XD', 'Synthesizers', 12500000, 2023, 3, 4, 2, 'medium', '🎹', false, 0.78, 0.06],
  ['Roland', 'Fantom-06', 'Synthesizers', 24000000, 2023, 3, 4, 3, 'large', '🎹', false, 0.8, 0.06],
  ['Nord', 'Stage 4 88', 'Keyboards', 88000000, 2024, 4, 4, 4, 'large', '🎹', true, 0.84, 0.04],
  ['Moog', 'Subsequent 37', 'Synthesizers', 52000000, 2022, 4, 3, 4, 'medium', '🎹', true, 0.82, 0.03],
  ['Roland', 'TD-27KV Electronic Drums', 'Drums', 55000000, 2023, 3, 4, 3, 'large', '🥁', false, 0.8, 0.07],
  ['Pearl', 'Export EXX Drum Kit', 'Drums', 16000000, 2022, 2, 4, 3, 'large', '🥁', false, 0.74, 0.07],
  ['Marshall', 'JCM800 2203', 'Amps', 38000000, 2022, 4, 4, 3, 'large', '🔊', true, 0.78, 0.04],
  ["Fender", "'65 Twin Reverb", 'Amps', 32000000, 2022, 3, 4, 3, 'large', '🔊', false, 0.8, 0.04],
  ['Boss', 'GT-1000', 'Effects & Pedals', 14000000, 2023, 2, 4, 2, 'small', '🎛️', false, 0.76, 0.06],
]);

addExpansionTemplates('OUT', 'outdoor', [
  ['Osprey', 'Atmos AG 65', 'Backpacks', 5800000, 2023, 3, 4, 2, 'medium', '🎒', false, 0.76, 0.06],
  ['The North Face', 'Base Camp Duffel L', 'Backpacks', 3200000, 2023, 2, 4, 2, 'medium', '🎒', false, 0.74, 0.07],
  ['Big Agnes', 'Copper Spur HV UL3', 'Tents', 9500000, 2023, 3, 4, 3, 'medium', '⛺', false, 0.8, 0.06],
  ['MSR', 'Hubba Hubba 2', 'Tents', 8200000, 2022, 3, 4, 3, 'medium', '⛺', false, 0.78, 0.06],
  ['Coleman', 'Instant Tent 4P', 'Tents', 2800000, 2022, 2, 4, 2, 'large', '⛺', false, 0.72, 0.07],
  ['Jetboil', 'Flash Cooking System', 'Camp Cooking', 1800000, 2023, 2, 4, 2, 'small', '🔥', false, 0.76, 0.05],
  ['YETI', 'Tundra 45 Cooler', 'Coolers', 7500000, 2023, 3, 5, 2, 'large', '🧊', false, 0.84, 0.03],
  ['Garmin', 'Montana 700i', 'Outdoor GPS', 9500000, 2022, 3, 3, 3, 'small', '🧭', false, 0.78, 0.07],
  ['Patagonia', 'Nano Puff Jacket', 'Outdoor Apparel', 4200000, 2023, 2, 4, 2, 'small', '🧥', false, 0.72, 0.04],
  ['Titleist', 'TSR3 Driver', 'Golf', 10500000, 2023, 3, 4, 3, 'medium', '🏌️', false, 0.8, 0.06],
  ['Scotty Cameron', 'Newport 2 Putter', 'Golf', 6500000, 2022, 3, 4, 3, 'small', '🏌️', false, 0.8, 0.04],
  ['Callaway', 'Paradym Ai Smoke Irons', 'Golf', 18500000, 2024, 3, 4, 3, 'medium', '🏌️', false, 0.82, 0.06],
  ['Shimano', 'Stella SW 8000HG', 'Fishing', 14500000, 2023, 4, 4, 3, 'small', '🎣', true, 0.82, 0.04],
  ['Daiwa', 'Saltiga 18000H', 'Fishing', 15500000, 2022, 4, 4, 3, 'small', '🎣', true, 0.82, 0.04],
  ['G. Loomis', 'NRX+ Jig & Worm Rod', 'Fishing', 9500000, 2022, 3, 4, 3, 'medium', '🎣', false, 0.8, 0.04],
  ['Channel Islands', 'Happy Everyday', 'Surfboards', 12500000, 2023, 4, 3, 3, 'large', '🏄', false, 0.78, 0.04],
  ['Firewire', 'Seaside Helium', 'Surfboards', 14500000, 2023, 4, 3, 4, 'large', '🏄', true, 0.8, 0.04],
  ['Concept2', 'RowErg', 'Fitness Equipment', 18500000, 2023, 3, 5, 2, 'large', '🚣', false, 0.84, 0.04],
  ['Peloton', 'Bike+', 'Fitness Equipment', 32000000, 2022, 3, 3, 3, 'large', '🚴', false, 0.8, 0.1],
  ['Scubapro', 'MK25 EVO Regulator', 'Diving', 16500000, 2023, 3, 3, 3, 'medium', '🤿', false, 0.82, 0.04],
]);

addExpansionTemplates('TLS', 'tools', [
  ['DeWalt', 'DCF887 20V Impact Driver', 'Power Tools', 2600000, 2023, 2, 4, 2, 'medium', '🔧', false, 0.72, 0.06],
  ['DeWalt', 'DCF899 20V Impact Wrench', 'Power Tools', 4200000, 2023, 2, 4, 2, 'medium', '🔧', false, 0.76, 0.06],
  ['Makita', 'XPH14 18V Hammer Drill', 'Power Tools', 3200000, 2023, 2, 4, 2, 'medium', '🔧', false, 0.74, 0.06],
  ['Makita', '40V XGT Circular Saw', 'Power Tools', 6800000, 2024, 3, 4, 3, 'large', '🪚', false, 0.78, 0.05],
  ['Milwaukee', 'M18 Fuel Hackzall', 'Power Tools', 3900000, 2023, 3, 4, 2, 'medium', '🔧', false, 0.76, 0.06],
  ['Milwaukee', 'M18 Fuel Angle Grinder', 'Power Tools', 3400000, 2023, 2, 4, 2, 'medium', '🔧', false, 0.74, 0.06],
  ['Bosch', 'GSB 18V-150C', 'Power Tools', 5200000, 2023, 3, 3, 3, 'medium', '🔧', false, 0.76, 0.06],
  ['Festool', 'Domino DF 500', 'Woodworking', 18500000, 2022, 4, 3, 4, 'medium', '🪚', true, 0.82, 0.04],
  ['Makita', 'LS1219L Miter Saw', 'Woodworking', 10500000, 2023, 3, 4, 3, 'large', '🪚', false, 0.8, 0.05],
  ['DeWalt', 'DWS780 Miter Saw', 'Woodworking', 8200000, 2022, 3, 4, 3, 'large', '🪚', false, 0.78, 0.05],
  ['Paslode', 'CF325Li Framing Nailer', 'Woodworking', 11500000, 2022, 2, 3, 3, 'medium', '🔨', false, 0.78, 0.05],
  ['Snap-on', 'KRSC46 Toolbox', 'Hand Tools', 42000000, 2022, 4, 3, 4, 'large', '🧰', true, 0.84, 0.03],
  ['Snap-on', 'MG1250 Impact Wrench', 'Hand Tools', 25000000, 2023, 4, 3, 3, 'small', '🧰', true, 0.82, 0.04],
  ['Fluke', '87V Digital Multimeter', 'Measuring Tools', 6800000, 2023, 3, 4, 3, 'small', '📏', false, 0.78, 0.05],
  ['Lincoln Electric', 'Ranger 150 Welder', 'Welding', 58000000, 2022, 4, 3, 4, 'large', '⚡', true, 0.82, 0.04],
  ['Miller', 'Multimatic 220', 'Welding', 72000000, 2023, 4, 3, 4, 'large', '⚡', true, 0.84, 0.04],
  ['Hypertherm', 'Powermax 30 XP', 'Welding', 52000000, 2023, 4, 3, 4, 'large', '⚡', true, 0.82, 0.04],
  ['Honda', 'EU2200i Generator', 'Power Equipment', 19500000, 2023, 3, 4, 2, 'large', '🔌', false, 0.82, 0.05],
  ['Makita', 'MAC5200 Air Compressor', 'Power Equipment', 7800000, 2022, 2, 4, 3, 'large', '💨', false, 0.76, 0.05],
  ['Bambu Lab', 'X1 Carbon 3D Printer', 'Workshop Equipment', 18500000, 2023, 3, 4, 3, 'large', '🖨️', false, 0.78, 0.08],
]);

addExpansionTemplates('ANT', 'antiques', [
  ['Majapahit', 'Keris Pusaka Luk 11', 'Keris & Blades', 85000000, 1300, 5, 3, 5, 'small', '🗡️', true, 0.9, 0.0],
  ['Lombok', 'Keris Kinatah Gold', 'Keris & Blades', 42000000, 1900, 4, 3, 4, 'small', '🗡️', true, 0.85, 0.0],
  ['Lasem', 'Batik Tulis Tiga Negeri 1950s', 'Textiles', 18500000, 1950, 4, 3, 4, 'medium', '🧵', false, 0.72, 0.0],
  ['Palembang', 'Kain Songket Sutra 1950s', 'Textiles', 12500000, 1950, 3, 3, 4, 'small', '🧵', false, 0.7, 0.0],
  ['Affandi', 'Lukisan Ekspresionis 1970s', 'Paintings', 1250000000, 1972, 5, 2, 5, 'large', '🖼️', true, 0.9, 0.0],
  ['Raden Saleh', 'Potret Romantisisme 1850s', 'Paintings', 3500000000, 1855, 5, 2, 5, 'large', '🖼️', true, 0.9, 0.0],
  ['Dinasti Ming', 'Guci Biru Putih Abad ke-16', 'Porcelain', 420000000, 1550, 5, 3, 5, 'large', '🏺', true, 0.95, 0.0],
  ['Minton', 'Vas Majolica Victorian', 'Porcelain', 48000000, 1880, 4, 3, 4, 'medium', '🏺', true, 0.86, 0.0],
  ['Belanda', 'Jam Longcase Oak 1890s', 'Clocks', 145000000, 1892, 5, 3, 5, 'large', '🕰️', true, 0.82, 0.0],
  ['Rolleiflex', '2.8F Planar', 'Antique Cameras', 42000000, 1965, 4, 4, 3, 'small', '📷', true, 0.84, 0.02],
  ['Leica', 'M3 Double Stroke', 'Antique Cameras', 185000000, 1956, 5, 4, 5, 'small', '📷', true, 0.88, 0.01],
  ['Underwood', 'Mesin Tik No. 5 1930s', 'Typewriters', 9800000, 1935, 3, 3, 3, 'medium', '⌨️', false, 0.75, 0.01],
  ["His Master's Voice", 'Gramofon 1920s', 'Vinyl & Audio', 32000000, 1924, 4, 3, 4, 'large', '📻', true, 0.8, 0.01],
  ['Hindia Belanda', 'Album Prangko 1930s', 'Stamps', 8500000, 1935, 4, 3, 4, 'small', '📬', false, 0.64, 0.0],
  ['Belanda', 'Perak Daun Mint 1890s', 'Silverware', 28000000, 1895, 4, 3, 4, 'medium', '🍽️', true, 0.84, 0.0],
  ['Philips', 'Radio Kabinet Kayu 1950s', 'Vintage Audio', 6500000, 1954, 3, 3, 3, 'large', '📻', false, 0.75, 0.02],
  ['Hindia Belanda', 'Peta Topografis Jawa 1890s', 'Maps', 45000000, 1895, 5, 2, 5, 'medium', '🗺️', true, 0.78, 0.0],
  ['Yogyakarta', 'Wayang Kulit Purwa Koleksi', 'Art', 35000000, 1950, 4, 3, 4, 'medium', '🎭', false, 0.78, 0.0],
]);

addExpansionTemplates('OFF', 'office', [
  ['Herman Miller', 'Embody Gaming Chair', 'Office Chairs', 38000000, 2023, 4, 4, 3, 'large', '🪑', true, 0.84, 0.06],
  ['Steelcase', 'Gesture Ergonomic Chair', 'Office Chairs', 26000000, 2022, 3, 4, 3, 'large', '🪑', true, 0.8, 0.06],
  ['Humanscale', 'Freedom Task Chair', 'Office Chairs', 29000000, 2022, 3, 3, 3, 'large', '🪑', true, 0.8, 0.06],
  ['Uplift', 'V2 Standing Desk', 'Standing Desks', 18500000, 2023, 3, 4, 3, 'large', '🪵', false, 0.8, 0.06],
  ['Flexispot', 'E7 Pro Standing Desk', 'Standing Desks', 9500000, 2023, 2, 4, 2, 'large', '🪵', false, 0.76, 0.07],
  ['HP', 'LaserJet Enterprise M611dn', 'Printers', 14500000, 2022, 3, 3, 3, 'large', '🖨️', false, 0.78, 0.08],
  ['Epson', 'EcoTank L15150', 'Printers', 12500000, 2023, 3, 4, 2, 'large', '🖨️', false, 0.8, 0.07],
  ['Epson', 'TM-T82X POS Receipt Printer', 'POS Equipment', 3800000, 2023, 2, 4, 1, 'small', '🧾', false, 0.74, 0.07],
  ['Brother', 'QL-820NWB Label Printer', 'Printers', 3200000, 2023, 2, 4, 1, 'small', '🏷️', false, 0.72, 0.07],
  ['Fujitsu', 'fi-8170 Document Scanner', 'Scanners', 18000000, 2023, 3, 3, 3, 'medium', '📄', false, 0.8, 0.07],
  ['Fellowes', 'AutoMax 600M Shredder', 'Shredders', 15500000, 2022, 3, 3, 3, 'large', '📄', false, 0.76, 0.08],
  ['Epson', 'EB-FH52 Projector', 'Projectors', 14000000, 2023, 3, 4, 2, 'medium', '📽️', false, 0.78, 0.08],
  ['BenQ', 'TK700STi 4K Projector', 'Projectors', 19500000, 2022, 3, 4, 3, 'medium', '📽️', false, 0.82, 0.08],
  ['Jura', 'E8 Espresso Machine', 'Office Appliances', 28500000, 2023, 4, 4, 3, 'medium', '☕', true, 0.84, 0.06],
  ["De'Longhi", 'Magnifica Evo', 'Office Appliances', 9500000, 2023, 2, 4, 2, 'medium', '☕', false, 0.78, 0.07],
  ['Sharp', 'Plasmacluster Air Purifier', 'Office Appliances', 6800000, 2022, 2, 4, 2, 'medium', '💨', false, 0.76, 0.08],
  ['Chubb', 'Brankas 60cm', 'Security', 14500000, 2022, 3, 3, 3, 'large', '🔐', false, 0.82, 0.04],
  ['Poly', 'Studio X50 Conference Bar', 'Conference Equipment', 32000000, 2023, 3, 4, 3, 'medium', '📹', true, 0.82, 0.07],
  ['Jabra', 'Speak2 75', 'Conference Equipment', 6500000, 2023, 2, 4, 2, 'small', '🔊', false, 0.78, 0.07],
]);

// Lengkapi metadata kendaraan pada template lama tanpa mengubah ID atau data dasar.
const LEGACY_VEHICLE_SPECS = {
  'VHC-001': { engine: '110cc eSP', transmission: 'CVT', fuel: 'Bensin', bodyType: 'Scooter' },
  'VHC-002': { engine: '155cc Blue Core VVA', transmission: 'CVT', fuel: 'Bensin', bodyType: 'Scooter' },
  'VHC-003': { engine: '160cc eSP+', transmission: 'CVT', fuel: 'Bensin', bodyType: 'Scooter' },
  'VHC-004': { engine: '249cc Parallel Twin', transmission: '6-Speed Sequential', fuel: 'Bensin', bodyType: 'Sport Motorcycle' },
  'VHC-005': { engine: '1.3L 1NR-VE', transmission: 'Manual', fuel: 'Bensin', bodyType: 'MPV' },
  'VHC-006': { engine: '1.5L VTEC Turbo', transmission: 'CVT', fuel: 'Bensin', bodyType: 'Sedan' },
  'VHC-007': { engine: '2.0L TwinPower Turbo', transmission: 'Automatic', fuel: 'Bensin', bodyType: 'Sedan' },
  'VHC-008': { engine: '3.0L 2JZ-GTE Twin-Turbo', transmission: 'Manual', fuel: 'Bensin', bodyType: 'Coupe' },
  'VHC-009': { engine: '155cc i-get', transmission: 'CVT', fuel: 'Bensin', bodyType: 'Scooter' },
};
for (const t of TEMPLATES) {
  if (t.category !== 'vehicles') continue;
  const legacy = LEGACY_VEHICLE_SPECS[t.id] || {};
  t.engine = t.engine || legacy.engine || '2.0L Turbo';
  t.transmission = t.transmission || legacy.transmission || 'Automatic';
  t.fuel = t.fuel || legacy.fuel || 'Bensin';
  t.bodyType = t.bodyType || legacy.bodyType || t.subcat;
}

export const TEMPLATE_BY_ID = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));

// ============================================================
// KATALOG MINUS / CACAT TERSEMBUNYI
// repair: proporsi harga dasar (min rupiah). null = tidak bisa diperbaiki.
// penalty: pengali nilai pasar bila belum diperbaiki.
// conditionUp: kenaikan level kondisi setelah diperbaiki.
// ============================================================
export const DEFECTS = {
  // Electronics
  el_battery: { label: 'Battery health di bawah 79%', short: 'Baterai lemah', repair: 0.07, minRepair: 180000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'electronics' },
  el_screen: { label: 'LCD shadow / burn-in halus', short: 'Shadow LCD', repair: 0.16, minRepair: 350000, penalty: 0.8, conditionUp: 1, minHours: 1.5, category: 'electronics' },
  el_body: { label: 'Penyok halus di frame / body', short: 'Penyok body', repair: 0.04, minRepair: 120000, penalty: 0.94, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'electronics' },
  el_camera: { label: 'Kamera belakang blur / berdebu', short: 'Kamera blur', repair: 0.06, minRepair: 150000, penalty: 0.9, conditionUp: 0, minHours: 1, category: 'electronics' },
  el_water: { label: 'Indikasi bekas air / karat dalam', short: 'Bekas air', repair: 0.18, minRepair: 450000, penalty: 0.7, conditionUp: 0, minHours: 2, category: 'electronics' },
  el_fan: { label: 'Fan berisik, perlu dibersihkan & thermal paste', short: 'Fan berisik', repair: 0.025, minRepair: 100000, penalty: 0.94, conditionUp: 0, minHours: 0.75, category: 'electronics' },
  el_joycon: { label: 'Stick drift / tombol tidak responsif', short: 'Stick drift', repair: 0.06, minRepair: 120000, penalty: 0.86, conditionUp: 0, minHours: 1, category: 'electronics' },
  el_sensor: { label: 'Sensor berdebu / shutter count tinggi', short: 'Sensor berdebu', repair: 0.08, minRepair: 250000, penalty: 0.9, conditionUp: 0, minHours: 1.25, category: 'electronics' },
  // Fashion
  fs_sole: { label: 'Sol mulai terlepas', short: 'Sol terlepas', repair: 0.06, minRepair: 90000, penalty: 0.85, conditionUp: 1, minHours: 0.75, category: 'fashion' },
  fs_yellow: { label: 'Midsole menguning', short: 'Midsole kuning', repair: 0.04, minRepair: 70000, penalty: 0.9, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'fashion' },
  fs_crease: { label: 'Crease dalam di toe box', short: 'Crease dalam', repair: 0.02, minRepair: 60000, penalty: 0.92, conditionUp: 1, minHours: 0.5, cosmetic: true, category: 'fashion' },
  fs_stain: { label: 'Noda membandel di kain / upper', short: 'Noda membandel', repair: 0.035, minRepair: 65000, penalty: 0.9, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'fashion' },
  fs_zipper: { label: 'Zipper / resleting rusak', short: 'Zipper rusak', repair: 0.05, minRepair: 85000, penalty: 0.86, conditionUp: 0, minHours: 0.75, category: 'fashion' },
  fs_tear: { label: 'Jahitan lepas / sobek kecil', short: 'Jahitan lepas', repair: 0.06, minRepair: 90000, penalty: 0.84, conditionUp: 1, minHours: 1, category: 'fashion' },
  // Watches
  wt_service: { label: 'Movement perlu servis (telat +45 dtk/hari)', short: 'Perlu servis', repair: 0.09, minRepair: 300000, penalty: 0.85, conditionUp: 0, minHours: 2, category: 'watches' },
  wt_crystal: { label: 'Crystal / kaca tergores dalam', short: 'Kaca tergores', repair: 0.06, minRepair: 250000, penalty: 0.88, conditionUp: 1, minHours: 1, category: 'watches' },
  wt_case: { label: 'Case lecet & pernah dipoles ulang', short: 'Case lecet', repair: 0.03, minRepair: 150000, penalty: 0.93, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'watches' },
  wt_crown: { label: 'Crown / mahkota longgar', short: 'Crown longgar', repair: 0.04, minRepair: 150000, penalty: 0.86, conditionUp: 0, minHours: 1, category: 'watches' },
  wt_gasket: { label: 'Gasket bocor, tidak water resistant', short: 'Gasket bocor', repair: 0.035, minRepair: 130000, penalty: 0.88, conditionUp: 0, minHours: 1, category: 'watches' },
  wt_after: { label: 'Bezel / strap aftermarket', short: 'Part aftermarket', repair: 0.12, minRepair: 400000, penalty: 0.8, conditionUp: 0, minHours: 1.5, category: 'watches' },
  // Vehicles
  vh_engine: { label: 'Engine rembes, perlu perbaikan', short: 'Engine rembes', repair: 0.12, minRepair: 650000, penalty: 0.78, conditionUp: 0, minHours: 3, category: 'vehicles' },
  vh_cvt: { label: 'CVT / kopling selip', short: 'CVT selip', repair: 0.07, minRepair: 400000, penalty: 0.82, conditionUp: 0, minHours: 2, category: 'vehicles' },
  vh_tires: { label: 'Ban aus / perlu ganti', short: 'Ban aus', repair: 0.035, minRepair: 250000, penalty: 0.92, conditionUp: 0, minHours: 0.75, category: 'vehicles' },
  vh_body: { label: 'Body penyok & cat belang', short: 'Body penyok', repair: 0.03, minRepair: 300000, penalty: 0.9, conditionUp: 1, minHours: 2, cosmetic: true, category: 'vehicles' },
  vh_frame: { label: 'Indikasi bekas tabrakan (frame / neck)', short: 'Bekas tabrakan', repair: 0.15, minRepair: 900000, penalty: 0.68, conditionUp: 0, minHours: 3, category: 'vehicles' },
  vh_service: { label: 'Riwayat servis tidak ada', short: 'Tanpa riwayat servis', repair: 0, minRepair: 0, penalty: 0.92, conditionUp: 0, minHours: 0, category: 'vehicles' },
  // Collectibles
  cl_box: { label: 'Box penyok / robek', short: 'Box rusak', repair: null, penalty: 0.88, conditionUp: 0, category: 'collectibles' },
  cl_paint: { label: 'Paint defect / goresan', short: 'Goresan cat', repair: 0.04, minRepair: 60000, penalty: 0.9, conditionUp: 1, minHours: 0.5, cosmetic: true, category: 'collectibles' },
  cl_missing: { label: 'Part / aksesori tidak lengkap', short: 'Part kurang', repair: null, penalty: 0.85, conditionUp: 0, category: 'collectibles' },
  cl_fade: { label: 'Warna pudar / yellowing', short: 'Warna pudar', repair: 0.03, minRepair: 50000, penalty: 0.88, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'collectibles' },
  cl_joint: { label: 'Joint longgar / mekanisme rusak', short: 'Joint longgar', repair: 0.07, minRepair: 90000, penalty: 0.8, conditionUp: 0, minHours: 1, category: 'collectibles' },
  cl_edge: { label: 'Ujung kartu / kemasan terkelupas', short: 'Kemasan terkelupas', repair: null, penalty: 0.8, conditionUp: 0, cosmetic: true, category: 'collectibles' },
  // Furniture
  fn_structure: { label: 'Struktur retak / sendi longgar', short: 'Struktur retak', repair: 0.09, minRepair: 200000, penalty: 0.8, conditionUp: 1, minHours: 1.5, category: 'furniture' },
  fn_surface: { label: 'Finishing tergores / cat mengelupas', short: 'Finishing rusak', repair: 0.06, minRepair: 150000, penalty: 0.88, conditionUp: 1, minHours: 1.5, cosmetic: true, category: 'furniture' },
  fn_termite: { label: 'Indikasi rayap', short: 'Rayap', repair: 0.14, minRepair: 350000, penalty: 0.65, conditionUp: 1, minHours: 2.5, category: 'furniture' },
  fn_upholstery: { label: 'Kain / busa sofa kusam & tipis', short: 'Busa tipis', repair: 0.12, minRepair: 250000, penalty: 0.82, conditionUp: 1, minHours: 2, category: 'furniture' },
  fn_missing: { label: 'Handle / aksesori hilang', short: 'Aksesori hilang', repair: 0.03, minRepair: 80000, penalty: 0.9, conditionUp: 0, minHours: 0.75, category: 'furniture' },
  fn_odor: { label: 'Bau apek / lembap', short: 'Bau apek', repair: 0.025, minRepair: 80000, penalty: 0.92, conditionUp: 1, minHours: 1, category: 'furniture' },
  // Bikes
  bk_chain: { label: 'Rantai & cassette aus', short: 'Rantai aus', repair: 0.04, minRepair: 80000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'bikes' },
  bk_tire: { label: 'Ban retak / tread tipis', short: 'Ban tipis', repair: 0.05, minRepair: 90000, penalty: 0.86, conditionUp: 0, minHours: 0.75, category: 'bikes' },
  bk_brake: { label: 'Kampas rem tipis / rotor bengkok', short: 'Rem lemah', repair: 0.045, minRepair: 70000, penalty: 0.84, conditionUp: 0, minHours: 1, category: 'bikes' },
  bk_frame: { label: 'Retak halus / penyok frame', short: 'Frame retak', repair: null, penalty: 0.62, conditionUp: 0, category: 'bikes' },
  bk_shifter: { label: 'Shifter / derailleur kurang responsif', short: 'Shifter bermasalah', repair: 0.05, minRepair: 75000, penalty: 0.85, conditionUp: 0, minHours: 1, category: 'bikes' },
  bk_battery: { label: 'Baterai e-bike degradasi di bawah 75%', short: 'Baterai lemah', repair: 0.16, minRepair: 350000, penalty: 0.78, conditionUp: 0, minHours: 1.5, category: 'bikes' },
  // Music
  mu_string: { label: 'Senar kusam / perlu diganti', short: 'Senar kusam', repair: 0.025, minRepair: 60000, penalty: 0.94, conditionUp: 1, minHours: 0.5, cosmetic: true, category: 'music' },
  mu_fret: { label: 'Fret aus & neck agak melengkung', short: 'Fret aus', repair: 0.07, minRepair: 180000, penalty: 0.84, conditionUp: 0, minHours: 1.5, category: 'music' },
  mu_pot: { label: 'Potensiometer / switch berisik', short: 'Potensiometer kotor', repair: 0.04, minRepair: 90000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'music' },
  mu_input: { label: 'Jack input longgar / suara putus-putus', short: 'Input longgar', repair: 0.045, minRepair: 100000, penalty: 0.84, conditionUp: 0, minHours: 1, category: 'music' },
  mu_amp: { label: 'Amp / speaker pecah saat volume tinggi', short: 'Speaker pecah', repair: 0.09, minRepair: 220000, penalty: 0.8, conditionUp: 0, minHours: 1.5, category: 'music' },
  mu_case: { label: 'Hardcase retak / busa pelindung sobek', short: 'Case rusak', repair: 0.03, minRepair: 70000, penalty: 0.92, conditionUp: 0, minHours: 0.5, cosmetic: true, category: 'music' },
  // Outdoor
  od_fabric: { label: 'Kain tenda / tas sobek & tipis', short: 'Kain sobek', repair: 0.05, minRepair: 80000, penalty: 0.84, conditionUp: 1, minHours: 1, category: 'outdoor' },
  od_zipper: { label: 'Resleting macet / gigi lepas', short: 'Resleting rusak', repair: 0.035, minRepair: 65000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'outdoor' },
  od_mold: { label: 'Jamur / bau apek pada kain', short: 'Bau jamur', repair: 0.04, minRepair: 90000, penalty: 0.86, conditionUp: 1, minHours: 1, cosmetic: true, category: 'outdoor' },
  od_frame: { label: 'Rangka / pole bengkok', short: 'Rangka bengkok', repair: 0.075, minRepair: 140000, penalty: 0.78, conditionUp: 0, minHours: 1.25, category: 'outdoor' },
  od_wear: { label: 'Sol / grip aus karena pemakaian', short: 'Grip aus', repair: 0.04, minRepair: 80000, penalty: 0.88, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'outdoor' },
  od_seal: { label: 'Seal waterproof bocor / katup rusak', short: 'Seal bocor', repair: 0.06, minRepair: 120000, penalty: 0.8, conditionUp: 0, minHours: 1, category: 'outdoor' },
  // Tools
  tl_motor: { label: 'Motor / carbon brush aus', short: 'Motor lemah', repair: 0.09, minRepair: 180000, penalty: 0.78, conditionUp: 0, minHours: 1.5, category: 'tools' },
  tl_battery: { label: 'Baterai pack lemah / cepat habis', short: 'Baterai lemah', repair: 0.12, minRepair: 250000, penalty: 0.74, conditionUp: 0, minHours: 1, category: 'tools' },
  tl_chuck: { label: 'Chuck / bit holder selip', short: 'Chuck selip', repair: 0.04, minRepair: 90000, penalty: 0.86, conditionUp: 0, minHours: 0.75, category: 'tools' },
  tl_cord: { label: 'Kabel terkelupas / isolasi rusak', short: 'Kabel rusak', repair: 0.035, minRepair: 70000, penalty: 0.82, conditionUp: 0, minHours: 0.75, category: 'tools' },
  tl_calibration: { label: 'Kalibrasi / akurasi meleset', short: 'Perlu kalibrasi', repair: 0.06, minRepair: 120000, penalty: 0.88, conditionUp: 0, minHours: 1, category: 'tools' },
  tl_case: { label: 'Case / aksesori hilang', short: 'Case hilang', repair: null, penalty: 0.9, conditionUp: 0, category: 'tools' },
  // Antiques
  an_chip: { label: 'Chip / gompal kecil di tepi', short: 'Gompal', repair: null, penalty: 0.86, conditionUp: 0, category: 'antiques' },
  an_crack: { label: 'Retak halus / hairline crack', short: 'Retak halus', repair: 0.08, minRepair: 350000, penalty: 0.76, conditionUp: 0, minHours: 2, category: 'antiques' },
  an_fade: { label: 'Warna pudar / patina tidak merata', short: 'Warna pudar', repair: 0.04, minRepair: 120000, penalty: 0.9, conditionUp: 1, minHours: 1, cosmetic: true, category: 'antiques' },
  an_rust: { label: 'Korosi / karat aktif pada logam', short: 'Korosi', repair: 0.07, minRepair: 250000, penalty: 0.82, conditionUp: 0, minHours: 1.5, category: 'antiques' },
  an_restore: { label: 'Pernah direstorasi kasar', short: 'Restorasi kasar', repair: 0.1, minRepair: 400000, penalty: 0.74, conditionUp: 0, minHours: 2.5, category: 'antiques' },
  an_missing: { label: 'Bagian / sertifikat hilang', short: 'Sertifikat hilang', repair: null, penalty: 0.8, conditionUp: 0, category: 'antiques' },
  // Office
  of_panel: { label: 'Panel / casing retak', short: 'Panel retak', repair: 0.05, minRepair: 150000, penalty: 0.86, conditionUp: 0, minHours: 1, category: 'office' },
  of_roller: { label: 'Roller / mekanisme kertas aus', short: 'Roller aus', repair: 0.04, minRepair: 120000, penalty: 0.82, conditionUp: 0, minHours: 1, category: 'office' },
  of_printhead: { label: 'Print head / toner bermasalah', short: 'Print head rusak', repair: 0.1, minRepair: 300000, penalty: 0.74, conditionUp: 0, minHours: 1.5, category: 'office' },
  of_battery: { label: 'Baterai backup lemah', short: 'Baterai lemah', repair: 0.05, minRepair: 120000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'office' },
  of_hinge: { label: 'Engsel / mekanisme lipat longgar', short: 'Engsel longgar', repair: 0.045, minRepair: 110000, penalty: 0.84, conditionUp: 1, minHours: 1, category: 'office' },
  of_fan: { label: 'Fan berisik / thermal bermasalah', short: 'Fan berisik', repair: 0.035, minRepair: 100000, penalty: 0.88, conditionUp: 0, minHours: 0.75, category: 'office' },
  // Aftermarket
  af_scratch: { label: 'Goresan halus pada permukaan', short: 'Goresan halus', repair: 0.04, minRepair: 100000, penalty: 0.9, conditionUp: 1, minHours: 0.75, cosmetic: true, category: 'aftermarket' },
  af_dent: { label: 'Penyok / benturan ringan', short: 'Penyok ringan', repair: 0.06, minRepair: 150000, penalty: 0.84, conditionUp: 1, minHours: 1, cosmetic: true, category: 'aftermarket' },
  af_crack: { label: 'Retak pada carbon / housing', short: 'Retak carbon', repair: 0.12, minRepair: 300000, penalty: 0.68, conditionUp: 0, minHours: 1.5, category: 'aftermarket' },
  af_missing: { label: 'Hardware / mounting kurang', short: 'Mounting kurang', repair: null, penalty: 0.82, conditionUp: 0, category: 'aftermarket' },
  af_faded: { label: 'Warna / anodized pudar', short: 'Anodized pudar', repair: 0.05, minRepair: 120000, penalty: 0.88, conditionUp: 1, minHours: 1, cosmetic: true, category: 'aftermarket' },
  af_wear: { label: 'Aus fungsional / perlu rebuild', short: 'Perlu rebuild', repair: 0.1, minRepair: 250000, penalty: 0.74, conditionUp: 0, minHours: 1.5, category: 'aftermarket' },
  // Generic
  gen_dent: { label: 'Penyok / lecet ringan', short: 'Lecet ringan', repair: 0.025, minRepair: 60000, penalty: 0.94, conditionUp: 1, minHours: 0.5, cosmetic: true, category: 'any' },
};

export const DEFECT_IDS_BY_CATEGORY = {
  electronics: ['el_battery', 'el_screen', 'el_body', 'el_camera', 'el_water', 'el_fan', 'el_joycon', 'el_sensor'],
  fashion: ['fs_sole', 'fs_yellow', 'fs_crease', 'fs_stain', 'fs_zipper', 'fs_tear'],
  watches: ['wt_service', 'wt_crystal', 'wt_case', 'wt_crown', 'wt_gasket', 'wt_after'],
  vehicles: ['vh_engine', 'vh_cvt', 'vh_tires', 'vh_body', 'vh_frame', 'vh_service'],
  collectibles: ['cl_box', 'cl_paint', 'cl_missing', 'cl_fade', 'cl_joint', 'cl_edge'],
  furniture: ['fn_structure', 'fn_surface', 'fn_termite', 'fn_upholstery', 'fn_missing', 'fn_odor'],
  bikes: ['bk_chain', 'bk_tire', 'bk_brake', 'bk_frame', 'bk_shifter', 'bk_battery'],
  music: ['mu_string', 'mu_fret', 'mu_pot', 'mu_input', 'mu_amp', 'mu_case'],
  outdoor: ['od_fabric', 'od_zipper', 'od_mold', 'od_frame', 'od_wear', 'od_seal'],
  tools: ['tl_motor', 'tl_battery', 'tl_chuck', 'tl_cord', 'tl_calibration', 'tl_case'],
  antiques: ['an_chip', 'an_crack', 'an_fade', 'an_rust', 'an_restore', 'an_missing'],
  office: ['of_panel', 'of_roller', 'of_printhead', 'of_battery', 'of_hinge', 'of_fan'],
  aftermarket: ['af_scratch', 'af_dent', 'af_crack', 'af_missing', 'af_faded', 'af_wear'],
};

// ============================================================
// TIPE PENJUAL
// ask: rentang harga awal relatif terhadap estimasi pasar tampak.
// floor: rentang harga minimum (relatif harga awal) — rahasia.
// ============================================================
export const SELLER_TYPES = {
  urgent: {
    label: 'Butuh uang cepat', personality: 'Terburu-buru & mudah cemas', personalityKey: 'desperate', knowledge: 0.55, honesty: 0.82,
    ask: [0.7, 0.84], floor: [0.8, 0.9], patience: 3, counterStep: 0.42, lowball: 0.72,
    lines: ['Saya butuh dana cepat, jadi harga bisa dibantu dikit.', 'Lagi kepepet nih, kalau bisa cepat jadi.', 'Bisa lebih cepat makin bagus, saya ada kebutuhan.'],
  },
  market_aware: {
    label: 'Paham harga pasar', personality: 'Tegas & tahu nilai barang', personalityKey: 'firm', knowledge: 0.95, honesty: 0.86,
    ask: [0.95, 1.06], floor: [0.9, 0.95], patience: 4, counterStep: 0.24, lowball: 0.8,
    lines: ['Saya cek pasaran sebelum pasang harga.', 'Harga segitu belum masuk akal, saya tahu nilainya.', 'Boleh nego tipis, yang penting masuk akal.'],
  },
  unhurried: {
    label: 'Tidak terburu-buru', personality: 'Santai & sabar', personalityKey: 'firm', knowledge: 0.72, honesty: 0.9,
    ask: [0.9, 1.02], floor: [0.86, 0.94], patience: 6, counterStep: 0.16, lowball: 0.78,
    lines: ['Santai saja, barang ini nggak saya kejar jual.', 'Kalau cocok ya diambil, kalau nggak ya nggak apa-apa.', 'Saya masih pakai kok, jadi nggak buru-buru.'],
  },
  sentimental: {
    label: 'Kolektor sentimental', personality: 'Sentimental & protektif', personalityKey: 'emotional', knowledge: 0.82, honesty: 0.95,
    ask: [0.9, 1.04], floor: [0.9, 0.97], patience: 3, counterStep: 0.18, lowball: 0.85,
    lines: ['Barang ini saya pelihara sendiri, makanya nggak asal lepas.', 'Saya lebih rela simpan daripada dijual terlalu murah.', 'Kalau Anda ngerti barangnya, saya bisa pertimbangkan.'],
  },
  dealer: {
    label: 'Dealer profesional', personality: 'Profesional & dingin', personalityKey: 'professional', knowledge: 0.9, honesty: 0.76,
    ask: [0.86, 0.99], floor: [0.86, 0.93], patience: 5, counterStep: 0.3, lowball: 0.8,
    lines: ['Harga sudah termasuk margin tipis kami, Pak.', 'Kami beli untuk stok, bukan barang titipan.', 'Bisa nego, tapi jangan di bawah harga modal.'],
  },
  clueless: {
    label: 'Tidak tahu nilai barang', personality: 'Ramah & polos', personalityKey: 'uninformed', knowledge: 0.25, honesty: 0.88,
    ask: [0.56, 0.74], floor: [0.72, 0.86], patience: 5, counterStep: 0.45, lowball: 0.65,
    lines: ['Saya kurang paham harga pasaran, ini dapat dari saudara.', 'Wah, kalau menurut Anda segitu ya... boleh diobrolin.', 'Saya cuma mau lepas barangnya, nggak ngerti pasarnya.'],
  },
  stubborn: {
    label: 'Sulit dinegosiasikan', personality: 'Keras & curiga', personalityKey: 'firm', knowledge: 0.76, honesty: 0.72,
    ask: [0.96, 1.1], floor: [0.95, 1.0], patience: 2, counterStep: 0.08, lowball: 0.86,
    lines: ['Harga sudah pas, nggak usah nawar jauh-jauh.', 'Jangan ditawar aneh-aneh ya, saya sudah pasang harga wajar.', 'Kalau nggak cocok silakan cari yang lain.'],
  },
  estate: {
    label: 'Menjual barang warisan', personality: 'Praktis & ingin cepat beres', personalityKey: 'indecisive', knowledge: 0.45, honesty: 0.92,
    ask: [0.66, 0.82], floor: [0.78, 0.88], patience: 4, counterStep: 0.36, lowball: 0.7,
    lines: ['Ini barang peninggalan keluarga, saya ingin cepat beres.', 'Saya nggak sempat cek semuanya, kondisi apa adanya.', 'Yang penting barangnya ke orang yang cocok.'],
  },
  thrift: {
    label: 'Pedagang thrift', personality: 'Akrab & lincah', personalityKey: 'opportunistic', knowledge: 0.64, honesty: 0.8,
    ask: [0.78, 0.93], floor: [0.8, 0.9], patience: 4, counterStep: 0.32, lowball: 0.74,
    lines: ['Ini baru masuk dari bal ball, lumayan langka.', 'Boleh nawar, tapi jangan bikin saya rugi ya, Bang.', 'Saya jual cepat, stok baru terus datang.'],
  },
  distressed: {
    label: 'Terdesak kebutuhan', personality: 'Ragu & butuh kepastian', personalityKey: 'desperate', knowledge: 0.55, honesty: 0.84,
    ask: [0.68, 0.84], floor: [0.76, 0.88], patience: 3, counterStep: 0.4, lowball: 0.7,
    lines: ['Saya lagi butuh buat bayar kebutuhan, mohon pengertiannya.', 'Kalau harganya masuk, bisa langsung transaksi hari ini.', 'Saya butuh kepastian, bukan sekadar tanya-tanya.'],
  },
};

export const SELLER_FIRST = ['Bagas', 'Rizky', 'Dewi', 'Fajar', 'Sinta', 'Yoga', 'Wulan', 'Andre', 'Tio', 'Maya', 'Hendra', 'Lestari', 'Galih', 'Nadia', 'Bayu', 'Citra', 'Dimas', 'Ratna', 'Ilham', 'Kartika', 'Reza', 'Ayu', 'Bram', 'Tari'];
export const SELLER_LAST = ['Pratama', 'Saputra', 'Wijaya', 'Lestari', 'Nugroho', 'Hidayat', 'Kusuma', 'Santoso', 'Maulana', 'Permata', 'Siregar', 'Halim', 'Purnomo', 'Anggraini', 'Firmansyah', 'Utami', 'Setiawan', 'Rahmawati'];

// ============================================================
// TIPE PEMBELI
// ============================================================
export const BUYER_TYPES = {
  retail: { label: 'Retail customer', personalityKey: 'casual_shopper', desc: 'Beli untuk dipakai, mau bayar harga wajar.', willingness: [0.94, 1.03], discount: [0.0, 0.05], directChance: 0.72, patience: 2, categories: null },
  enthusiast: { label: 'Enthusiast', personalityKey: 'collector', desc: 'Paham barang, toleran minus kecil, harga wajar.', willingness: [0.9, 1.0], discount: [0.05, 0.12], directChance: 0.42, patience: 2, categories: ['electronics', 'vehicles', 'collectibles', 'watches'] },
  collector: { label: 'Collector', personalityKey: 'collector', desc: 'Mengejar barang langka, berani bayar lebih untuk yang lengkap.', willingness: [0.97, 1.08], discount: [0.02, 0.09], directChance: 0.55, patience: 3, categories: ['collectibles', 'watches', 'fashion'] },
  luxury: { label: 'Luxury buyer', personalityKey: 'luxury_buyer', desc: 'Pembeli barang premium, sangat memperhatikan keaslian.', willingness: [0.96, 1.06], discount: [0.02, 0.07], directChance: 0.6, patience: 2, categories: ['watches', 'fashion', 'vehicles'] },
  bargain: { label: 'Bargain hunter', personalityKey: 'hard_negotiator', desc: 'Suka menawar agresif dan membandingkan harga.', willingness: [0.86, 0.96], discount: [0.12, 0.24], directChance: 0.05, patience: 2, categories: null },
  budget: { label: 'Budget buyer', personalityKey: 'budget_conscious', desc: 'Dananya terbatas, mencari harga paling murah.', willingness: [0.8, 0.9], discount: [0.15, 0.28], directChance: 0.02, patience: 1, categories: null },
  impulse: { label: 'Impulse buyer', personalityKey: 'impulse_buyer', desc: 'Mudah tertarik kalau barangnya cocok, cepat memutuskan tanpa banyak hitungan.', willingness: [0.96, 1.09], discount: [0.03, 0.13], directChance: 0.5, patience: 2, categories: null },
  reseller: { label: 'Professional reseller', personalityKey: 'professional_reseller', desc: 'Beli untuk dijual lagi, berani ambil kalau marginnya ada.', willingness: [0.72, 0.83], discount: [0.2, 0.34], directChance: 0.0, patience: 2, categories: null },
  vip: { label: 'VIP buyer', personalityKey: 'luxury_buyer', desc: 'Kolektor kakap yang mencari barang tertentu, dana bukan masalah.', willingness: [1.02, 1.12], discount: [0.0, 0.03], directChance: 0.8, patience: 3, categories: null },
};

export const BUYER_NAMES = ['Alif', 'Bianca', 'Chandra', 'Dinda', 'Eko', 'Farah', 'Gilang', 'Hana', 'Iqbal', 'Jihan', 'Kevin', 'Laras', 'Miko', 'Nabila', 'Oscar', 'Putri', 'Qori', 'Rafi', 'Salsa', 'Tegar', 'Umar', 'Vina', 'Wahyu', 'Yasmin', 'Zaki', 'Alya', 'Bima', 'Cindy', 'Daffa', 'Elsa', 'Fikri', 'Gita', 'Hafiz', 'Intan', 'Joko', 'Kiara'];


// ============================================================
// NEGOTIATION ENGINE 3.0 — KEPRIBADIAN, REAKSI & RELASI
// Semua angka di sini adalah parameter internal simulasi (0..1),
// tidak pernah ditampilkan sebagai nilai mentah ke pemain.
// ============================================================
export const SELLER_PERSONALITIES = {
  desperate: {
    label: 'Penjual Terdesak', desc: 'Butuh dana cepat, mudah goyah kalau ada pembeli serius, tetapi bisa panik saat ditinggal.',
    flexibility: 0.72, patienceMod: 0, trustGain: 1.15, trustLoss: 0.85, emotional: 0.35, skill: 0.28,
    attachment: 0.2, walkRisk: 0.22, concession: 0.56, lowball: 0.64, chase: 0.72, need: 0.82, urgency: 0.84,
    lines: ['Saya lagi butuh dana cepat, jadi kalau bisa hari ini juga.', 'Yang penting cepat jadi, saya ada kebutuhan mendesak.', 'Saya usahakan masuk kalau pembayarannya jelas.'],
  },
  firm: {
    label: 'Penjual Keras', desc: 'Punya harga minimum yang dipegang. Tidak mudah dipengaruhi ancaman pergi.',
    flexibility: 0.22, patienceMod: 1, trustGain: 0.78, trustLoss: 1.08, emotional: 0.25, skill: 0.66,
    attachment: 0.32, walkRisk: 0.3, concession: 0.18, lowball: 0.78, chase: 0.14, need: 0.28, urgency: 0.25,
    lines: ['Harga saya sudah pas, Mas. Nggak usah nawar jauh-jauh.', 'Saya pegang harga ini, kalau nggak cocok ya nggak apa-apa.', 'Barang ini nggak saya kejar jual, jadi harga tetap.'],
  },
  professional: {
    label: 'Dealer Profesional', desc: 'Paham harga pasar, tenang, dan menghitung margin sebelum bergerak.',
    flexibility: 0.4, patienceMod: 2, trustGain: 0.9, trustLoss: 1.15, emotional: 0.12, skill: 0.86,
    attachment: 0.08, walkRisk: 0.35, concession: 0.28, lowball: 0.76, chase: 0.22, need: 0.42, urgency: 0.35,
    lines: ['Kami main di margin tipis, jadi harga harus masuk hitungan.', 'Saya sudah cek pasaran sebelum pasang harga.', 'Bisa nego selama angkanya masih sehat untuk toko.'],
  },
  emotional: {
    label: 'Penjual Emosional', desc: 'Ada ikatan dengan barang. Responsif pada sikap dan penghargaan, bukan cuma angka.',
    flexibility: 0.34, patienceMod: 1, trustGain: 0.68, trustLoss: 1.38, emotional: 0.92, skill: 0.34,
    attachment: 0.88, walkRisk: 0.22, concession: 0.24, lowball: 0.74, chase: 0.3, need: 0.22, urgency: 0.3,
    lines: ['Barang ini saya pelihara sendiri, jadi bukan cuma soal uang.', 'Saya lebih rela simpan daripada dijual ke orang yang nggak menghargai.', 'Kalau Anda ngerti barangnya, saya bisa pertimbangkan.'],
  },
  opportunistic: {
    label: 'Penjual Oportunis', desc: 'Membaca seberapa besar minat pembeli. Menahan harga saat merasa dicari.',
    flexibility: 0.44, patienceMod: 1, trustGain: 0.65, trustLoss: 1.2, emotional: 0.22, skill: 0.68,
    attachment: 0.18, walkRisk: 0.34, concession: 0.24, lowball: 0.72, chase: 0.38, need: 0.36, urgency: 0.32,
    lines: ['Barang seperti ini nggak banyak, jadi harga wajar di sini.', 'Saya lihat masih ada yang minat, jadi belum perlu buru-buru turun.', 'Kalau serius, kita cari angka yang sama-sama enak.'],
  },
  uninformed: {
    label: 'Penjual Tidak Tahu Nilai', desc: 'Tidak paham harga pasar. Bisa terlalu rendah atau terlalu tinggi, dan mudah terpengaruh argumen.',
    flexibility: 0.58, patienceMod: 1, trustGain: 1.2, trustLoss: 0.95, emotional: 0.38, skill: 0.14,
    attachment: 0.28, walkRisk: 0.3, concession: 0.4, lowball: 0.6, chase: 0.5, need: 0.44, urgency: 0.38,
    lines: ['Saya kurang paham harga pasaran, ini dapat dari saudara.', 'Wah, kalau menurut Anda segitu ya... boleh diobrolin.', 'Saya cuma mau lepas barangnya, nggak ngerti pasarnya.'],
  },
  indecisive: {
    label: 'Penjual Ragu', desc: 'Sering menimbang ulang. Bisa berubah pikiran setelah berpikir, termasuk menghubungi lagi.',
    flexibility: 0.46, patienceMod: 2, trustGain: 0.96, trustLoss: 1.0, emotional: 0.5, skill: 0.24,
    attachment: 0.42, walkRisk: 0.2, concession: 0.36, lowball: 0.68, chase: 0.56, need: 0.35, urgency: 0.22,
    lines: ['Hmm, saya masih mikir-mikir sebenarnya mau lepas atau simpan.', 'Coba saya timbang dulu ya, jangan buru-buru.', 'Saya belum benar-benar yakin, tapi kalau cocok...'],
  },
};

export const BUYER_PERSONALITIES = {
  budget_conscious: {
    label: 'Budget Conscious', desc: 'Dananya terbatas dan sangat menjaga pengeluaran.',
    flexibility: 0.24, patienceMod: 0, trustGain: 0.9, trustLoss: 1.0, emotional: 0.2, skill: 0.4,
    attachment: 0.22, walkRisk: 0.22, concession: 0.22, lowball: 0.72, chase: 0.38, need: 0.6, urgency: 0.5,
    lines: ['Budget saya terbatas, jadi harus pas di kantong.', 'Saya memang cari yang paling ramah di kantong.', 'Kalau bisa di bawah itu, saya pertimbangkan.'],
  },
  impulse_buyer: {
    label: 'Impulse Buyer', desc: 'Cepat jatuh hati, cepat memutuskan, tapi bisa berubah arah kalau bingung.',
    flexibility: 0.68, patienceMod: 0, trustGain: 1.25, trustLoss: 1.1, emotional: 0.68, skill: 0.16,
    attachment: 0.42, walkRisk: 0.26, concession: 0.42, lowball: 0.66, chase: 0.48, need: 0.7, urgency: 0.78,
    lines: ['Barangnya cocok banget, saya langsung kepengin ambil.', 'Kalau kondisinya oke, saya rasa bisa cepat cocok.', 'Jujur saya suka barangnya, jadi pengin segera beres.'],
  },
  professional_reseller: {
    label: 'Professional Reseller', desc: 'Beli untuk dijual lagi. Menghitung margin dan membandingkan harga.',
    flexibility: 0.26, patienceMod: 1, trustGain: 0.72, trustLoss: 1.15, emotional: 0.1, skill: 0.88,
    attachment: 0.04, walkRisk: 0.42, concession: 0.2, lowball: 0.78, chase: 0.24, need: 0.45, urgency: 0.35,
    lines: ['Saya ambil untuk dijual lagi, jadi harus ada margin.', 'Kalau harga segitu, setelah fee dan modal saya nggak untung.', 'Saya tahu hitungan pasarnya, jadi tawaran saya masuk akal untuk resale.'],
  },
  collector: {
    label: 'Collector', desc: 'Mengejar barang incaran. Peduli keaslian, kelengkapan, dan cerita barang.',
    flexibility: 0.4, patienceMod: 2, trustGain: 0.95, trustLoss: 1.2, emotional: 0.72, skill: 0.5,
    attachment: 0.78, walkRisk: 0.22, concession: 0.26, lowball: 0.7, chase: 0.3, need: 0.4, urgency: 0.3,
    lines: ['Saya memang mengoleksi barang ini, yang penting asli dan lengkap.', 'Kalau box dan kelengkapannya utuh, nilai buat saya beda.', 'Saya nggak asal tawar, tapi perlu yakin keasliannya.'],
  },
  luxury_buyer: {
    label: 'Luxury Buyer', desc: 'Mementingkan barang premium, original, dan bersih. Terganggu kalau diragukan.',
    flexibility: 0.32, patienceMod: 1, trustGain: 0.82, trustLoss: 1.3, emotional: 0.48, skill: 0.58,
    attachment: 0.34, walkRisk: 0.36, concession: 0.22, lowball: 0.8, chase: 0.18, need: 0.3, urgency: 0.32,
    lines: ['Saya hanya mau barang yang benar-benar original dan mulus.', 'Untuk barang premium, kepastian keaslian bukan yang bisa ditawar.', 'Harga boleh dibicarakan, asal kualitasnya memang kelas atas.'],
  },
  hard_negotiator: {
    label: 'Hard Negotiator', desc: 'Suka menekan harga, membandingkan toko lain, dan jeli membaca gertakan.',
    flexibility: 0.28, patienceMod: 1, trustGain: 0.62, trustLoss: 1.2, emotional: 0.14, skill: 0.9,
    attachment: 0.1, walkRisk: 0.46, concession: 0.16, lowball: 0.8, chase: 0.22, need: 0.38, urgency: 0.3,
    lines: ['Saya sudah bandingkan beberapa toko, harga segitu masih bisa turun.', 'Nego itu wajar, yang penting harganya masuk.', 'Saya nggak buru-buru, masih banyak pilihan lain.'],
  },
  casual_shopper: {
    label: 'Casual Shopper', desc: 'Melihat-lihat sambil lalu. Ramah, tapi gampang pindah kalau ribet.',
    flexibility: 0.46, patienceMod: 0, trustGain: 1.05, trustLoss: 1.0, emotional: 0.3, skill: 0.22,
    attachment: 0.2, walkRisk: 0.34, concession: 0.3, lowball: 0.68, chase: 0.4, need: 0.4, urgency: 0.38,
    lines: ['Saya lagi lihat-lihat aja sih, kalau cocok ya ambil.', 'Harganya boleh kurang dikit nggak? Saya pembeli santai.', 'Kalau di tempat lain lebih murah, ya saya pertimbangkan lagi.'],
  },
};

export const RELATIONSHIP_STAGES = [
  { key: 'first_contact', label: 'First Contact', labelId: 'Kontak Pertama', minDeals: 0, minTrust: 0, minInteractions: 0 },
  { key: 'acquaintance', label: 'Acquaintance', labelId: 'Kenalan', minDeals: 0, minTrust: 42, minInteractions: 2 },
  { key: 'regular_customer', label: 'Regular Customer', labelId: 'Pelanggan Tetap', minDeals: 2, minTrust: 58, minInteractions: 4 },
  { key: 'trusted_customer', label: 'Trusted Customer', labelId: 'Pelanggan Tepercaya', minDeals: 4, minTrust: 72, minInteractions: 7 },
  { key: 'business_partner', label: 'Business Partner', labelId: 'Mitra Bisnis', minDeals: 6, minTrust: 86, minInteractions: 10 },
];

// ============================================================
// LEVEL BISNIS
// ============================================================
export const LEVELS = [
  {
    level: 1, title: 'Individual Reseller', tagline: 'Jualan dari rumah, modal kecil, semua dikerjakan sendiri.',
    requirements: null, loanLimit: 0,
    unlocks: ['Marketplace online & kunjungan pasar', '6 slot listing aktif', 'Inspeksi langsung sebelum membeli'],
  },
  {
    level: 2, title: 'Professional Reseller', tagline: 'Inventaris lebih besar, pelanggan tetap, akses supplier.',
    requirements: { netWorth: 11500000, completedSales: 3, reputation: 8 },
    loanLimit: 5000000,
    unlocks: ['12 slot listing aktif', 'Penawaran stok supplier & lot borongan', 'Pinjaman usaha s.d. Rp5 juta', 'Prioritas negosiasi lebih baik (+2% penerimaan)'],
  },
  {
    level: 3, title: 'Small Business Owner', tagline: 'Punya toko kecil, gudang, dan karyawan.',
    requirements: { netWorth: 26000000, completedSales: 8, revenue: 20000000, reputation: 28 },
    loanLimit: 15000000,
    unlocks: ['Sewa toko kecil & gudang', 'Rekrut staf operasional', 'Pinjaman usaha s.d. Rp15 juta', 'Akses event supplier lebih sering'],
  },
  {
    level: 4, title: 'Established Retailer', tagline: 'Beberapa toko, website sendiri, tim appraisal.',
    requirements: { netWorth: 95000000, completedSales: 20, revenue: 80000000, reputation: 52 },
    loanLimit: 50000000,
    unlocks: ['Website toko (fee platform turun jadi 1%)', 'Tim appraisal (inspeksi gratis & lebih cepat)', 'Toko kedua', 'Pinjaman usaha s.d. Rp50 juta'],
  },
  {
    level: 5, title: 'Resale Company', tagline: 'Jaringan nasional, divisi barang mewah, akuisisi bisnis.',
    requirements: { netWorth: 450000000, completedSales: 50, revenue: 350000000, reputation: 78 },
    loanLimit: 200000000,
    unlocks: ['Ekspansi nasional & divisi barang mewah', 'Hingga 5 staf operasional', 'Pinjaman usaha s.d. Rp200 juta', 'Akses lelang high-end lebih sering'],
  },
];

export const UPGRADES = {
  warehouse: {
    name: 'Sewa Gudang Kecil', icon: '📦', minLevel: 3, setup: 4000000, daily: 120000,
    desc: 'Gudang di Cakung untuk menyimpan stok & packing sendiri.',
    effect: '+4 slot listing, ongkos kirim/packing -20%.',
  },
  shop: {
    name: 'Sewa Toko Kecil', icon: '🏪', minLevel: 3, setup: 7500000, daily: 300000,
    desc: 'Toko fisik kecil di distrik yang ramai pembeli.',
    effect: '+3 slot listing, peluang pembeli +20%, harga jual rata-rata +2%.',
  },
  staff: {
    name: 'Rekrut Staf Operasional', icon: '🧑‍💼', minLevel: 3, setup: 500000, daily: 180000, repeatable: true,
    desc: 'Admin merangkap packing & CS. Maksimal 3 orang (5 di Level 5).',
    effect: 'Tiap staf: +2 slot listing, peluang pembeli +6%, ongkos kirim -15% (maks. -45%).',
  },
  website: {
    name: 'Bangun Website Toko', icon: '🌐', minLevel: 4, setup: 12000000, daily: 80000,
    desc: 'Toko online sendiri dengan pembayaran langsung.',
    effect: 'Fee platform turun dari 3% menjadi 1%, peluang pembeli +15%, +4 slot listing.',
  },
  appraisal: {
    name: 'Tim Appraisal & QC', icon: '🔍', minLevel: 4, setup: 2000000, daily: 350000,
    desc: 'Tim penilai internal untuk verifikasi cepat.',
    effect: 'Biaya inspeksi Rp0, waktu inspeksi -25%.',
  },
  secondStore: {
    name: 'Buka Toko Kedua', icon: '🏬', minLevel: 4, setup: 18000000, daily: 550000,
    desc: 'Cabang kedua di distrik pembeli kelas atas.',
    effect: '+5 slot listing, peluang pembeli +25%, harga jual rata-rata +2%.',
  },
  division: {
    name: 'Divisi Barang Mewah', icon: '💎', minLevel: 5, setup: 30000000, daily: 900000,
    desc: 'Tim khusus menangani jam, kendaraan, dan barang mewah.',
    effect: 'Barang > Rp20 juta: harga jual +5%, peluang pembeli +10%, +4 slot listing.',
  },
  national: {
    name: 'Ekspansi Jaringan Nasional', icon: '🚚', minLevel: 5, setup: 60000000, daily: 1500000,
    desc: 'Gudang & mitra distribusi di 5 kota besar.',
    effect: '+15 slot listing, peluang pembeli +30%, harga jual +3%.',
  },
};

export const UPGRADE_ORDER = ['warehouse', 'shop', 'staff', 'website', 'appraisal', 'secondStore', 'division', 'national'];

// ============================================================
// KOMPETITOR
// ============================================================
export const COMPETITOR_DEFS = [
  {
    id: 'arka', name: 'Arka Prima', business: 'Arka Flip House', age: 29, baseHub: 'glodok',
    strategy: 'electronics', style: 'Flipper elektronik agresif', cash: 18500000, rep: 61, netWorth: 42000000,
    aggression: 0.72, bidFactor: 0.82, initials: 'AP', color: '#6FB7FF',
    bio: 'Mantan teknisi servis yang sekarang jualan gadget di Glodok. Cepat mengambil barang elektronik di bawah pasar.',
  },
  {
    id: 'nadia', name: 'Nadia Kusuma', business: 'Nay Thrift Club', age: 25, baseHub: 'thrift',
    strategy: 'fashion', style: 'Kurator thrift & sneaker', cash: 12500000, rep: 54, netWorth: 28000000,
    aggression: 0.66, bidFactor: 0.88, initials: 'NK', color: '#FF8A3D',
    bio: 'Punya toko thrift kurasi di Kemang dan 40 ribu pengikut. Jago bikin tren dan berani perang harga untuk sneaker.',
  },
  {
    id: 'hendra', name: 'Hendra Wijaya', business: 'HW Horology', age: 42, baseHub: 'pik',
    strategy: 'watches', style: 'Dealer jam mewah konservatif', cash: 240000000, rep: 79, netWorth: 950000000,
    aggression: 0.52, bidFactor: 0.93, initials: 'HW', color: '#D9FF5B',
    bio: 'Dealer jam senior di PIK. Modal tebal, jaringan kolektor luas, dan sangat selektif mengambil barang.',
  },
  {
    id: 'rio', name: 'Rio Tanuwijaya', business: 'SecondLife Trading', age: 34, baseHub: 'scbd',
    strategy: 'general', style: 'Opportunist multi-kategori', cash: 72000000, rep: 67, netWorth: 135000000,
    aggression: 0.6, bidFactor: 0.9, initials: 'RT', color: '#C79BFF',
    bio: 'Trading barang bekas lintas kategori dari Cakung sampai SCBD. Sering ikut lelang dan menawar barang koleksi.',
  },
];

// ============================================================
// KONDISI LENGKAP / LABEL
// ============================================================
export const COMPLETENESS_LABELS = {
  electronics: [['Lengkap dengan box & aksesori', 0.85], ['Box & aksesori sebagian', 0.55], ['Unit saja, aksesori minim', 0.3], ['Tidak lengkap', 0]],
  fashion: [['Lengkap dengan box & tag', 0.85], ['Box / tag sebagian', 0.55], ['Tanpa box, item oke', 0.3], ['Tidak lengkap', 0]],
  watches: [['Full set: box, kartu & tag', 0.85], ['Unit + kartu, tanpa box', 0.55], ['Unit saja tanpa box/kartu', 0.3], ['Tidak lengkap', 0]],
  vehicles: [['Kunci & dokumen lengkap', 0.85], ['STNK + kunci, BPKB menyusul', 0.55], ['Dokumen tidak lengkap', 0.3], ['Tanpa dokumen', 0]],
  collectibles: [['Mint in box, segel utuh', 0.85], ['Box & aksesori lengkap', 0.55], ['Tanpa box / partial', 0.3], ['Tidak lengkap', 0]],
  furniture: [['Lengkap & siap pakai', 0.85], ['Lengkap, tanpa aksesori kecil', 0.55], ['Unit saja', 0.3], ['Tidak lengkap', 0]],
  bikes: [['Lengkap & baru diservis', 0.85], ['Komponen utama lengkap', 0.55], ['Unit saja / tanpa aksesori', 0.3], ['Tidak lengkap', 0]],
  music: [['Lengkap dengan hardcase & aksesori', 0.85], ['Unit + softcase / sebagian aksesori', 0.55], ['Unit saja', 0.3], ['Tidak lengkap', 0]],
  outdoor: [['Lengkap dengan tas & aksesori', 0.85], ['Perlengkapan utama lengkap', 0.55], ['Unit saja', 0.3], ['Tidak lengkap', 0]],
  tools: [['Lengkap dengan case & baterai', 0.85], ['Unit + sebagian aksesori', 0.55], ['Unit saja / tanpa case', 0.3], ['Tidak lengkap', 0]],
  antiques: [['Lengkap dengan sertifikat & box', 0.85], ['Ada bukti keaslian / sebagian aksesori', 0.55], ['Unit saja', 0.3], ['Tidak lengkap', 0]],
  office: [['Lengkap dengan box & aksesori', 0.85], ['Unit + kabel / aksesori utama', 0.55], ['Unit saja', 0.3], ['Tidak lengkap', 0]],
  aftermarket: [['Lengkap dengan box, sertifikat & hardware', 0.85], ['Unit + sebagian hardware / dokumen', 0.55], ['Unit saja / tanpa box', 0.3], ['Tidak lengkap', 0]],
};

export const SHIPPING_COST = { small: 25000, medium: 45000, large: 150000, vehicle: 350000 };

export const STORAGE_QUOTES = [
  'Barang bagus jarang datang dua kali. Inspeksi dulu sebelum percaya.',
  'Harga penjual belum tentu harganya. Cek kondisi, bandingkan pasar.',
  'Margin tebal datang dari barang yang dibeli di bawah pasar, bukan dari harga jual yang muluk.',
  'Kalau ragu, tanya penjual. Kalau masih ragu, inspeksi langsung.',
  'Barang tiruan bukan peluang. Tinggalkan.',
  'Arus kas itu raja. Jangan habiskan modal di satu barang.',
  'Pembeli tidak selalu membayar harga listing. Siapkan ruang nego.',
  'Reputasi dibangun dari transaksi jujur, bukan dari janji manis.',
];

// ============================================================
// SECOND CHANCE 2.0 — DATA UPGRADE
// ============================================================

// Metode HUNT (A–G). Semua data harga adalah simulasi internal.
export const HUNT_METHODS = {
  all: { label: 'Semua Metode', short: 'Semua', icon: 'search', desc: 'Gabungan seluruh kanal pencarian barang.' },
  online: { label: 'Online Marketplace', short: 'Online', icon: 'store', desc: 'Listing marketplace online dengan jangkauan penjual luas.' },
  local: { label: 'Local Sellers', short: 'Lokal', icon: 'home', desc: 'Penjual lokal, garage sale, dan pemilik yang butuh uang cepat.' },
  thrift: { label: 'Thrift & Secondhand Stores', short: 'Thrift', icon: 'tag', desc: 'Toko thrift dan barang bekas kurasi.' },
  auctions: { label: 'Auctions', short: 'Lelang', icon: 'gavel', desc: 'Lot lelang Balai Lelang SCBD.' },
  dealer: { label: 'Dealer Listings', short: 'Dealer', icon: 'building', desc: 'Dealer, distributor, dan clearance sale.' },
  collectors: { label: 'Private Collectors', short: 'Kolektor', icon: 'star', desc: 'Kolektor pribadi dan titipan barang langka.' },
  supplier: { label: 'Supplier Offers', short: 'Supplier', icon: 'box', desc: 'Paket grosir dan stok supplier.' },
};

export const CHANNEL_ORDER = ['online', 'local', 'thrift', 'dealer', 'collectors', 'auctions', 'supplier'];

export const SOURCE_CHANNEL = {
  'Marketplace Online': 'online',
  'Pemilik butuh uang cepat': 'local',
  'Garage Sale': 'local',
  'Pasar Loak': 'local',
  'Thrift Shop': 'thrift',
  'Toko Barang Bekas': 'thrift',
  'Distributor': 'dealer',
  'Supplier': 'supplier',
  'Dealer Kendaraan': 'dealer',
  'Dealer Jam': 'dealer',
  'Clearance Sale': 'dealer',
  'Kolektor Pribadi': 'collectors',
  'Titipan Kolektor': 'collectors',
  'Lelang': 'auctions',
};

export const CHANNEL_SOURCES = {
  online: ['Marketplace Online', 'Marketplace Online', 'Marketplace Online', 'Garage Sale'],
  local: ['Pemilik butuh uang cepat', 'Garage Sale', 'Pasar Loak'],
  thrift: ['Thrift Shop', 'Toko Barang Bekas', 'Thrift Shop'],
  dealer: ['Distributor', 'Dealer Kendaraan', 'Dealer Jam', 'Clearance Sale'],
  collectors: ['Kolektor Pribadi', 'Titipan Kolektor', 'Kolektor Pribadi'],
  supplier: ['Supplier', 'Distributor'],
};

// Pilihan inspeksi: hasil selalu dibaca dari kondisi tersembunyi engine.
export const INSPECTION_TIERS = {
  basic: {
    key: 'basic', label: 'Basic Inspection', short: 'Basic', icon: 'search',
    desc: 'Pemeriksaan fisik cepat: kondisi tampak, kosmetik, dan kelengkapan luar.',
    feeMult: 0.35, minFee: 20000, timeMult: 0.5,
    reveals: ['condition', 'cosmetic'],
  },
  detailed: {
    key: 'detailed', label: 'Detailed Inspection', short: 'Detailed', icon: 'eye',
    desc: 'Pemeriksaan menyeluruh: seluruh minus, kelengkapan, dan nilai aktual.',
    feeMult: 1, minFee: 50000, timeMult: 1,
    reveals: ['condition', 'defects', 'completeness', 'value'],
  },
  professional: {
    key: 'professional', label: 'Professional Authentication', short: 'Authentication', icon: 'shield',
    desc: 'Verifikasi keaslian, nomor seri, dan legalitas dokumen oleh profesional.',
    feeMult: 1.8, minFee: 120000, timeMult: 1.4,
    reveals: ['condition', 'defects', 'completeness', 'value', 'authenticity', 'legal'],
  },
  technical: {
    key: 'technical', label: 'Technical Testing', short: 'Technical', icon: 'wrench',
    desc: 'Uji fungsi, performa, dan komponen mekanikal/elektronik secara teknis.',
    feeMult: 1.45, minFee: 80000, timeMult: 1.8,
    reveals: ['condition', 'defects', 'completeness', 'value', 'technical'],
  },
};
export const INSPECTION_TIER_ORDER = ['basic', 'detailed', 'professional', 'technical'];

export const INVENTORY_STATUSES = {
  in_storage: { label: 'In Storage', tone: 'muted' },
  under_inspection: { label: 'Under Inspection', tone: 'blue' },
  under_repair: { label: 'Under Repair', tone: 'orange' },
  listed: { label: 'Listed', tone: 'lime' },
  reserved: { label: 'Reserved', tone: 'purple' },
  sold: { label: 'Sold', tone: 'green' },
  returned: { label: 'Returned', tone: 'red' },
};

// Platform jual marketplace. fee = biaya platform atas harga jual.
export const PLATFORMS = {
  online_marketplace: { key: 'online_marketplace', label: 'Marketplace Online', fee: 0.03, reach: 1.0, desc: 'Jangkauan luas, fee 3%.' },
  social: { key: 'social', label: 'Media Sosial', fee: 0.01, reach: 1.12, desc: 'Fee 1%, jangkauan organik lebih tinggi.' },
  community: { key: 'community', label: 'Komunitas Kolektor', fee: 0.02, reach: 1.1, desc: 'Fee 2%, buyer paham barang.' },
  own_store: { key: 'own_store', label: 'Toko Online Sendiri', fee: 0.01, reach: 1.22, requires: 'online_store', desc: 'Butuh ekspansi Online Store. Fee 1%, jangkauan tinggi.' },
};
export const PLATFORM_ORDER = ['online_marketplace', 'social', 'community', 'own_store'];

export const LISTING_DISCLOSURES = [
  { value: 'honest', label: 'Jujur sesuai kondisi & minus' },
  { value: 'cosmetic', label: 'Ada minus kosmetik ringan' },
  { value: 'functional', label: 'Ada minus fungsi / perlu perbaikan' },
  { value: 'as_is', label: 'Dijual apa adanya / belum dicek ulang' },
];
export const SHIPPING_OPTIONS = {
  courier: { key: 'courier', label: 'Kirim kurir' },
  pickup: { key: 'pickup', label: 'Ambil sendiri' },
};

// Ekspansi bisnis (7 tahap)
export const EXPANSIONS = {
  workspace: {
    key: 'workspace', name: 'Personal Workspace', icon: '🏠', minLevel: 1, setup: 0, daily: 0, slots: 0, capacity: 12, staffSlots: 1,
    desc: 'Ruang kerja pribadi di rumah Razz.', effect: 'Basis awal: 6 slot listing, kapasitas 12 unit, 1 staf.',
  },
  small_storage: {
    key: 'small_storage', name: 'Small Storage', icon: '📦', minLevel: 1, setup: 3000000, daily: 90000, slots: 4, capacity: 25, staffSlots: 1,
    desc: 'Gudang kecil untuk stok yang mulai menumpuk.', effect: '+4 slot listing, kapasitas 25 unit, ongkir -10%.',
  },
  warehouse: {
    key: 'warehouse', name: 'Warehouse', icon: '🏭', minLevel: 3, setup: 12000000, daily: 320000, slots: 10, capacity: 80, staffSlots: 2,
    desc: 'Gudang Cakung dengan rak dan area packing.', effect: '+10 slot listing, kapasitas 80 unit, ongkir -25%, +2 staf.',
  },
  physical_store: {
    key: 'physical_store', name: 'Physical Store', icon: '🏪', minLevel: 3, setup: 18000000, daily: 550000, slots: 6, capacity: 35, staffSlots: 2,
    desc: 'Toko fisik kecil di distrik ramai pembeli.', effect: '+6 slot listing, peluang pembeli +20%, harga jual +2%.',
  },
  online_store: {
    key: 'online_store', name: 'Online Store', icon: '🌐', minLevel: 2, setup: 10000000, daily: 180000, slots: 5, capacity: 30, staffSlots: 1,
    desc: 'Website toko sendiri dengan pembayaran langsung.', effect: '+5 slot listing, fee platform sendiri 1%, peluang pembeli +12%.',
  },
  multiple_branches: {
    key: 'multiple_branches', name: 'Multiple Branches', icon: '🏬', minLevel: 4, setup: 45000000, daily: 1200000, slots: 12, capacity: 60, staffSlots: 3,
    desc: 'Jaringan cabang di beberapa distrik pembeli kelas atas.', effect: '+12 slot listing, peluang pembeli +25%, harga jual +2%, +3 staf.',
  },
  national_company: {
    key: 'national_company', name: 'National Resale Company', icon: '🚚', minLevel: 5, setup: 120000000, daily: 3000000, slots: 25, capacity: 150, staffSlots: 5,
    desc: 'Gudang dan mitra distribusi di kota-kota besar.', effect: '+25 slot listing, peluang pembeli +30%, harga jual +3%, +5 staf.',
  },
};
export const EXPANSION_ORDER = ['workspace', 'small_storage', 'warehouse', 'physical_store', 'online_store', 'multiple_branches', 'national_company'];

export const EMPLOYEE_ROLES = {
  appraiser: {
    key: 'appraiser', label: 'Appraiser', icon: '🔍', salary: 220000, hireFee: 450000,
    desc: 'Menilai kondisi, pasar, dan keaslian barang.',
    effect: 'Tiap Appraiser: biaya inspeksi -10%, waktu inspeksi -8%.',
  },
  technician: {
    key: 'technician', label: 'Technician', icon: '🔧', salary: 200000, hireFee: 400000,
    desc: 'Memperbaiki minus kosmetik dan mekanikal.',
    effect: 'Tiap Technician: biaya perbaikan -10%, waktu perbaikan -8%.',
  },
  salesperson: {
    key: 'salesperson', label: 'Salesperson', icon: '🤝', salary: 180000, hireFee: 350000,
    desc: 'Mencari pembeli dan menjaga hubungan pelanggan.',
    effect: 'Tiap Salesperson: peluang pembeli +8%, harga jual +1%.',
  },
  warehouse_staff: {
    key: 'warehouse_staff', label: 'Warehouse Staff', icon: '📦', salary: 150000, hireFee: 300000,
    desc: 'Mengelola stok, packing, dan pengiriman.',
    effect: 'Tiap Warehouse Staff: +2 slot listing, ongkir -5%.',
  },
  accountant: {
    key: 'accountant', label: 'Accountant', icon: '🧮', salary: 230000, hireFee: 450000,
    desc: 'Merapikan pembukuan dan menekan biaya operasional.',
    effect: 'Tiap Accountant: beban operasional harian -6%.',
  },
  store_manager: {
    key: 'store_manager', label: 'Store Manager', icon: '🧑‍💼', salary: 350000, hireFee: 800000,
    desc: 'Memimpin operasional toko dan tim penjualan.',
    effect: 'Tiap Store Manager: peluang pembeli +10%, harga jual +2,5%.',
  },
};
export const EMPLOYEE_ROLE_ORDER = ['appraiser', 'technician', 'salesperson', 'warehouse_staff', 'accountant', 'store_manager'];

export const MESSAGE_ROLES = {
  seller: { label: 'Seller', icon: 'user' },
  buyer: { label: 'Buyer', icon: 'users' },
  supplier: { label: 'Supplier', icon: 'box' },
  auction: { label: 'Auction House', icon: 'gavel' },
  partner: { label: 'Business Partner', icon: 'building' },
  employee: { label: 'Employee', icon: 'user' },
};

export const NOTIFICATION_TYPES = {
  offer: { label: 'New offer received', icon: 'bell', tone: 'lime' },
  inquiry: { label: 'Buyer inquiry', icon: 'users', tone: 'blue' },
  sold: { label: 'Listing sold', icon: 'checkCircle', tone: 'green' },
  supplier: { label: 'Supplier offer', icon: 'box', tone: 'purple' },
  auction: { label: 'Auction opportunity', icon: 'gavel', tone: 'purple' },
  market: { label: 'Market price change', icon: 'trendUp', tone: 'orange' },
  repair: { label: 'Repair completed', icon: 'wrench', tone: 'green' },
  shipment: { label: 'Shipment arrived', icon: 'truck', tone: 'blue' },
  competitor: { label: 'Competitor price change', icon: 'users', tone: 'orange' },
  business: { label: 'Business update', icon: 'building', tone: 'lime' },
  employee: { label: 'Employee update', icon: 'user', tone: 'blue' },
  message: { label: 'New message', icon: 'mail', tone: 'blue' },
  system: { label: 'System', icon: 'info', tone: 'muted' },
};

export const SAVE_COMMANDS = [
  'SAVE GAME', 'LOAD GAME', 'GAME STATUS', 'FINANCIAL REPORT', 'INVENTORY REPORT', 'MARKET REPORT', 'EXPORT GAME STATE',
];

// Waktu & biaya pencarian per kanal HUNT (menit).
export const HUNT_TIME = {
  all: 20, online: 15, local: 25, thrift: 20, dealer: 25, collectors: 25, auctions: 20, supplier: 20,
};
