/* Beranda: indeks kategori dan tabel mini berat besi beton. */
document.addEventListener("DOMContentLoaded", function () {
  var R = window.RUAS;
  var list = document.getElementById("cat-index");
  list.innerHTML = R.categories.map(function (c) {
    var items = R.products.filter(function (p) { return p.cat === c.id; });
    var from = Math.min.apply(null, items.map(R.priceOf));
    return '<li><a href="katalog.html?kategori=' + c.id + '">' +
      '<span class="cat-icon">' + R.profileSvg(c.profile) + '</span>' +
      '<span class="cat-name">' + R.escape(c.name) + '</span>' +
      '<span class="cat-note">' + R.escape(c.note) + ' &middot; ' + items.length + ' ukuran</span>' +
      '<span class="cat-price mono">mulai ' + R.rupiah(from) + '</span></a></li>';
  }).join("");

  document.getElementById("rebar-mini").innerHTML = ["bp08", "bu10", "bu13", "bu16", "bu19"].map(function (id) {
    var p = R.productById(id);
    return "<tr><td>" + R.escape(p.size) + '</td><td class="num mono">' + R.num(R.kgPerM(p), 3) +
      '</td><td class="num mono">' + R.num(R.weightOf(p), 2) + "</td></tr>";
  }).join("");

  var s = document.querySelector('[data-stat="products"]');
  if (s) s.textContent = R.products.length;
  var c = document.querySelector('[data-stat="cats"]');
  if (c) c.textContent = R.categories.length;
});
