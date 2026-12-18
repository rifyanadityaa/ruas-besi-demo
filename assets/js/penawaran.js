/*
  Daftar penawaran + formulir. Di Netlify, data masuk ke dashboard Netlify Forms (form "permintaan-penawaran").
  Dibuka tanpa Netlify (klik dua kali file), pengiriman gagal dan pengguna diarahkan ke tombol WhatsApp.
*/
document.addEventListener("DOMContentLoaded", function () {
  var R = window.RUAS;
  var linesEl = document.getElementById("quote-lines");
  var emptyEl = document.getElementById("quote-empty");
  var totalsEl = document.getElementById("quote-totals");
  var clearBtn = document.getElementById("quote-clear");
  var form = document.getElementById("quote-form");
  var zoneSel = document.getElementById("q-zona");
  var dateInput = document.getElementById("q-tanggal");
  var waBtn = document.getElementById("q-wa-btn");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("q-submit");

  zoneSel.insertAdjacentHTML("beforeend", R.zones.map(function (z) {
    return '<option value="' + z.id + '">' + R.escape(z.name) + "</option>";
  }).join(""));
  var d = new Date(); d.setDate(d.getDate() + 1);
  var tomorrow = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  dateInput.min = tomorrow;

  function truckFor(kg) {
    for (var i = 0; i < R.trucks.length; i++) if (kg <= R.trucks[i].maxKg) return R.trucks[i].name;
    return Math.ceil(kg / R.trucks[R.trucks.length - 1].maxKg) + " rit truk Fuso atau tronton";
  }
  function totals(lines) {
    return lines.reduce(function (t, l) {
      t.kg += l.kgEach * l.qty;
      if (l.priceEach) t.price += l.priceEach * l.qty; else t.unpriced++;
      return t;
    }, { kg: 0, price: 0, unpriced: 0 });
  }
  function dateText(v) {
    if (!v) return "";
    var p = v.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  function info() {
    var z = R.zoneById(zoneSel.value);
    return {
      nama: form.nama.value.trim(), perusahaan: form.perusahaan.value.trim(), zona: z ? z.name : "",
      alamat: form.alamat.value.trim(), tanggal: dateText(form.tanggal_butuh.value), catatan: form.catatan.value.trim()
    };
  }

  function render() {
    var lines = R.cart.lines();
    var has = lines.length > 0;
    emptyEl.hidden = has;
    totalsEl.hidden = !has;
    clearBtn.hidden = !has;
    submitBtn.disabled = !has;
    waBtn.classList.toggle("is-disabled", !has);
    waBtn.setAttribute("aria-disabled", String(!has));
    linesEl.innerHTML = !has ? "" : '<ol class="quote-lines">' + lines.map(function (l) {
      return '<li class="quote-line" data-key="' + R.escape(l.key) + '">' +
        '<div class="ql-main"><span class="size mono">' + R.escape(l.size) + "</span>" +
        '<span class="pname">' + R.escape(l.name) + (l.len ? " &middot; " + l.len : "") + (l.custom ? ' &middot; <em>dari kalkulator</em>' : "") + "</span></div>" +
        '<div class="ql-qty"><label class="visually-hidden" for="ql-' + R.escape(l.key) + '">Jumlah ' + R.escape(l.name + " " + l.size) + "</label>" +
        '<input class="qty-input" id="ql-' + R.escape(l.key) + '" type="number" inputmode="numeric" min="1" max="99999" value="' + l.qty + '">' +
        '<span class="unit">' + l.unit + "</span></div>" +
        '<div class="ql-figs mono"><span>' + R.kg(l.kgEach * l.qty) + "</span><span>" + (l.priceEach ? R.rupiah(l.priceEach * l.qty) : "harga di penawaran") + "</span></div>" +
        '<button type="button" class="ql-remove" data-remove="' + R.escape(l.key) + '" aria-label="Hapus ' + R.escape(l.name + " " + l.size) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>';
    }).join("") + "</ol>";

    var t = totals(lines);
    document.getElementById("t-kg").textContent = R.kg(t.kg);
    document.getElementById("t-price").textContent = R.rupiah(t.price) + (t.unpriced ? " + " + t.unpriced + " item dari kalkulator" : "");
    document.getElementById("t-truck").textContent = truckFor(t.kg);
    var z = R.zoneById(zoneSel.value);
    var ship = "Pilih area kirim";
    if (z && z.freeFromKg && t.kg >= z.freeFromKg) ship = "Gratis (tiba " + z.eta + ")";
    else if (z && z.freeFromKg) ship = "Dihitung di penawaran. Gratis mulai " + R.kg(z.freeFromKg) + ", kurang " + R.kg(z.freeFromKg - t.kg) + ".";
    else if (z) ship = "Dihitung di penawaran";
    document.getElementById("t-ship").textContent = ship;
    updateWa();
  }

  function updateWa() {
    var lines = R.cart.lines();
    waBtn.href = lines.length ? R.waLink(R.quoteMessage(lines, info())) : "#";
  }

  linesEl.addEventListener("change", function (e) {
    if (!e.target.classList.contains("qty-input")) return;
    var key = e.target.closest(".quote-line").getAttribute("data-key");
    var n = Math.floor(+e.target.value);
    if (!(n >= 1 && n <= 99999)) { e.target.value = 1; n = 1; R.toast("Jumlah minimal 1. Pakai tombol hapus untuk membuang item."); }
    R.cart.setQty(key, n);
  });
  linesEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (!b) return;
    R.cart.remove(b.getAttribute("data-remove"));
    R.toast("Item dihapus dari daftar.");
    var first = linesEl.querySelector(".qty-input") || document.querySelector(".quote-empty .btn");
    if (first) first.focus();
  });
  clearBtn.addEventListener("click", function () { R.cart.clear(); R.toast("Daftar dikosongkan."); });
  waBtn.addEventListener("click", function (e) { if (waBtn.classList.contains("is-disabled")) e.preventDefault(); });
  document.addEventListener("ruas:cart", render);
  form.addEventListener("input", function () { updateWa(); if (statusEl.classList.contains("is-error") && !form.querySelector(".has-error")) { statusEl.textContent = ""; statusEl.className = "form-status"; } });
  zoneSel.addEventListener("change", render);

  // ---------- Validasi ----------
  var rules = {
    nama: function (v) { return v.trim().length >= 3; },
    whatsapp: function (v) { var n = v.replace(/[^\d]/g, ""); return n.length >= 10 && n.length <= 14; },
    area_kirim: function (v) { return v !== ""; },
    alamat: function (v) { return v.trim().length >= 5; },
    tanggal_butuh: function (v) { return v !== "" && v >= tomorrow; }
  };
  function validateField(el) {
    var rule = rules[el.name];
    if (!rule) return true;
    var ok = rule(el.value);
    var field = el.closest(".field");
    field.classList.toggle("has-error", !ok);
    el.toggleAttribute("aria-invalid", !ok);
    var msg = field.querySelector(".field-error");
    if (msg) { msg.id = el.id + "-err"; el.setAttribute("aria-describedby", msg.id); }
    return ok;
  }
  form.addEventListener("blur", function (e) { if (e.target.name && e.target.value) validateField(e.target); }, true);
  form.addEventListener("input", function (e) { if (e.target.closest && e.target.closest(".has-error")) validateField(e.target); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var lines = R.cart.lines();
    if (!lines.length) return;
    var bad = Object.keys(rules).map(function (n) { return validateField(form.elements[n]) ? null : form.elements[n]; }).filter(Boolean);
    if (bad.length) {
      statusEl.className = "form-status is-error";
      statusEl.textContent = "Periksa " + bad.length + " isian yang ditandai.";
      bad[0].focus();
      return;
    }
    var i = info();
    document.getElementById("q-items").value = R.quoteMessage(lines, i);
    document.getElementById("q-kg").value = R.kg(totals(lines).kg);
    var data = new FormData(form);
    data.set("area_kirim", i.zona);
    submitBtn.disabled = true;
    submitBtn.textContent = "Mengirim…";
    statusEl.className = "form-status";
    statusEl.textContent = "";
    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(data).toString()
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      R.cart.clear();
      location.href = "terima-kasih.html";
    }).catch(function () {
      statusEl.className = "form-status is-error";
      statusEl.textContent = "Formulir gagal terkirim. Daftar Anda masih tersimpan. Kirim lewat tombol WhatsApp di bawah.";
      submitBtn.disabled = false;
      submitBtn.textContent = "Coba kirim lagi";
      waBtn.focus();
    });
  });

  render();
});
