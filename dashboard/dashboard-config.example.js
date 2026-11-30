/* dashboard-config.example.js: TEMPLATE
   Copy it to dashboard-config.js, fill in your values and copy it to the tablet with the other files.
   dashboard-config.js is never committed to GitHub (.gitignore). Anything left empty simply does not show. */
var LOCAL = {
  // Values that override the matching ones in CONFIG in dashboard.html
  CONFIG: {
    NAME: "",                                                    // for the "Good evening, ..." greeting (in the vocative case)
    LOCATION: { name: "Αθήνα", lat: 37.9755, lon: 23.7348 },     // weather, air quality, pharmacy distances
    OASA_STOPS: [
      // stop code from telematics.oasa.gr. daily: how many arrivals in the regular layout (3 slots in total)
      { code: "790038", label: "Προς Αθήνα", lines: [], daily: 2 },
      { code: "790026", label: "Προς Αρτέμιδα", lines: [], daily: 2 }
    ],
    WORK: { label: "Γραφείο", address: "", lat: null, lon: null },
    // Bus map: where it opens, e.g. { lat: 37.9755, lon: 23.7348, zoom: 14 }. null = fit stops and buses.
    // To get the value: open the map, zoom as you like and run window.busMapView() in the console.
    BUSMAP_VIEW: null,
    VPN: { homeIspKeywords: [], appPackage: "com.nordvpn.android" }
  },

  // Pharmacies on duty: the page for your area, e.g. "https://www.vrisko.gr/efimeries-farmakeion/<area>/"
  PHARM_URL: "",

  // Telegram bot: token from @BotFather, chatId from https://api.telegram.org/bot<token>/getUpdates
  TELEGRAM: { botToken: "", chatId: "" },

  // iCal calendars (iCloud public link, Google "secret address in iCal format", Outlook ICS).
  // Colours are always shown with the name. Avoid green/yellow/red (they mean status).
  CALENDARS: [
    // { name: "Home", color: "#64d2ff", url: "webcal://..." },
    // { name: "Work", color: "#bf9cff", url: "https://.../calendar.ics" },
    { name: "Αργίες", color: "#ff8fb1", url: "https://calendar.google.com/calendar/ical/el.greek%23holiday%40group.v.calendar.google.com/public/basic.ics" }
  ],

  // Remote update (Telegram "update", kiosk-app only): the GitHub repo, as "user/repo"
  UPDATE_REPO: "",

  // Spotify: an app on developer.spotify.com with Redirect URI http://127.0.0.1:8888/callback.
  // Get the refreshToken with: CLIENT_ID=... CLIENT_SECRET=... node tools/spotify-auth.mjs dashboard/dashboard-config.js
  SPOTIFY: { clientId: "", clientSecret: "", refreshToken: "" }
};
