/* Katalog: filter kategori, pencarian, stok; tambah ke daftar penawaran. */
document.addEventListener("DOMContentLoaded", function () {
  var R = window.RUAS;
  var root = document.getElementById("catalog");
  var q = document.getElementById("f-q");
  var stockSel = document.getElementById("f-stock");
  var chipsBox = document.getElementById("f-cat");
  var countEl = document.getElementById("result-count");
  var emptyEl = document.getElementById("empty");
  var params = new URLSearchParams(location.search);
  var activeCat = R.catById(params.get("kategori")) ? params.get("kategori") : "";
  var use = R.uses.filter(function (u) { return u.id === params.get("pakai"); })[0] || null;
  if (params.get("q")) q.value = params.get("q");
  var useNote = document.getElementById("use-note");
  function showUse() {
    useNote.hidden = !use;
    if (use) useNote.innerHTML = 'Ukuran untuk <strong>' + R.escape(use.name) + '</strong> (' + R.escape(use.desc.toLowerCase()) + '). ' +
      '<button type="button" class="text-button" id="use-clear">Tampilkan semua ukuran</button>';
  }
  useNote.addEventListener("click", function (e) {
    if (e.target.id !== "use-clear") return;
    use = null; showUse();
    var url = new URL(location.href); url.searchParams.delete("pakai"); history.replaceState(null, "", url);
    render(); q.focus();
  });
  showUse();

  // Tombol kategori
  var chips = [{ id: "", short: "Semua" }].concat(R.categories);
  chipsBox.insertAdjacentHTML("beforeend", chips.map(function (c) {
    return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === activeCat) + '">' + R.escape(c.short) + "</button>";
  }).join(""));
  chipsBox.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    activeCat = b.getAttribute("data-cat");
    chipsBox.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var url = new URL(location.href);
    if (activeCat) url.searchParams.set("kategori", activeCat); else url.searchParams.delete("kategori");
    history.replaceState(null, "", url);
    render();
  });

  function norm(s) { return String(s).toLowerCase().replace(/[øØ]/g, "").replace(/\s+/g, "").replace(/,/g, "."); }

  function row(p) {
    var kgm = R.kgPerM(p);
    return '<tr>' +
      '<th scope="row" data-label="Ukuran"><span class="size">' + R.escape(p.size) + '</span><span class="pname">' + R.escape(p.name) + '</span></th>' +
      '<td data-label="Panjang">' + R.lengthText(p) + '</td>' +
      '<td class="num" data-label="Berat / ' + R.unitWord(p) + '">' + R.num(R.weightOf(p), 2) + ' kg' + (kgm ? '<span class="sub-val">' + R.num(kgm, 2) + ' kg/m</span>' : "") + '</td>' +
      '<td data-label="Stok"><span class="stock stock-' + p.stock + '">' + R.stockText[p.stock] + '</span></td>' +
      '<td class="num price" data-label="Harga contoh">' + R.rupiah(R.priceOf(p)) + '<span class="sub-val">per ' + R.unitWord(p) + '</span></td>' +
      '<td class="add-cell" data-label="Jumlah">' +
        '<label class="visually-hidden" for="qty-' + p.id + '">Jumlah ' + R.escape(p.name + " " + p.size) + '</label>' +
        '<input class="qty-input" id="qty-' + p.id + '" type="number" inputmode="numeric" min="1" max="9999" value="1">' +
        '<button type="button" class="btn btn-add" data-add="' + p.id + '">Tambah</button>' +
      "</td></tr>";
  }

  function render() {
    var term = norm(q.value);
    var onlyReady = stockSel.value === "ready";
    var total = 0;
    var html = R.categories.filter(function (c) { return !activeCat || c.id === activeCat; }).map(function (c) {
      var items = R.products.filter(function (p) {
        if (p.cat !== c.id) return false;
        if (use && use.products.indexOf(p.id) === -1) return false;
        if (onlyReady && p.stock !== "ready") return false;
        if (term && norm(p.name + p.size + c.name + c.short).indexOf(term) === -1) return false;
        return true;
      });
      total += items.length;
      if (!items.length) return "";
      return '<section class="cat-block" aria-labelledby="h-' + c.id + '">' +
        '<header class="cat-block-head"><span class="cat-icon">' + R.profileSvg(c.profile) + '</span>' +
        '<div><h2 id="h-' + c.id + '">' + R.escape(c.name) + '</h2><p>' + R.escape(c.note) + ' &middot; ' + R.rupiah(R.pricePerKg[c.id]) + '/kg</p></div></header>' +
        '<div class="table-scroll"><table class="data-table catalog-table">' +
        '<thead><tr><th scope="col">Ukuran</th><th scope="col">Panjang</th><th scope="col" class="num">Berat</th><th scope="col">Stok</th><th scope="col" class="num">Harga contoh</th><th scope="col"><span class="visually-hidden">Tambah ke daftar</span></th></tr></thead>' +
        "<tbody>" + items.map(row).join("") + "</tbody></table></div></section>";
    }).join("");
    root.innerHTML = html;
    countEl.textContent = total + " ukuran ditampilkan";
    emptyEl.hidden = total > 0;
  }

  root.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    var id = b.getAttribute("data-add");
    var input = document.getElementById("qty-" + id);
    var qty = Math.floor(+input.value);
    if (!(qty >= 1 && qty <= 9999)) {
      input.setAttribute("aria-invalid", "true");
      R.toast("Isi jumlah 1 sampai 9.999.");
      input.focus();
      return;
    }
    input.removeAttribute("aria-invalid");
    var p = R.productById(id);
    R.cart.add(id, qty);
    R.toast(qty + " " + R.unitWord(p) + " " + p.name + " " + p.size + " ditambahkan.");
    b.textContent = "Ditambah ✓";
    setTimeout(function () { b.textContent = "Tambah"; }, 1500);
  });

  function updateBar() {
    var lines = R.cart.lines();
    var bar = document.getElementById("cart-bar");
    bar.hidden = lines.length === 0;
    document.body.classList.toggle("has-cart-bar", lines.length > 0);
    var kg = lines.reduce(function (s, l) { return s + l.kgEach * l.qty; }, 0);
    document.getElementById("cart-bar-text").textContent = lines.length + " item di daftar · " + R.kg(kg);
  }

  q.addEventListener("input", render);
  stockSel.addEventListener("change", render);
  document.addEventListener("ruas:cart", updateBar);
  render();
  updateBar();
});
