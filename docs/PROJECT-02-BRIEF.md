# Project 02 Brief — RUAS, website distributor besi & baja (concept)

Dibuat 18 Des 2026. Menggantikan rencana outreach niche alat berat (menghindari konflik kepentingan dengan pekerjaan utama).

## 1. Masalah bisnis
Permintaan harga besi masuk lewat WhatsApp tanpa format: ukuran, tebal, jumlah, dan lokasi kirim sering tidak lengkap. Admin bolak-balik bertanya, penawaran jadi lambat, dan calon pembeli pindah ke toko lain. Banyak situs distributor hanya menulis "Hubungi kami" di setiap produk (lihat contoh di 05_LEAD_TRACKER.csv).

## 2. Target
Distributor dan toko besi/baja, toko bahan bangunan skala menengah, supplier konstruksi (Jabodetabek dulu). Pembelinya: kontraktor kecil-menengah, mandor, bagian purchasing proyek, pemilik rumah yang membangun.

## 3. Solusi (MVP yang sudah dibangun)
- Katalog per ukuran dengan berat teoritis, stok, dan harga contoh.
- Daftar penawaran multi-item → 1 pesan WhatsApp terformat atau Netlify Form.
- Kalkulator berat 6 profil, rumus terbuka.
- Area kirim + batas gratis ongkir + saran armada otomatis.
- USP untuk pitch: "Admin menerima daftar lengkap dalam satu pesan."

## 4. User flow
Beranda → Katalog (filter/cari) → isi jumlah → Tambah → Daftar penawaran (cek total berat, area kirim) → isi data → Kirim (form) atau WhatsApp → Terima kasih.

## 5. Stack & biaya
HTML/CSS/JS statis, GitHub, Netlify Free + Forms (100 kiriman/bulan). Biaya operasional Rp0. Klien sungguhan: domain ±Rp200–300 rb/tahun (estimasi, cek harga registrar).

## 6. Harga jual (dari backlog E, estimasi)
Rp6,5–8,5 jt implementasi. Maintenance Rp500–750 rb/bulan (update harga & stok). Lihat 06_SERVICE_PRICING.md.

## 7. Testing yang sudah dilakukan (18 Des 2026, Playwright, lokal)
- Desktop 1366 px dan mobile 390 px: semua halaman tampil, tanpa error JavaScript.
- Tambah 2 item dari katalog + 1 dari kalkulator → total 3,87 ton, subtotal dan saran armada benar, gratis ongkir zona Bekasi terdeteksi.
- Validasi formulir: 4 isian wajib ditandai saat kosong.
- Kirim formulir lokal gagal (tidak ada Netlify) → pesan gagal + arahan WhatsApp, daftar tetap tersimpan.
- Pesan WhatsApp terformat dicek isinya.
- Belum diuji: pengiriman Netlify Forms live (setelah deploy).

## 8. Next
1. Rifyan membuat repo GitHub `ruas-besi-demo` (privat) dan install Claude GitHub App ke repo itu.
2. Push, deploy Netlify, aktifkan form detection, uji kirim form live.
3. Case study + screenshot, tambahkan ke website portfolio sebagai project utama.
