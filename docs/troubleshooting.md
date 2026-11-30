# Troubleshooting and FAQ

## The tablet still shows the old version after I copied new files

The WebView caches `.js` files. Change the `?v=...` value on every `<script src=...>` line near the end of
`dashboard.html` (for example to today's date), copy `dashboard.html` again and reload.

## A card is missing

Cards without configuration are hidden on purpose: no TomTom key means no commute card, no Spotify token means no
"Now playing", and so on. Check the matching section in the [setup guide](setup.md). The System card on screen 2
shows which data sources answer and which do not.

## The page is blank or a card shows an error

Open the page on a computer with `?demo=1`. If the demo works, the problem is in your configuration or a data source.
Then open it without `?demo=1` and check the browser console for errors. A common cause is a syntax error in
`dashboard-config.js` (a missing comma or quote). Run `node --check dashboard/dashboard-config.js` to find it.

## I overrode `FRAME` (or another object) and now things are broken

Overrides in `LOCAL.CONFIG` replace the whole object. Copy the full object from `dashboard.html` and edit it there.
See [configuration](configuration.md#how-overrides-work).

## No photos appear in the frame

- Make sure the album's **Public Website** option is on and the link starts with
  `https://photos.icloud.com/shared/album/`.
- The first photo appears as soon as it downloads; the rest follow one by one.
- If Apple changed the endpoint, the frame keeps the photos it already has and the System card says so.
  Please [open an issue](https://github.com/alexpantaziss/tablet-dashboard/issues).

## Videos in the album do not play

Autoplay without a touch must be allowed. In Fully Kiosk Browser look for the autoplay option in the Web Content
settings. In a custom WebView, call `setMediaPlaybackRequiresUserGesture(false)`.
Some HEVC videos cannot be decoded by old tablets; they are skipped. Set `FRAME.videos: false` to show photos only.

## Calendars do not load in my desktop browser

Some iCal servers do not send CORS headers. On the tablet the page runs from `file://`, where this is not a problem.
On a computer, use `?demo=1` for layout work.

## Telegram commands do nothing

- The dashboard must be open on the tablet (commands are polled from the page).
- `chatId` must be the chat you are writing from. Commands from other chats are ignored.
- Telegram is disabled in demo mode.

## Pharmacies do not load

`PHARM_URL` must be set to a vrisko.gr area page. The official fsa-efimeries.gr site cannot be opened on Android 8
because its certificate authority (Sectigo Root R46) is not trusted there.

## Will it run on my tablet?

Any Android tablet with an up-to-date WebView based on Chrome 100 or newer should work. The layout is designed for
1280×800 landscape and scales with the viewport. It has only been tested on a Huawei MediaPad T3 10, so reports from
other devices are very welcome.

## Does it work outside Greece?

Weather, photo frame, calendars, commute, Spotify, timer, Telegram and the outdoor screen work anywhere. The buses
(Athens OASA), pharmacies (vrisko.gr) and the default news feeds are Greek, and the interface text is in Greek.
Set `OASA_STOPS: []`, leave `PHARM_URL` empty and change `NEWS` to adapt it. An English UI is on the
[roadmap](../CONTRIBUTING.md#good-first-contributions).

## How much does it cost to run?

Nothing. All APIs are used within their free tiers. TomTom is only called inside the commute window.
