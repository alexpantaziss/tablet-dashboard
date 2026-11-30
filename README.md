<div align="center">

# Tablet Dashboard

**Turn an old Android tablet into a wall-mounted smart home display and digital photo frame.**

One HTML page. No server, no build step, no subscription.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/alexpantaziss/tablet-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/alexpantaziss/tablet-dashboard/actions/workflows/ci.yml)
![No build step](https://img.shields.io/badge/build-none-brightgreen.svg)
![Vanilla JS](https://img.shields.io/badge/vanilla-JavaScript-f7df1e.svg)
![Android 8+](https://img.shields.io/badge/Android-8%2B-3ddc84.svg)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)](CONTRIBUTING.md)

[**Live demo**](https://alexpantaziss.github.io/tablet-dashboard/dashboard.html?demo=1) ·
[Setup guide](docs/setup.md) ·
[Configuration](docs/configuration.md) ·
[Telegram commands](docs/telegram.md) ·
[Ελληνικά](README.el.md)

![Photo frame](docs/screenshots/frame.png)

</div>

## Why

That tablet in your drawer is too slow for Netflix but more than fast enough to show the weather, your next bus,
your calendar and your family photos. Tablet Dashboard is a single page that runs locally on the tablet in our own
Android kiosk app, **Home screen**. The app shows the page full screen and adds what a browser cannot do: screenshots,
brightness, room camera, battery and Wi-Fi health, remote updates and error reports over Telegram.
The page loads its data straight from public APIs, so there is nothing to host and nothing to pay for.

> The Home screen app is not published yet. Until it is, the page also runs in any kiosk browser
> (for example [Fully Kiosk Browser](https://www.fully-kiosk.com/)), without the app-only features.

It was built for a Huawei MediaPad T3 10 (Android 8, 1280×800, landscape) and runs on any tablet whose WebView
is Chrome 100 or newer.

## Features

- 🖼️ **Digital photo frame** as the default screen. Photos and muted videos from a shared **iCloud album**,
  downloaded straight from the tablet, resized and cached in IndexedDB. One tap shows the dashboard.
- 🌦️ **Weather** from [Open-Meteo](https://open-meteo.com/): now, hourly rain, 3-day forecast, wind, UV, pollen and air quality.
- 🚌 **Live bus arrivals** (Athens OASA Telematics) for any number of stops, plus a full-screen **live bus map** (Leaflet).
- 🚗 **Commute time** with the [TomTom Routing API](https://developer.tomtom.com/routing-api/documentation):
  toll-free route, arrival time if you leave now, traffic delay, and a comparison with the fastest toll route.
- 📅 **Calendars** from any iCal feed (iCloud, Google, Outlook, public holidays), with RRULE recurrence support.
- 🎵 **Spotify "Now playing"** card with playback controls.
- 📰 **News** from RSS with calm auto-scroll. Tap a headline to send it to your phone.
- 💊 **Pharmacies on duty**, sorted by distance.
- 🌱 **Outdoor screen**: should I water the garden, is it good weather for a run, planes overhead, recent earthquakes.
- ⏱️ **Kitchen timer and stopwatch** that survive a page reload.
- 📱 **Own kiosk app** (Home screen): full screen, auto start, day/night brightness, Wi-Fi guard, remote update with
  automatic rollback, crash and error reports.
- 🤖 **Telegram bot** remote control: status, screenshot, reload, timer, room camera, remote update, error reports.
  Optional Gemini chat that knows what is on the screen.
- 🌗 **Light theme by day, dark after sunset**, a dimmed **night screen**, and an **office-morning** layout.
- ♿ Designed after Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/):
  text readable from across the room, 44 pt touch targets, colour never the only signal, and "Reduce motion" respected.

## Screens

| | |
| --- | --- |
| ![Photo frame with commute time](docs/screenshots/frame-traffic.png) | ![Main screen](docs/screenshots/main.png) |
| **Photo frame**, all day. Commute time, rain and earthquakes appear only when they matter | **One tap**: the dashboard, light theme during the day |
| ![Dark theme](docs/screenshots/dark.png) | ![Outdoor](docs/screenshots/screen4.png) |
| **After sunset**: dark theme | **Screen 4**: watering, running, planes, earthquakes |
| ![Pharmacies and air quality](docs/screenshots/screen2.png) | ![Month calendar](docs/screenshots/screen3.png) |
| **Swipe left**: pharmacies on duty, air quality and source status | **Swipe again**: month calendar and upcoming events |
| ![Morning mode](docs/screenshots/morning.png) | ![Night](docs/screenshots/night.png) |
| **Weekday mornings**: big bus arrivals, then a fixed commute screen on office days | **Night**: only the clock, weather and the pharmacy on duty |

Screenshots use demo data (`?demo=1`) and drawn placeholder photos.

> **Language and region.** The on-screen text is currently in **Greek**, and some sources are Greek
> (Athens OASA buses, Greek pharmacies, Greek RSS feeds). Weather, photos, calendars, commute, Spotify, timer,
> Telegram and the outdoor screen work anywhere. Translations and sources for other cities are very welcome:
> see [Contributing](CONTRIBUTING.md).

## Quick start

Try it on your computer in 10 seconds:

```bash
git clone https://github.com/alexpantaziss/tablet-dashboard.git
cd tablet-dashboard
# open dashboard/dashboard.html?demo=1 in your browser, or serve it:
python3 -m http.server -d dashboard 8000
# then visit http://localhost:8000/dashboard.html?demo=1
```

Put it on a tablet:

1. Copy `dashboard/dashboard-config.example.js` to `dashboard/dashboard-config.js` and
   `dashboard/dashboard-secrets.example.js` to `dashboard/dashboard-secrets.js`. Fill in what you want;
   anything left empty is simply hidden. Both files are git-ignored.
2. Install the Home screen kiosk app on the tablet. With `UPDATE_REPO` set, it downloads the dashboard files from
   GitHub itself and keeps them up to date with the Telegram `update` command.
3. No app yet? Copy the `dashboard/` folder to the tablet (USB or `adb push`, e.g. to `/sdcard/Download/`) and open
   `file:///sdcard/Download/dashboard.html` full screen in any kiosk browser.

The full walkthrough (iCloud album, TomTom, Telegram, Spotify, calendars) is in the **[setup guide](docs/setup.md)**.

## How it works

```
dashboard/
  dashboard.html                 page, styles, core cards and CONFIG with defaults
  dashboard-extras.js            air quality, pharmacies, swipeable screens, night screen, Telegram commands
  dashboard-calendar.js          iCal calendars (with RRULE recurrence), small and large month view
  dashboard-spotify.js           "Now playing" card
  dashboard-busmap.js            live bus map (Leaflet, Esri Dark Gray tiles)
  dashboard-outdoor.js           screen 4 "Outdoor": watering, running, planes, earthquakes
  dashboard-frame.js             photo frame, iCloud photos, day/night theme
  dashboard-traffic.js           commute time (TomTom)
  dashboard-timer.js             countdown timer and stopwatch with laps
  dashboard-kiosk.js             bridge to our Home screen kiosk app: screenshot, health, brightness, camera, update
  dashboard-ai.js                optional Gemini chat in Telegram
  dashboard-config.example.js    template for personal settings
  dashboard-secrets.example.js   template for secrets (TomTom key, album link, Gemini key)
tools/
  spotify-auth.mjs               one-off Spotify sign-in to get a refresh token
```

Plain JavaScript, no framework and no dependencies, so it runs on old WebViews.
Each feature is a separate file that adds itself to the page; remove the `<script>` line and the feature is gone.
See [architecture](docs/architecture.md) for the details.

## Data sources

| Feature | Source | Key needed |
| --- | --- | --- |
| Weather, air quality, pollen, sunrise/sunset | [Open-Meteo](https://open-meteo.com/) | No |
| Buses | [OASA Telematics](https://telematics.oasa.gr/) | No |
| Photos | iCloud shared album (CloudKit, the same calls as the album web page) | No (public album link) |
| Commute | [TomTom Routing API](https://developer.tomtom.com/) | Free key |
| Calendars | Any iCal / ICS link | No |
| Music | [Spotify Web API](https://developer.spotify.com/) | Free app |
| Planes | [adsb.lol](https://adsb.lol/), [OpenSky](https://opensky-network.org/), [adsbdb](https://www.adsbdb.com/) | No |
| Earthquakes | [EMSC](https://www.seismicportal.eu/) | No |
| Pharmacies | vrisko.gr | No |
| Remote control | [Telegram Bot API](https://core.telegram.org/bots/api) | Free bot |
| AI chat (optional) | [Gemini API](https://aistudio.google.com/apikey) | Free key |

## Documentation

- [Setup guide](docs/setup.md): from a factory-reset tablet to a running dashboard
- [Configuration reference](docs/configuration.md): every `CONFIG` option
- [Telegram commands](docs/telegram.md)
- [Architecture](docs/architecture.md): how the files fit together, test URLs
- [Troubleshooting and FAQ](docs/troubleshooting.md)

## Privacy and security

Everything runs on the tablet. Your keys, tokens and calendar links live in two git-ignored files and are stored
as plain text on the device. A public iCloud album link exposes the photos (including GPS data), the album name and
the owner's name to anyone who has the link. Keep the tablet at home and rotate your keys if you give it away.
See [SECURITY.md](SECURITY.md).

## Contributing

Bug reports, ideas and pull requests are welcome. Good first contributions: an English UI translation,
bus or pharmacy sources for other cities, and testing on other tablets. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

If this project saved a tablet from the drawer, a ⭐ helps others find it.

## License

[MIT](LICENSE)
