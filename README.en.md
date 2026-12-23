# Tablet dashboard

[Ελληνικά](README.md) | **English**

Turns an old Android tablet into a digital photo frame and home display: iCloud photos, commute time, weather, news, Athens city buses (OASA), calendar, Spotify, on-duty pharmacies and air quality. It is a single HTML page that runs locally in [Fully Kiosk Browser](https://www.fully-kiosk.com/), with no server, no build step and no subscriptions.

Made for the Huawei MediaPad T3 10 (Android 8) in landscape, 1280x800. It works on any tablet with a Chrome 100 or later WebView.

> **If you are outside Greece:** set `LANG: "en"` in `dashboard-config.js` (or add `?lang=en` to the address) for English on the screen and in Telegram. The screenshots below show the Greek version. The buses (OASA, Athens), the on-duty pharmacies (vrisko.gr) and the public holidays are specific to Greece, and part of the news comes from Greek sites (change the feeds in `CONFIG.NEWS`).

![Photo frame](docs/screenshots/frame.png)

## Screens

| | |
| --- | --- |
| ![Photo frame with commute time](docs/screenshots/frame-traffic.png) | ![Main screen](docs/screenshots/main.png) |
| **Photo frame:** all day. Overlaid only when needed: commute time, rain, earthquake | **One tap:** the dashboard, light during the day |
| ![Dark theme](docs/screenshots/dark.png) | ![Outdoors](docs/screenshots/screen4.png) |
| **After sunset:** dark theme | **Screen 4:** plant watering, running, planes, earthquakes |
| ![Pharmacies and air](docs/screenshots/screen2.png) | ![Month calendar](docs/screenshots/screen3.png) |
| **Swipe left:** on-duty pharmacies, air quality and data source status | **Swipe left again:** month calendar and upcoming events |
| ![Morning mode](docs/screenshots/morning.png) | ![Night](docs/screenshots/night.png) |
| **Morning (weekdays 06:30 to 09:30):** buses shown large. Monday to Wednesday 07:30-08:10: one fixed screen with the commute time in place of the buses | **Night:** only the clock, weather and an on-duty pharmacy |

The screenshots use demo data (`?demo=1`) and drawn pictures instead of real photos.

## What it does

- **Weather** from [Open-Meteo](https://open-meteo.com/): current conditions, hourly rain, 3-day forecast, wind, UV and pollen.
- **News** from RSS, scrolling automatically. Tap a story to send it to your phone via Telegram.
- **OASA buses** in real time, for as many stops as you like. Tap the card for a map with the routes and live bus positions.
- **Calendar** from iCal: iCloud, Google, Outlook and Greek public holidays. A small month on the main screen and a large one on its own screen.
- **Spotify:** while music is playing, the "Coffee corner" card becomes "Now playing", with playback buttons. The buttons need Premium.
- **On-duty pharmacies** from vrisko.gr, sorted by distance.
- **Telegram commands** (buttons below the chat and a `/` menu, or `help`): `refresh` reloads the page, `status` replies with the temperature, battery, photos and, in the morning, the commute time. `timer 10` starts a 10-minute countdown, `timer stop` stops it, and "⏱ Done" arrives when time is up.
- **With our own kiosk app** (`kiosk-app` folder, a separate repo that is not published on GitHub), also in Telegram:
  - `screenshot`: a picture of the screen.
  - `health`: battery, memory, Wi-Fi.
  - `camera` and `video`: a photo or video of the room, only when you ask for it, with an on-screen indicator.
  - `update`: downloads the dashboard files that changed on GitHub, leaving config/secrets alone, with automatic rollback if something goes wrong.
  - `rollback`: returns to the previous version.

  Also:
  - error reports (crashes, power cuts, Wi-Fi, data sources that do not respond);
  - a Wi-Fi watchdog;
  - night brightness.

  Settings are in `CONFIG.KIOSK` and `CONFIG.UPDATE`. The repo used by `update` is set as `UPDATE_REPO` in `dashboard-config.js`.
- **Digital photo frame** (the default screen all day): photos from a shared iCloud album, one per minute with a simple crossfade. A bottom strip shows the clock, temperature and next event, plus rain, earthquake or commute time only when needed. One tap shows the dashboard; after 3 minutes without a touch it returns to the frame. On office days (Monday to Wednesday 07:30-08:10, `CONFIG.COMMUTE`) the morning screen opens by itself: a single screen, with no swiping, no page dots and no return to the frame.
- **iCloud photos** straight from the tablet (CloudKit, like the album's web page), with no computer involved. They are downloaded once, resized to 1280x800 and kept on the tablet (IndexedDB). It checks for new ones every 30 minutes. If the link stops working, it carries on with the photos it has and says so in the System card and in the Telegram `status`.
- **Videos in the frame:** the album's videos play between photos, always muted and streamed (they are not stored on the tablet). They play for at most `FRAME.videoMaxSec` seconds (15 by default). If a video does not start, the photo stays and the frame moves on to the next item. This needs autoplay without a touch in the kiosk app's WebView (`setMediaPlaybackRequiresUserGesture(false)`). Turn it off with `FRAME.videos: false`.
- **Commute time** from the [TomTom Routing API](https://developer.tomtom.com/routing-api/documentation): a toll-free main route (`avoid=tollRoads`) with minutes, arrival time if you leave now, traffic delay and route name. Below it, a small comparison with the fastest toll route (e.g. "Via Attiki Odos: 31 min (tolls)"), highlighted when it saves more than 10 minutes. Only Monday to Wednesday 07:30-08:20, every 3 minutes (two calls, or one with `compareTolls: false`). No calls outside that window. After 08:10 the time stays in the frame's strip.
- **Timer** (top right button): a countdown with presets and a stopwatch with laps. At the end it sounds for 30 seconds or until you touch the screen, with a gentle flash. While running it shows in the top bar, on the photo frame and on the night screen, and it survives a page reload.
- **Greek or English** on the screen and in Telegram: `LANG` in `dashboard-config.js`.
- **Light theme by day, dark after sunset** (times from Open-Meteo).

The design follows Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/): text readable from a distance, touch targets of at least 44 pt, colour that never carries information on its own, and motion that stops with "Reduce Motion".

## Files

```
dashboard/
  dashboard.html                 page, styles and main cards (CONFIG with defaults)
  dashboard-i18n.js              English texts (LANG: "en")
  dashboard-extras.js            air, pharmacies, swipeable screens, night, Telegram commands
  dashboard-calendar.js          iCal calendars (with RRULE recurrence), small and large month
  dashboard-spotify.js           "Now playing" card
  dashboard-busmap.js            bus map (Leaflet, Esri Dark Gray tiles)
  dashboard-outdoor.js           screen 4 "Outdoors": watering, running, planes, earthquakes
  dashboard-frame.js             photo frame, iCloud photos, day and night theme
  dashboard-traffic.js           commute time (TomTom)
  dashboard-timer.js             timer: countdown and stopwatch with laps
  dashboard-ai.js                Gemini chat in Telegram (off by default)
  dashboard-kiosk.js             bridge to our own kiosk app: screenshot, health, brightness
  dashboard-config.example.js    template for personal settings
  dashboard-secrets.example.js   template for secrets (TomTom key, album link)
tools/
  spotify-auth.mjs               one-time Spotify sign-in, to get the refresh token
```

## Installation

1. **Settings.** Copy `dashboard/dashboard-config.example.js` to `dashboard/dashboard-config.js` and `dashboard/dashboard-secrets.example.js` to `dashboard/dashboard-secrets.js`, and fill in what you want. Anything left empty simply does not appear. Both files are in `.gitignore` and are never uploaded. Times, days and limits are changed in `CONFIG` in `dashboard.html` (COMMUTE, FRAME, ICLOUD, TOMTOM, TIMER, THEME).
2. **Try it on a computer.** Open `dashboard/dashboard.html` in a browser. Add `?demo=1` to the end of the address to see demo data.
3. **On the tablet.** Enable USB debugging and copy the files:
   ```
   adb push dashboard/dashboard.html dashboard/dashboard-i18n.js dashboard/dashboard-extras.js dashboard/dashboard-calendar.js dashboard/dashboard-spotify.js dashboard/dashboard-busmap.js dashboard/dashboard-outdoor.js dashboard/dashboard-frame.js dashboard/dashboard-traffic.js dashboard/dashboard-kiosk.js dashboard/dashboard-ai.js dashboard/dashboard-timer.js dashboard/dashboard-config.js dashboard/dashboard-secrets.js /sdcard/Download/
   ```
   Instead of adb, you can also copy them over USB to the Download folder.
   The WebView caches the .js files: when you change one, also change the `?v=...` in the `<script>` lines of `dashboard.html`.
4. **Fully Kiosk.** Start URL: `file:///sdcard/Download/dashboard.html`. Enable Fullscreen, Keep Screen On, Launch on Boot and landscape orientation. The free version is enough.
5. **Photos.** On the iPhone: Photos > a shared album > People > "Public link". The link (in the form `https://photos.icloud.com/shared/album/...`) goes in `ICLOUD_ALBUM_URL` in `dashboard-secrets.js`. Anything you add to the album appears in the frame within 30 minutes.
6. **Commute time (optional).** Put a free key from [developer.tomtom.com](https://developer.tomtom.com/) in `TOMTOM_KEY` in `dashboard-secrets.js`, and your office coordinates in `CONFIG.WORK`.

### Telegram
Create a bot with [@BotFather](https://t.me/BotFather), send it a message, and get the chat id from `https://api.telegram.org/bot<token>/getUpdates`. Both go in `TELEGRAM` in the config. The tablet accepts commands only from that chat.

### Spotify
1. At [developer.spotify.com](https://developer.spotify.com/dashboard), create an app with the Redirect URI `http://127.0.0.1:8888/callback` and the **Web API** option.
2. Put the Client ID and Client secret in the config.
3. Run:
   ```
   CLIENT_ID=... CLIENT_SECRET=... node tools/spotify-auth.mjs dashboard/dashboard-config.js
   ```
4. Open the link it prints and press "Agree". The refresh token is written to the config automatically.

### Calendars
- **iCloud:** on the iPhone, Calendar > (i) > Public Calendar.
- **Google:** Calendar settings > "Secret address in iCal format".
- **Outlook:** Settings > Shared calendars > Publish > ICS.

All of them give read-only access. The page runs from `file://`, so the WebView reads them directly, without a proxy.

## Notes

- Everything you put in `dashboard-config.js` and `dashboard-secrets.js` (tokens, calendar links, TomTom key, album link) is stored as plain text on the tablet.
- The public link of an iCloud album shows the photos and the owner's name and email to anyone who has it. The photos also keep their GPS data. Keep the tablet at home, and change the keys if you give it to someone.
- [fsa-efimeries.gr](https://fsa-efimeries.gr/) does not open on Android 8, because that version does not recognise its certificate authority. That is why the pharmacies come from vrisko.gr.
- OASA data comes from the public telematics.oasa.gr API, weather from Open-Meteo, holidays from Google's public calendar, photos from Apple's CloudKit (the same call the album's web page makes) and traffic from TomTom.
- CloudKit for shared albums is not an officially documented API. If Apple changes it, the frame carries on with the photos it has and says so in the System card.

## Licence

[MIT](LICENSE): free to use, modify and distribute, as long as the copyright notice is kept.
