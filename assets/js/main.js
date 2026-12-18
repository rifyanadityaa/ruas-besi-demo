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
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    R.cart.updateBadge();
    // Sinkron antar tab
    window.addEventListener("storage", function (e) { if (e.key === KEY) { R.cart.updateBadge(); document.dispatchEvent(new CustomEvent("ruas:cart")); } });
  });
})();
