# Telegram commands

Once `TELEGRAM.botToken` and `TELEGRAM.chatId` are set (see [setup](setup.md#9-telegram-bot)), the tablet checks the
bot every 20 seconds and runs commands sent **from that chat only**. Commands work while the dashboard is open on the
tablet.

Every command has an English name and a Greek one, and you can use either. The bot also shows a button keyboard under
the chat and a `/` command menu next to the text field. Replies are in Greek.

## Dashboard

| Command | Greek | What it does |
| --- | --- | --- |
| `help`, `start` | `βοήθεια` | List of commands |
| `status` | `κατάσταση` | Temperature, battery, uptime, photo count, commute time in the morning, source health |
| `refresh`, `reload` | `ανανέωση` | Reload the whole page |
| `timer 10` | |  Start a 10-minute countdown. Sends "⏱ Τέλος" (Done) when it ends |
| `timer stop` | `timer στοπ` | Stop the countdown |
| `timer` | | What is running |
| `water` | `πότισμα` | Does the garden need watering today? |
| `run` | `τρέξιμο` | Best hours for a run |
| `quakes` | `σεισμοί` | Recent earthquakes nearby |
| `planes` | `αεροπλάνα` | Planes overhead right now |

Tapping a news headline on the screen sends it to the same chat.

## With the companion kiosk app

These need our own Home screen kiosk app, the app the dashboard runs in. It is a separate project that is not
published yet.

| Command | Greek | What it does |
| --- | --- | --- |
| `screenshot` | `οθόνη` | Picture of the screen |
| `health` | `υγεία` | Battery, memory, Wi-Fi |
| `camera`, `photo` | `κάμερα` | Photo of the room (an on-screen indicator shows while recording) |
| `video` | `βίντεο` | Short video of the room (`KIOSK.videoSec`) |
| `update` | `ενημέρωση` | Download changed dashboard files from GitHub (never config or secrets). Rolls back automatically if the new page does not load |
| `rollback` | `επαναφορά` | Go back to the previous dashboard version |
| `upgrade` | `αναβάθμιση` | Install a new version of the kiosk app from GitHub Releases (needs a tap on the tablet) |

The kiosk app also sends **error reports** (crashes, power loss, Wi-Fi drops, data sources that stop answering),
a hot-battery alert, and restarts Wi-Fi when it is stuck.

## Automatic messages

- Earthquakes at least `QUAKES.telegramMag` and within `QUAKES.telegramKm`.
- Timer finished (for timers started from Telegram, or all timers with `TIMER.telegram: true`).
- With the kiosk app: errors, sources down/up, battery too hot. At night they arrive silently (`KIOSK.quietAtNight`).

## Gemini chat

With `SECRETS.GEMINI_KEY` set and `CONFIG.AI.telegram: true`, anything that is not a command goes to Gemini, which
sees the weather and the text on the dashboard and can run the commands above for you (except update, rollback and
upgrade). Send `reset` (or `ξέχνα`) to start a new conversation.

## Security

The bot token is stored in plain text on the tablet. Anyone with the token can send messages as the bot, but the
tablet only obeys the configured `chatId`. If the tablet leaves your home, revoke the token with `/revoke` in
@BotFather.
