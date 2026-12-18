# RUAS: Website Distributor Besi & Baja (Project 02)

Website demo untuk distributor besi **fiktif** (PT Ruas Logam Prima, Bekasi). Dibuat sebagai portfolio. Perusahaan, stok, dan harga adalah data contoh.

- Teknologi: HTML, CSS, JavaScript biasa. Tanpa framework, tanpa database, tanpa build step.
- Hosting target: Netlify Free (static site + Netlify Forms). Biaya operasional Rp0.
- Nama repo yang disarankan: `ruas-besi-demo` · Domain Netlify yang disarankan: `ruas-besi-demo.netlify.app`

## Fitur utama
1. **Katalog & harga contoh**: 43 ukuran dalam 8 kategori. Setiap ukuran menampilkan panjang, berat per batang/lembar, kg/m, stok, dan harga contoh. Filter kategori, pencarian ("D13", "WF 200", "40 x 40"), dan filter ready stock.
2. **Daftar penawaran (keranjang)**: pilih banyak ukuran, ubah jumlah, lihat total berat, subtotal contoh, saran armada, dan status gratis ongkir per area. Tersimpan di browser (localStorage).
3. **Kirim sekali**: lewat Netlify Form (`permintaan-penawaran`) atau WhatsApp, dalam satu pesan terformat.
4. **Kalkulator berat besi**: besi beton, hollow, pipa, siku, kanal C, plat. Rumus ditampilkan, hasil bisa masuk ke daftar penawaran.

## Struktur folder
```
index.html            Beranda
katalog.html          Katalog + filter + tombol Tambah
kalkulator.html       Kalkulator berat
penawaran.html        Daftar penawaran + formulir (Netlify Forms) + tombol WhatsApp
terima-kasih.html     Halaman setelah formulir terkirim
kontak.html           Area kirim, armada, kontak, FAQ
kebijakan-privasi.html, 404.html
assets/js/data.js     SEMUA DATA: kontak, nomor WA, kategori, produk, harga/kg, area kirim, armada
assets/js/main.js     Rumus berat, format angka, keranjang, pesan WhatsApp, ikon profil
assets/js/*.js        Script per halaman
assets/css/style.css  Seluruh tampilan (design system di bagian :root)
tools/build_pages.py  Membuat ulang semua .html (menu, footer, teks halaman)
```

## Cara membuka di komputer
Klik dua kali `index.html`. Semua fitur jalan, kecuali kirim formulir (butuh Netlify). Tanpa Netlify formulir menampilkan pesan gagal dan mengarahkan ke tombol WhatsApp. Itu disengaja.

## Maintenance sederhana
| Kebutuhan | File |
|---|---|
| Ubah harga | `data.js` → `pricePerKg` (harga per batang dihitung otomatis) |
| Tambah/hapus ukuran | `data.js` → `products` (salin satu baris, ubah `id`) |
| Ubah stok | `data.js` → `stock`: `ready`, `terbatas`, `inden` |
| Ubah area kirim / gratis ongkir | `data.js` → `zones` |
| Ubah nomor WA, email, alamat | `data.js` → `config` |
| Ubah menu, footer, teks halaman | `tools/build_pages.py`, lalu `python tools/build_pages.py .` |
| Lihat permintaan masuk | Netlify → Site → Forms → `permintaan-penawaran` |

Setelah mengubah CSS/JS, naikkan `ASSET_VERSION` di `tools/build_pages.py` lalu jalankan ulang.

## Wajib diganti sebelum dipakai klien sungguhan
1. `data.js` → `whatsappNumber`, telepon, email, alamat, nama perusahaan.
2. `data.js` → produk, harga per kg, stok, area kirim.
3. Domain `ruas-besi-demo.netlify.app` di `tools/build_pages.py`, `robots.txt`, `sitemap.xml`.
4. Hapus baris "Website demo portfolio" (`demo-bar`) di `build_pages.py`.

## Deploy ke Netlify
1. Upload folder ini ke repository GitHub `ruas-besi-demo`.
2. Netlify → Add new project → Import from GitHub → pilih repo. Build command kosong, publish directory `.`.
3. Setelah live: Site configuration → Forms → aktifkan form detection, lalu deploy ulang sekali.
