/* dashboard-tomorrow.js: βραδινή οθόνη «Αύριο».
   Στις ώρες του CONFIG.TOMORROW, όταν φαίνεται η κορνίζα, γράφει πάνω από τις φωτογραφίες (σκουραίνουν, αλλά συνεχίζουν να αλλάζουν)
   το αυριανό πρόγραμμα, τον καιρό, αν είναι μέρα γραφείου (CONFIG.COMMUTE, εκτός αργιών) και την καλύτερη ώρα για τρέξιμο.
   Άγγιγμα, επιστροφή στην κορνίζα και νύχτα: όπως πάντα, από το dashboard-frame.js. Δεν κάνει δικές της κλήσεις στο δίκτυο.
   Δοκιμή: ?tomorrow=1 */
(function(){
"use strict";
var T = CONFIG.TOMORROW || {}, F = CONFIG.FRAME || {}, fr = $("frame");
var FORCE = /[?&]tomorrow=1/.test(location.search), MAX_ROWS = 4;
if(!fr) return;

var css =
  "#fr-tmr{display:none;position:absolute;top:0;right:0;bottom:0;left:0;padding:2.25rem 3rem 5.5rem;color:#fff;background:rgba(0,0,0,.68);flex-direction:column;pointer-events:none}" +
  "#frame.tmr #fr-tmr{display:flex}" +
  "#frame.tmr #fr-main, #frame.tmr #fr-next, #frame.tmr #fr-rain{display:none}" +
  "#frame.tmr #fr-strip{background:none;padding-left:3rem}" +
  "#frame.tmr #fr-cap{left:auto;right:3rem;top:auto;bottom:1.375rem;font-size:1.25rem;max-width:48%}" +
  ".tm-head{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:2rem}" +
  ".tm-h1{font-size:4.5rem;font-weight:700;letter-spacing:-.03em;line-height:1}" +
  ".tm-date{font-size:1.75rem;font-weight:500;margin-top:.5rem;color:#e3e3e8}" +
  "#tm-clock{font-size:4.5rem;font-weight:600;letter-spacing:-.035em;line-height:1;font-variant-numeric:tabular-nums}" +
  ".tm-cols{flex:1;min-height:0;display:grid;grid-template-columns:1.35fr 1fr;gap:3.5rem}" +
  ".tm-cols > div{min-width:0}" +
  ".tm-lbl{font-size:1.25rem;font-weight:600;color:#d1d1d6;margin-bottom:.75rem}" +
  ".tm-row{display:grid;grid-template-columns:7.5rem 1fr;gap:1rem;align-items:baseline;padding:.625rem 0;border-top:1px solid rgba(255,255,255,.22);font-size:1.75rem;line-height:1.25}" +
  ".tm-row:first-child{border-top:0;padding-top:0}" +
  ".tm-row b{font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap} .tm-row b.all{font-size:1.25rem;font-weight:500;color:#d1d1d6}" +
  ".tm-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".tm-row.first{font-size:2.25rem;font-weight:600}" +
  ".tm-none{font-size:1.75rem;line-height:1.35}" +
  ".tm-more{font-size:1.25rem;color:#d1d1d6;padding-top:.375rem}" +
  ".tm-wx{display:flex;align-items:center;gap:1.25rem}" +
  ".tm-wx i{font-style:normal;font-size:4.5rem;line-height:1}" +
  ".tm-wx b{font-size:3.5rem;font-weight:600;letter-spacing:-.03em;line-height:1;white-space:nowrap} .tm-wx b small{font-size:2rem;font-weight:500;color:#d1d1d6;letter-spacing:0}" +
  ".tm-tip{font-size:1.625rem;font-weight:600;line-height:1.3;margin-top:1rem}" +
  ".tm-parts{font-size:1.375rem;color:#e3e3e8;margin-top:.5rem;white-space:nowrap}" +
  ".tm-info{margin-top:1.75rem;font-size:1.5rem;font-weight:500;line-height:1.6}";
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
var el = document.createElement("div"); el.id = "fr-tmr";
el.innerHTML = '<div class="tm-head"><div><div class="tm-h1">Αύριο</div><div class="tm-date" id="tm-date"></div></div><div id="tm-clock"></div></div>' +
  '<div class="tm-cols"><div><div class="tm-lbl">Πρόγραμμα</div><div id="tm-ev"></div></div><div><div id="tm-wx"></div><div class="tm-info" id="tm-info"></div></div></div>';
fr.insertBefore(el, $("fr-cap"));

function active(){ return FORCE || (T.enabled !== false && !!T.from && !!T.to && inWindow(T.from, T.to, new Date())); }
window.tomorrowOn = active;

/* ---- Επίσημες αργίες στην Ελλάδα: σταθερές, και όσες μετακινούνται με το Πάσχα ---- */
function easter(y){   // ορθόδοξο Πάσχα (αλγόριθμος Meeus, +13 ημέρες για το σημερινό ημερολόγιο, ισχύει έως το 2099)
  var d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, n = d + e + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1 + 13);
}
function isHoliday(d){
  if(["1/1", "6/1", "25/3", "1/5", "15/8", "28/10", "25/12", "26/12"].indexOf(d.getDate() + "/" + (d.getMonth() + 1)) >= 0) return true;
  var off = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - easter(d.getFullYear())) / 86400000);
  return [-48, -2, 0, 1, 50].indexOf(off) >= 0;   // Καθαρά Δευτέρα, Μ. Παρασκευή, Πάσχα, Δευτέρα του Πάσχα, Αγίου Πνεύματος
}

function drawEvents(){
  var L = window.calDay ? calDay(1) : null;
  if(!L) return '<div class="tm-none">Το ημερολόγιο δεν έχει φορτώσει.</div>';
  if(!L.length) return '<div class="tm-none">Τίποτα προγραμματισμένο.</div>';
  // πρώτα όσα έχουν ώρα, μετά τα ολοήμερα
  var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  L = L.filter(function(o){ return !o.allDay; }).concat(L.filter(function(o){ return o.allDay; }));
  var n = L.length > MAX_ROWS ? MAX_ROWS - 1 : L.length;
  return L.slice(0, n).map(function(o, i){
    var all = o.allDay || o.start < today;        // ξεκίνησε από σήμερα και συνεχίζει
    return '<div class="tm-row' + (i === 0 && !all ? " first" : "") + '"><b' + (all ? ' class="all"' : '') + '>' + (o.allDay ? "Όλη μέρα" : all ? "Συνεχίζει" : hm(o.start)) + '</b><span>' + esc(o.title) + '</span></div>';
  }).join("") + (L.length > n ? '<div class="tm-more">και ' + (L.length - n) + ' ακόμα</div>' : "");
}
function drawWeather(day){
  var w = DEMO ? demoWeather() : (load("weather") || {}).v, D = w && w.daily, H = w && w.hourly, key = day.toDateString(), k = -1;
  if(D) D.time.forEach(function(t, i){ if(new Date(t + "T12:00:00").toDateString() === key) k = i; });
  if(k < 0) return '<div class="tm-none">Δεν υπάρχει πρόγνωση.</div>';
  var wi = wInfo(D.weather_code[k], 1), max = Math.round(D.temperature_2m_max[k]), min = Math.round(D.temperature_2m_min[k]);
  var rainAt = null, top = 0, at = {};
  H.time.forEach(function(t, i){
    var d = new Date(t), h = d.getHours(); if(d.toDateString() !== key) return;
    at[h] = Math.round(H.temperature_2m[i]);
    if(h < 7) return;                             // βροχή μέσα στη νύχτα δεν αλλάζει τη μέρα
    var p = H.precipitation_probability[i] || 0; if(p > top) top = p;
    if(rainAt === null && p >= (F.rainProb || 50)) rainAt = h;
  });
  var tip = rainAt !== null ? "☔ Βροχή από " + pad(rainAt) + ":00, πάρε ομπρέλα" : top >= 25 ? "🌂 Μικρή πιθανότητα βροχής (" + top + "%)" :
    max >= 33 ? "🥵 Ζέστη, νερό μαζί σου" : max <= 10 ? "🧥 Κρύο, ντύσου ζεστά" : "Χωρίς βροχή";
  var parts = [["Πρωί", 8], ["Μεσημέρι", 14], ["Βράδυ", 21]].filter(function(p){ return at[p[1]] != null; }).map(function(p){ return p[0] + " " + at[p[1]] + "°"; }).join(" · ");
  return '<div class="tm-wx"><i>' + wi.icon + '</i><b>' + max + '° <small>/ ' + min + '°</small></b></div><div class="tm-tip">' + tip + '</div><div class="tm-parts">' + parts + '</div>';
}
function drawInfo(day){
  var C = CONFIG.COMMUTE, out = [], hol = isHoliday(day);
  if(C && (C.days || []).indexOf(day.getDay()) >= 0) out.push(hol ? "🏠 Αργία, χωρίς γραφείο" : "🏢 Γραφείο, διαδρομή από " + C.from);
  var r = window.runTomorrow ? runTomorrow() : null;
  if(r) out.push(r.s < 40 ? "🏃 Δύσκολη μέρα για τρέξιμο" : "🏃 Τρέξιμο " + hm(r.d) + ", " + r.word.toLowerCase() + " συνθήκες");
  return out.map(function(x){ return '<div>' + esc(x) + '</div>'; }).join("");
}
function put(id, html){ var e = $(id); if(e._h !== html){ e._h = html; e.innerHTML = html; } }   // γράφει μόνο ό,τι άλλαξε
function draw(){
  var on = active(), was = fr.classList.contains("tmr");
  if(on !== was){ fr.classList.toggle("tmr", on); if(window.frameRefresh) frameRefresh(); }
  if(!on || !document.documentElement.classList.contains("frame-on")) return;
  var n = new Date(), day = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  $("tm-clock").textContent = hm(n);
  $("tm-date").textContent = DAYS[day.getDay()] + " " + day.getDate() + " " + MONTHS_G[day.getMonth()];
  put("tm-ev", drawEvents()); put("tm-wx", drawWeather(day)); put("tm-info", drawInfo(day));
}
draw(); setInterval(draw, 5000);
})();
