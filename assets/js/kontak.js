/* Area kirim & armada dari data.js */
document.addEventListener("DOMContentLoaded", function () {
  var R = window.RUAS;
  document.getElementById("zone-rows").innerHTML = R.zones.map(function (z) {
    return "<tr><th scope=\"row\">" + R.escape(z.name) + "</th><td>" + R.escape(z.eta) + '</td><td class="num mono">' +
      (z.freeFromKg ? R.kg(z.freeFromKg) : "Dihitung di penawaran") + "</td></tr>";
  }).join("");
  var prev = 0;
  document.getElementById("truck-list").innerHTML = R.trucks.map(function (t) {
    var li = "<li><strong>" + R.escape(t.name) + "</strong>: " + (prev ? "di atas " + R.kg(prev) + " sampai " : "sampai ") + R.kg(t.maxKg) + "</li>";
    prev = t.maxKg;
    return li;
  }).join("") + "<li>Di atas " + R.kg(prev) + ": beberapa rit atau truk tronton, dijadwalkan bersama sales.</li>";
});
