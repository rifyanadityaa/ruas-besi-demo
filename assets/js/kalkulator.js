/* Kalkulator berat besi: pilih profil, isi ukuran, hasil langsung dihitung. */
document.addEventListener("DOMContentLoaded", function () {
  var R = window.RUAS;
  var F = R.formula;
  var PROFILES = [
    { id: "beton", label: "Besi beton", icon: "round", name: "Besi beton",
      fields: [{ k: "d", label: "Diameter (mm)", def: 13, min: 4, max: 50, step: 1 }],
      kgm: function (v) { return F.round(v.d); }, size: function (v) { return "Ø" + R.num(v.d, 0) + " mm"; },
      text: "π/4 × d² × 0,00785", len: 12 },
    { id: "hollow", label: "Hollow", icon: "box", name: "Hollow",
      fields: [{ k: "a", label: "Lebar A (mm)", def: 40, min: 10, max: 300, step: 1 }, { k: "b", label: "Tinggi B (mm)", def: 40, min: 10, max: 300, step: 1 }, { k: "t", label: "Tebal (mm)", def: 1.6, min: 0.5, max: 12, step: 0.1 }],
      kgm: function (v) { return F.hollow(v.a, v.b, v.t); }, size: function (v) { return R.num(v.a) + " x " + R.num(v.b) + " x " + R.num(v.t, 1) + " mm"; },
      text: "2 × t × (A + B − 2t) × 0,00785", len: 6 },
    { id: "pipa", label: "Pipa", icon: "tube", name: "Pipa",
      fields: [{ k: "D", label: "Diameter luar (mm)", def: 48.3, min: 10, max: 610, step: 0.1 }, { k: "t", label: "Tebal (mm)", def: 2.9, min: 0.5, max: 30, step: 0.1 }],
      kgm: function (v) { return F.pipe(v.D, v.t); }, size: function (v) { return "OD " + R.num(v.D, 1) + " x " + R.num(v.t, 1) + " mm"; },
      text: "π × t × (D − t) × 0,00785", len: 6 },
    { id: "siku", label: "Siku", icon: "angle", name: "Besi siku",
      fields: [{ k: "a", label: "Lebar kaki (mm)", def: 50, min: 10, max: 250, step: 1 }, { k: "t", label: "Tebal (mm)", def: 5, min: 1, max: 30, step: 0.1 }],
      kgm: function (v) { return F.angle(v.a, v.t); }, size: function (v) { return R.num(v.a) + " x " + R.num(v.a) + " x " + R.num(v.t, 1) + " mm"; },
      text: "t × (2A − t) × 0,00785", len: 6 },
    { id: "cnp", label: "Kanal C", icon: "channel", name: "Kanal C (CNP)",
      fields: [{ k: "h", label: "Tinggi H (mm)", def: 125, min: 30, max: 400, step: 1 }, { k: "b", label: "Lebar B (mm)", def: 50, min: 20, max: 150, step: 1 }, { k: "c", label: "Bibir C (mm)", def: 20, min: 0, max: 50, step: 1 }, { k: "t", label: "Tebal (mm)", def: 2.3, min: 0.5, max: 10, step: 0.1 }],
      kgm: function (v) { return F.cnp(v.h, v.b, v.c, v.t); }, size: function (v) { return [v.h, v.b, v.c].map(function (x) { return R.num(x); }).join(" x ") + " x " + R.num(v.t, 1) + " mm"; },
      text: "t × (H + 2B + 2C − 4t) × 0,00785", len: 6 },
    { id: "plat", label: "Plat", icon: "plate", name: "Plat", sheet: true,
      fields: [{ k: "t", label: "Tebal (mm)", def: 3, min: 0.5, max: 100, step: 0.1 }, { k: "w", label: "Lebar (m)", def: 1.219, min: 0.1, max: 3, step: 0.001 }],
      kgEach: function (v, len) { return F.plate(v.w, len, v.t); }, size: function (v, len) { return "Tebal " + R.num(v.t, 1) + " mm, " + R.num(v.w, 2) + " x " + R.num(len, 2) + " m"; },
      text: "lebar × panjang × tebal × 7,85", len: 2.438 }
  ];

  var form = document.getElementById("calc-form");
  var opts = document.getElementById("profile-options");
  var box = document.getElementById("calc-fields");
  var lenInput = document.getElementById("c-len");
  var qtyInput = document.getElementById("c-qty");
  var err = document.getElementById("calc-error");
  var current = PROFILES[0];
  var last = null;

  opts.innerHTML = PROFILES.map(function (p, i) {
    return '<label class="profile-opt"><input type="radio" name="profile" value="' + p.id + '"' + (i === 0 ? " checked" : "") + ">" +
      '<span class="profile-card">' + R.profileSvg(p.icon) + "<span>" + p.label + "</span></span></label>";
  }).join("");

  function buildFields() {
    box.innerHTML = '<div class="field-row field-row-' + current.fields.length + '">' + current.fields.map(function (f) {
      return '<div class="field"><label for="c-' + f.k + '">' + f.label + "</label>" +
        '<input id="c-' + f.k + '" data-k="' + f.k + '" type="number" inputmode="decimal" min="' + f.min + '" max="' + f.max + '" step="' + f.step + '" value="' + f.def + '"></div>';
    }).join("") + "</div>";
    lenInput.value = current.len;
    document.getElementById("c-len-label").textContent = current.sheet ? "Panjang lembar (m)" : "Panjang per batang (m)";
    document.getElementById("r-each-label").textContent = current.sheet ? "Berat per lembar" : "Berat per batang";
    calc();
  }

  function truckFor(kg) {
    for (var i = 0; i < R.trucks.length; i++) if (kg <= R.trucks[i].maxKg) return R.trucks[i].name;
    return Math.ceil(kg / R.trucks[R.trucks.length - 1].maxKg) + " rit truk Fuso atau tronton";
  }

  function calc() {
    var v = {};
    var bad = null;
    box.querySelectorAll("input").forEach(function (i) {
      var n = parseFloat(i.value);
      var f = current.fields.filter(function (x) { return x.k === i.dataset.k; })[0];
      var ok = isFinite(n) && n >= f.min && n <= f.max;
      i.toggleAttribute("aria-invalid", !ok);
      if (!ok && !bad) bad = f.label + " harus antara " + R.num(f.min, f.min % 1 ? 1 : 0) + " dan " + R.num(f.max) + ".";
      v[i.dataset.k] = n;
    });
    var len = parseFloat(lenInput.value);
    var qty = Math.floor(parseFloat(qtyInput.value));
    if (!(len >= 0.1 && len <= 24)) bad = bad || "Panjang harus antara 0,1 dan 24 m.";
    if (!(qty >= 1 && qty <= 99999)) bad = bad || "Jumlah harus 1 sampai 99.999.";
    if (!bad && current.id === "hollow" && v.t * 2 >= Math.min(v.a, v.b)) bad = "Tebal terlalu besar untuk ukuran hollow ini.";
    if (!bad && current.id === "pipa" && v.t * 2 >= v.D) bad = "Tebal terlalu besar untuk diameter pipa ini.";
    if (!bad && current.id === "siku" && v.t >= v.a) bad = "Tebal harus lebih kecil dari lebar kaki.";
    err.hidden = !bad;
    err.textContent = bad || "";
    document.getElementById("calc-add").disabled = !!bad;
    if (bad) {
      ["r-total", "r-kgm", "r-each", "r-truck"].forEach(function (id) { document.getElementById(id).textContent = "-"; });
      last = null;
      return;
    }
    var each = current.sheet ? current.kgEach(v, len) : current.kgm(v) * len;
    var kgm = current.sheet ? null : current.kgm(v);
    var total = each * qty;
    document.getElementById("r-total").textContent = R.kg(total);
    document.getElementById("r-kgm").textContent = kgm ? R.num(kgm, 3) + " kg/m" : R.num(v.t * R.config.steelDensity, 2) + " kg/m²";
    document.getElementById("r-each").textContent = R.num(each, 2) + " kg";
    document.getElementById("r-truck").textContent = truckFor(total);
    document.getElementById("r-formula").textContent = (current.sheet ? "Berat (kg) = " : "Berat (kg/m) = ") + current.text;
    last = { name: current.name, size: current.size(v, len) + (current.sheet ? "" : ", " + R.num(len, 1) + " m"),
      unit: current.sheet ? "lembar" : "batang", kgEach: each, qty: qty };
  }

  opts.addEventListener("change", function (e) {
    current = PROFILES.filter(function (p) { return p.id === e.target.value; })[0];
    buildFields();
  });
  form.addEventListener("input", calc);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  document.getElementById("calc-add").addEventListener("click", function () {
    if (!last) return;
    R.cart.addCustom(Object.assign({}, last));
    R.toast(last.qty + " " + last.unit + " " + last.name + " ditambahkan ke daftar penawaran.");
  });
  buildFields();
});
