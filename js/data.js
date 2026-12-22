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
  aftermarket: { label: 'Aftermarket & Modifikasi', short: 'Aftermarket', icon: '🔧', color: '#FF9F6B' },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES);

// Kondisi kendaraan yang realistis (9 kategori) + kondisi umum barang lain.
export const VEHICLE_CONDITIONS = ['Brand New', 'Like New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Project Car', 'Damaged', 'Salvage'];
export const CONDITION_ORDER = ['Brand New', 'Like New', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor', 'Parts Only', 'Project Car', 'Damaged', 'Salvage'];
// Nilai relatif terhadap kondisi "Excellent" (basis harga template).
export const CONDITION_FACTOR = {
  'Brand New': 1.2,
  'Like New': 1.1,
  'Excellent': 1.0,
  'Very Good': 0.9,
  'Good': 0.82,
  'Fair': 0.62,
  'Poor': 0.4,
  'Parts Only': 0.15,
  'Project Car': 0.46,
  'Damaged': 0.3,
  'Salvage': 0.12,
};
export const CONDITION_LABELS = {
  'Brand New': 'Baru segel',
  'Like New': 'Mulus seperti baru',
  'Excellent': 'Sangat mulus',
  'Very Good': 'Kondisi sangat baik',
  'Good': 'Pemakaian wajar',
  'Fair': 'Ada minus kosmetik / pemakaian berat',
  'Poor': 'Perlu perbaikan',
  'Parts Only': 'Hanya untuk sparepart',
  'Project Car': 'Proyek restorasi',
  'Damaged': 'Rusak / bekas tabrakan',
  'Salvage': 'Salvage / tidak layak jalan',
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
  aftermarket: [1.0, 1.0, 1.01, 1.015, 1.02, 1.01, 1.0, 1.0, 1.01, 1.02, 1.03, 1.04],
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

// ============================================================
// EKSPANSI KATALOG — kendaraan, aftermarket, jam, elektronik,
// fashion, kolektibel, furnitur/lifestyle, dan perlengkapan kantor.
// Entri lama di atas dipertahankan apa adanya. ID baru dilanjutkan.
// ============================================================
const __nextId = { ELC: 14, FSN: 12, WTC: 12, VHC: 10, COL: 10, FUR: 9, AFT: 1, OFF: 1 };
const __m = (juta) => Math.round(Number(juta) * 1000000);

function __addTemplate(prefix, fields) {
  const id = `${prefix}-${String(__nextId[prefix]++).padStart(3, '0')}`;
  const base = Math.round(fields.base);
  const retail = fields.retail != null ? Math.round(fields.retail) : Math.round(base * 1.32);
  TEMPLATES.push({
    id, retail, depreciation: 0.06, size: 'medium', icon: '📦', completeness: 0.75,
    difficulty: 3, demand: 4, rarity: 3,
    ...fields, base,
  });
}

const __brandReputation = (brand) => ({
  'BMW': 86, 'Ferrari': 98, 'Lamborghini': 97, 'McLaren': 96, 'Porsche': 95,
  'Koenigsegg': 99, 'Bugatti': 100, 'Pagani': 99, 'Rolls-Royce': 100, 'Bentley': 97,
  'Mercedes-Benz': 92, 'Mercedes-Maybach': 99, 'Mercedes-AMG': 96, 'Audi': 90,
  'Lexus': 91, 'Toyota': 88, 'Honda': 86, 'Nissan': 82, 'Mazda': 84,
  'Land Rover': 86, 'Aston Martin': 96, 'Chevrolet': 84, 'Dodge': 80, 'Cadillac': 85,
  'Lotus': 93, 'Rimac': 98, 'Ducati': 94, 'Kawasaki': 90, 'Yamaha': 90,
  'Suzuki': 86, 'Aprilia': 92, 'MV Agusta': 93, 'Triumph': 90, 'KTM': 89,
  'Harley-Davidson': 88, 'Indian': 86, 'Ford': 84,
}[brand] ?? 80);

function __addVehicle(brand, model, year, baseJuta, opts = {}) {
  const isMoto = !!opts.motorcycle;
  const base = __m(baseJuta);
  const subcat = opts.subcat || (isMoto ? 'Sport Motorcycles' : 'Performance Cars');
  const rarity = opts.rarity ?? (base >= 10000000000 ? 5 : base >= 3000000000 ? 4 : base >= 1000000000 ? 4 : 3);
  const limitedRe = /CSL|Label|Ultimae|LPI|Sian|Centenario|Veneno|Speedtail|Elva|W1|Jesko|Agera|Regera|Gemera|CC850|Divo|Bolide|Tourbillon|Huayra R|Valkyrie|Valhalla|AMG One|Black Series|Evija|Nevera|LaFerrari|Enzo|F40|F50|Daytona SP3|Competizione|Sport Classic|Dakar|GT2 RS|GT3 RS|GT4 RS|Spyder RS|918 Spyder|Carrera GT|H2R|Superleggera|Desmosedici|M1000RR|V4 R|V4 SP2|ZX-10RR|R1M|CBR1000RR-R SP|CVO|Speed Triple 1200 RR|F40|F50/i;
  const classic = !!opts.classic || year < 2000 || /E30|E36|E46|E92|E39|E60|1M Coupe|Z3 M Coupe|Z8|2002 Turbo|507|M1$|Diablo|Countach|Gallardo|Murcielago|12C|F4$|Desmosedici|Carrera GT|F40|F50|Enzo/i.test(model);
  __addTemplate('VHC', {
    category: 'vehicles', subcat, brand, model, year, base,
    retail: opts.retail != null ? Math.round(opts.retail) : Math.round(base * 1.35),
    rarity,
    demand: opts.demand ?? (limitedRe.test(model) ? 5 : 4),
    difficulty: opts.difficulty ?? (base >= 5000000000 ? 5 : base >= 1000000000 ? 4 : 3),
    depreciation: opts.depreciation ?? (classic ? 0 : 0.055),
    size: 'vehicle', icon: opts.icon || (isMoto ? '🏍️' : '🚗'),
    completeness: opts.completeness ?? 0.78,
    luxury: opts.luxury !== undefined ? opts.luxury : base >= 800000000,
    limited: opts.limited !== undefined ? opts.limited : limitedRe.test(model),
    classic, motorcycle: isMoto, vehicleType: opts.vehicleType || (isMoto ? 'motorcycle' : 'car'),
    marketMods: true, popularity: opts.popularity ?? 4, brandReputation: opts.brandReputation ?? __brandReputation(brand),
    ...(opts.extra || {}),
  });
}

function __addAftermarket(brand, model, component, baseJuta, opts = {}) {
  __addTemplate('AFT', {
    category: 'aftermarket', subcat: component, brand, model, year: opts.year || 2023,
    base: __m(baseJuta), retail: opts.retail != null ? Math.round(opts.retail) : __m(baseJuta * 1.3),
    rarity: opts.rarity ?? 3, demand: opts.demand ?? 4, difficulty: opts.difficulty ?? 3,
    depreciation: 0.08, size: opts.size || 'medium', icon: opts.icon || '🔧', completeness: 0.82,
    luxury: !!opts.luxury, aftermarket: true, componentType: component, authenticityRisk: opts.risk ?? 0.24,
    marketMods: true, popularity: opts.popularity ?? 4, brandReputation: opts.brandReputation ?? 88,
    motorcyclePart: !!opts.motorcyclePart,
  });
}

// ---------------- BMW ----------------
for (const [model, year, base] of [
  ['M2', 2023, 1050], ['M2 Competition', 2020, 1250], ['M2 CS', 2021, 1850],
  ['M3', 2021, 1450], ['M3 Competition', 2022, 1650], ['M3 CS', 2024, 2350],
  ['M4', 2021, 1600], ['M4 Competition', 2022, 1850], ['M4 CSL', 2023, 2850], ['M4 CS', 2024, 2450],
  ['M5', 2018, 1750], ['M5 Competition', 2021, 2050], ['M5 CS', 2022, 2950],
  ['M8 Competition', 2020, 3200], ['M8 Gran Coupe', 2021, 3300],
  ['M340i', 2020, 950], ['M440i', 2021, 1050], ['M240i', 2022, 900],
]) __addVehicle('BMW', model, year, base, { subcat: 'Performance Cars' });
for (const [model, year, base] of [
  ['X3 M', 2020, 1350], ['X4 M', 2020, 1450], ['X5 M', 2020, 1950], ['X5 M Competition', 2022, 2250],
  ['X6 M', 2020, 2100], ['X6 M Competition', 2022, 2400], ['X7 M60i', 2023, 2350], ['XM', 2023, 3600], ['XM Label', 2024, 4300],
]) __addVehicle('BMW', model, year, base, { subcat: 'Luxury SUVs' });
for (const [model, year, base] of [
  ['M1', 1978, 8500], ['E30 M3', 1990, 3200], ['E36 M3', 1997, 1450], ['E46 M3', 2004, 1350],
  ['E92 M3', 2012, 1250], ['E39 M5', 2002, 1100], ['E60 M5', 2008, 950], ['1M Coupe', 2011, 1850],
  ['Z3 M Coupe', 2000, 1650], ['Z4 M40i', 2022, 1150], ['Z8', 2002, 7500], ['2002 Turbo', 1974, 2400], ['507', 1958, 15000],
]) __addVehicle('BMW', model, year, base, { subcat: 'Classic Cars' });

// ---------------- Ferrari ----------------
for (const [model, year, base] of [
  ['458 Italia', 2012, 3800], ['458 Speciale', 2014, 6200], ['488 GTB', 2017, 5200], ['488 Pista', 2020, 9800],
  ['F8 Tributo', 2021, 7500], ['296 GTB', 2023, 6200], ['296 Speciale', 2025, 8500], ['SF90 Stradale', 2021, 9800],
  ['812 Superfast', 2020, 8200], ['812 Competizione', 2022, 13500], ['F12tdf', 2017, 11000], ['12Cilindri', 2025, 10500],
  ['Daytona SP3', 2023, 32000], ['LaFerrari', 2015, 28000], ['Enzo', 2004, 35000], ['F40', 1992, 42000],
  ['F50', 1996, 48000], ['599 GTO', 2011, 12500],
]) __addVehicle('Ferrari', model, year, base, { subcat: base >= 15000 ? 'Hypercars' : 'Supercars' });

// ---------------- Lamborghini ----------------
for (const [model, year, base] of [
  ['Huracan EVO', 2020, 4800], ['Huracan STO', 2022, 7200], ['Huracan Tecnica', 2023, 6500], ['Huracan Sterrato', 2023, 7800],
  ['Aventador S', 2018, 6200], ['Aventador SVJ', 2020, 11500], ['Aventador Ultimae', 2022, 14500], ['Revuelto', 2024, 12000],
  ['Temerario', 2025, 10500], ['Gallardo Superleggera', 2009, 2800], ['Murcielago SV', 2010, 5200], ['Diablo', 1998, 8800],
  ['Countach LPI 800-4', 2022, 28000], ['Sian', 2021, 24000], ['Centenario', 2017, 32000], ['Veneno', 2014, 45000],
]) __addVehicle('Lamborghini', model, year, base, { subcat: base >= 15000 ? 'Hypercars' : 'Supercars' });

// ---------------- McLaren ----------------
for (const [model, year, base] of [
  ['570S', 2017, 3100], ['600LT', 2019, 4800], ['620R', 2020, 6200], ['650S', 2016, 2900],
  ['675LT', 2016, 5800], ['720S', 2019, 5600], ['750S', 2024, 6800], ['765LT', 2021, 8500],
  ['Artura', 2023, 4200], ['GT', 2020, 3900], ['GTS', 2024, 4100], ['12C', 2013, 2200],
  ['P1', 2015, 22000], ['Senna', 2019, 21000], ['Speedtail', 2020, 32000], ['Elva', 2021, 38000], ['W1', 2026, 48000],
]) __addVehicle('McLaren', model, year, base, { subcat: base >= 15000 ? 'Hypercars' : 'Supercars' });

// ---------------- Porsche ----------------
for (const [model, year, base] of [
  ['911 Carrera', 2022, 2900], ['911 Carrera GTS', 2023, 3800], ['911 GT3', 2022, 5200], ['911 GT3 RS', 2023, 7800],
  ['911 GT2 RS', 2019, 9500], ['911 Turbo S', 2022, 6200], ['911 Sport Classic', 2023, 9800], ['911 Dakar', 2024, 7500],
  ['918 Spyder', 2015, 22000], ['Carrera GT', 2005, 28000], ['718 Cayman GT4 RS', 2023, 5800], ['718 Spyder RS', 2024, 6100],
  ['Taycan Turbo GT', 2025, 4200],
]) __addVehicle('Porsche', model, year, base, { subcat: base >= 15000 ? 'Hypercars' : 'Supercars' });

// ---------------- Hypercar & performance lain ----------------
for (const [brand, model, year, base] of [
  ['Koenigsegg', 'Jesko', 2023, 38000], ['Koenigsegg', 'Agera RS', 2018, 32000], ['Koenigsegg', 'Regera', 2019, 30000],
  ['Koenigsegg', 'Gemera', 2024, 36000], ['Koenigsegg', 'CC850', 2024, 42000],
  ['Bugatti', 'Chiron', 2019, 42000], ['Bugatti', 'Chiron Super Sport', 2022, 52000], ['Bugatti', 'Divo', 2021, 55000],
  ['Bugatti', 'Bolide', 2024, 62000], ['Bugatti', 'Tourbillon', 2026, 68000],
  ['Pagani', 'Huayra', 2016, 32000], ['Pagani', 'Huayra R', 2022, 48000], ['Pagani', 'Utopia', 2024, 45000], ['Pagani', 'Zonda', 2005, 26000],
  ['Aston Martin', 'Valkyrie', 2022, 38000], ['Aston Martin', 'Valhalla', 2025, 28000],
  ['Mercedes-AMG', 'One', 2023, 45000], ['Mercedes-AMG', 'GT Black Series', 2021, 8800],
  ['Ford', 'GT', 2018, 16000], ['Chevrolet', 'Corvette Z06', 2023, 3200], ['Chevrolet', 'Corvette ZR1', 2024, 4500],
  ['Dodge', 'Viper ACR', 2017, 3200], ['Cadillac', 'CT5-V Blackwing', 2023, 2200], ['Lotus', 'Evija', 2024, 42000], ['Rimac', 'Nevera', 2023, 48000],
]) __addVehicle(brand, model, year, base, { subcat: base >= 15000 ? 'Hypercars' : 'Supercars' });

// ---------------- Motorcycles ----------------
for (const [model, year, base] of [
  ['S1000RR', 2023, 450], ['M1000RR', 2023, 720], ['M1000R', 2023, 520], ['M1000XR', 2024, 560],
  ['S1000R', 2022, 360], ['S1000XR', 2022, 410], ['R1250GS', 2022, 430], ['R1300GS', 2024, 520],
  ['R nineT', 2022, 380], ['R18', 2022, 480],
]) __addVehicle('BMW', model, year, base, { subcat: 'Sport Motorcycles', motorcycle: true, icon: '🏍️', extra: { line: 'BMW Motorrad', motorcycleBrand: 'BMW Motorrad' } });
for (const [model, year, base] of [
  ['Panigale V2', 2023, 380], ['Panigale V4', 2023, 520], ['Panigale V4 S', 2023, 620], ['Panigale V4 R', 2023, 980],
  ['Streetfighter V2', 2023, 350], ['Streetfighter V4', 2023, 450], ['Streetfighter V4 SP2', 2024, 780], ['Diavel V4', 2024, 520],
  ['Multistrada V4', 2023, 480], ['Superleggera V4', 2021, 1450], ['Desmosedici RR', 2008, 1800], ['Monster SP', 2023, 320],
]) __addVehicle('Ducati', model, year, base, { subcat: 'Sport Motorcycles', motorcycle: true });
for (const [model, year, base] of [
  ['Ninja 400', 2022, 95], ['Ninja 650', 2022, 135], ['ZX-6R', 2023, 190], ['ZX-10R', 2023, 310], ['ZX-10RR', 2023, 390],
  ['H2', 2022, 620], ['H2R', 2022, 850], ['Z900', 2023, 190], ['Z1000', 2020, 220], ['Z H2', 2022, 480], ['Versys 1000', 2023, 290],
]) __addVehicle('Kawasaki', model, year, base, { subcat: 'Sport Motorcycles', motorcycle: true });
for (const [model, year, base] of [
  ['R3', 2022, 85], ['R6', 2020, 180], ['R7', 2023, 165], ['R1', 2022, 340], ['R1M', 2022, 480],
  ['MT-07', 2023, 155], ['MT-09', 2023, 220], ['MT-10 SP', 2023, 340], ['TMAX', 2023, 290], ['XMAX', 2023, 95],
]) __addVehicle('Yamaha', model, year, base, { subcat: ['XMAX', 'TMAX'].includes(model) ? 'Scooters' : 'Sport Motorcycles', motorcycle: true, vehicleType: ['XMAX', 'TMAX'].includes(model) ? 'scooter' : 'motorcycle' });
for (const [model, year, base] of [
  ['CBR250RR', 2023, 85], ['CBR600RR', 2022, 230], ['CBR1000RR-R', 2023, 520], ['CBR1000RR-R SP', 2023, 650],
  ['Gold Wing', 2023, 620], ['Africa Twin', 2023, 380], ['CB650R', 2023, 180], ['CB1000R', 2022, 320],
]) __addVehicle('Honda', model, year, base, { subcat: model === 'Gold Wing' ? 'Cruiser Motorcycles' : model === 'Africa Twin' ? 'Adventure Motorcycles' : 'Sport Motorcycles', motorcycle: true });
for (const [model, year, base] of [
  ['GSX-R600', 2019, 160], ['GSX-R750', 2019, 180], ['GSX-R1000R', 2022, 310], ['Hayabusa', 2023, 420], ['GSX-S1000', 2023, 230], ['Katana', 2023, 220],
]) __addVehicle('Suzuki', model, year, base, { subcat: 'Sport Motorcycles', motorcycle: true });
for (const [brand, model, year, base] of [
  ['Aprilia', 'RSV4 Factory', 2023, 520], ['Aprilia', 'Tuono V4', 2023, 390],
  ['MV Agusta', 'F4', 2018, 650], ['MV Agusta', 'Superveloce', 2023, 480],
  ['Triumph', 'Speed Triple 1200 RR', 2023, 420], ['Triumph', 'Daytona 660', 2024, 180],
  ['KTM', '1290 Super Duke R', 2023, 350], ['KTM', '1390 Super Duke R', 2024, 420],
  ['Harley-Davidson', 'CVO', 2023, 750], ['Indian', 'Challenger', 2023, 620],
]) __addVehicle(brand, model, year, base, { subcat: ['Harley-Davidson', 'Indian'].includes(brand) ? 'Cruiser Motorcycles' : 'Sport Motorcycles', motorcycle: true });

// ---------------- Luxury & daily vehicles ----------------
for (const [brand, model, year, base, subcat] of [
  ['Mercedes-Benz', 'C-Class', 2022, 650, 'Luxury Cars'], ['Mercedes-Benz', 'E-Class', 2022, 950, 'Luxury Cars'],
  ['Mercedes-Benz', 'S-Class', 2022, 1850, 'Luxury Cars'], ['Mercedes-Maybach', 'S-Class', 2023, 3200, 'Luxury Cars'],
  ['Mercedes-AMG', 'G63', 2022, 3800, 'Luxury SUVs'], ['Mercedes-AMG', 'GLC 63', 2022, 1750, 'Luxury SUVs'], ['Mercedes-AMG', 'E63', 2021, 1650, 'Luxury Cars'],
  ['Audi', 'RS3', 2023, 1100, 'Performance Cars'], ['Audi', 'RS5', 2022, 1450, 'Performance Cars'],
  ['Audi', 'RS6 Avant', 2022, 2200, 'Performance Cars'], ['Audi', 'RS7', 2022, 2100, 'Performance Cars'], ['Audi', 'R8', 2021, 3200, 'Supercars'],
  ['Lexus', 'LC500', 2021, 2100, 'Luxury Cars'], ['Lexus', 'LX600', 2023, 2400, 'Luxury SUVs'],
  ['Toyota', 'GR Supra', 2022, 1150, 'Performance Cars'], ['Toyota', 'GR Yaris', 2022, 650, 'Performance Cars'],
  ['Nissan', 'GT-R R35', 2020, 2100, 'Performance Cars'], ['Nissan', 'Z', 2023, 780, 'Performance Cars'],
  ['Mazda', 'MX-5', 2022, 420, 'Daily Cars'], ['Honda', 'Civic Type R', 2023, 780, 'Performance Cars'],
  ['Toyota', 'Land Cruiser', 2022, 1450, 'Luxury SUVs'], ['Land Rover', 'Range Rover Sport', 2022, 1900, 'Luxury SUVs'],
  ['Land Rover', 'Range Rover Autobiography', 2022, 2800, 'Luxury SUVs'],
  ['Bentley', 'Continental GT', 2021, 4200, 'Luxury Cars'], ['Bentley', 'Bentayga', 2021, 4500, 'Luxury SUVs'],
  ['Rolls-Royce', 'Ghost', 2021, 7500, 'Luxury Cars'], ['Rolls-Royce', 'Cullinan', 2021, 8500, 'Luxury SUVs'], ['Rolls-Royce', 'Spectre', 2024, 9500, 'Luxury Cars'],
]) __addVehicle(brand, model, year, base, { subcat, extra: { bodyType: subcat.includes('SUV') ? 'SUV' : (model.includes('Avant') ? 'Wagon' : (brand === 'Rolls-Royce' || brand === 'Bentley' || subcat === 'Luxury Cars' ? 'Sedan/Coupe' : 'Coupe/Sedan')) } });

// ---------------- Aftermarket — mobil ----------------
for (const [brand, model, component, base, opts] of [
  ['Akrapovic', 'Slip-On Line Titanium Exhaust', 'Exhaust', 45, {}],
  ['Armytrix', 'Valvetronic Exhaust System', 'Exhaust', 38, {}],
  ['Capristo', 'Sport Exhaust System', 'Exhaust', 55, { luxury: true }],
  ['Remus', 'Sport Cat-Back Exhaust', 'Exhaust', 22, {}],
  ['Milltek', 'Sport Cat-Back Exhaust', 'Exhaust', 18, {}],
  ['KW Suspension', 'Variant 3 Coilover Kit', 'Suspension', 32, {}],
  ['Bilstein', 'B16 PSS10 Coilover Kit', 'Suspension', 24, {}],
  ['Öhlins', 'Road & Track Coilover Kit', 'Suspension', 28, {}],
  ['Brembo', 'GT 6-Piston Big Brake Kit', 'Brakes', 48, {}],
  ['AP Racing', 'Radi-CAL2 Big Brake Kit', 'Brakes', 52, {}],
  ['BBS', 'LM-R Forged Wheels', 'Wheels', 68, { luxury: true }],
  ['HRE', 'P101 Forged Wheels', 'Wheels', 85, { luxury: true }],
  ['Rays Engineering', 'TE37SL Forged Wheels', 'Wheels', 42, {}],
  ['Work Wheels', 'Meister S1 3P Wheels', 'Wheels', 35, {}],
  ['ADV.1', 'ADV05 Track Spec Wheels', 'Wheels', 78, { luxury: true }],
  ['Vorsteiner', 'V-FF 103 Flow Forged Wheels', 'Wheels', 45, {}],
  ['Mansory', 'Carbon Fiber Body Kit', 'Body Kit', 180, { luxury: true }],
  ['Brabus', 'Widestar Body Kit', 'Body Kit', 220, { luxury: true }],
  ['Alpina', 'Aero Package', 'Body Kit', 95, { luxury: true }],
  ['AC Schnitzer', 'Aero Kit', 'Body Kit', 65, {}],
  ['Liberty Walk', 'Widebody Kit', 'Body Kit', 120, {}],
  ['Rocket Bunny', 'Pandem Widebody Kit', 'Body Kit', 58, {}],
  ['RUF', 'R Sport Performance Kit', 'Performance Kit', 150, { luxury: true }],
  ['TechArt', 'GTstreet Aero Kit', 'Body Kit', 110, { luxury: true }],
]) __addAftermarket(brand, model, component, base, opts);

// ---------------- Aftermarket — motor ----------------
for (const [brand, model, component, base, opts] of [
  ['Akrapovic', 'Racing Line Full Exhaust', 'Exhaust', 18, { motorcyclePart: true }],
  ['SC Project', 'CRT Full Exhaust', 'Exhaust', 16, { motorcyclePart: true }],
  ['Arrow', 'Competition Full Exhaust', 'Exhaust', 12, { motorcyclePart: true }],
  ['Termignoni', 'Full Racing Exhaust', 'Exhaust', 22, { motorcyclePart: true, luxury: true }],
  ['Öhlins', 'NIX30 Front Fork Cartridge', 'Suspension', 15, { motorcyclePart: true }],
  ['Brembo', 'Stylema Caliper Kit', 'Brakes', 14, { motorcyclePart: true }],
  ['Rizoma', 'CNC Accessory Kit', 'Accessories', 8, { motorcyclePart: true }],
  ['Puig', 'Racing Windshield', 'Accessories', 3.5, { motorcyclePart: true }],
  ['Gilles Tooling', 'Rearset Kit', 'Accessories', 7.5, { motorcyclePart: true }],
  ['Marchesini', 'Forged Wheels', 'Wheels', 28, { motorcyclePart: true }],
  ['BST Carbon', 'Carbon Fiber Wheels', 'Wheels', 45, { motorcyclePart: true, luxury: true }],
]) __addAftermarket(brand, model, component, base, { ...opts, size: 'medium' });

// ---------------- Watches & luxury goods ----------------
for (const [brand, subcat, model, year, base, retail, rarity, demand, difficulty] of [
  ['Rolex', 'Rolex', 'Daytona 116500LN', 2022, 320, 190, 5, 5, 5],
  ['Rolex', 'Rolex', 'Submariner Date 126610LN', 2022, 185, 135, 5, 5, 5],
  ['Rolex', 'Rolex', 'GMT-Master II 126710BLRO', 2022, 240, 145, 5, 4, 5],
  ['Audemars Piguet', 'Audemars Piguet', 'Royal Oak Selfwinding 15510ST', 2023, 520, 420, 5, 4, 5],
  ['Audemars Piguet', 'Audemars Piguet', 'Royal Oak Offshore 26238ST', 2022, 620, 520, 5, 3, 5],
  ['Patek Philippe', 'Patek Philippe', 'Aquanaut 5167A', 2022, 650, 280, 5, 4, 5],
  ['Patek Philippe', 'Patek Philippe', 'Nautilus 5712/1A', 2021, 1650, 580, 5, 4, 5],
  ['Richard Mille', 'Richard Mille', 'RM 011 Flyback Chronograph', 2018, 3200, 2200, 5, 3, 5],
  ['Richard Mille', 'Richard Mille', 'RM 35-02 Rafael Nadal', 2020, 3800, 2600, 5, 3, 5],
  ['Omega', 'Omega', 'Speedmaster Moonwatch Professional', 2022, 72, 95, 4, 5, 4],
  ['Cartier', 'Cartier', 'Santos Large Steel', 2022, 82, 110, 4, 4, 4],
  ['Casio G-Shock', 'Casio G-Shock', 'MR-G G1000D-1A', 2022, 32, 45, 4, 4, 3],
  ['Tudor', 'Tudor', 'Black Bay 58 Navy', 2022, 42, 58, 3, 5, 3],
  ['IWC', 'IWC', 'Portugieser Chronograph', 2021, 88, 120, 4, 3, 4],
  ['Breitling', 'Breitling', 'Navitimer B01 Chronograph', 2022, 92, 125, 4, 4, 4],
  ['Vacheron Constantin', 'Vacheron Constantin', 'Overseas 4500V', 2021, 420, 330, 5, 3, 5],
  ['A. Lange & Söhne', 'A. Lange & Söhne', 'Lange 1', 2020, 720, 580, 5, 3, 5],
  ['Grand Seiko', 'Grand Seiko', 'Snowflake SBGA211', 2022, 68, 92, 3, 4, 3],
]) __addTemplate('WTC', {
  category: 'watches', subcat, brand, model, year, base: __m(base), retail: __m(retail),
  rarity, demand, difficulty, depreciation: 0.015, size: 'small', icon: '⌚', completeness: 0.82,
  luxury: true, marketMods: true, popularity: 4, brandReputation: brand === 'Richard Mille' ? 99 : 94,
});

// ---------------- Electronics ----------------
for (const [brand, subcat, model, year, base, retail, rarity, demand, difficulty] of [
  ['Apple', 'Smartphone', 'iPhone 15 Pro Max 256GB', 2023, 16.5, 22, 3, 5, 1],
  ['Apple', 'Laptop', 'MacBook Pro 14 M3 Pro 512GB', 2023, 26, 34, 3, 5, 2],
  ['Apple', 'Tablet', 'iPad Pro 12.9 M2 256GB', 2022, 12.5, 18, 2, 4, 2],
  ['Apple', 'Smartwatch', 'Watch Ultra 2 49mm', 2023, 9.5, 13, 2, 4, 2],
  ['Samsung', 'Smartphone', 'Galaxy S24 Ultra 256GB', 2023, 16, 22, 2, 5, 2],
  ['Samsung', 'Smartphone', 'Galaxy Z Fold5 256GB', 2023, 17.5, 25, 3, 4, 3],
  ['Samsung', 'Smartphone', 'Galaxy Z Flip5 256GB', 2023, 8.5, 13, 2, 4, 2],
  ['Microsoft', 'Console', 'Xbox Series X 1TB', 2021, 5.8, 8, 2, 4, 1],
  ['ASUS ROG', 'PC', 'ROG Strix G16 RTX 4080 Gaming PC', 2024, 32, 45, 3, 4, 3],
  ['Sony', 'Kamera', 'Alpha A7 IV + FE 28-70mm', 2022, 27, 38, 3, 4, 3],
  ['Sony', 'Lensa', 'FE 24-70mm f/2.8 GM II Lens', 2022, 21, 29, 3, 4, 3],
  ['DJI', 'Drone', 'Air 3 Fly More Combo', 2023, 11.5, 16, 3, 4, 3],
  ['Marshall', 'Audio', 'Stanmore III Bluetooth Speaker', 2023, 3.8, 5.5, 2, 4, 1],
  ['Sonos', 'Audio', 'Era 300 Spatial Speaker', 2023, 5.2, 7.5, 2, 4, 2],
]) __addTemplate('ELC', {
  category: 'electronics', subcat, brand, model, year, base: __m(base), retail: __m(retail),
  rarity, demand, difficulty, depreciation: 0.16, size: ['Laptop', 'PC', 'Kamera', 'Lensa'].includes(subcat) ? 'medium' : 'small',
  icon: subcat === 'Smartphone' ? '📱' : subcat === 'Laptop' || subcat === 'PC' ? '💻' : subcat === 'Tablet' ? '📱' : subcat === 'Smartwatch' ? '⌚' : subcat === 'Console' ? '🎮' : subcat === 'Kamera' ? '📷' : subcat === 'Lensa' ? '🔭' : subcat === 'Drone' ? '🛸' : '🔊',
  completeness: 0.78, marketMods: true, popularity: 4, brandReputation: 90,
});

// ---------------- Fashion & sneakers ----------------
for (const [brand, subcat, model, year, base, retail, rarity, demand, difficulty, luxury] of [
  ['Nike', 'Sneakers', "Air Max 1 '86 OG", 2023, 1.9, 2.2, 3, 4, 2, false],
  ['Yeezy', 'Sneakers', 'Boost 350 V2 Onyx', 2022, 3.8, 3.2, 4, 5, 3, false],
  ['New Balance', 'Sneakers', '550 White Green', 2022, 1.6, 1.8, 2, 4, 2, false],
  ['ASICS', 'Sneakers', 'Gel-Kayano 14 Silver', 2023, 3.6, 3.2, 4, 5, 3, false],
  ['Jordan', 'Sneakers', 'Air Jordan 4 Retro Bred Reimagined', 2024, 4.6, 3.3, 4, 5, 3, false],
  ['Yeezy', 'Sneakers', 'Foam Runner Onyx', 2022, 2.1, 1.8, 3, 4, 3, false],
  ['Balenciaga', 'Luxury', 'Triple S Trainer', 2022, 8.5, 16, 4, 3, 4, true],
  ['Gucci', 'Luxury', 'GG Marmont Matelasse Shoulder Bag', 2022, 19, 32, 4, 3, 4, true],
  ['Louis Vuitton', 'Luxury', 'Keepall Bandouliere 50 Monogram', 2021, 27, 42, 4, 3, 4, true],
  ['Prada', 'Luxury', 'Re-Nylon Backpack', 2022, 14, 24, 3, 4, 3, true],
  ['Dior', 'Luxury', 'Saddle Bag Oblique', 2022, 32, 48, 4, 3, 4, true],
  ['Off-White', 'Streetwear', "Nike Air Force 1 'The Ten'", 2018, 22, 3, 5, 4, 5, true],
  ['Stone Island', 'Streetwear', 'Crinkle Reps Nylon Jacket', 2022, 6.2, 8.5, 3, 3, 3, false],
  ['Carhartt WIP', 'Streetwear', 'Detroit Jacket Hamilton Brown', 2022, 2.6, 3.2, 3, 4, 3, false],
]) __addTemplate('FSN', {
  category: 'fashion', subcat, brand, model, year, base: __m(base), retail: __m(retail),
  rarity, demand, difficulty, depreciation: luxury ? 0.06 : 0.04, size: 'medium',
  icon: subcat === 'Luxury' ? '👜' : subcat === 'Streetwear' ? '🧥' : '👟',
  completeness: 0.78, luxury, marketMods: true, popularity: 4, brandReputation: luxury ? 95 : 86,
});

// ---------------- Collectibles ----------------
for (const [brand, subcat, model, year, base, retail, rarity, demand, difficulty, size] of [
  ['Pokémon', 'Trading Cards', 'Charizard VMAX Rainbow Rare', 2020, 3.2, 0.15, 4, 5, 4, 'small'],
  ['Pokémon', 'Trading Cards', 'Umbreon VMAX Alt Art Moonbreon', 2021, 5.5, 0.2, 5, 5, 5, 'small'],
  ['One Piece Card Game', 'Trading Cards', 'Shanks OP01-001 Leader Parallel', 2022, 3.8, 0.05, 4, 5, 4, 'small'],
  ['Panini', 'Sports Cards', 'Luka Doncic Prizm Rookie PSA 10', 2018, 12, 0.5, 5, 4, 5, 'small'],
  ['Topps', 'Graded Trading Cards', 'Michael Jordan Fleer Rookie BGS 9.5', 1986, 25, 0.3, 5, 4, 5, 'small'],
  ['LEGO', 'LEGO Collectibles', 'Technic McLaren Formula 1 42141', 2022, 3.6, 3.2, 3, 4, 3, 'large'],
  ['AUTOart', 'Die-cast Cars', 'Nissan Skyline GT-R R34 V-Spec II', 2000, 4.2, 2.5, 4, 4, 4, 'medium'],
  ['Hot Wheels', 'Hot Wheels', 'RLC Mercedes-Benz 300SL', 2022, 1.8, 0.4, 4, 4, 3, 'small'],
  ['Kenner', 'Vintage Toys', 'Star Wars Millennium Falcon Boxed', 1979, 9.5, 0.35, 5, 3, 5, 'large'],
  ['Hot Toys', 'Limited Edition Figures', 'Spider-Man No Way Home 1/6', 2022, 7.2, 5.8, 4, 4, 4, 'medium'],
  ['Memorabilia', 'Signed Memorabilia', 'Lionel Messi Signed Argentina Jersey', 2022, 18, 5, 5, 3, 5, 'medium'],
  ['Memorabilia', 'Signed Memorabilia', 'Michael Jordan Signed Basketball', 1997, 32, 8, 5, 3, 5, 'medium'],
  ['KAWS', 'Limited Edition Figures', 'Companion Flayed Open Edition', 2016, 8.5, 5.5, 4, 3, 4, 'medium'],
]) __addTemplate('COL', {
  category: 'collectibles', subcat, brand, model, year, base: __m(base), retail: __m(retail),
  rarity, demand, difficulty, depreciation: 0, size, icon: subcat.includes('Cards') ? '🃏' : subcat.includes('Die-cast') || subcat === 'Hot Wheels' ? '🏎️' : subcat.includes('Vintage') ? '🚀' : subcat.includes('LEGO') ? '🧱' : subcat.includes('Memorabilia') ? '✍️' : '🧸',
  completeness: 0.85, marketMods: true, popularity: 4, brandReputation: 88,
});

// ---------------- Furniture & lifestyle ----------------
for (const [brand, subcat, model, year, base, retail, rarity, demand, difficulty, size, icon] of [
  ['Herman Miller', 'Designer Chairs', 'Eames Lounge Chair + Ottoman', 2018, 42, 85, 4, 4, 4, 'large', '🪑'],
  ['Baxter', 'Luxury Sofas', 'Chesterfield 3 Seater Leather', 2021, 48, 95, 4, 3, 4, 'large', '🛋️'],
  ['Teak Vintage', 'Vintage Furniture', 'Mid-Century Sideboard Teak 1960s', 1965, 18, 12, 4, 3, 5, 'large', '🪵'],
  ['Artemide', 'Designer Lighting', 'Tolomeo Mega Floor Lamp', 2020, 9.5, 18, 3, 4, 3, 'large', '💡'],
  ['Bang & Olufsen', 'Audio Systems', 'Beolab 18 Wireless Speaker Pair', 2019, 72, 140, 4, 3, 4, 'large', '🔊'],
  ['Dyson', 'Home Appliances', 'V15 Detect Cordless Vacuum', 2022, 6.8, 11, 2, 4, 2, 'medium', '🧹'],
  ['Smeg', 'Home Appliances', 'Retro Espresso Coffee Machine', 2021, 7.5, 14, 2, 3, 3, 'medium', '☕'],
  ['Persian Heritage', 'Interior Decorations', 'Handwoven Persian Rug 1950s', 1955, 16, 8, 4, 3, 5, 'large', '🧶'],
  ['Gallery Seni', 'Interior Decorations', 'Abstract Painting by Known Artist', 2010, 28, 20, 4, 2, 5, 'large', '🖼️'],
  ['Herman Miller', 'Office Equipment', 'Embody Ergonomic Chair', 2020, 18, 32, 3, 4, 3, 'large', '🪑'],
]) __addTemplate('FUR', {
  category: 'furniture', subcat, brand, model, year, base: __m(base), retail: __m(retail),
  rarity, demand, difficulty, depreciation: year < 2000 ? 0 : 0.06, size, icon, completeness: 0.72,
  luxury: base >= 30, marketMods: true, popularity: 4, brandReputation: 88,
});

for (const [brand, model, year, base, retail, icon] of [
  ['Ricoh', 'IM C3000 Multifunction Printer', 2021, 22, 34, '🖨️'],
  ['Herman Miller', 'Ratio Adjustable Office Desk', 2020, 14, 24, '🪑'],
  ['Jura', 'GIGA X8 Professional Coffee Machine', 2021, 28, 42, '☕'],
]) __addTemplate('OFF', {
  category: 'office', subcat: 'Office Equipment', brand, model, year, base: __m(base), retail: __m(retail),
  rarity: 3, demand: 3, difficulty: 4, depreciation: 0.08, size: 'large', icon, completeness: 0.75,
  marketMods: true, popularity: 3, brandReputation: 86,
});

export const BUSINESS_STAGES = [
  'Independent Reseller', 'Small Dealer', 'Established Reseller', 'Specialist Dealer',
  'Luxury Dealer', 'Premium Automotive Dealer', 'Multi-category Business Owner',
];

export const SPECIAL_VEHICLE_OPPORTUNITIES = [
  {
    key: 'private_collection', label: 'Private Collection Sale', source: 'Private Collection Sale', channel: 'collectors',
    desc: 'Koleksi pribadi yang dijual terbatas kepada pembeli serius.', weight: 0.13, minLevel: 1,
    sellerTypes: ['collector', 'wealthy_collector', 'sentimental'], hubs: ['scbd', 'collectors', 'pik'],
    conditions: ['Excellent', 'Like New', 'Very Good'], priceMult: [0.74, 0.9], rareBias: 1.5,
  },
  {
    key: 'luxury_garage_liquidation', label: 'Luxury Garage Liquidation', source: 'Luxury Garage Liquidation', channel: 'collectors',
    desc: 'Garasi mobil mewah dilikuidasi pemiliknya dengan harga negosiasi.', weight: 0.1, minLevel: 3,
    sellerTypes: ['wealthy_collector', 'dealer', 'collector'], hubs: ['pik', 'scbd'],
    conditions: ['Excellent', 'Like New', 'Very Good'], priceMult: [0.78, 0.94], rareBias: 1.8, minBase: 800,
  },
  {
    key: 'dealership_clearance', label: 'Dealership Clearance', source: 'Dealership Clearance', channel: 'dealer',
    desc: 'Stok dealer yang perlu cepat keluar dari showroom.', weight: 0.13, minLevel: 1,
    sellerTypes: ['dealer', 'market_aware'], hubs: ['kemayoran', 'cakung'],
    conditions: ['Good', 'Very Good', 'Excellent', 'Fair'], priceMult: [0.8, 0.97], rareBias: 1.0,
  },
  {
    key: 'enthusiast_rare_car', label: 'Enthusiast Selling a Rare Car', source: 'Enthusiast Rare Car', channel: 'online',
    desc: 'Enthusiast menjual kendaraan langka dengan riwayat yang jelas.', weight: 0.1, minLevel: 2,
    sellerTypes: ['enthusiast', 'collector'], hubs: ['scbd', 'thrift', 'senen'],
    conditions: ['Excellent', 'Like New', 'Very Good'], priceMult: [0.9, 1.06], rareBias: 2.2,
  },
  {
    key: 'auction_opportunity', label: 'Auction Opportunity', source: 'Auction Opportunity', channel: 'auctions',
    desc: 'Kesempatan mengikuti lelang kendaraan kolektor.', weight: 0.07, minLevel: 2,
    sellerTypes: ['dealer', 'collector'], hubs: ['scbd'],
    conditions: ['Excellent', 'Very Good', 'Good'], priceMult: [0.72, 0.9], rareBias: 1.7, auction: true,
  },
  {
    key: 'inherited_vehicle', label: 'Inherited Vehicle Sale', source: 'Inherited Vehicle Sale', channel: 'local',
    desc: 'Kendaraan warisan yang ingin cepat dibereskan keluarga.', weight: 0.11, minLevel: 1,
    sellerTypes: ['estate', 'clueless', 'transparent'], hubs: ['senen', 'kalimalang', 'cakung'],
    conditions: ['Good', 'Fair', 'Very Good', 'Project Car'], priceMult: [0.58, 0.82], rareBias: 1.2,
  },
  {
    key: 'abandoned_project', label: 'Abandoned Project Car', source: 'Abandoned Project Car', channel: 'local',
    desc: 'Proyek restorasi terbengkalai dengan potensi margin besar.', weight: 0.1, minLevel: 1,
    sellerTypes: ['beginner', 'estate', 'enthusiast'], hubs: ['cakung', 'kalimalang', 'senen'],
    conditions: ['Project Car', 'Damaged', 'Fair', 'Salvage'], priceMult: [0.42, 0.68], rareBias: 1.1, classicBias: 1.8,
  },
  {
    key: 'collector_downsizing', label: 'Collector Downsizing', source: 'Collector Downsizing', channel: 'collectors',
    desc: 'Kolektor mengurangi koleksi dan melepas beberapa unit pilihan.', weight: 0.1, minLevel: 2,
    sellerTypes: ['collector', 'wealthy_collector', 'sentimental'], hubs: ['collectors', 'scbd', 'pik'],
    conditions: ['Excellent', 'Very Good', 'Good'], priceMult: [0.72, 0.88], rareBias: 1.9, classicBias: 1.5,
  },
  {
    key: 'limited_edition', label: 'Limited Edition Vehicle Listing', source: 'Limited Edition Vehicle Listing', channel: 'online',
    desc: 'Unit limited edition dengan harga kolektor.', weight: 0.08, minLevel: 3,
    sellerTypes: ['enthusiast', 'wealthy_collector', 'dealer'], hubs: ['scbd', 'pik'],
    conditions: ['Like New', 'Excellent', 'Brand New'], priceMult: [0.94, 1.12], rareBias: 2.5, limitedOnly: true, minBase: 1000,
  },
  {
    key: 'rare_motorcycle', label: 'Rare Motorcycle Discovery', source: 'Rare Motorcycle Discovery', channel: 'dealer',
    desc: 'Motor langka ditemukan di gudang atau koleksi pribadi.', weight: 0.12, minLevel: 1,
    sellerTypes: ['enthusiast', 'dealer', 'collector'], hubs: ['kemayoran', 'cakung', 'scbd'],
    conditions: ['Excellent', 'Very Good', 'Good', 'Like New'], priceMult: [0.68, 0.9], rareBias: 1.9, motorcycleOnly: true,
  },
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
