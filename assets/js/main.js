/* Fungsi bersama: hitung berat, format angka, daftar penawaran (localStorage), WhatsApp, ikon penampang. */
(function () {
  "use strict";
  var R = window.RUAS;
  var STEEL = 0.00785; // kg per mm2 per meter (berat jenis 7,85)

  // ---------- Format ----------
  R.rupiah = function (n) { return "Rp" + Math.round(n).toLocaleString("id-ID"); };
  R.num = function (n, dec) {
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
  };
  R.kg = function (n) { return n >= 1000 ? R.num(n / 1000, 2) + " ton" : R.num(n, n < 100 ? 1 : 0) + " kg"; };
  R.escape = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  R.catById = function (id) { return R.categories.filter(function (c) { return c.id === id; })[0]; };
  R.productById = function (id) { return R.products.filter(function (p) { return p.id === id; })[0]; };
  R.zoneById = function (id) { return R.zones.filter(function (z) { return z.id === id; })[0]; };

  // ---------- Rumus berat (juga dipakai kalkulator) ----------
  R.formula = {
    round: function (d) { return Math.PI / 4 * d * d * STEEL; },                    // kg/m
    hollow: function (a, b, t) { return 2 * t * (a + b - 2 * t) * STEEL; },          // kg/m
    pipe: function (D, t) { return Math.PI * t * (D - t) * STEEL; },                 // kg/m
    angle: function (a, t) { return t * (2 * a - t) * STEEL; },                      // kg/m (tanpa radius sudut)
    cnp: function (h, b, c, t) { return t * (h + 2 * b + 2 * c - 4 * t) * STEEL; },  // kg/m
    plate: function (wM, lM, t) { return wM * lM * t * R.config.steelDensity; },     // kg per lembar
    mesh: function (d, grid, wM, lM) { return 2 * R.formula.round(d) / (grid / 1000) * wM * lM; } // kg per lembar
  };

  // Berat per batang / lembar sebuah produk katalog
  R.weightOf = function (p) {
    if (p.kgPcs) return p.kgPcs;
    if (p.cat === "plat") return R.formula.plate(p.w, p.l, p.t);
    if (p.cat === "mesh") return R.formula.mesh(p.d, p.grid, p.w, p.l);
    var kgm = p.kgm;
    if (!kgm && p.cat === "beton") kgm = R.formula.round(p.d);
    if (!kgm && p.cat === "hollow") kgm = R.formula.hollow(p.a, p.b, p.t);
    if (!kgm && p.cat === "pipa") kgm = R.formula.pipe(p.D, p.t);
    if (!kgm && p.cat === "cnp") kgm = R.formula.cnp(p.h, p.b, p.c, p.t);
    return kgm * p.len;
  };
  R.kgPerM = function (p) { return p.len ? R.weightOf(p) / p.len : null; };
  // Harga contoh per batang, dibulatkan ke Rp500 terdekat
  R.priceOf = function (p) { return Math.round(R.weightOf(p) * R.pricePerKg[p.cat] / 500) * 500; };
  R.unitWord = function (p) { return (p.cat === "plat" || p.cat === "mesh") ? "lembar" : "batang"; };
  R.lengthText = function (p) { return p.len ? p.len + " m" : R.num(p.w, 2) + " x " + R.num(p.l, 2) + " m"; };
  R.stockText = { ready: "Ready stock", terbatas: "Stok terbatas", inden: "Inden 3–5 hari" };

  // ---------- Daftar penawaran (keranjang) ----------
  var KEY = "ruas-quote-v1";
  R.cart = {
    read: function () {
      try { var a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; }
      catch (e) { return []; }
    },
    write: function (items) {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* mode privat */ }
      R.cart.updateBadge();
      document.dispatchEvent(new CustomEvent("ruas:cart"));
    },
    // Baris lengkap (produk katalog dihitung ulang dari data terbaru)
    lines: function () {
      return R.cart.read().map(function (it) {
        if (it.custom) {
          return { key: it.key, custom: true, name: it.name, size: it.size, unit: it.unit || "batang",
            qty: it.qty, kgEach: it.kgEach, priceEach: null };
        }
        var p = R.productById(it.id);
        if (!p) return null;
        return { key: it.key, id: p.id, name: p.name, size: p.size, unit: R.unitWord(p), qty: it.qty,
          kgEach: R.weightOf(p), priceEach: R.priceOf(p), len: R.lengthText(p) };
      }).filter(Boolean);
    },
    add: function (id, qty) {
      var items = R.cart.read();
      var hit = items.filter(function (i) { return i.id === id && !i.custom; })[0];
      if (hit) hit.qty = Math.min(9999, hit.qty + qty);
      else items.push({ key: id, id: id, qty: qty });
      R.cart.write(items);
    },
    addCustom: function (line) {
      var items = R.cart.read();
      line.key = "c" + Date.now().toString(36);
      line.custom = true;
      items.push(line);
      R.cart.write(items);
    },
    setQty: function (key, qty) {
      var items = R.cart.read();
      items.forEach(function (i) { if (i.key === key) i.qty = qty; });
      R.cart.write(items);
    },
    remove: function (key) { R.cart.write(R.cart.read().filter(function (i) { return i.key !== key; })); },
    clear: function () { R.cart.write([]); },
    count: function () { return R.cart.read().length; },
    updateBadge: function () {
      var n = R.cart.count();
      document.querySelectorAll("[data-cart-count]").forEach(function (el) {
        el.textContent = n;
        el.hidden = n === 0;
      });
    }
  };

  // Pesan WhatsApp terformat untuk admin
  R.quoteMessage = function (lines, info) {
    info = info || {};
    var totalKg = 0;
    var rows = lines.map(function (l, i) {
      totalKg += l.kgEach * l.qty;
      return (i + 1) + ". " + l.name + " " + l.size + (l.len ? " (" + l.len + ")" : "") +
        " — " + l.qty + " " + l.unit + " ≈ " + R.kg(l.kgEach * l.qty) + (l.custom ? " [dari kalkulator]" : "");
    });
    var msg = "Halo " + R.config.brand + ", saya minta penawaran harga:\n\n" + rows.join("\n") +
      "\n\nTotal berat estimasi: " + R.kg(totalKg) + "\n";
    if (info.nama) msg += "\nNama: " + info.nama;
    if (info.perusahaan) msg += "\nPerusahaan/proyek: " + info.perusahaan;
    if (info.zona) msg += "\nArea kirim: " + info.zona;
    if (info.alamat) msg += "\nAlamat kirim: " + info.alamat;
    if (info.tanggal) msg += "\nDibutuhkan tanggal: " + info.tanggal;
    if (info.catatan) msg += "\nCatatan: " + info.catatan;
    if (!info.nama) msg += "\nLokasi kirim: \nDibutuhkan tanggal: ";
    return msg + "\n\nTerima kasih.";
  };
  R.waLink = function (message) {
    return "https://wa.me/" + R.config.whatsappNumber + "?text=" + encodeURIComponent(message);
  };
  R.waGeneral = "Halo " + R.config.brand + ", saya ingin menanyakan stok dan harga besi.\n\nBarang: \nJumlah: \nLokasi kirim: \n\nTerima kasih.";

  // ---------- Ikon penampang profil (SVG buatan sendiri) ----------
  var shapes = {
    round: '<circle cx="32" cy="32" r="20"/>',
    tube: '<circle cx="32" cy="32" r="21"/><circle cx="32" cy="32" r="15" class="cut"/>',
    box: '<rect x="11" y="11" width="42" height="42"/><rect x="17" y="17" width="30" height="30" class="cut"/>',
    angle: '<path d="M14 10 H22 V46 H54 V54 H14 Z"/>',
    channel: '<path d="M16 10 H48 V17 H23 V47 H48 V54 H16 Z"/>',
    ibeam: '<path d="M12 10 H52 V17 H35.5 V47 H52 V54 H12 V47 H28.5 V17 H12 Z"/>',
    plate: '<path d="M8 38 L40 26 L56 30 L24 42 Z"/><path d="M8 38 V42 L24 46 V42 Z" class="side"/><path d="M24 42 L56 30 V34 L24 46 Z" class="side"/>',
    mesh: '<path d="M14 12 V52 M26 12 V52 M38 12 V52 M50 12 V52 M10 16 H54 M10 28 H54 M10 40 H54 M10 52 H54" fill="none" stroke="currentColor" stroke-width="3"/>'
  };
  R.profileSvg = function (kind, label) {
    return '<svg class="profile-icon" viewBox="0 0 64 64" ' + (label ? 'role="img" aria-label="' + R.escape(label) + '"' : 'aria-hidden="true"') +
      ' fill="currentColor">' + (shapes[kind] || shapes.round) + "</svg>";
  };

  // ---------- Ikon duotone (buatan sendiri): garis = warna teks, isian = aksen ----------
  var icons = {
    rumah: '<path class="fill" d="M10 30 L32 13 L54 30 V52 H10 Z"/><path d="M6 32 L32 11 L58 32"/><path d="M12 28 V53 H52 V28"/><path d="M26 53 V38 H38 V53"/><path d="M17 36 H22 M42 36 H47"/>',
    kanopi: '<path class="fill" d="M8 22 L56 14 V22 L8 30 Z"/><path d="M8 22 L56 14 M8 30 L56 22 M8 22 V30 M56 14 V22"/><path d="M14 29 V54 M50 23 V54"/><path d="M8 54 H56"/><path d="M14 40 L26 28 M50 34 L40 24"/>',
    atap: '<path class="fill" d="M8 44 L32 18 L56 44 Z"/><path d="M6 44 H58 L32 16 Z"/><path d="M32 16 V44 M19 44 L32 30 L45 44 M14 38 L32 30 L50 38"/><path d="M12 44 V54 M52 44 V54"/>',
    gudang: '<path class="fill" d="M8 26 L32 12 L56 26 V54 H8 Z"/><path d="M6 27 L32 11 L58 27"/><path d="M10 25 V54 H54 V25"/><path d="M20 54 V34 H44 V54 M20 40 H44 M20 46 H44"/>',
    lantai: '<path class="fill" d="M6 40 L26 28 H58 L38 40 Z"/><path d="M6 40 L26 28 H58 L38 40 Z M6 40 V46 H38 L58 34 V28 M38 40 V46"/><path d="M16 34 H48 M22 31 L12 37 M32 28 L22 40 M42 28 L32 40 M52 28 L42 34"/>',
    timbangan: '<path class="fill" d="M14 46 H50 L46 54 H18 Z"/><path d="M32 12 V46 M20 46 H44 M14 54 H50"/><path d="M14 18 H50"/><path d="M14 18 L8 34 H20 Z M50 18 L44 34 H56 Z"/><circle cx="32" cy="12" r="3"/>',
    label: '<path class="fill" d="M10 10 H32 L54 32 L32 54 L10 32 Z"/><path d="M8 8 H33 L56 31 V33 L33 56 H31 L8 33 Z"/><circle cx="21" cy="21" r="4"/><path d="M26 38 L38 26"/>',
    potong: '<rect class="fill" x="8" y="26" width="48" height="12" rx="2"/><rect x="8" y="26" width="48" height="12" rx="2"/><path d="M32 18 V46" stroke-dasharray="3 3"/><path d="M24 10 L32 18 L40 10"/><path d="M14 30 V34 M50 30 V34"/>',
    truk: '<path class="fill" d="M6 18 H38 V44 H6 Z"/><path d="M6 18 H38 V44 H6 Z M38 26 H50 L58 36 V44 H38"/><circle cx="18" cy="47" r="5"/><circle cx="48" cy="47" r="5"/><path d="M12 24 H30 M12 30 H26"/>'
  };
  R.icon = function (name, cls) {
    return '<svg class="duo ' + (cls || "") + '" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">' + (icons[name] || "") + "</svg>";
  };

  R.waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z"/></svg>';

  // Notifikasi singkat (live region)
  R.toast = function (text) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("is-shown");
    clearTimeout(R._toastTimer);
    R._toastTimer = setTimeout(function () { el.classList.remove("is-shown"); }, 2600);
  };

  // ---------- Inisialisasi halaman ----------
  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (toggle && nav) {
      var setOpen = function (open) {
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      };
      toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
      });
    }
    document.querySelectorAll("[data-wa='general']").forEach(function (a) { a.href = R.waLink(R.waGeneral); });
    document.querySelectorAll("[data-config]").forEach(function (el) {
      var v = R.config[el.getAttribute("data-config")];
      if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-profile]").forEach(function (el) {
      el.innerHTML = R.profileSvg(el.getAttribute("data-profile"), el.getAttribute("data-label"));
    });
    document.querySelectorAll("[data-icon]").forEach(function (el) { el.innerHTML = R.icon(el.getAttribute("data-icon")); });
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    R.cart.updateBadge();
    // Sinkron antar tab
    window.addEventListener("storage", function (e) { if (e.key === KEY) { R.cart.updateBadge(); document.dispatchEvent(new CustomEvent("ruas:cart")); } });
  });
})();
