#!/usr/bin/env python3
"""Membuat ulang semua file .html (header, footer, isi halaman) dari satu tempat.
Data produk, harga, dan area kirim TIDAK di sini, tetapi di assets/js/data.js.
Cara pakai (dari folder project):  python tools/build_pages.py .
"""
import sys, pathlib

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
ASSET_VERSION = "3"  # naikkan setelah mengubah file di assets/ agar browser memuat versi baru
SITE = "https://ruas-besi-demo.netlify.app"  # ganti bila memakai domain sendiri

NAV = [
    ("index.html", "Beranda"),
    ("katalog.html", "Katalog & Harga"),
    ("kalkulator.html", "Kalkulator Berat"),
    ("kontak.html", "Area Kirim & Kontak"),
]

WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg>'
LIST_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="4" width="14" height="17" rx="1"/><path d="M9 4V2.5h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/></svg>'


def page(file, title, desc, body, scripts=(), active=None, robots="index,follow"):
    base = '<base href="/">\n' if file == "404.html" else ""
    nav = "\n".join(
        f'        <li><a href="{h}"{" aria-current=\"page\"" if h == active else ""}>{t}</a></li>' for h, t in NAV
    )
    js = "\n".join(f'<script src="assets/js/{s}?v={ASSET_VERSION}" defer></script>' for s in ("data.js", "main.js", *scripts))
    canonical = f"{SITE}/{'' if file == 'index.html' else file.replace('.html', '')}"
    cart_current = ' aria-current="page"' if active == "penawaran.html" else ""
    html = f'''<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
{base}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="RUAS Besi &amp; Baja">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE}/assets/img/og-image.png">
<meta name="theme-color" content="#18213a">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=DM+Sans:opsz,wght@9..40,400..700&display=swap">
<link rel="stylesheet" href="assets/css/style.css?v={ASSET_VERSION}">
{js}
</head>
<body>
<a class="skip-link" href="#main">Langsung ke konten</a>
<div class="demo-bar"><div class="wrap"><strong>Website demo portfolio.</strong> Perusahaan, stok, dan harga adalah data fiktif.</div></div>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="index.html" aria-label="RUAS Besi dan Baja, ke beranda">
      <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64" fill="currentColor"><path d="M14 14 H50 V21 H36 V43 H50 V50 H14 V43 H28 V21 H14 Z"/></svg></span>
      <span class="brand-text"><span class="brand-name">RUAS</span><span class="brand-sub">Besi &amp; Baja &middot; Bekasi</span></span>
    </a>
    <nav class="site-nav" id="site-nav" aria-label="Navigasi utama">
      <ul class="nav-list">
{nav}
      </ul>
    </nav>
    <a class="cart-link" href="penawaran.html"{cart_current}>
      {LIST_ICON}<span class="cart-label">Daftar<span class="cart-label-long"> Penawaran</span></span><span class="cart-count" data-cart-count hidden>0</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Buka menu">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-brand">RUAS <span>Besi &amp; Baja</span></p>
      <p><span data-config="companyName">PT Ruas Logam Prima (fiktif)</span></p>
      <p>Gudang: <span data-config="warehouseAddress"></span></p>
      <p>Jam operasional: <span data-config="officeHours"></span></p>
    </div>
    <nav aria-label="Navigasi footer">
      <ul class="footer-links">
        <li><a href="katalog.html">Katalog &amp; harga</a></li>
        <li><a href="kalkulator.html">Kalkulator berat besi</a></li>
        <li><a href="penawaran.html">Daftar penawaran</a></li>
        <li><a href="kontak.html">Area kirim &amp; FAQ</a></li>
        <li><a href="kebijakan-privasi.html">Kebijakan privasi</a></li>
      </ul>
    </nav>
    <div>
      <p>Telepon / WA: <span data-config="phoneDisplay"></span></p>
      <p>Email: <span data-config="email"></span></p>
      <p><a class="link-wa" href="#" data-wa="general" target="_blank" rel="noopener">{WA}Chat sales via WhatsApp</a></p>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>&copy; <span data-year>2026</span> RUAS. Website demo portfolio, seluruh data fiktif.</span>
    <span>Harga contoh belum termasuk PPN 11% dan ongkos kirim.</span>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
</body>
</html>
'''
    (OUT / file).write_text(html, encoding="utf-8")


# ------------------------------------------------------------------ BERANDA
home = '''
<section class="hero">
  <picture class="hero-bg" aria-hidden="true"><source media="(max-width: 720px)" srcset="assets/img/hero-besi-960.jpg"><img src="assets/img/hero-besi-1920.jpg" alt="" width="1920" height="1080" fetchpriority="high"></picture>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <h1>Harga besi untuk satu proyek, <em>dalam satu pesan.</em></h1>
      <p class="lead">Distributor besi beton, WF, hollow, pipa, dan plat di Bekasi. Cari ukuran, isi jumlah batang, lalu kirim seluruh daftarnya sekaligus. Berat dan harga contoh langsung terhitung.</p>
      <form class="hero-search" action="katalog.html" method="get" role="search">
        <label class="visually-hidden" for="hero-q">Cari ukuran besi</label>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input id="hero-q" name="q" type="search" placeholder="Contoh: D13, hollow 40x40" autocomplete="off">
        <button class="btn btn-primary" type="submit">Cari</button>
      </form>
      <p class="hero-quick">Sering dicari: <a href="katalog.html?q=D13">Ulir D13</a> <a href="katalog.html?q=40x40">Hollow 40 x 40</a> <a href="katalog.html?q=M8">Wiremesh M8</a> <a href="katalog.html?q=CNP 75">CNP 75</a></p>
    </div>
    <figure class="chat-preview" aria-labelledby="chat-cap">
      <div class="chat-top"><span class="chat-avatar" aria-hidden="true">R</span><span><strong>Sales RUAS</strong><small>Contoh pesan yang diterima admin</small></span></div>
      <div class="chat-body">
        <p class="bubble" id="sample-message">Halo RUAS, saya minta penawaran harga:<br><br>1. Besi beton ulir D13 mm (12 m), 120 batang ≈ 1,50 ton<br>2. Besi beton polos Ø8 mm (12 m), 200 batang ≈ 948 kg<br>3. Wiremesh M8, 30 lembar ≈ 1,79 ton<br><br><strong>Total berat estimasi: 4,24 ton</strong><br>Area kirim: Bekasi &amp; Cikarang<br>Dibutuhkan: 23 Des 2026<span class="bubble-time">09.12</span></p>
      </div>
      <figcaption id="chat-cap">Ukuran, jumlah, berat, dan lokasi kirim lengkap. Admin tidak perlu bertanya ulang.</figcaption>
    </figure>
  </div>
</section>

<section class="perks" aria-label="Keunggulan">
  <div class="wrap">
    <ul class="perk-list">
      <li><span class="perk-icon" data-icon="timbangan"></span><div><h3>Berat tertulis per batang</h3><p>Bisa Anda cocokkan dengan timbangan saat barang tiba.</p></div></li>
      <li><span class="perk-icon" data-icon="label"></span><div><h3>Harga contoh tercantum</h3><p>Perkiraan biaya terlihat sebelum chat dengan sales.</p></div></li>
      <li><span class="perk-icon" data-icon="potong"></span><div><h3>Eceran &amp; potong ukuran</h3><p>Mulai 1 batang. Potong sesuai kebutuhan proyek.</p></div></li>
      <li><span class="perk-icon" data-icon="truk"></span><div><h3>Kirim H+1 area Bekasi</h3><p>Gratis ongkir mulai 1 ton untuk Bekasi &amp; Cikarang.</p></div></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div>
        <h2>Mau bangun apa?</h2>
        <p class="section-sub">Pilih jenis pekerjaan, katalog langsung menampilkan ukuran yang biasa dipakai.</p>
      </div>
    </div>
    <ul class="use-list" id="use-list"></ul>
  </div>
</section>

<section class="section section-soft">
  <div class="wrap">
    <div class="section-head">
      <h2>Atau telusuri per jenis besi</h2>
      <a class="text-link" href="katalog.html">Semua 43 ukuran</a>
    </div>
    <ul class="cat-index" id="cat-index"></ul>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div>
      <h2>Berat dihitung terbuka, bisa Anda cek saat barang tiba</h2>
      <p>Besi dengan ukuran sama bisa berbeda beratnya di lapangan. Karena itu setiap ukuran di katalog menampilkan berat teoritis, dan kalkulator menunjukkan rumusnya. Timbang beberapa batang saat barang datang, lalu bandingkan.</p>
      <a class="btn btn-secondary" href="kalkulator.html">Buka kalkulator berat</a>
    </div>
    <div class="formula-box">
      <p class="formula-label">Besi beton, berat per meter</p>
      <p class="formula">&pi;/4 &times; d&sup2; &times; 0,00785</p>
      <table class="mini-table">
        <thead><tr><th scope="col">Ukuran</th><th scope="col" class="num">kg/m</th><th scope="col" class="num">kg per batang 12 m</th></tr></thead>
        <tbody id="rebar-mini"></tbody>
      </table>
    </div>
  </div>
</section>

<section class="section section-soft">
  <div class="wrap">
    <h2>Dari daftar sampai barang tiba</h2>
    <ol class="flow">
      <li><strong>Susun daftar</strong><span>Dari katalog atau kalkulator. Tersimpan di browser Anda.</span></li>
      <li><strong>Kirim sekali</strong><span>Lewat formulir atau WhatsApp, lengkap dengan total berat.</span></li>
      <li><strong>Terima penawaran resmi</strong><span>Harga final, PPN, dan ongkos kirim. Berlaku 3 hari.</span></li>
      <li><strong>Barang dikirim</strong><span>H+1 untuk Bekasi dan Jakarta Timur setelah pembayaran.</span></li>
    </ol>
  </div>
</section>

<section class="section cta-band">
  <div class="wrap cta-inner">
    <div>
      <h2>Sudah ada daftar dari kontraktor atau RAB?</h2>
      <p>Kirim fotonya lewat WhatsApp. Sales membantu mencocokkan ukuran dengan stok.</p>
    </div>
    <a class="btn btn-wa" href="#" data-wa="general" target="_blank" rel="noopener">''' + WA + '''Kirim via WhatsApp</a>
  </div>
</section>
'''
page("index.html", "RUAS Besi & Baja | Katalog besi beton, WF, hollow, plat, Bekasi",
     "Katalog besi konstruksi dengan berat dan harga contoh per batang. Kirim daftar kebutuhan besi sekaligus dan terima satu penawaran lengkap. Website demo portfolio.",
     home, scripts=("home.js",), active="index.html")

# ------------------------------------------------------------------ KATALOG
katalog = '''
<section class="page-head">
  <div class="wrap">
    <h1>Katalog &amp; harga contoh</h1>
    <p class="lead">Harga contoh per <span data-config="priceDate">18 Desember 2026</span>, per batang atau lembar, belum termasuk PPN dan ongkos kirim. Harga final ada di penawaran resmi.</p>
  </div>
</section>
<section class="section section-tight">
  <div class="wrap">
    <form class="filters" id="filters" role="search" aria-label="Saring katalog">
      <div class="field field-search">
        <label for="f-q">Cari ukuran atau nama</label>
        <input id="f-q" type="search" placeholder="Contoh: D13, WF 200, 40 x 40" autocomplete="off">
      </div>
      <div class="field">
        <label for="f-stock">Ketersediaan</label>
        <select id="f-stock">
          <option value="">Semua</option>
          <option value="ready">Ready stock saja</option>
        </select>
      </div>
      <fieldset class="chips" id="f-cat">
        <legend>Kategori</legend>
      </fieldset>
    </form>
    <p class="use-note" id="use-note" hidden></p>
    <p class="result-count" id="result-count" aria-live="polite"></p>
    <div id="catalog"></div>
    <p class="empty" id="empty" hidden>Tidak ada ukuran yang cocok. Coba kata kunci lain, atau <a href="#" data-wa="general" target="_blank" rel="noopener">tanya sales lewat WhatsApp</a>.</p>
  </div>
</section>
<div class="cart-bar" id="cart-bar" hidden>
  <div class="wrap cart-bar-inner">
    <span id="cart-bar-text"></span>
    <a class="btn btn-primary btn-sm" href="penawaran.html">Lihat daftar penawaran</a>
  </div>
</div>
'''
page("katalog.html", "Katalog & Harga Besi | RUAS Besi & Baja",
     "Besi beton polos dan ulir, profil WF, UNP, CNP, siku, hollow, pipa, plat, dan wiremesh. Lengkap dengan panjang, berat per batang, stok, dan harga contoh.",
     katalog, scripts=("katalog.js",), active="katalog.html")

# ------------------------------------------------------------------ KALKULATOR
kalkulator = '''
<section class="page-head">
  <div class="wrap">
    <h1>Kalkulator berat besi</h1>
    <p class="lead">Hitung berat teoritis dari ukuran. Berguna untuk memperkirakan tonase, memilih armada, dan mengecek berat saat barang tiba.</p>
  </div>
</section>
<section class="section section-tight">
  <div class="wrap calc-grid">
    <form class="calc-form" id="calc-form" novalidate>
      <fieldset class="profile-pick">
        <legend>Jenis profil</legend>
        <div class="profile-options" id="profile-options"></div>
      </fieldset>
      <div class="calc-fields" id="calc-fields"></div>
      <div class="field-row">
        <div class="field">
          <label for="c-len" id="c-len-label">Panjang per batang (m)</label>
          <input id="c-len" name="len" type="number" inputmode="decimal" min="0.1" max="24" step="0.1" value="12">
        </div>
        <div class="field">
          <label for="c-qty">Jumlah</label>
          <input id="c-qty" name="qty" type="number" inputmode="numeric" min="1" max="99999" step="1" value="10">
        </div>
      </div>
    </form>
    <aside class="calc-result" aria-labelledby="res-title">
      <h2 id="res-title" class="result-title">Hasil</h2>
      <div class="result-figure"><span id="r-total">-</span><span class="result-unit">total berat</span></div>
      <dl class="result-list">
        <div><dt>Berat per meter</dt><dd id="r-kgm">-</dd></div>
        <div><dt id="r-each-label">Berat per batang</dt><dd id="r-each">-</dd></div>
        <div><dt>Saran armada</dt><dd id="r-truck">-</dd></div>
      </dl>
      <p class="formula" id="r-formula"></p>
      <p class="field-error" id="calc-error" role="alert" hidden></p>
      <button class="btn btn-primary btn-block" type="button" id="calc-add">Tambahkan ke daftar penawaran</button>
      <p class="hint">Berat teoritis memakai berat jenis baja 7,85 g/cm&sup3;. Siku dan WF dari pabrik sedikit lebih berat karena ada radius di sudut profil. Berat pabrikannya ada di tabel katalog.</p>
    </aside>
  </div>
</section>
'''
page("kalkulator.html", "Kalkulator Berat Besi Beton, Hollow, Pipa, Plat | RUAS",
     "Hitung berat besi beton, hollow, pipa, siku, CNP, dan plat dari ukuran. Rumus ditampilkan terbuka dan hasil bisa langsung ditambahkan ke daftar penawaran.",
     kalkulator, scripts=("kalkulator.js",), active="kalkulator.html")

# ------------------------------------------------------------------ PENAWARAN
penawaran = '''
<section class="page-head">
  <div class="wrap">
    <h1>Daftar penawaran</h1>
    <p class="lead">Periksa jumlah, lalu kirim. Sales membalas dengan penawaran resmi, termasuk ongkos kirim dan PPN, di jam operasional.</p>
  </div>
</section>
<section class="section section-tight">
  <div class="wrap quote-grid">
    <div class="quote-list">
      <div id="quote-lines"></div>
      <div class="quote-empty" id="quote-empty" hidden>
        <p><strong>Daftar masih kosong.</strong> Tambahkan ukuran dari katalog atau dari kalkulator berat.</p>
        <div class="actions"><a class="btn btn-primary" href="katalog.html">Buka katalog</a><a class="btn btn-ghost" href="kalkulator.html">Kalkulator berat</a></div>
      </div>
      <dl class="quote-totals" id="quote-totals" hidden>
        <div><dt>Total berat estimasi</dt><dd id="t-kg">-</dd></div>
        <div><dt>Subtotal harga contoh</dt><dd id="t-price">-</dd></div>
        <div><dt>Saran armada</dt><dd id="t-truck">-</dd></div>
        <div><dt>Ongkos kirim</dt><dd id="t-ship">Pilih area kirim</dd></div>
      </dl>
      <button type="button" class="text-button" id="quote-clear" hidden>Kosongkan daftar</button>
    </div>

    <form class="quote-form" id="quote-form" name="permintaan-penawaran" method="POST" action="terima-kasih.html" data-netlify="true" netlify-honeypot="website" novalidate>
      <h2>Data pengiriman</h2>
      <input type="hidden" name="form-name" value="permintaan-penawaran">
      <input type="hidden" name="daftar_barang" id="q-items">
      <input type="hidden" name="total_berat" id="q-kg">
      <p class="visually-hidden"><label>Jangan diisi: <input name="website" tabindex="-1" autocomplete="off"></label></p>
      <div class="field">
        <label for="q-nama">Nama</label>
        <input id="q-nama" name="nama" type="text" autocomplete="name" required>
        <p class="field-error">Isi nama minimal 3 huruf.</p>
      </div>
      <div class="field">
        <label for="q-perusahaan">Perusahaan atau nama proyek <span class="opt">(opsional)</span></label>
        <input id="q-perusahaan" name="perusahaan" type="text" autocomplete="organization">
      </div>
      <div class="field">
        <label for="q-wa">Nomor WhatsApp</label>
        <input id="q-wa" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xx xxxx xxxx" required>
        <p class="field-error">Isi nomor WhatsApp 10–14 angka.</p>
      </div>
      <div class="field">
        <label for="q-zona">Area kirim</label>
        <select id="q-zona" name="area_kirim" required><option value="">Pilih area</option></select>
        <p class="field-error">Pilih area kirim.</p>
      </div>
      <div class="field">
        <label for="q-alamat">Alamat atau patokan lokasi kirim</label>
        <textarea id="q-alamat" name="alamat" rows="2" required></textarea>
        <p class="field-error">Isi alamat atau patokan lokasi.</p>
      </div>
      <div class="field">
        <label for="q-tanggal">Dibutuhkan tanggal</label>
        <input id="q-tanggal" name="tanggal_butuh" type="date" required>
        <p class="field-error">Pilih tanggal mulai besok.</p>
      </div>
      <div class="field">
        <label for="q-catatan">Catatan <span class="opt">(opsional)</span></label>
        <textarea id="q-catatan" name="catatan" rows="2" placeholder="Contoh: perlu potong 6 m, butuh faktur pajak"></textarea>
      </div>
      <p class="form-status" id="form-status" role="status" aria-live="polite"></p>
      <button class="btn btn-primary btn-block" type="submit" id="q-submit">Kirim permintaan penawaran</button>
      <a class="btn btn-wa btn-block" href="#" id="q-wa-btn" target="_blank" rel="noopener">''' + WA + '''Kirim lewat WhatsApp</a>
      <p class="hint">Data hanya dipakai untuk membalas permintaan ini. Lihat <a href="kebijakan-privasi.html">kebijakan privasi</a>.</p>
    </form>
  </div>
</section>
'''
page("penawaran.html", "Daftar Penawaran | RUAS Besi & Baja",
     "Kirim daftar kebutuhan besi sekaligus, lengkap dengan total berat estimasi dan area kirim.",
     penawaran, scripts=("penawaran.js",), active="penawaran.html", robots="noindex,follow")

# ------------------------------------------------------------------ TERIMA KASIH
thanks = '''
<section class="page-head page-head-plain">
  <div class="wrap narrow">
    <h1>Permintaan terkirim</h1>
    <p class="lead">Terima kasih. Sales akan membalas lewat WhatsApp pada jam operasional (<span data-config="officeHours">Senin–Sabtu, 08.00–16.00 WIB</span>).</p>
    <p>Butuh cepat? Lanjutkan percakapan langsung di WhatsApp.</p>
    <div class="actions"><a class="btn btn-wa" href="#" data-wa="general" target="_blank" rel="noopener">''' + WA + '''Chat sales</a><a class="btn btn-ghost" href="katalog.html">Kembali ke katalog</a></div>
  </div>
</section>
'''
page("terima-kasih.html", "Permintaan terkirim | RUAS Besi & Baja", "Permintaan penawaran Anda sudah kami terima.", thanks, robots="noindex,follow")

# ------------------------------------------------------------------ KONTAK
kontak = '''
<section class="page-head">
  <div class="wrap">
    <h1>Area kirim &amp; kontak</h1>
    <p class="lead">Dikirim dari gudang Bekasi. Ongkos kirim gratis bila total berat mencapai batas di tabel, selain itu dihitung di penawaran.</p>
  </div>
</section>
<section class="section section-tight">
  <div class="wrap split split-top">
    <div>
      <h2>Area kirim</h2>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th scope="col">Area</th><th scope="col">Estimasi tiba</th><th scope="col" class="num">Gratis ongkir mulai</th></tr></thead>
          <tbody id="zone-rows"></tbody>
        </table>
      </div>
      <h3 class="sub">Armada</h3>
      <ul class="plain-list" id="truck-list"></ul>
      <p class="hint">Estimasi tiba dihitung dari penawaran disetujui dan pembayaran diterima sebelum pukul 12.00.</p>
    </div>
    <div>
      <h2>Kontak</h2>
      <dl class="contact-list">
        <div><dt>WhatsApp sales</dt><dd><a href="#" data-wa="general" target="_blank" rel="noopener" data-config="phoneDisplay">+62</a></dd></div>
        <div><dt>Email</dt><dd data-config="email"></dd></div>
        <div><dt>Gudang</dt><dd data-config="warehouseAddress"></dd></div>
        <div><dt>Jam operasional</dt><dd data-config="officeHours"></dd></div>
      </dl>
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap narrow">
    <h2>Pertanyaan yang sering diajukan</h2>
    <div class="faq">
      <details><summary>Apakah harga di website sudah final?</summary><p>Belum. Harga di katalog adalah harga contoh per tanggal yang tertulis, belum termasuk PPN 11% dan ongkos kirim. Harga besi berubah mengikuti pabrik, jadi harga final ada di penawaran resmi yang berlaku 3 hari.</p></details>
      <details><summary>Apakah berat besi sesuai standar?</summary><p>Katalog menampilkan berat teoritis per batang. Bila Anda ingin memastikan, timbang beberapa batang saat barang tiba dan bandingkan dengan angka di katalog atau kalkulator.</p></details>
      <details><summary>Bisa beli eceran atau potong ukuran?</summary><p>Bisa. Pembelian minimal 1 batang. Potong ukuran dikenakan biaya potong, tulis kebutuhan Anda di kolom catatan.</p></details>
      <details><summary>Bagaimana cara bayar?</summary><p>Transfer bank setelah penawaran disetujui. Untuk pelanggan proyek dengan PO, termin pembayaran bisa dibicarakan dengan sales.</p></details>
      <details><summary>Bisa minta faktur pajak?</summary><p>Bisa. Sertakan NPWP perusahaan saat konfirmasi pesanan.</p></details>
    </div>
  </div>
</section>
'''
page("kontak.html", "Area Kirim, Ongkir & Kontak | RUAS Besi & Baja",
     "Area pengiriman besi dari gudang Bekasi ke Jabodetabek dan Karawang, batas gratis ongkir, armada, kontak sales, dan FAQ.",
     kontak, scripts=("kontak.js",), active="kontak.html")

# ------------------------------------------------------------------ PRIVASI
privasi = '''
<section class="page-head page-head-plain">
  <div class="wrap narrow prose">
    <h1>Kebijakan privasi</h1>
    <p>Halaman ini berlaku untuk website demo RUAS. Karena ini website demo portfolio, data yang Anda kirim hanya diterima oleh pembuat demo dan tidak diteruskan ke pihak lain.</p>
    <h2>Data yang dikumpulkan</h2>
    <p>Saat mengirim formulir penawaran: nama, nama perusahaan atau proyek, nomor WhatsApp, area dan alamat kirim, tanggal kebutuhan, catatan, dan daftar barang.</p>
    <h2>Penggunaan</h2>
    <p>Data hanya dipakai untuk membalas permintaan penawaran. Data tidak dijual dan tidak dipakai untuk iklan.</p>
    <h2>Penyimpanan</h2>
    <p>Formulir disimpan di layanan Netlify Forms. Daftar penawaran Anda sebelum dikirim hanya tersimpan di browser Anda sendiri (localStorage) dan bisa dihapus dengan tombol "Kosongkan daftar".</p>
    <h2>Menghapus data</h2>
    <p>Hubungi kami lewat WhatsApp atau email di halaman kontak untuk meminta penghapusan data.</p>
  </div>
</section>
'''
page("kebijakan-privasi.html", "Kebijakan Privasi | RUAS Besi & Baja", "Kebijakan privasi website demo RUAS.", privasi)

# ------------------------------------------------------------------ 404
nf = '''
<section class="page-head page-head-plain">
  <div class="wrap narrow">
    <p class="eyebrow">Kode 404</p>
    <h1>Halaman tidak ditemukan</h1>
    <p class="lead">Mungkin tautannya salah ketik atau halamannya sudah dipindah.</p>
    <div class="actions"><a class="btn btn-primary" href="katalog.html">Buka katalog</a><a class="btn btn-ghost" href="index.html">Ke beranda</a></div>
  </div>
</section>
'''
page("404.html", "Halaman tidak ditemukan | RUAS", "Halaman tidak ditemukan.", nf, robots="noindex")
print("OK: halaman dibuat di", OUT.resolve())
