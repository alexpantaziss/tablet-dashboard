# Security policy

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's
[private vulnerability reporting](https://github.com/alexpantaziss/tablet-dashboard/security/advisories/new)
instead. You should get an answer within a week.

## What to keep in mind when you run it

Tablet Dashboard runs entirely on your tablet and has no server. That also means:

- **Secrets are stored in plain text** on the tablet, in `dashboard-config.js` and `dashboard-secrets.js`
  (Telegram bot token, Spotify refresh token, TomTom and Gemini keys, calendar links, album link).
  Both files are git-ignored. Never commit them, and never paste them into issues.
- **A public iCloud album link** shows the photos, the album name and the owner's name to anyone who has the link.
  The photos keep their GPS data.
- **Secret calendar links** give read access to the whole calendar.
- **The Telegram bot** obeys only the configured `chatId`, but the token lets anyone send messages as the bot.
- **Public CORS proxies** (`CONFIG.PROXIES`) see the URLs they fetch. Only public data (bus arrivals, RSS) goes
  through them. You can replace them with your own proxy.
- **The room camera** commands (companion kiosk app only) work only when requested from your chat, and the tablet
  shows an indicator while recording.

If the tablet leaves your home: revoke the Telegram token (`/revoke` in @BotFather), remove the app's access in your
Spotify account, rotate the TomTom and Gemini keys, reset the secret calendar addresses and turn the album's public
link off and on again.

## Supported versions

Only the latest version on `main` is supported.
