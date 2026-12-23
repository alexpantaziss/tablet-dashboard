/* =====================================================================
   Bridge to the home screen kiosk app (kiosk-app): window.kiosk
   - Telegram "screenshot": picture of the screen
   - Telegram "health" and a line in "status": battery, memory, Wi-Fi
   - Alert if the battery gets hot
   - Day and night brightness
   (Opening apps with automatic return is in the dashboard.html buttons.)
   In Fully or on a computer there is no window.kiosk and this file does nothing.
   ===================================================================== */
(function(){
var K = window.kiosk;
if(!K || typeof CONFIG === "undefined" || !CONFIG.KIOSK) return;
var C = CONFIG.KIOSK;
var root = document.documentElement;
// An older version of the app may not have every method: check has("name") before calling them.
function has(name){ return typeof K[name] === "function"; }
var HAS_TG = typeof TELEGRAM !== "undefined" && TELEGRAM.botToken && TELEGRAM.chatId;

function tgUrl(method){ return "https://api.telegram.org/bot" + TELEGRAM.botToken + "/" + method; }
// At night (night screen) messages arrive on the phone without a notification sound.
function quiet(){ return C.quietAtNight && document.body.className.indexOf("night") >= 0; }
// Returns true if it was sent (so that events are cleared only then).
function tgText(text){
  if(!HAS_TG) return Promise.resolve(false);
  return fetch(tgUrl("sendMessage") + "?chat_id=" + encodeURIComponent(TELEGRAM.chatId) + "&text=" + encodeURIComponent(text) +
               (quiet() ? "&disable_notification=true" : ""))
    .then(function(r){ return r.ok; }).catch(function(){ return false; });
}
function readHealth(){ try{ return JSON.parse(K.health()); }catch(e){ return {}; } }
function hhmm(){ var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }

/* ---- 1. Brightness ----------------------------------------------- */
// Checks every 5": night screen (body.night), woken by a touch (html.awake), or day.
var lastLevel = null;
function brightness(){
  var night = document.body.className.indexOf("night") >= 0;
  var awake = /\bawake\b/.test(root.className);
  var level = night ? (awake ? C.brightnessAwake : C.brightnessNight) : C.brightnessDay;
  if(level !== lastLevel){ K.setBrightness(level); lastLevel = level; }
}
brightness();
setInterval(brightness, 5000);

/* ---- 2. Tablet health ------------------------------------------ */
function wifiWord(bars){ return [_t("πολύ κακό"), _t("κακό"), _t("μέτριο"), _t("καλό"), _t("εξαιρετικό")][Math.max(0, Math.min(4, bars))]; }

function healthText(full){
  var h = readHealth(), b = h.battery || {}, m = h.memory || {}, w = h.wifi, a = h.app || {};
  var lines = [];
  if(b.tempC != null) lines.push(_t("🌡️ Μπαταρία ") + b.tempC.toFixed(1).replace(".", DEC) + "°C" + (h.cpuTempC ? _t(" · επεξεργαστής ") + Math.round(h.cpuTempC) + "°C" : ""));
  if(m.totalMB) lines.push(_t("🧠 Ελεύθερη μνήμη ") + m.freeMB + _t(" από ") + m.totalMB + " MB" + (m.low ? _t(" (χαμηλή!)") : ""));
  if(w) lines.push("📶 Wi-Fi " + wifiWord(w.bars) + " (" + w.rssi + " dBm)");
  var restarts = (a.rendererRestarts || 0) + (a.watchdogReloads || 0);
  if(full){
    if(b.percent != null) lines.push("🔋 " + b.percent + "%" + (b.plugged ? _t(", στην πρίζα") : "") + _t(", κατάσταση: ") + b.health);
    if(h.storageFreeMB != null) lines.push(_t("💾 Ελεύθερος χώρος ") + (h.storageFreeMB / 1024).toFixed(1).replace(".", DEC) + " GB");
    var up = a.deviceUpMin || 0;
    lines.push(_t("⏱️ Tablet ανοιχτό ") + (up < 60 ? up + _t(" λεπτά") : Math.floor(up / 60) + _t(" ώρ. ") + (up % 60) + _t(" λ.")) +
               _t(", εφαρμογή ") + a.version);
    lines.push(_t("🔁 Επαναφορτώσεις: ") + restarts + _t(" (σφάλματα φόρτωσης ") + (a.loadErrors || 0) + _t(", κρασαρίσματα εφαρμογής ") + (a.crashes || 0) + ")");
  } else if(restarts){
    lines.push(_t("🔁 Ξαναφόρτωσε μόνη της ") + restarts + _t(" φορές"));
  }
  return lines.join("\n");
}

// Lines in the Telegram "status" (dashboard-extras.js adds them at the end)
(window.statusLines = window.statusLines || []).push(function(){ return healthText(false); });

/* ---- 3. Alert if the battery gets hot ------------------------- */
// One alert when it goes above batteryHotC and one when it drops below batteryCoolC.
// The state is kept in localStorage, so a reload does not send the same alert again.
function checkHeat(){
  var b = readHealth().battery; if(!b || b.tempC == null) return;
  var hot = localStorage.getItem("hcc_kiosk_hot") === "1";
  var t = b.tempC.toFixed(1).replace(".", DEC);
  if(!hot && b.tempC >= C.batteryHotC){
    localStorage.setItem("hcc_kiosk_hot", "1");
    tgText(_t("🔥 Η μπαταρία του tablet είναι στους ") + t + _t("°C. Αν συνεχίσει, βγάλε το από την πρίζα για λίγο ή άφησέ το να αεριστεί."));
  } else if(hot && b.tempC <= C.batteryCoolC){
    localStorage.setItem("hcc_kiosk_hot", "0");
    tgText(_t("✅ Η μπαταρία του tablet έπεσε στους ") + t + "°C.");
  }
  if(typeof mark === "function") mark(_t("Θερμοκρασία μπαταρίας"), b.tempC < C.batteryHotC, t + "°C");
}
checkHeat();
setInterval(checkHeat, C.healthEveryMin * 60000);

/* ---- 4. Telegram: screenshot and health ---------------------------- */
function sendShot(){
  var data = K.screenshot(C.shotQuality);
  if(!data) return Promise.resolve(_t("📸 Δεν έγινε: αυτή τη στιγμή η οθόνη δεν δείχνει το dashboard (ανοιχτή άλλη εφαρμογή)."));
  return fetch(data).then(function(r){ return r.blob(); }).then(function(blob){
    var f = new FormData();
    f.append("chat_id", TELEGRAM.chatId);
    f.append("caption", _t("📸 Το tablet στις ") + hhmm());
    f.append("photo", blob, "tablet.jpg");
    return fetch(tgUrl("sendPhoto"), { method: "POST", body: f });
  }).then(function(r){ return r.json(); }).then(function(j){
    return j.ok ? "" : _t("📸 Η αποστολή απέτυχε: ") + (j.description || _t("άγνωστο σφάλμα"));
  }).catch(function(e){ return _t("📸 Η αποστολή απέτυχε: ") + e.message; });
}

/* ---- 5. Photo and video of the room ---------------------------- */
// The app captures it (with a red "● Κάμερα" indicator on screen), the page sends it, and then it is deleted.
function sendCapture(kind){
  var video = kind === "video";
  if(video) tgText(_t("🎥 Γράφω βίντεο ") + C.videoSec + _t(" δευτερολέπτων..."));
  return new Promise(function(done){
    window.kioskOnCapture = function(json){
      var r = JSON.parse(json);
      if(!r.ok){ done(_t("📷 Δεν έγινε: ") + r.error); return; }
      var data = K.readCapture(kind);
      K.deleteCapture(kind);
      fetch(data).then(function(x){ return x.blob(); }).then(function(blob){
        var f = new FormData();
        f.append("chat_id", TELEGRAM.chatId);
        f.append("caption", (video ? "🎥 " : "📷 ") + _t("Το δωμάτιο στις ") + hhmm());
        if(video) f.append("supports_streaming", "true");
        f.append(video ? "video" : "photo", blob, video ? "room.mp4" : "room.jpg");
        return fetch(tgUrl(video ? "sendVideo" : "sendPhoto"), { method: "POST", body: f });
      }).then(function(x){ return x.json(); }).then(function(j){
        done(j.ok ? "" : _t("📷 Η αποστολή απέτυχε: ") + (j.description || ""));
      }).catch(function(e){ done(_t("📷 Η αποστολή απέτυχε: ") + e.message); });
    };
    var err = K.capture(kind, C.videoSec, C.cameraFacing);
    if(err) done(_t("📷 Δεν έγινε: ") + err);
  });
}

/* ---- 6. Remote update ------------------------------------ */
// The app compares the files with GitHub and downloads those that changed (never config/secrets).
// Then it reloads. If the new page does not report that it loaded (pageOk) within 2.5 minutes, it returns to the old one by itself.
var U = CONFIG.UPDATE || {};
function runUpdate(){
  if(!U.repo) return Promise.resolve(_t("⬇️ Δεν έχει οριστεί UPDATE_REPO στο dashboard-config.js"));
  return new Promise(function(done){
    window.kioskOnUpdate = function(json){
      var r = JSON.parse(json);
      if(!r.ok){ done(_t("⚠️ Η ενημέρωση απέτυχε: ") + r.error + _t(". Τίποτα δεν άλλαξε.")); return; }
      if(!r.changed.length){ done(_t("✅ Όλα είναι ήδη ενημερωμένα") + (r.commit ? _t("\nΈκδοση: ") + r.commit : "")); return; }
      tgText(_t("⬇️ Ενημερώθηκαν: ") + r.changed.join(", ") + (r.commit ? _t("\nΈκδοση: ") + r.commit : "") +
             _t("\nΞαναφορτώνει. Αν κάτι πάει στραβά, γυρίζει μόνο του στην προηγούμενη έκδοση."))
        .then(function(){ K.reloadAfterUpdate(); });
      done("");
    };
    var err = K.update(U.repo, U.branch || "main", U.path || "dashboard");
    if(err) done(_t("⚠️ Η ενημέρωση δεν ξεκίνησε: ") + err);
  });
}
// Upgrade of the app itself from GitHub Releases (needs a tap on "Install" on the tablet)
function runAppUpdate(){
  if(!U.repo) return Promise.resolve(_t("⬆️ Δεν έχει οριστεί UPDATE_REPO στο dashboard-config.js"));
  return new Promise(function(done){
    window.kioskOnAppUpdate = function(json){
      var r = JSON.parse(json);
      if(!r.ok) done(_t("⚠️ Η αναβάθμιση της εφαρμογής δεν έγινε: ") + r.error + _t(". Μένει η ") + r.current + ".");
      else if(!r.started) done(_t("✅ Η εφαρμογή είναι ήδη στην τελευταία έκδοση (") + r.current + ").");
      else done(_t("⬆️ Κατέβηκε η έκδοση ") + r.latest + _t(" (τώρα ") + r.current + _t(").\nΠάτα «Εγκατάσταση» στο tablet μέσα σε 10 λεπτά. ") +
                _t("Η εφαρμογή ξανανοίγει μόνη της και θα σου έρθει μήνυμα στην αναφορά."));
    };
    var err = K.appUpdate(U.repo);
    if(err) done(_t("⚠️ Η αναβάθμιση δεν ξεκίνησε: ") + err);
  });
}
function runRollback(){
  var list = JSON.parse(K.rollback() || "[]");
  return list.length ? _t("↩️ Επαναφορά της προηγούμενης έκδοσης: ") + list.join(", ") + _t(". Ξαναφορτώνει.")
                     : _t("↩️ Δεν υπάρχει προηγούμενη έκδοση για επαναφορά.");
}

/* ---- 7. Error reports ----------------------------------------- */
// Every minute: app events (crashes, Wi-Fi, restarts, updates) and the page's JavaScript
// errors, in ONE message. Events are cleared only after they have been sent.
// The same JavaScript error is reported at most once every 6 hours.
function fmtTime(t){ var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
var errSeen = {}; try{ errSeen = JSON.parse(localStorage.getItem("hcc_kiosk_errs") || "{}"); }catch(e){}
function freshErrors(){
  var now = Date.now(), out = [];
  (window.__errs || []).splice(0).forEach(function(e){
    if(errSeen[e.m] && now - errSeen[e.m] < 6 * 3600000) return;
    errSeen[e.m] = now; out.push(e);
  });
  Object.keys(errSeen).forEach(function(k){ if(now - errSeen[k] > 24 * 3600000) delete errSeen[k]; });
  localStorage.setItem("hcc_kiosk_errs", JSON.stringify(errSeen));
  return out.slice(0, 5);
}
var pumping = false;
function pumpReports(){
  if(!C.reportErrors || !HAS_TG || pumping || !has("peekEvents")) return;
  var events = []; try{ events = JSON.parse(K.peekEvents()); }catch(e){}
  var errs = freshErrors();
  if(!events.length && !errs.length) return;
  var lines = events.map(function(e){ return fmtTime(e.t) + " " + e.text; })
    .concat(errs.map(function(e){ return fmtTime(e.t) + _t(" 🐞 Σφάλμα στη σελίδα: ") + e.m; }));
  pumping = true;
  tgText(_t("🛠️ Αναφορά tablet\n") + lines.join("\n")).then(function(ok){
    if(ok) K.ackEvents(events.length);
    else errs.forEach(function(e){ delete errSeen[e.m]; (window.__errs = window.__errs || []).push(e); });
    pumping = false;
  });
}
setTimeout(pumpReports, 20000);
setInterval(pumpReports, 60000);

// Sources that have not responded for a while (System card): one alert when they go down and one when they recover.
var downSince = {}, downReported = {};
function checkSources(){
  if(!C.reportErrors || typeof STATUS === "undefined") return;
  var now = Date.now();
  Object.keys(STATUS).forEach(function(k){
    if(k === _t("Θερμοκρασία μπαταρίας")) return;    // has its own alert
    var s = STATUS[k];
    if(!s.ok){
      if(!downSince[k]) downSince[k] = now;
      var min = Math.round((now - downSince[k]) / 60000);
      if(!downReported[k] && min >= C.reportDownMin){
        downReported[k] = true;
        tgText(_t("⚠️ Η πηγή «") + k + _t("» δεν απαντά εδώ και ") + min + _t(" λεπτά") + (s.note ? " (" + s.note + ")" : "") + _t(". Το dashboard δείχνει τα τελευταία δεδομένα."));
      }
    } else {
      if(downReported[k]) tgText(_t("✅ Η πηγή «") + k + _t("» απαντά ξανά."));
      delete downSince[k]; delete downReported[k];
    }
  });
}
setInterval(checkSources, 5 * 60000);

/* ---- 8. Start-up ---------------------------------------------------- */
if(has("setWifiGuard")) K.setWifiGuard(C.wifiRestartMin);
// "Loaded fine": after an update, without this the app returns to the previous version.
if(has("pageOk")) setTimeout(function(){ K.pageOk(); }, 10000);

var prevCmd = window.tgCommand;
window.tgCommand = function(c){
  if(/^(screenshot|screen|οθόνη|οθονη|στιγμιότυπο|στιγμιοτυπο)$/.test(c)) return sendShot();
  if(/^(υγεία|υγεια|health|tablet)$/.test(c)) return "📱 Tablet\n" + healthText(true);
  if(!has("capture") && /^(κάμερα|καμερα|φωτογραφία|φωτογραφια|camera|photo|βίντεο|βιντεο|video|update|ενημέρωση|ενημερωση|rollback|επαναφορά|επαναφορα)$/.test(c))
    return _t("Χρειάζεται νεότερη έκδοση της εφαρμογής Οθόνη σπιτιού (1.2).");
  if(/^(κάμερα|καμερα|φωτογραφία|φωτογραφια|camera|photo)$/.test(c)) return sendCapture("photo");
  if(/^(βίντεο|βιντεο|video)$/.test(c)) return sendCapture("video");
  if(/^(update|ενημέρωση|ενημερωση)$/.test(c)) return runUpdate();
  if(/^(rollback|επαναφορά|επαναφορα)$/.test(c)) return runRollback();
  if(/^(αναβάθμιση|αναβαθμιση|upgrade)$/.test(c))
    return has("appUpdate") ? runAppUpdate() : _t("Η αναβάθμιση από απόσταση υπάρχει από την έκδοση 1.3. Αυτή τη φορά χρειάζεται καλώδιο.");
  return prevCmd ? prevCmd(c) : null;
};
})();
