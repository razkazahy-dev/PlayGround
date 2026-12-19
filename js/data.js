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
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES);

export const CONDITION_ORDER = ['Brand New', 'Like New', 'Excellent', 'Good', 'Fair', 'Poor', 'Parts Only'];
// Nilai relatif terhadap kondisi "Excellent" (basis harga template).
export const CONDITION_FACTOR = {
  'Brand New': 1.2,
  'Like New': 1.1,
  'Excellent': 1.0,
  'Good': 0.82,
  'Fair': 0.62,
  'Poor': 0.4,
  'Parts Only': 0.15,
};
export const CONDITION_LABELS = {
  'Brand New': 'Baru segel',
  'Like New': 'Mulus seperti baru',
  'Excellent': 'Sangat mulus',
  'Good': 'Pemakaian wajar',
  'Fair': 'Ada minus kosmetik / pemakaian berat',
  'Poor': 'Perlu perbaikan',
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

export const HOME_HUB = {
  id: 'home', name: 'Rumah Razz', short: 'Rumah', area: 'Kemang, Jakarta Selatan',
  x: -5, y: 8, tagline: 'Basis utama', inspectionBase: 0,
  sellBoost: { electronics: 1.0, fashion: 1.0, watches: 1.0, vehicles: 1.0, collectibles: 1.0, furniture: 1.0 },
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
