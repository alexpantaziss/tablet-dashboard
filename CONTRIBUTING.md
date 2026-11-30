# Contributing

Thanks for wanting to help! Tablet Dashboard is a small, dependency-free project, and contributions of every size
are welcome: bug reports, device reports, translations, new data sources and code.

## Ground rules

The project runs for months on old hardware, so a few rules keep it that way:

1. **No build step and no dependencies.** Plain JavaScript and CSS that a Chrome 100 WebView can run as-is.
   External libraries are loaded from a CDN only when a feature needs them (like Leaflet for the bus map), and only
   the first time that feature is used.
2. **Fail quietly.** A source that is down must never break the page. Show the last good data, hide the card, or
   report it on the System card.
3. **Be gentle with the CPU.** No `backdrop-filter`, no shadows on cards, no continuous animations, animate only
   `opacity` and `transform`, and poll only what is on screen.
4. **Accessible by default.** Readable from across the room, touch targets of at least 44 pt, colour never the only
   signal, and "Reduce motion" respected. Green/yellow/red mean status only.
5. **No secrets in the repo.** Personal values go in `dashboard-config.js` and keys in `dashboard-secrets.js`, both
   git-ignored. Add new options to the matching `.example.js` file with an empty value.
6. **Optional by default.** A new feature without configuration stays hidden and makes no network calls.

## Development

```bash
git clone https://github.com/alexpantaziss/tablet-dashboard.git
cd tablet-dashboard
python3 -m http.server -d dashboard 8000
# http://localhost:8000/dashboard.html?demo=1
```

Use a 1280×800 window (or your browser's device toolbar) to match the tablet. The [test URLs](docs/architecture.md#test-urls)
let you jump to any screen or state. If you add a feature, give it demo data behind `DEMO` so it can be previewed
without keys.

Before opening a pull request:

```bash
for f in dashboard/*.js tools/*.mjs; do node --check "$f"; done
```

and check `?demo=1` in a browser with the console open. `node tests/smoke.cjs` (needs Playwright) loads every screen in a
headless browser and fails on any JavaScript error; CI runs both.

When you change a `.js` file, bump its `?v=` value in `dashboard.html` so tablets pick up the new version.

## Code style

- 2-space indentation, double quotes, semicolons.
- `var` and `function` are fine (and safest for old WebViews). Avoid syntax newer than what Chrome 100 supports.
- Keep each feature in its own `dashboard-<feature>.js` file and hook in through the
  [extension points](docs/architecture.md#extension-points).
- Comments and documentation in English. On-screen text is currently Greek; see below.

## Good first contributions

- **English UI.** The interface text is Greek and hard-coded. A small `i18n` table with Greek and English strings and a
  `CONFIG.LANG` option would make the project usable everywhere. This is the most wanted contribution.
- **Transit sources for other cities** (GTFS-realtime, TfL, etc.) behind the same bus card.
- **Pharmacy or "on duty" sources** for other countries.
- **Device reports.** Tell us in an issue which tablet and Android version you use and what worked.
- **Screenshots and docs** improvements.

## Reporting bugs

Open an [issue](https://github.com/alexpantaziss/tablet-dashboard/issues/new/choose) with your tablet model,
Android/WebView version, kiosk browser and what you expected. Remove tokens, keys and calendar links from anything you
paste. For security problems, see [SECURITY.md](SECURITY.md).

## Pull requests

- One feature or fix per pull request.
- Describe what changed and how you tested it, with a screenshot for visual changes.
- Update the docs (`README.md`, `docs/`) when behaviour or options change.

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you will follow the
[Code of Conduct](CODE_OF_CONDUCT.md).
