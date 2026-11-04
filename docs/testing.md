# Testing

## Automated checks

```sh
node --test tests/*.test.cjs
python3 scripts/build_ui.py --check
python3 scripts/package.py
```

Real browser tests require Playwright (version pinned in CI) and Chromium:

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium --no-shell
node tests/extension-browser.cjs
node tests/manual-fullscreen.cjs
```

Use `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_BROWSERS_PATH` for existing installations. `EYEPAL_SCREENSHOTS` controls screenshot output. `EYEPAL_STRICT_CSP=1` tests the local fixture with Trusted Types enforcement. Profiles and server fixtures are isolated from personal browser data. Tests perform no live payments.

## Manual acceptance matrix

| Scenario | Expected result |
| --- | --- |
| Two normal windows | One shared timer; card in the active foreground tab only |
| Provider home/pricing page open | No automatic meeting block |
| Known meeting path in a background window | Automatic break skipped; full interval starts again |
| Custom quiet domain and subdomain | Every path blocks automatic reminders; similar unrelated domains do not |
| Browser fullscreen / HTML fullscreen / another app foreground | Automatic reminder skipped when matching quiet toggle is on |
| Manual Take a break during quiet | Card starts; quiet deadline and settings stay intact |
| Manual HTML-fullscreen break | Card visible above fullscreen content, even with a delayed fullscreen event |
| Quiet for one hour; close popup | Deadline persists; expiry starts a fresh interval, with no immediate reminder |
| Indefinite pause; restart Chrome | Reminders stay paused; resume starts a fresh interval |
| Change work interval during quiet | Original quiet expiry preserved |
| Close, navigate or hide a card | No completion credit; no orphan badge |
| Complete card / toolbar countdown | Card counts once; toolbar does not count |
| Sleep across a break; worker restart | Expired card does not earn stale credit; no duplicate reminder |
| English ↔ Chinese, narrow window | No untranslated keys, overflow or stale labels; menu keyboard navigation works |
| Support/feedback unconfigured | No external request; entries indicate unavailable |
| Reduced motion and keyboard focus | Animations reduced; focus remains visible |

On a normal page, use **Take a break** to test immediately. Reload the extension and refresh existing web tabs after changing content scripts. Do not clear user settings merely to update. Inspect errors through `chrome://extensions` and the service-worker console.

Automated tests do not prove behavior on every OS, multi-monitor setup or third-party meeting client. Record actual devices/browser versions when completing manual checks.
