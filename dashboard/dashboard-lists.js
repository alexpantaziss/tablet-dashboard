/* dashboard-lists.js: ψώνια και γενέθλια. Μπαίνουν από το Telegram και μένουν στο tablet (localStorage).

   Ψώνια
   - «ψώνια γάλα, καφές» προσθέτει, «ψώνια» δείχνει τη λίστα, «ψώνια σβήσε γάλα» και «ψώνια σβήσε όλα» σβήνουν.
   - Στο dashboard η λίστα παίρνει τη θέση του Coffee corner όσο έχει κάτι (όσο παίζει Spotify, μπαίνει κάτω από τις ειδήσεις).
     Ένα άγγιγμα = «το πήρα». Σβήνει μετά από λίγα δευτερόλεπτα, και ένα δεύτερο άγγιγμα το επαναφέρει.
   Γενέθλια
   - «γενέθλια Μαρία 14/3/1988» (το έτος προαιρετικό), «γενέθλια» δείχνει τα επόμενα, «γενέθλια σβήσε Μαρία» σβήνει.
   - Και από το dashboard-config.js: LOCAL.BIRTHDAYS.
   - Φαίνονται στην κορνίζα (την ίδια μέρα και την προηγούμενη), στο ημερολόγιο και στην οθόνη «Αύριο».
     Μήνυμα στο Telegram την προηγούμενη μέρα και την ίδια, από CONFIG.BIRTHDAYS.telegramFrom. */
(function(){
"use strict";
var root = document.documentElement;
function plain(s){ return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
function parts(s){ return s.split(/[,\n;]+/).map(function(x){ return x.trim(); }).filter(Boolean); }
var DEL = /^(σβησε|σβησ'?|διαγραφη|διαγραψε|βγαλε|delete|remove)(\s+|$)/;
var ALL = /^(ολα|ολη|ολες|all)$/;

/* =====================================================================
   Ψώνια: [{ t: "Γάλα", done: 0 ή ώρα που πατήθηκε }]
   ===================================================================== */
var MAX_ITEMS = 40, MAX_LEN = 60, DONE_MS = 6000;
var SHOP = DEMO ? ["Γάλα", "Καφές", "Ντομάτες", "Χαρτί κουζίνας", "Ελαιόλαδο"].map(function(t){ return { t: t, done: 0 }; })
                : ((load("shop") || {}).v || []).filter(function(x){ return !x.done; });
var css =
  "#c-shop{display:none;grid-area:coffee;padding-bottom:.75rem}" +
  "html.shop-on body.daily #c-shop{display:flex} html.shop-on body.daily #c-coffee{display:none}" +
  /* μαζί με το Spotify: στο κάτω μέρος της στήλης των ειδήσεων */
  "html.shop-on.spot-on body.daily #c-shop{grid-area:news;align-self:end;height:10.5rem;margin-top:-10.5rem}" +   /* μηδενικό ύψος για το πλέγμα, να μη στριμώχνει το ημερολόγιο */
  "html.shop-on.spot-on body.daily #c-news{align-self:start;height:calc(100% - 11.375rem)}" +
  "#shop-body{display:flex;flex-wrap:wrap;align-content:flex-start;gap:.5rem;overflow-y:auto;-webkit-overflow-scrolling:touch}" +
  "#shop-body::-webkit-scrollbar{width:0}" +
  ".sh-i{display:inline-flex;align-items:center;gap:.5rem;max-width:100%;min-height:2.75rem;padding:0 1rem 0 .75rem;border:0;border-radius:999px;" +
    "background:var(--surface-2);color:var(--text);font:inherit;font-size:1.1875rem;font-weight:500;cursor:pointer}" +
  ".sh-i i{flex:0 0 auto;width:1.375rem;height:1.375rem;border-radius:50%;border:2px solid var(--text-3);font-style:normal;font-size:1rem;line-height:1.125rem;text-align:center}" +
  ".sh-i span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".sh-i.done span{text-decoration:line-through;color:var(--text-3)}" +
  ".sh-i.done i{background:var(--ok);border-color:var(--ok);color:var(--surface)}";
var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

function open(){ return SHOP.filter(function(x){ return !x.done; }); }
function saveShop(){ if(!DEMO) store("shop", SHOP); drawShop(); }
function drawShop(){
  root.classList.toggle("shop-on", SHOP.length > 0);
  $("shop-n").textContent = open().length ? "άγγιξε ό,τι πήρες" : "όλα έτοιμα";
  $("shop-body").innerHTML = SHOP.map(function(x, i){
    return '<button type="button" class="sh-i' + (x.done ? " done" : "") + '" data-i="' + i + '" aria-pressed="' + !!x.done + '"><i>' + (x.done ? "✓" : "") + '</i><span>' + esc(x.t) + '</span></button>';
  }).join("");
}
var sweepT = null;
function sweep(){
  clearTimeout(sweepT);
  var now = Date.now(), n = SHOP.length;
  SHOP = SHOP.filter(function(x){ return !x.done || now - x.done < DONE_MS; });
  if(SHOP.length !== n) saveShop();
  if(SHOP.some(function(x){ return x.done; })) sweepT = setTimeout(sweep, 1000);
}
$("shop-body").addEventListener("click", function(e){
  var b = e.target.closest(".sh-i"); if(!b) return;
  var x = SHOP[+b.getAttribute("data-i")]; if(!x) return;
  x.done = x.done ? 0 : Date.now();
  // όσο σημειώνεις, κανένα δεν φεύγει: ο χρόνος μετράει από το τελευταίο άγγιγμα και τα κουμπιά δεν μετακινούνται
  SHOP.forEach(function(y){ if(y.done) y.done = Date.now(); });
  saveShop(); clearTimeout(sweepT); sweepT = setTimeout(sweep, DONE_MS);
});
function shopText(){
  var L = open(); if(!L.length) return "🛒 Η λίστα είναι άδεια.\nΠροσθήκη: ψώνια γάλα, καφές";
  return "🛒 Ψώνια (" + L.length + "):\n" + L.map(function(x){ return "• " + x.t; }).join("\n");
}
function shopCmd(arg){
  if(!arg) return shopText();
  if(DEL.test(plain(arg))){
    var names = parts(arg.replace(/^\S+\s*/, ""));
    if(!names.length) return "Γράψε τι να σβήσω: ψώνια σβήσε γάλα, ή ψώνια σβήσε όλα";
    if(names.length === 1 && ALL.test(plain(names[0]))){ SHOP = []; saveShop(); return "🛒 Άδειασε η λίστα."; }
    var miss = names.filter(function(n){
      var p = plain(n), k = SHOP.length; SHOP = SHOP.filter(function(x){ return plain(x.t) !== p; }); return SHOP.length === k;
    });
    saveShop();
    return (miss.length ? "Δεν βρήκα: " + miss.join(", ") + "\n\n" : "") + shopText();
  }
  var full = 0;
  parts(arg).forEach(function(t){
    t = t.slice(0, MAX_LEN); t = t.charAt(0).toUpperCase() + t.slice(1);
    var same = SHOP.filter(function(x){ return plain(x.t) === plain(t); })[0];
    if(same){ same.done = 0; return; }
    if(SHOP.length >= MAX_ITEMS){ full++; return; }
    SHOP.push({ t: t, done: 0 });
  });
  saveShop();
  return shopText() + (full ? "\n\nΔεν χώρεσαν " + full + ": η λίστα παίρνει έως " + MAX_ITEMS + "." : "");
}
drawShop();

/* =====================================================================
   Γενέθλια: [{ n: "Μαρία", d: 14, m: 3, y: 1988 ή 0 }]
   ===================================================================== */
function parseDay(s){
  var m = /^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{4}))?$/.exec(String(s).trim()); if(!m) return null;
  var d = +m[1], mo = +m[2], y = +m[3] || 0, t = new Date(y || 2000, mo - 1, d);      // το 2000 είναι δίσεκτο: δέχεται 29/2
  if(t.getMonth() !== mo - 1 || t.getDate() !== d || (y && (y < 1900 || t > new Date()))) return null;
  return { d: d, m: mo, y: y };
}
var FIXED = ((window.LOCAL && LOCAL.BIRTHDAYS) || []).map(function(b){
  var p = parseDay(b.date); if(!p || !b.name) return null; p.n = String(b.name); return p;
}).filter(Boolean);
var OWN = DEMO ? [] : (load("bdays") || {}).v || [];
if(DEMO){ var dt = new Date(); dt.setDate(dt.getDate() + 1); FIXED = [{ n: "Μαρία", d: dt.getDate(), m: dt.getMonth() + 1, y: 1988 }]; }
function people(){   // όποιος μπήκε από το Telegram υπερισχύει του config
  return OWN.concat(FIXED.filter(function(f){ return !OWN.some(function(o){ return plain(o.n) === plain(f.n); }); }));
}
function onYear(b, y){ return b.d === 29 && b.m === 2 && new Date(y, 1, 29).getMonth() !== 1 ? new Date(y, 1, 28) : new Date(y, b.m - 1, b.d); }
function midnight(n){ var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate() + (n || 0)); }
function next(b){ var t = midnight(), d = onYear(b, t.getFullYear()); return d < t ? onYear(b, t.getFullYear() + 1) : d; }
function label(b, day){ var a = b.y ? day.getFullYear() - b.y : 0; return b.n + (a > 0 ? " (" + a + ")" : ""); }
function onDay(n){ var t = +midnight(n); return people().filter(function(b){ return +next(b) === t; }).map(function(b){ return label(b, next(b)); }); }

// Για το ημερολόγιο: ολοήμερα γεγονότα, από πέρυσι έως σε δύο χρόνια
window.bdayEvents = function(){
  var y = new Date().getFullYear(), out = [];
  people().forEach(function(b){
    for(var k = y - 1; k <= y + 2; k++){
      if(b.y && k <= b.y) continue;
      var s = onYear(b, k); out.push({ title: "🎂 " + label(b, s), start: s, end: new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1), allDay: true, ex: [], cal: -1 });
    }
  });
  return out;
};
// Για την κορνίζα. Στην οθόνη «Αύριο» τα αυριανά φαίνονται ήδη στο πρόγραμμα.
window.bdayNow = function(){
  var a = onDay(0); if(a.length) return "🎂 Σήμερα " + a.join(", ");
  if(window.tomorrowOn && tomorrowOn()) return "";
  a = onDay(1); return a.length ? "🎂 Αύριο " + a.join(", ") : "";
};
function bdaysChanged(){ store("bdays", OWN); if(window.calRebuild) calRebuild(); if(window.frameRefresh) frameRefresh(); }
function bdayText(){
  var t = +midnight(), L = people().map(function(b){ return { b: b, at: next(b) }; }).sort(function(p, q){ return p.at - q.at; });
  if(!L.length) return "🎂 Δεν έχω γενέθλια ακόμα.\nΠροσθήκη: γενέθλια Μαρία 14/3/1988 (το έτος προαιρετικό)";
  return "🎂 Επόμενα γενέθλια:\n" + L.map(function(x){
    var n = Math.round((x.at - t) / 86400000);
    return "• " + x.at.getDate() + "/" + (x.at.getMonth() + 1) + " " + label(x.b, x.at) + (n === 0 ? ", σήμερα!" : n === 1 ? ", αύριο" : n <= 30 ? ", σε " + n + " μέρες" : "");
  }).join("\n");
}
function bdayCmd(arg){
  if(!arg) return bdayText();
  if(DEL.test(plain(arg))){
    var p = plain(arg.replace(/^\S+\s*/, "")), k = OWN.length;
    if(!p) return "Γράψε ποιον να σβήσω: γενέθλια σβήσε Μαρία";
    OWN = OWN.filter(function(b){ return plain(b.n) !== p; });
    if(OWN.length !== k) bdaysChanged();
    if(FIXED.some(function(b){ return plain(b.n) === p; })) return "Υπάρχει στο dashboard-config.js (BIRTHDAYS). Σβήνεται μόνο από εκεί.";
    return OWN.length === k ? "Δεν βρήκα τέτοιο όνομα.\n\n" + bdayText() : "🎂 Σβήστηκε.\n\n" + bdayText();
  }
  var bad = [], added = 0;
  parts(arg).forEach(function(s){
    var m = /^(.*?)[\s:]+(\d{1,2}\s*[\/.\-]\s*\d{1,2}(?:\s*[\/.\-]\s*\d+)?)$/.exec(s), d = m && parseDay(m[2]), n = m && m[1].trim().slice(0, 40);
    if(!d || !n){ bad.push(s); return; }
    OWN = OWN.filter(function(b){ return plain(b.n) !== plain(n); }); d.n = n; OWN.push(d); added++;
  });
  if(added) bdaysChanged();
  return (bad.length ? "Δεν κατάλαβα: " + bad.join(", ") + "\nΓράψε όνομα και ημερομηνία, π.χ. γενέθλια Μαρία 14/3/1988\n\n" : "") + (added || !bad.length ? bdayText() : "");
}

/* ---- Υπενθύμιση στο Telegram: μία φορά την προηγούμενη μέρα και μία την ίδια ---- */
var BD = CONFIG.BIRTHDAYS || {}, sending = false;
function remind(){
  if(DEMO || sending || !BD.telegramFrom || typeof TELEGRAM === "undefined" || !TELEGRAM.botToken || !TELEGRAM.chatId) return;
  if(!inWindow(BD.telegramFrom, "23:00", new Date())) return;
  var sent = (load("bday_sent") || {}).v || [], lines = [], keys = [];
  [1, 0].forEach(function(n){
    var L = onDay(n), k = n + "|" + midnight(n).toDateString() + "|" + L.join(",");
    if(!L.length || sent.indexOf(k) >= 0) return;
    keys.push(k); lines.push(n ? "🎂 Αύριο έχει γενέθλια: " + L.join(", ") : "🎉 Σήμερα έχει γενέθλια: " + L.join(", ") + ". Πάρε ένα τηλέφωνο!");
  });
  if(!lines.length) return;
  sending = true;
  fetchT("https://api.telegram.org/bot" + TELEGRAM.botToken + "/sendMessage?chat_id=" + encodeURIComponent(TELEGRAM.chatId) + "&text=" + encodeURIComponent(lines.join("\n")), {}, 15000)
    .then(function(){ store("bday_sent", sent.concat(keys).slice(-20)); }).catch(function(){}).then(function(){ sending = false; });
}
setTimeout(remind, 20000); setInterval(remind, 10 * 60000);

/* =====================================================================
   Telegram
   ===================================================================== */
var RE_SHOP = /^(ψωνια|λιστα|shop|shopping|psonia)(?=[\s:,]|$)/, RE_BDAY = /^(γενεθλια|birthdays?|genethlia)(?=[\s:,]|$)/;
window.tgDataCmd = function(c){ var p = plain(c); return RE_SHOP.test(p) || RE_BDAY.test(p); };
var prevCmd = window.tgCommand;
window.tgCommand = function(c, text){
  var p = plain(c), arg = String(text || c).trim().replace(/^[^\s:,]+[\s:,]*/, "");
  if(RE_SHOP.test(p)) return shopCmd(arg);
  if(RE_BDAY.test(p)) return bdayCmd(arg);
  return prevCmd ? prevCmd(c, text) : null;
};
if(window.calRebuild) calRebuild();          // το ημερολόγιο φορτώνει πριν από αυτό το αρχείο
if(window.frameRefresh) frameRefresh();
})();
