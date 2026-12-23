/* dashboard-config.example.js: ΠΡΟΤΥΠΟ
   Αντίγραψέ το ως dashboard-config.js, συμπλήρωσε τις τιμές σου και ανέβασέ το στο tablet μαζί με τα υπόλοιπα.
   Το dashboard-config.js δεν ανεβαίνει ποτέ στο GitHub (.gitignore). Ό,τι αφήσεις κενό απλώς δεν εμφανίζεται.

   TEMPLATE. Copy it as dashboard-config.js, fill in your values and copy it to the tablet with the other files.
   dashboard-config.js is never uploaded to GitHub (.gitignore). Anything left empty simply does not appear. */
var LOCAL = {
  // Τιμές που αντικαθιστούν τις αντίστοιχες του CONFIG στο dashboard.html | Values that replace those in CONFIG in dashboard.html
  CONFIG: {
    LANG: "el",                                                  // γλώσσα | language: "el" ή/or "en"
    NAME: "",                                                    // για το "Καλησπέρα, ..." (σε κλητική) | for "Good evening, ..."
    LOCATION: { name: "Αθήνα", lat: 37.9755, lon: 23.7348 },     // καιρός, αέρας, αποστάσεις φαρμακείων | weather, air, pharmacy distances
    OASA_STOPS: [
      // κωδικός στάσης από το telematics.oasa.gr. daily: πόσες αφίξεις στην απλή λειτουργία (σύνολο 3 θέσεις)
      // stop code from telematics.oasa.gr. daily: how many arrivals in daily mode (3 rows in total)
      { code: "790038", label: "Προς Αθήνα", lines: [], daily: 2 },
      { code: "790026", label: "Προς Αρτέμιδα", lines: [], daily: 2 }
    ],
    WORK: { label: "Γραφείο", address: "", lat: null, lon: null },
    // Χάρτης λεωφορείων: πού ανοίγει, π.χ. { lat: 37.9755, lon: 23.7348, zoom: 14 }. null = χωράνε στάσεις και λεωφορεία.
    // Bus map: where it opens. null = fit the stops and buses.
    // Για την τιμή: άνοιξε τον χάρτη, ζούμαρε όπως θες και τρέξε window.busMapView() στην κονσόλα.
    // To get the value: open the map, zoom as you like and run window.busMapView() in the console.
    BUSMAP_VIEW: null,
    VPN: { homeIspKeywords: [], appPackage: "com.nordvpn.android" }
  },

  // Εφημερεύοντα φαρμακεία: η σελίδα της περιοχής σου, π.χ. "https://www.vrisko.gr/efimeries-farmakeion/<περιοχή>/"
  // On-duty pharmacies: the page for your area (Greece only)
  PHARM_URL: "",

  // Telegram bot: token από @BotFather, chatId από το https://api.telegram.org/bot<token>/getUpdates
  // Telegram bot: token from @BotFather, chatId from that address
  TELEGRAM: { botToken: "", chatId: "" },

  // Ημερολόγια iCal (δημόσιο link iCloud, "Μυστική διεύθυνση iCal" του Google, ICS του Outlook).
  // iCal calendars (iCloud public link, Google "Secret address in iCal format", Outlook ICS).
  // Τα χρώματα φαίνονται πάντα μαζί με το όνομα. Απόφυγε πράσινο/κίτρινο/κόκκινο (σημαίνουν κατάσταση).
  // Colours always show with the name. Avoid green/yellow/red (they mean status).
  CALENDARS: [
    // { name: "Σπίτι", color: "#64d2ff", url: "webcal://..." },
    // { name: "Δουλειά", color: "#bf9cff", url: "https://.../calendar.ics" },
    { name: "Αργίες", color: "#ff8fb1", url: "https://calendar.google.com/calendar/ical/el.greek%23holiday%40group.v.calendar.google.com/public/basic.ics" }
  ],

  // Ενημέρωση από απόσταση (Telegram "update", μόνο με την εφαρμογή kiosk-app): το repo στο GitHub, μορφή "χρήστης/repo"
  // Remote update (Telegram "update", only with the kiosk-app): the GitHub repo, as "user/repo"
  UPDATE_REPO: "",

  // Spotify: εφαρμογή στο developer.spotify.com με Redirect URI http://127.0.0.1:8888/callback.
  // Spotify: an app at developer.spotify.com with that Redirect URI. The command below gives the refreshToken.
  // Το refreshToken βγαίνει με: CLIENT_ID=... CLIENT_SECRET=... node tools/spotify-auth.mjs dashboard/dashboard-config.js
  SPOTIFY: { clientId: "", clientSecret: "", refreshToken: "" }
};
