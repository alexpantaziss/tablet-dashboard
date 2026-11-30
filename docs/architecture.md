# Architecture

Tablet Dashboard is deliberately simple: static files, no build step, no framework, no backend. It has to run for
months on a 2017 tablet with 2 GB of RAM, so every design choice favours low CPU, low memory and graceful failure.

## Files and load order

`dashboard.html` loads the scripts in this order at the end of `<body>`:

```
dashboard-config.js      → var LOCAL   (personal settings, optional)
dashboard-secrets.js     → var SECRETS (keys, optional)
inline <script> blocks   → var CONFIG, helpers, core cards (clock, weather, news, buses, VPN, Pi-hole, system),
                           Home buttons, Coffee corner, headline-to-Telegram
dashboard-extras.js      → air quality, pharmacies, swipeable screens, night screen, Telegram commands
dashboard-calendar.js    → calendar cards
dashboard-spotify.js     → "Now playing"
dashboard-busmap.js      → live bus map
dashboard-outdoor.js     → screen 4 "Outdoor"
dashboard-traffic.js     → commute card
dashboard-frame.js       → photo frame and day/night theme
dashboard-kiosk.js       → kiosk app bridge (no-op without window.kiosk)
dashboard-ai.js          → Gemini chat (no-op without a key)
dashboard-timer.js       → timer and stopwatch
```

Each module is an IIFE or a plain script that uses the shared helpers from the inline script
(`$`, `esc`, `pad`, `hm`, `store`, `load`, `fetchT`, `toast`, `CONFIG`, `DEMO`). A module that is missing or fails
does not take the rest of the page down. Remove a `<script>` line to remove a feature.

The `?v=...` query on each `<script>` busts the WebView cache: change it when you change the file.

## Extension points

Modules talk to each other through a few globals:

| Global | Provided by | Used for |
| --- | --- | --- |
| `window.tgCommand(c)` | chained by extras, outdoor, timer, kiosk | Each module wraps the previous handler and returns text, a Promise, or `null` to pass the command on |
| `window.statusLines` | any module | Array of functions that return extra lines for Telegram `status` |
| `window.trafficNow()` | traffic | Commute minutes for the photo frame strip |
| `window.calNext()` | calendar | Next event for the photo frame strip |
| `window.eqNow()` | outdoor | Current earthquake banner for the photo frame |
| `window.timerNow()` | timer | Running timer text for the header, frame and night screen |
| `window.kiosk` | companion app | Native bridge: screenshot, health, brightness, camera, update |

Adding a Telegram command from a new module:

```js
var prev = window.tgCommand;
window.tgCommand = function(c){
  if(c === "hello") return "👋 Hi from the tablet";
  return prev ? prev(c) : null;
};
```

## Screens and modes

- **Photo frame** (default all day): `dashboard-frame.js` hides `#app` while the frame is visible, so cards do not
  refresh needlessly.
- **Dashboard**: four swipeable screens: main, pharmacies + air, month calendar, outdoor.
- **Layouts** (classes on `<body>`): `daily`, `morning`, `commute` (office morning: one fixed screen).
- **Night**: a separate black screen with the clock, weather and the pharmacy on duty. It shifts slightly every minute
  to avoid burn-in.
- **Theme**: `light` / `dark` class on `<html>`, switched at sunrise and sunset.

## Data and caching

- All network calls go through `fetchT` (fetch with a timeout). Sources that block CORS are retried through the
  proxies in `CONFIG.PROXIES`, and the page remembers which hosts need a proxy.
- Last good responses are stored in `localStorage` (`store`/`load`), so the screen is never empty after a reload or
  while offline.
- Photos are stored in IndexedDB, resized to the screen size. Videos are streamed and never stored.
- Each source reports its health to `STATUS`, shown on the System card and in Telegram `status`.

## Performance rules

- No `backdrop-filter`, no shadows on cards, no continuous animations. The "glass" look is semi-transparent white
  on a background painted once.
- Animate only `opacity` and `transform`.
- Poll only what is visible (e.g. planes only while screen 4 is open, buses only while the card is visible).
- A full reload every `REFRESH.reloadPageHours` keeps long-running WebViews healthy.

## Accessibility rules

- 1rem = 16 physical pixels on the target tablet. Body text is at least 1rem, the clock is readable across the room.
- Touch targets at least 44 pt.
- Status is never colour alone: dots also change shape (filled circle, diamond, ring), delays carry text.
- Green, yellow and red are reserved for status; calendar and bus line colours avoid them.
- Auto-scroll and flashing stop with the system "Reduce motion" setting.

## Test URLs

Add these to `dashboard.html` (combine with `&`):

| Query | Effect |
| --- | --- |
| `?demo=1` | Demo data for every card, drawn demo photos, no network or keys needed |
| `&view=dashboard` | Start on the dashboard instead of the photo frame |
| `&theme=dark`, `&theme=light` | Force a theme |
| `&mode=commute` | Office-morning layout |
| `&screen=2`, `&screen=3`, `&screen=4` | Open a secondary screen |
| `?night=1` | Night screen |
| `?busmap=1` | Open the bus map |
| `&traffic=1` | Show the commute card (`&tolls=0` without comparison, `&tollwin=1` toll route much faster) |
| `&timer=run`, `&timer=ring`, `&timer=open`, `&timer=sw` | Timer states |
