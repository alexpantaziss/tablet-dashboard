# Setup guide

This guide takes you from a tablet in a drawer to a dashboard on the wall. Every step after step 4 is optional:
skip whatever you do not need, and the matching card simply stays hidden.

- [1. Try it on your computer](#1-try-it-on-your-computer)
- [2. Create your personal files](#2-create-your-personal-files)
- [3. Prepare the tablet](#3-prepare-the-tablet)
- [4. The Home screen kiosk app](#4-the-home-screen-kiosk-app)
- [5. Photos from an iCloud shared album](#5-photos-from-an-icloud-shared-album)
- [6. Commute time (TomTom)](#6-commute-time-tomtom)
- [7. Buses](#7-buses)
- [8. Calendars](#8-calendars)
- [9. Telegram bot](#9-telegram-bot)
- [10. Spotify](#10-spotify)
- [11. Pharmacies on duty](#11-pharmacies-on-duty)
- [12. Gemini chat (optional)](#12-gemini-chat-optional)
- [Updating](#updating)

## Requirements

- An Android tablet with a WebView based on **Chrome 100 or newer** (Android 7+ with an updated
  "Android System WebView" is usually fine). Developed on a Huawei MediaPad T3 10, Android 8, 1280×800.
- Our **Home screen** kiosk app (not published yet). Without it, any kiosk browser works, e.g.
  [Fully Kiosk Browser](https://www.fully-kiosk.com/), minus the app-only features.
- A computer with `git` (and optionally `adb` and Node.js 18+ for the Spotify step).

## 1. Try it on your computer

```bash
git clone https://github.com/alexpantaziss/tablet-dashboard.git
cd tablet-dashboard
python3 -m http.server -d dashboard 8000
```

Open <http://localhost:8000/dashboard.html?demo=1>. `?demo=1` uses built-in demo data, so no keys or internet are
needed. Opening `dashboard/dashboard.html?demo=1` directly from the file system also works. Set your browser window to
1280×800 to see it exactly as the tablet does. More test URLs are listed in [architecture.md](architecture.md#test-urls).

## 2. Create your personal files

```bash
cp dashboard/dashboard-config.example.js  dashboard/dashboard-config.js
cp dashboard/dashboard-secrets.example.js dashboard/dashboard-secrets.js
```

- `dashboard-config.js` holds your location, bus stops, calendars, Telegram bot and Spotify credentials.
- `dashboard-secrets.js` holds the iCloud album link, the TomTom key and the Gemini key.

Both are listed in `.gitignore` and are never committed. Anything you leave empty is hidden.
Start by setting `LOCATION` (name, latitude, longitude): weather, air quality, sunset and distances all use it.

Timing options (morning mode, night, photo frame, timer, theme) are in `CONFIG` at the top of
`dashboard/dashboard.html`. You can change them there, or override them from `dashboard-config.js`.
See the [configuration reference](configuration.md).

## 3. Prepare the tablet

1. Update "Android System WebView" (or Chrome) from the Play Store.
2. Optional but recommended: turn on **Developer options > USB debugging** so you can copy files with `adb`.
3. Copy the files to the tablet's `Download` folder:

   ```bash
   adb push dashboard/. /sdcard/Download/
   ```

   Or connect the tablet by USB and copy the contents of the `dashboard/` folder into `Download`.

> The WebView caches `.js` files. After changing a file, bump the `?v=...` value on the `<script>` lines at the end of
> `dashboard.html` (for example to today's date) so the tablet picks up the new version.

## 4. The Home screen kiosk app

The dashboard runs in our own Android app, **Home screen**. It shows the page full screen, starts on boot, keeps the
screen on and exposes `window.kiosk` to the page, which adds:

- Telegram `screenshot`, `health`, `camera` and `video`
- day and night brightness (`KIOSK.brightnessDay`, `brightnessNight`, `brightnessAwake`)
- a Wi-Fi guard that restarts Wi-Fi when it is stuck
- remote `update` of the dashboard files from GitHub, with automatic rollback, and `upgrade` of the app itself
- error reports: crashes, power loss, Wi-Fi drops and data sources that stop answering

Set `UPDATE_REPO` in `dashboard-config.js` to the GitHub repo the app should pull the dashboard from. Your
`dashboard-config.js` and `dashboard-secrets.js` are never overwritten by an update. App settings are in
`CONFIG.KIOSK` and `CONFIG.UPDATE` (see [configuration](configuration.md#companion-kiosk-app-kiosk-and-update)).

> **The app is not published yet.** Until it is, open `file:///sdcard/Download/dashboard.html` in any kiosk browser
> (for example Fully Kiosk Browser: set it as the Start URL and turn on fullscreen, Keep Screen On, Launch on Boot and
> landscape). Everything works except the features listed above.

The page reloads itself every few hours (`REFRESH.reloadPageHours`) to stay fresh on old hardware.

## 5. Photos from an iCloud shared album

1. On an iPhone: **Photos > Albums > your shared album > People icon > Public Website** (turn it on) and copy the link.
   It looks like `https://photos.icloud.com/shared/album/...`.
2. Paste it into `ICLOUD_ALBUM_URL` in `dashboard-secrets.js`.

The tablet talks to Apple's CloudKit directly, the same way the album web page does. Each photo is downloaded once,
resized to cover 1280×800 and stored in IndexedDB. New photos show up within `ICLOUD.checkEveryMin` (30) minutes.
Videos in the album play muted between photos and are streamed, not stored (`FRAME.videos`, `FRAME.videoMaxSec`).

> The shared-album endpoint is not an official, documented API. If Apple changes it, the frame keeps showing the
> photos it already has and reports the problem on the System card and in Telegram `status`.

## 6. Commute time (TomTom)

1. Create a free account at [developer.tomtom.com](https://developer.tomtom.com/) and copy your API key from
   **Dashboard > Keys**.
2. Put it in `TOMTOM_KEY` in `dashboard-secrets.js`.
3. Set your office in `CONFIG.WORK` (`lat` and `lon`) in `dashboard-config.js`.
4. Adjust the days and time window in `CONFIG.TOMTOM` (default Monday to Wednesday, 07:30 to 08:20).

No calls are made outside the window. With `compareTolls: true` each refresh makes two calls (toll-free route and
fastest route with tolls), every 3 minutes: about 34 calls per office day, far below the free tier.

## 7. Buses

The bus card uses the public API of Athens' OASA Telematics. Find your stop code in the OASA Telematics app or on
[telematics.oasa.gr](https://telematics.oasa.gr/) and add it to `OASA_STOPS`:

```js
OASA_STOPS: [
  { code: "790038", label: "To Athens", lines: [], daily: 2 },
  { code: "790026", label: "To Artemida", lines: ["304"], daily: 1 }
]
```

`lines` filters by line number (empty = all lines). `daily` is how many arrivals of that stop appear in the regular
daytime layout. Tap the card to open the live bus map.

Outside Athens: set `OASA_STOPS: []` to hide the card. Adapters for other transit APIs are a welcome contribution.

## 8. Calendars

Add read-only iCal links to `CALENDARS` in `dashboard-config.js`:

| Provider | Where to find the link |
| --- | --- |
| iCloud | iPhone: **Calendar > (i) next to the calendar > Public Calendar** |
| Google | **Calendar settings > your calendar > Secret address in iCal format** |
| Outlook | **Settings > Calendar > Shared calendars > Publish a calendar > ICS** |

```js
CALENDARS: [
  { name: "Home",     color: "#64d2ff", url: "webcal://p01-caldav.icloud.com/published/2/..." },
  { name: "Work",     color: "#bf9cff", url: "https://outlook.office365.com/owa/calendar/.../calendar.ics" },
  { name: "Holidays", color: "#ff8fb1", url: "https://calendar.google.com/calendar/ical/el.greek%23holiday%40group.v.calendar.google.com/public/basic.ics" }
]
```

Avoid green, yellow and red: the dashboard uses them for status. Because the page runs from `file://`, the
WebView can read the feeds directly without a proxy. In a desktop browser over `http://` some feeds may be blocked by
CORS; that is expected.

For holidays in your country, replace `el.greek` with your region, e.g. `en.usa`, `en.uk`, `de.german`.

## 9. Telegram bot

1. Talk to [@BotFather](https://t.me/BotFather), send `/newbot` and copy the **token**.
2. Send any message to your new bot.
3. Open `https://api.telegram.org/bot<token>/getUpdates` and copy `message.chat.id`.
4. Put both in `TELEGRAM: { botToken: "...", chatId: "..." }` in `dashboard-config.js`.

The tablet polls the bot every 20 seconds and only accepts commands from that chat. Tapping a news headline also
sends it to this chat. The full list is in [telegram.md](telegram.md).

## 10. Spotify

1. At [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) create an app with
   Redirect URI `http://127.0.0.1:8888/callback` and select **Web API**.
2. On your computer, from the project folder, run:

   ```bash
   CLIENT_ID=... CLIENT_SECRET=... node tools/spotify-auth.mjs dashboard/dashboard-config.js
   ```

3. Open the link it prints and accept. The client ID, secret and refresh token are written into `dashboard-config.js`.
4. Copy the updated `dashboard-config.js` to the tablet.

While music plays on any device of the account, the "Coffee corner" card turns into "Now playing".
The playback buttons need Spotify Premium.

## 11. Pharmacies on duty

Set `PHARM_URL` in `dashboard-config.js` to your area's page on vrisko.gr, e.g.
`https://www.vrisko.gr/efimeries-farmakeion/<area>/`. Greece only for now.

## 12. Gemini chat (optional)

1. Get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and put it in `GEMINI_KEY`
   in `dashboard-secrets.js`.
2. Set `CONFIG.AI.telegram` to `true`.

Anything you send to the bot that is not a command is answered by Gemini, with the weather and the text currently on
the dashboard as context. Note that on the free tier Google may use the messages to improve its models.
The dashboard's keys and tokens are never sent.

## Updating

Pull the latest version and copy the `dashboard/` files to the tablet again (your config and secrets files are not
touched by `git pull`). Remember to bump the `?v=` values if you edit files yourself.

With the companion kiosk app, Telegram `update` downloads changed files from GitHub directly
(set `UPDATE_REPO` in `dashboard-config.js`) and rolls back automatically if the new page does not load.
