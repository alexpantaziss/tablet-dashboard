# Configuration reference

All settings live in three places:

| File | What goes there | Committed? |
| --- | --- | --- |
| `dashboard/dashboard.html` (`var CONFIG = {...}`) | Defaults for every option | Yes |
| `dashboard/dashboard-config.js` (`var LOCAL = {...}`) | Your personal values: location, stops, calendars, Telegram, Spotify | No (git-ignored) |
| `dashboard/dashboard-secrets.js` (`var SECRETS = {...}`) | iCloud album link, TomTom key, Gemini key | No (git-ignored) |

## How overrides work

Every key in `LOCAL.CONFIG` **replaces** the key of the same name in `CONFIG`. The replacement is shallow: if you
override an object such as `FRAME`, copy the **whole object** from `dashboard.html` and change what you need,
otherwise the options you left out become `undefined`.

```js
// dashboard-config.js
var LOCAL = {
  CONFIG: {
    LOCATION: { name: "Lisbon", lat: 38.7223, lon: -9.1393 },
    NIGHT: { enabled: true, from: "23:00", to: "07:00" }   // whole object
  },
  TELEGRAM: { botToken: "", chatId: "" }
};
```

The outdoor screen options (`GARDEN`, `RUN`, `PLANES`, `QUAKES`) are the exception: they are merged per key, so you
only set what you want to change.

Day lists use JavaScript numbering: `0` = Sunday, `1` = Monday ... `6` = Saturday. Times are `"HH:MM"` strings in the
tablet's local time.

## `LOCAL` (dashboard-config.js)

| Key | Example | Purpose |
| --- | --- | --- |
| `CONFIG` | `{ LOCATION: {...} }` | Overrides for any `CONFIG` key below |
| `PHARM_URL` | `"https://www.vrisko.gr/efimeries-farmakeion/<area>/"` | Pharmacies on duty (Greece) |
| `TELEGRAM` | `{ botToken: "...", chatId: "..." }` | Telegram commands, headlines to phone, alerts |
| `CALENDARS` | `[{ name, color, url }]` | iCal feeds. Default: Greek public holidays |
| `UPDATE_REPO` | `"user/tablet-dashboard"` | Repo for the kiosk app's remote `update` |
| `SPOTIFY` | `{ clientId, clientSecret, refreshToken }` | "Now playing" card. Filled in by `tools/spotify-auth.mjs` |

## `SECRETS` (dashboard-secrets.js)

| Key | Purpose |
| --- | --- |
| `ICLOUD_ALBUM_URL` | Public link of a shared iCloud album (`https://photos.icloud.com/shared/album/...`) |
| `TOMTOM_KEY` | TomTom API key for the commute time |
| `GEMINI_KEY` | Google Gemini key for chat in Telegram. Empty = no AI |

## `CONFIG` (dashboard.html)

### General

| Key | Default | Description |
| --- | --- | --- |
| `NAME` | `""` | Your name for the greeting ("Good morning, ...") |
| `LOCATION` | Athens | `{ name, lat, lon }`. Used by weather, air quality, sunset, distances, planes, earthquakes, commute |
| `MORNING` | Mon–Fri 06:30–09:30 | `{ days, from, to }`. Morning layout with large bus arrivals |
| `COMMUTE` | Mon–Wed 07:30–08:10 | `{ days, from, to }`. Office-morning layout: one fixed screen with the commute card. Takes priority over `MORNING` |
| `NIGHT` | 23:30–06:15 | `{ enabled, from, to }`. Night screen: clock, weather and pharmacy only, dimmed |
| `THEME` | `{ auto: true, fallbackDay: ["07:00","18:00"] }` | Light from sunrise to sunset, dark after. `fallbackDay` is used until the forecast loads |
| `REFRESH` | see below | Refresh intervals in seconds |

`REFRESH` default: `{ weather: 900, news: 900, vpn: 300, pihole: 60, bus: 30, reloadPageHours: 6 }`.
`reloadPageHours` does a full page reload to keep old WebViews healthy.

### Photo frame: `FRAME`

| Key | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | The frame is the default screen all day (except at night) |
| `photoEverySec` | `60` | Seconds per photo |
| `fadeMs` | `1200` | Crossfade duration |
| `videos` | `true` | Play album videos (always muted). `false` = photos only |
| `videoMaxSec` | `15` | Maximum seconds per video (`0` = whole video) |
| `videoStartSec` | `20` | Skip a video that has not started after this many seconds |
| `idleBackMin` | `3` | Return to the frame after this many minutes without a touch |
| `rainProb` | `50` | Show "Rain from ..." when the probability reaches this % |
| `rainLookHours` | `12` | How far ahead to look for rain |

### iCloud photos: `ICLOUD`

| Key | Default | Description |
| --- | --- | --- |
| `checkEveryMin` | `30` | Check the album for new photos |
| `minSide` | `1280` | Smallest long side of the downloaded rendition |
| `fitW`, `fitH` | `1280`, `800` | Photos are resized to cover this size before caching |
| `videoMinSide` | `960` | Smallest long side of the streamed video rendition |
| `quality` | `0.86` | JPEG quality of the cached photos |
| `retryMin` | `5` | Retry after a failure |

### Commute: `WORK` and `TOMTOM`

`WORK`: `{ label, address, lat, lon }`. Only `lat` and `lon` are used for routing.

| Key | Default | Description |
| --- | --- | --- |
| `days`, `from`, `to` | Mon–Wed, 07:30–08:20 | When to call TomTom. No calls outside this window |
| `everyMin` | `3` | Refresh interval |
| `avoidTolls` | `true` | Main route avoids toll roads |
| `compareTolls` | `true` | Second call for the fastest toll route and a small comparison line |
| `tollGainMin` | `10` | Highlight the toll route when it saves more than this |
| `maxAlternatives` | `2` | Alternatives requested from TomTom |
| `usualRoad` | `""` | Name of your usual route (empty = fastest). Another is shown only if it saves more than `altGainMin` |
| `altGainMin` | `5` | Minutes an alternative must save to be shown |
| `delayWarnMin`, `delayBadMin` | `5`, `15` | Delay thresholds: green, orange, red |

### Buses: `OASA_STOPS`, `OASA_API`, `BUSMAP_VIEW`

| Key | Description |
| --- | --- |
| `OASA_STOPS` | `[{ code, label, lines, daily }]`. `lines` = optional line filter, `daily` = arrivals in the daytime layout |
| `OASA_API` | `https://telematics.oasa.gr/api/` |
| `BUSMAP_VIEW` | `null` (fit stops and buses) or `{ lat, lon, zoom }`. Open the map, zoom, then run `window.busMapView()` in the console to get the value |

### News: `NEWS`

```js
NEWS: {
  greek: [{ name: "ΕΡΤnews", url: "https://www.ertnews.gr/feed/" }, ...],
  world: [{ name: "BBC", url: "https://feeds.bbci.co.uk/news/world/rss.xml" }, ...],
  perSection: 12
}
```

Any RSS feed works. Feeds are fetched through rss2json, falling back to the CORS proxies in `PROXIES`.

### Timer: `TIMER`

`{ presets: [1, 3, 5, 10, 15, 30], ringSec: 30, volume: 0.5, flash: true, telegram: false }`

- `presets`: one-tap countdown minutes.
- `ringSec`: how long it rings at the end (a touch stops it).
- `flash`: the screen flashes gently while ringing (steady colour with "Reduce motion").
- `telegram`: also send "⏱ Done" for timers started on the screen (timers started from Telegram always notify).

### AI: `AI`

`{ enabled: true, telegram: false, model: "", memoryMin: 30, historyMax: 12, screenChars: 6000 }`

- `telegram`: `true` sends non-command messages to Gemini. Needs `SECRETS.GEMINI_KEY`.
- `model`: empty = Google's newest "flash" model, with automatic fallback.
- `memoryMin`, `historyMax`: how long and how many messages the conversation remembers.
- `screenChars`: how much on-screen text is sent as context.

### Companion kiosk app: `KIOSK` and `UPDATE`

Used by our Home screen kiosk app. Ignored in other browsers and on a computer.

| Key | Default | Description |
| --- | --- | --- |
| `returnMin` | `10` | Return to the dashboard this long after opening another app (`0` = never) |
| `brightnessDay` | `-1` | `-1` = Android setting, otherwise `0.01`–`1` |
| `brightnessNight` | `0.08` | Brightness on the night screen |
| `brightnessAwake` | `0.5` | Brightness at night after a touch |
| `batteryHotC`, `batteryCoolC` | `45`, `40` | Telegram alert when the battery gets hot, and again when it cools down |
| `healthEveryMin` | `5` | Battery temperature check interval |
| `shotQuality` | `80` | Screenshot JPEG quality (30–95) |
| `wifiRestartMin` | `5` | Wi-Fi guard: restart Wi-Fi after this long offline (`0` = never) |
| `cameraFacing` | `"front"` | Room camera: `"front"` or `"back"` |
| `videoSec` | `10` | Room video length from Telegram (2–30) |
| `reportErrors` | `true` | Error reports to Telegram |
| `reportDownMin` | `60` | Alert when a data source has been down this long |
| `quietAtNight` | `true` | Silent notifications at night |

`UPDATE`: `{ repo: LOCAL.UPDATE_REPO, branch: "main", path: "dashboard" }`.

### Outdoor screen: `GARDEN`, `RUN`, `PLANES`, `QUAKES`

Defaults live at the top of `dashboard/dashboard-outdoor.js` with a comment on every field. The most useful ones:

| Key | Description |
| --- | --- |
| `GARDEN.kc` | Crop coefficient (0.8 for lawn/garden) |
| `GARDEN.morning`, `GARDEN.evening` | Preferred watering windows |
| `RUN.idealMin`, `RUN.idealMax` | Ideal running temperature in °C |
| `PLANES.radiusKm` | Radius for planes overhead |
| `PLANES.airport` | Nearby airport, to label landing/departing planes |
| `QUAKES.bannerMag`, `QUAKES.bannerKm` | Show an on-screen banner for earthquakes at least this strong and this close |
| `QUAKES.telegramMag`, `QUAKES.telegramKm` | Also send a Telegram message |

### Other

| Key | Description |
| --- | --- |
| `VPN` | `{ homeIspKeywords, appPackage }`. If your public IP's ISP does not match your home ISP, the VPN is considered on |
| `PIHOLE` | `{ url, password }` for a Pi-hole v6 card. Leave `url` empty to hide it |
| `PROXIES` | Public CORS proxies for sources that block direct access |
