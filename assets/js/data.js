/*
  SEMUA DATA WEBSITE ADA DI FILE INI: kontak, kategori, produk, harga contoh, area kirim.
  Website demo portfolio: perusahaan, stok, dan harga adalah data FIKTIF.
  Berat dihitung dari dimensi (berat jenis baja 7,85 g/cm3) atau dari tabel berat teoritis profil standar.
*/
window.RUAS = {
  config: {
    brand: "RUAS",
    companyName: "PT Ruas Logam Prima (fiktif)",
    // Nomor WhatsApp tujuan, format internasional tanpa + dan spasi. GANTI dengan nomor klien.
    whatsappNumber: "6282231498317",
    phoneDisplay: "+62 822-3149-8317",
    email: "sales@ruas-demo.example",
    warehouseAddress: "Kawasan Pergudangan Tambun, Bekasi (alamat fiktif)",
    officeHours: "Senin–Sabtu, 08.00–16.00 WIB",
    priceDate: "18 Desember 2026",
    ppn: 0.11,
    steelDensity: 7.85 // kg per dm3, atau kg per m2 untuk tebal 1 mm
  },

  categories: [
    { id: "beton",  name: "Besi Beton",          short: "Beton",    profile: "round",   note: "Polos & ulir, panjang 12 m" },
    { id: "wf",     name: "Profil WF & UNP",     short: "WF / UNP", profile: "ibeam",   note: "Canai panas, panjang 12 m" },
    { id: "cnp",    name: "Kanal C (CNP)",       short: "CNP",      profile: "channel", note: "Untuk gording atap, 6 m" },
    { id: "siku",   name: "Besi Siku",           short: "Siku",     profile: "angle",   note: "Siku sama kaki, 6 m" },
    { id: "hollow", name: "Hollow Galvanis",     short: "Hollow",   profile: "box",     note: "Rangka plafon & partisi, 6 m" },
    { id: "pipa",   name: "Pipa Hitam",          short: "Pipa",     profile: "tube",    note: "Pipa baja las, 6 m" },
    { id: "plat",   name: "Plat Hitam",          short: "Plat",     profile: "plate",   note: "Lembar 4 x 8 kaki" },
    { id: "mesh",   name: "Wiremesh",            short: "Wiremesh", profile: "mesh",    note: "Lembaran 2,1 x 5,4 m" }
  ],

  // Pintu masuk "Mau bangun apa?": tiap pekerjaan menyaring katalog ke produk yang biasa dipakai.
  uses: [
    { id: "rumah",  name: "Rumah & ruko",          desc: "Kolom, balok, sloof, dan dak cor", products: ["bp08", "bp10", "bu10", "bu13", "bu16", "m8"] },
    { id: "kanopi", name: "Kanopi, pagar & teralis", desc: "Rangka ringan dan tiang",          products: ["h3030", "h4040", "h4060", "p100", "p150", "l40"] },
    { id: "atap",   name: "Rangka atap",           desc: "Gording, kuda-kuda baja",          products: ["c75", "c100", "c125", "c150", "l50"] },
    { id: "gudang", name: "Gudang & mezanin",      desc: "Kolom, balok, dan lantai baja",    products: ["wf150", "wf200", "wf250", "unp100", "pl05", "pl08"] },
    { id: "lantai", name: "Lantai kerja & jalan",  desc: "Rabat beton dan perkerasan",       products: ["m6", "m8", "m10", "bu13"] }
  ],

  // Harga contoh per kg (fiktif, untuk ilustrasi). Harga per batang dihitung otomatis.
  pricePerKg: { beton: 12300, wf: 14200, cnp: 14600, siku: 13400, hollow: 15900, pipa: 14900, plat: 13800, mesh: 13100 },

  // kgm = berat per meter (kg/m). Untuk plat & wiremesh: kgPcs = berat per lembar.
  // stock: "ready" | "terbatas" | "inden"
  products: [
    { id: "bp06", cat: "beton", name: "Besi beton polos", size: "Ø6 mm",  d: 6,  len: 12, stock: "ready" },
    { id: "bp08", cat: "beton", name: "Besi beton polos", size: "Ø8 mm",  d: 8,  len: 12, stock: "ready" },
    { id: "bp10", cat: "beton", name: "Besi beton polos", size: "Ø10 mm", d: 10, len: 12, stock: "ready" },
    { id: "bp12", cat: "beton", name: "Besi beton polos", size: "Ø12 mm", d: 12, len: 12, stock: "ready" },
    { id: "bu10", cat: "beton", name: "Besi beton ulir",  size: "D10 mm", d: 10, len: 12, stock: "ready" },
    { id: "bu13", cat: "beton", name: "Besi beton ulir",  size: "D13 mm", d: 13, len: 12, stock: "ready" },
    { id: "bu16", cat: "beton", name: "Besi beton ulir",  size: "D16 mm", d: 16, len: 12, stock: "ready" },
    { id: "bu19", cat: "beton", name: "Besi beton ulir",  size: "D19 mm", d: 19, len: 12, stock: "terbatas" },
    { id: "bu22", cat: "beton", name: "Besi beton ulir",  size: "D22 mm", d: 22, len: 12, stock: "terbatas" },
    { id: "bu25", cat: "beton", name: "Besi beton ulir",  size: "D25 mm", d: 25, len: 12, stock: "inden" },

    { id: "wf150", cat: "wf", name: "Profil WF", size: "150 x 75 x 5 x 7",     kgm: 14.0, len: 12, stock: "ready" },
    { id: "wf200", cat: "wf", name: "Profil WF", size: "200 x 100 x 5,5 x 8",  kgm: 21.3, len: 12, stock: "ready" },
    { id: "wf250", cat: "wf", name: "Profil WF", size: "250 x 125 x 6 x 9",    kgm: 29.6, len: 12, stock: "terbatas" },
    { id: "wf300", cat: "wf", name: "Profil WF", size: "300 x 150 x 6,5 x 9",  kgm: 36.7, len: 12, stock: "inden" },
    { id: "unp100", cat: "wf", name: "Kanal UNP", size: "100 x 50 x 5 x 7,5",  kgm: 9.36, len: 12, stock: "ready" },
    { id: "unp150", cat: "wf", name: "Kanal UNP", size: "150 x 75 x 6,5 x 10", kgm: 18.6, len: 12, stock: "terbatas" },

    { id: "c75",  cat: "cnp", name: "Kanal C (CNP)", size: "75 x 35 x 15 x 1,6",  h: 75,  b: 35, c: 15, t: 1.6, len: 6, stock: "ready" },
    { id: "c100", cat: "cnp", name: "Kanal C (CNP)", size: "100 x 50 x 20 x 2,0", h: 100, b: 50, c: 20, t: 2.0, len: 6, stock: "ready" },
    { id: "c125", cat: "cnp", name: "Kanal C (CNP)", size: "125 x 50 x 20 x 2,3", h: 125, b: 50, c: 20, t: 2.3, len: 6, stock: "ready" },
    { id: "c150", cat: "cnp", name: "Kanal C (CNP)", size: "150 x 50 x 20 x 2,3", h: 150, b: 50, c: 20, t: 2.3, len: 6, stock: "terbatas" },

    { id: "l30", cat: "siku", name: "Besi siku", size: "30 x 30 x 3 mm", kgm: 1.36, len: 6, stock: "ready" },
    { id: "l40", cat: "siku", name: "Besi siku", size: "40 x 40 x 4 mm", kgm: 2.42, len: 6, stock: "ready" },
    { id: "l50", cat: "siku", name: "Besi siku", size: "50 x 50 x 5 mm", kgm: 3.77, len: 6, stock: "ready" },
    { id: "l60", cat: "siku", name: "Besi siku", size: "60 x 60 x 6 mm", kgm: 5.42, len: 6, stock: "terbatas" },
    { id: "l70", cat: "siku", name: "Besi siku", size: "70 x 70 x 7 mm", kgm: 7.38, len: 6, stock: "inden" },

    { id: "h2020", cat: "hollow", name: "Hollow galvanis", size: "20 x 20 x 1,2 mm", a: 20, b: 20, t: 1.2, len: 6, stock: "ready" },
    { id: "h3030", cat: "hollow", name: "Hollow galvanis", size: "30 x 30 x 1,4 mm", a: 30, b: 30, t: 1.4, len: 6, stock: "ready" },
    { id: "h4040", cat: "hollow", name: "Hollow galvanis", size: "40 x 40 x 1,6 mm", a: 40, b: 40, t: 1.6, len: 6, stock: "ready" },
    { id: "h4060", cat: "hollow", name: "Hollow galvanis", size: "40 x 60 x 1,6 mm", a: 40, b: 60, t: 1.6, len: 6, stock: "terbatas" },
    { id: "h5050", cat: "hollow", name: "Hollow galvanis", size: "50 x 50 x 1,8 mm", a: 50, b: 50, t: 1.8, len: 6, stock: "ready" },

    { id: "p075", cat: "pipa", name: "Pipa hitam", size: "3/4\" (OD 26,9 x 2,3 mm)",  D: 26.9,  t: 2.3, len: 6, stock: "ready" },
    { id: "p100", cat: "pipa", name: "Pipa hitam", size: "1\" (OD 33,7 x 2,6 mm)",    D: 33.7,  t: 2.6, len: 6, stock: "ready" },
    { id: "p150", cat: "pipa", name: "Pipa hitam", size: "1 1/2\" (OD 48,3 x 2,9 mm)", D: 48.3, t: 2.9, len: 6, stock: "ready" },
    { id: "p200", cat: "pipa", name: "Pipa hitam", size: "2\" (OD 60,3 x 2,9 mm)",    D: 60.3,  t: 2.9, len: 6, stock: "terbatas" },
    { id: "p300", cat: "pipa", name: "Pipa hitam", size: "3\" (OD 88,9 x 3,2 mm)",    D: 88.9,  t: 3.2, len: 6, stock: "inden" },

    { id: "pl02", cat: "plat", name: "Plat hitam", size: "Tebal 2 mm",  t: 2,  w: 1.219, l: 2.438, stock: "ready" },
    { id: "pl03", cat: "plat", name: "Plat hitam", size: "Tebal 3 mm",  t: 3,  w: 1.219, l: 2.438, stock: "ready" },
    { id: "pl05", cat: "plat", name: "Plat hitam", size: "Tebal 5 mm",  t: 5,  w: 1.219, l: 2.438, stock: "ready" },
    { id: "pl08", cat: "plat", name: "Plat hitam", size: "Tebal 8 mm",  t: 8,  w: 1.219, l: 2.438, stock: "terbatas" },
    { id: "pl10", cat: "plat", name: "Plat hitam", size: "Tebal 10 mm", t: 10, w: 1.219, l: 2.438, stock: "inden" },

    { id: "m6",  cat: "mesh", name: "Wiremesh", size: "M6 (Ø6, jarak 150 mm)",  d: 6,  grid: 150, w: 2.1, l: 5.4, stock: "ready" },
    { id: "m8",  cat: "mesh", name: "Wiremesh", size: "M8 (Ø8, jarak 150 mm)",  d: 8,  grid: 150, w: 2.1, l: 5.4, stock: "ready" },
    { id: "m10", cat: "mesh", name: "Wiremesh", size: "M10 (Ø10, jarak 150 mm)", d: 10, grid: 150, w: 2.1, l: 5.4, stock: "terbatas" }
  ],

  // Area kirim dari gudang Bekasi (fiktif). freeFromKg: gratis ongkir mulai berat ini.
  zones: [
    { id: "z1", name: "Bekasi & Cikarang",            eta: "H+1",   freeFromKg: 1000 },
    { id: "z2", name: "Jakarta Timur & Jakarta Utara", eta: "H+1",   freeFromKg: 2000 },
    { id: "z3", name: "Jakarta lainnya, Depok",       eta: "H+1–2", freeFromKg: 3000 },
    { id: "z4", name: "Bogor, Tangerang, Karawang",   eta: "H+2",   freeFromKg: 5000 },
    { id: "z5", name: "Di luar area di atas",         eta: "Konfirmasi", freeFromKg: null }
  ],

  // Saran armada berdasarkan total berat (estimasi kapasitas angkut aman).
  trucks: [
    { maxKg: 1000, name: "Pickup" },
    { maxKg: 4000, name: "Truk engkel (CDD)" },
    { maxKg: 8000, name: "Truk Fuso" }
  ]
};
