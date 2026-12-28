<p align="center">
  <img src="assets/support/eyepal-stripe-transparent.png" width="280" alt="EyePal — gentle reminders to rest your eyes">
</p>

# EyePal

**Gentle reminders to rest your eyes.**

A small Chrome extension that reminds you to look away from your screen, with optional animations and quiet controls. Built with vanilla JavaScript and Manifest V3. No account, analytics, or runtime build dependencies.

[繁體中文](README.zh-TW.md) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

![EyePal home](docs/screenshots/home.png)
![Floating look-away reminder](docs/screenshots/floating.png)


## Try it

**[Add EyePal from the Chrome Web Store](https://chromewebstore.google.com/detail/ggnajgjcjloiniedlnimamegnmohffoe)** (Chrome 123+).

To run the development version instead:

1. Download or clone this repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Choose **Load unpacked** and select the repository root containing `manifest.json`.
4. Pin EyePal, open an ordinary web page, then choose **Take a break**.

To update, reload EyePal on the extensions page and refresh your existing web tabs. The files in `design/` are historical design studies, not the installed app.

## What it does

- A translucent corner card reminds you to look at a real distant object. The default interval is 20 minutes, with a 20-second break.
- Optional blink, golf and Arctic introductions disappear before the look-away countdown. Animation and display filters are off by default.
- Quiet mode skips automatic reminders while the current Chrome window is fullscreen or another app is in front. Known meeting pages in background tabs also count. A skipped reminder starts a fresh full interval.
- Busy right now? **Remind me in 5 min** on the card brings the reminder back once, without counting a break.
- Add your own quiet domains, including subdomains. Website matching is not call or screen-sharing detection.
- **Ⅱ** silences reminders for one hour; **▶** resumes them. The settings switch pauses indefinitely. Resuming starts a full interval.
- **Take a break** is a deliberate action that bypasses meeting and quiet settings without clearing them. Leaving the target page still cancels the card.
- A small tree grows as card timers finish: two initial leaves, up to ten leaves. Completion is a timer event, not proof that someone looked away.
- English and Traditional Chinese, system-aware colors, keyboard controls and reduced-motion support.
- Optional toolbar-only countdown, end sound and display warmth/dimming.

## Privacy and boundaries

Preferences and recent break counts stay in Chrome local storage. No camera, microphone, telemetry or browsing-history collection. The extension checks tab URLs locally for quiet rules. Website access is needed to display cards and optional filters. See [the full privacy policy](PRIVACY.md).

Chrome internal pages and the Web Store cannot display cards; those pages use a toolbar countdown. Toolbar-only breaks do not increase the tree count. Sleep and browser scheduling can delay alarms. Desktop Zoom sharing while Chrome is foreground cannot be reliably detected; use quiet mode manually.

EyePal supports a break habit; it does not treat vision problems or verify eye movements. Animations do not replace looking into the real distance. [Evidence and limitations](docs/health-and-behavior.md).

## Development

```sh
python3 scripts/build_ui.py
node --test tests/*.test.cjs
python3 scripts/build_ui.py --check
python3 scripts/package.py
```

Edit `ui/template.html`, then regenerate the three entry points. Edit copy through stable IDs in `shared/i18n.js`. No first-run tutorial or data-reset UI is included.

For real Chromium tests:

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium --no-shell
node tests/extension-browser.cjs
node tests/manual-fullscreen.cjs
```

Tests use an isolated profile and local fixture. See [testing](docs/testing.md) and [architecture](docs/architecture.md).

## Feedback and support

[Support EyePal](https://buy.stripe.com/dRm3cwdaMd0xfWWfww00000) through Stripe, also available from the home footer. You can leave an optional suggestion on the payment page. A separate feedback form is not configured, so its settings entry is hidden. Support never guarantees a requested feature. [Setup details](docs/support-setup.md).

For contributors, use the repository issue templates once Issues is enabled. Do not post private browsing information, payment details or identity documents.

## License

[MIT](LICENSE).
