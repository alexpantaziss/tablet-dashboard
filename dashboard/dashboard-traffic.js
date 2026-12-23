/* dashboard-traffic.js: commute time to work with the TomTom Routing API (calculateRoute).
   Settings: CONFIG.TOMTOM (days, window, refresh, tolls, colour limits).
   Key: SECRETS.TOMTOM_KEY in dashboard-secrets.js (never uploaded to GitHub).
   From CONFIG.LOCATION to CONFIG.WORK. No calls outside the window.
   Main route: avoid=tollRoads (no tolls). Shows minutes, arrival time if you leave now,
   traffic delay (colour + shape + text) and route name.
   Comparison (compareTolls): second call without avoid. The fastest toll route on a small line,
   highlighted when it saves more than tollGainMin minutes.
   On the dashboard: the "Commute to work" card, only inside the window. In the photo frame: window.trafficNow().
   Testing: ?demo=1&traffic=1 (plus &tolls=0 without the comparison, &tollwin=1 when tolls save a lot) */
(function(){
"use strict";
var T = CONFIG.TOMTOM || CONFIG.TRAFFIC || {}, W = CONFIG.WORK || {}, H = CONFIG.LOCATION;
var KEY = (window.SECRETS && SECRETS.TOMTOM_KEY) || "";
var FORCE = DEMO && /[?&](traffic=1|mode=commute)/.test(location.search);
if(DEMO && /[?&]tolls=0/.test(location.search)) T.compareTolls = false;
var DATA = null, timer = null, busy = false;

var css =
  "#r-traffic:empty{display:none}" +
  ".tr-top{display:flex;align-items:baseline;gap:.75rem;flex-wrap:wrap}" +
  ".tr-min{font-size:4rem;font-weight:600;line-height:.95;letter-spacing:-.035em;font-variant-numeric:tabular-nums}" +
  ".tr-min small{font-size:1.5rem;font-weight:600;letter-spacing:0;margin-left:.25rem}" +
  ".tr-arr{font-size:1.25rem;color:var(--text-2);line-height:1.3}" +
  ".tr-arr b{color:var(--text);font-weight:600;font-variant-numeric:tabular-nums}" +
  ".tr-delay{display:flex;align-items:center;gap:.5rem;font-size:1.25rem;font-weight:600;margin-top:.5rem}" +
  ".tr-delay.ok{color:var(--ok)} .tr-delay.warn{color:var(--warn)} .tr-delay.bad{color:var(--bad)}" +
  ".tr-via{font-size:1.1875rem;color:var(--text-2);margin-top:.25rem;line-height:1.3}" +
  ".tr-via b{color:var(--text);font-weight:600}" +
  ".tr-alt{margin-top:.625rem;padding:.625rem .875rem;border-radius:var(--r-sm);background:var(--surface-2);font-size:1.125rem;line-height:1.35}" +
  ".tr-alt b{font-weight:600}" +
  /* toll comparison: a quiet line. When it saves a lot: a box, bold text and "faster" (not just colour) */
  ".tr-toll{margin-top:.75rem;padding-top:.625rem;border-top:1px solid var(--hairline);font-size:1.1875rem;color:var(--text-2);line-height:1.35;display:flex;align-items:center;gap:.5rem}" +
  ".tr-toll b{color:var(--text);font-weight:600;font-variant-numeric:tabular-nums}" +
  ".tr-toll.win{border-top:0;padding:.625rem .875rem;border-radius:var(--r-sm);background:var(--tint);color:var(--tint-text);font-weight:600}" +
  ".tr-toll.win b{color:inherit}" +
  ".tr-src{font-size:.9375rem;color:var(--text-3);margin-top:.375rem}" +
  /* office morning: the card is the main element of the screen */
  "body.commute .tr-min{font-size:7.5rem;letter-spacing:-.045em}" +
  "body.commute .tr-min small{font-size:2.25rem}" +
  "body.commute .tr-arr{font-size:1.5rem}" +
  "body.commute .tr-delay{font-size:1.5rem;margin-top:.625rem}" +
  "body.commute .tr-delay .dot{width:1rem;height:1rem}" +
  "body.commute .tr-via{font-size:1.3125rem;margin-top:.375rem}" +
  "body.commute .tr-toll{font-size:1.3125rem}" +
  "#c-route.tr-off{display:none !important}";   // outside the window the card is not shown
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

function active(d){
  d = d || new Date();
  if(FORCE) return true;
  return (T.days || []).indexOf(d.getDay()) >= 0 && inWindow(T.from, T.to, d);
}
function commute(){ return /\bcommute\b/.test(document.body.className); }
function delayClass(min){ return min <= (T.delayWarnMin || 5) ? "ok" : min <= (T.delayBadMin || 15) ? "warn" : "bad"; }

// Roads of each route, by importance: length along the route, with double weight for numbered ones
// (motorways and national roads, e.g. Attiki Odos A6, Marathonos 54). Keeps those longer than 1 km.
function roadsOf(route){
  var ins = (route.guidance && route.guidance.instructions) || [], len = {}, num = {};
  for(var i = 0; i < ins.length - 1; i++){
    var name = ins[i].street || (ins[i].roadNumbers && ins[i].roadNumbers[0]) || "";
    if(!name) continue;
    var m = (ins[i + 1].routeOffsetInMeters || 0) - (ins[i].routeOffsetInMeters || 0);
    len[name] = (len[name] || 0) + m;
    if(ins[i].roadNumbers && ins[i].roadNumbers.length) num[name] = 1;
  }
  return Object.keys(len).filter(function(k){ return len[k] > 1000; })
    .sort(function(a, b){ return len[b] * (num[b] ? 2 : 1) - len[a] * (num[a] ? 2 : 1); });
}
function shortRoad(s){ return s.replace(/^Λεωφόρος\s+/, "Λ. "); }
function simplify(j){
  var out = (j.routes || []).map(function(r){
    var s = r.summary, roads = roadsOf(r);
    var toll = (r.sections || []).some(function(x){ return x.sectionType === "TOLL"; });
    return { sec: s.travelTimeInSeconds, delay: s.trafficDelayInSeconds || 0, arr: s.arrivalTime, km: s.lengthInMeters / 1000, roads: roads, road: roads[0] || "", toll: toll };
  });
  // two routes with the same name: add the first road that tells them apart
  out.forEach(function(r){
    var twins = out.filter(function(o){ return o !== r && o.road === r.road; });
    if(!twins.length || !r.road) return;
    var other = r.roads.filter(function(x){ return twins.every(function(t){ return t.roads.indexOf(x) < 0; }); })[0];
    if(other) r.label = shortRoad(r.road) + _t(" και ") + shortRoad(other);
  });
  out.forEach(function(r){ if(!r.label) r.label = r.road ? shortRoad(r.road) : ""; });
  return out;
}
// The "main" one is the usual route (usualRoad) if TomTom found it, otherwise the fastest.
// Alternative: the fastest of the others, only if it saves more than altGainMin minutes.
function pick(routes){
  if(!routes || !routes.length) return null;
  var usual = (T.usualRoad || "").toLowerCase(), main = null;
  if(usual) main = routes.filter(function(r){ return (r.roads || [r.road]).slice(0, 3).some(function(x){ return x.toLowerCase().indexOf(usual) >= 0; }); })
    .sort(function(a, b){ return a.sec - b.sec; })[0] || null;
  if(!main) main = routes.slice().sort(function(a, b){ return a.sec - b.sec; })[0];
  var alt = routes.filter(function(r){ return r !== main; }).sort(function(a, b){ return a.sec - b.sec; })[0] || null;
  if(alt && main.sec - alt.sec <= (T.altGainMin || 5) * 60) alt = null;
  return { main: main, alt: alt };
}
// From the second call (without avoid): the fastest route that uses toll roads
function pickToll(routes){
  return (routes || []).filter(function(r){ return r.toll; }).sort(function(a, b){ return a.sec - b.sec; })[0] || null;
}
// Greek accusative: "Αττική Οδός" -> "Με Αττική Οδό", "Λεωφόρος Περιφερειακή Υμηττού" -> "Με Περιφερειακή Υμηττού"
function tollName(r){
  var big = (r.roads || []).filter(function(x){ return /Αττική Οδός|Περιφερειακή|Ολυμπία Οδός|Ιόνια Οδός|Εθνική|Attiki Odos|Olympia Odos|Ionia Odos/i.test(x); })[0] || r.road || "";
  big = big.replace(/^Λεωφόρος\s+/, "").replace(/Οδός$/, "Οδό");
  return big ? _t("Με ") + big : _t("Με διόδια");
}

function url(avoid){
  return "https://api.tomtom.com/routing/1/calculateRoute/" + H.lat + "," + H.lon + ":" + W.lat + "," + W.lon + "/json" +
    "?key=" + encodeURIComponent(KEY) + "&traffic=true&travelMode=car&maxAlternatives=" + (T.maxAlternatives || 2) +
    (avoid ? "&avoid=tollRoads" : "") + "&sectionType=toll" +
    "&routeRepresentation=summaryOnly&instructionsType=coded&language=" + LOCALE;
}
function call(avoid){
  return fetchT(url(avoid), {}, 20000).then(function(r){ return r.json(); }).then(function(j){
    var routes = simplify(j); if(!routes.length) throw new Error(_t("καμία διαδρομή")); return routes;
  });
}

function fetchRoute(){
  clearTimeout(timer);
  if(!active()){ DATA = null; draw(); schedule(); return; }
  if(DEMO){ DATA = { t: Date.now(), routes: demo(), tolls: T.compareTolls === false ? null : demoTolls(), stale: false }; draw(); schedule(); return; }
  if(!KEY || !W.lat || !W.lon){ draw(); schedule(); return; }
  if(busy) return; busy = true;
  var avoid = T.avoidTolls !== false;
  call(avoid).then(function(routes){
    // comparison: a second call only if the main one avoids tolls. If it fails, the main one stays.
    var cmp = avoid && T.compareTolls !== false ? call(false).catch(function(){ return null; }) : Promise.resolve(null);
    return cmp.then(function(tolls){
      DATA = { t: Date.now(), routes: routes, tolls: tolls, stale: false };
      store("traffic", DATA); mark("TomTom", true);
      draw(); schedule();
    });
  }).catch(function(e){
    // keeps the latest data (if from the same day) and retries in 1 minute
    var saved = loadSaved();
    if(!DATA && saved) DATA = saved;
    if(DATA) DATA.stale = true;
    mark("TomTom", false, e.message);
    draw();
    timer = setTimeout(fetchRoute, 60000);
  }).then(function(){ busy = false; });
}
function loadSaved(){
  var o = load("traffic");   // load/store from dashboard.html (localStorage)
  return o && o.v && new Date(o.v.t).toDateString() === new Date().toDateString() ? o.v : null;
}
// Next call: every everyMin inside the window. Outside it: a check every minute (without a call) so that it starts on time.
function schedule(){
  clearTimeout(timer);
  timer = setTimeout(fetchRoute, active() ? (T.everyMin || 3) * 60000 : 60000);
}

function tollLine(main){
  if(T.compareTolls === false || !DATA || !DATA.tolls) return "";
  var t = pickToll(DATA.tolls); if(!t) return "";
  var tmin = Math.round(t.sec / 60), gain = Math.round((main.sec - t.sec) / 60), win = gain > (T.tollGainMin || 10);
  return '<div class="tr-toll' + (win ? ' win' : '') + '"><span>' + esc(tollName(t)) + ': <b>' + tmin + _t('&nbsp;λεπ.</b> (διόδια)') +
    (gain >= 1 ? ' · ' + gain + _t('&nbsp;λεπ. πιο γρήγορα') : '') + '</span></div>';
}
function draw(){
  var box = $("r-traffic"), card = $("c-route");
  if(!box) return;
  var p = DATA && active() ? pick(DATA.routes) : null;
  // on the office morning the card always stays (it is in place of the buses), with a message if there is no data yet
  var keep = commute();
  if(card) card.className = card.className.replace(/\s*\btr-off\b/g, "") + (p || keep ? "" : " tr-off");
  if(!p){
    box.innerHTML = !DEMO && !KEY ? (active() || keep ? _t('<div class="tr-src">Χρόνος διαδρομής: λείπει το TOMTOM_KEY στο dashboard-secrets.js.</div>') : "") :
      keep ? '<div class="muted">' + (active() ? _t("Υπολογισμός διαδρομής...") : _t("Ο χρόνος διαδρομής φαίνεται ") + esc(T.from) + _t(" έως ") + esc(T.to) + ".") + '</div>' : "";
    if(window.frameRefresh) window.frameRefresh();
    return;
  }
  var m = p.main, min = Math.round(m.sec / 60), dmin = Math.round(m.delay / 60), cls = delayClass(dmin);
  var arr = new Date(Date.now() + m.sec * 1000);   // "if you leave now", not the time of the call
  var noToll = T.avoidTolls !== false;
  var via = (noToll ? _t("Χωρίς διόδια") : "") + (m.label ? (noToll ? _t(", μέσω ") : _t("Μέσω ")) + "<b>" + esc(m.label) + "</b>" : "");
  var html =
    '<div class="tr-top"><div class="tr-min">' + min + _t('<small>λεπ.</small></div>') +
      _t('<div class="tr-arr">Άφιξη <b>') + hm(arr) + _t('</b><br>αν φύγεις τώρα</div></div>') +
    '<div class="tr-delay ' + cls + '"><span class="dot ' + cls + '"></span>' +
      (dmin >= 1 ? _t('Κίνηση: +') + dmin + _t(' λεπ.') : _t('Χωρίς καθυστέρηση')) + '</div>' +
    '<div class="tr-via">' + via + (via ? ' · ' : '') + fmtKm(m.km) + '</div>';
  if(p.alt){
    var a = p.alt, amin = Math.round(a.sec / 60);
    html += _t('<div class="tr-alt">Πιο γρήγορα σήμερα: <b>') + esc(a.label || _t("εναλλακτική")) + '</b>, ' + amin + _t(' λεπ. (') + (min - amin) + _t(' λεπ. λιγότερα)</div>');
  }
  html += tollLine(m);
  html += '<div class="tr-src">TomTom · ' + (DATA.stale ? _t('παλιά δεδομένα, από ') : _t('ενημ. ')) + hm(new Date(DATA.t)) + '</div>';
  box.innerHTML = html;
  if(window.frameRefresh) window.frameRefresh();
}
function fmtKm(km){ return String(Math.round(km * 10) / 10).replace(".", DEC) + _t(" χλμ."); }

// For the photo frame: { min, cls } of the main route (no tolls), only inside the window
window.trafficNow = function(){
  var p = DATA && active() ? pick(DATA.routes) : null;
  if(!p) return null;
  return { min: Math.round(p.main.sec / 60), cls: delayClass(Math.round(p.main.delay / 60)), stale: !!DATA.stale };
};
(window.statusLines = window.statusLines || []).push(function(){
  if(!active()) return "";
  var p = DATA ? pick(DATA.routes) : null;
  if(!p) return "";
  var t = T.compareTolls !== false && DATA.tolls ? pickToll(DATA.tolls) : null;
  return _t("🚗 Προς δουλειά") + (T.avoidTolls !== false ? _t(" χωρίς διόδια") : "") + ": " + Math.round(p.main.sec / 60) + _t(" λεπ.") +
    (p.main.label ? _t(" μέσω ") + p.main.label : "") + (DATA.stale ? _t(" (παλιά δεδομένα)") : "") +
    (t ? "\n   " + tollName(t) + ": " + Math.round(t.sec / 60) + _t(" λεπ. (διόδια)") : "");
});

function demo(){
  var n = Date.now();
  return [
    { sec: 34 * 60, delay: 6 * 60, arr: new Date(n + 34 * 60000).toISOString(), km: 22.3, road: _t("Λεωφόρος Κωνσταντίνου Καραμανλή"), label: _t("Λ. Κωνσταντίνου Καραμανλή"), roads: [_t("Λεωφόρος Κωνσταντίνου Καραμανλή"), _t("Νέα Λεωφόρος Σπάτων")] }
  ];
}
function demoTolls(){
  var win = /[?&]tollwin=1/.test(location.search), n = Date.now();
  return demo().concat([
    { sec: (win ? 22 : 31) * 60, delay: 2 * 60, arr: new Date(n + 31 * 60000).toISOString(), km: 27.0, road: _t("Αττική Οδός"), label: _t("Αττική Οδός"), roads: [_t("Αττική Οδός"), _t("Κιάφας")], toll: true }
  ]);
}

// starts shortly after renderRoute, so that #r-traffic exists
setTimeout(fetchRoute, 1500);
setInterval(draw, 60000);   // "arrive if you leave now" moves on with the clock, without a new call
})();
