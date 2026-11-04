# Architecture

- `background/sw.js`: serialized reminder state transitions, persisted deadlines, alarms, quiet controls, completion validation and toolbar badges. A popup does not own the timer.
- `shared/core.js`: setting sanitization, calendar-day helpers, meeting routes and custom-domain matching.
- `shared/i18n.js`: stable message IDs, two locale values, explicit DOM localization and interpolation.
- `shared/links.js`: owner-supplied public support/feedback destinations; empty by default. No credentials.
- `content/overlay.js`: isolated-world content script with Shadow DOM card, visibility cancellation, optional page filter and fullscreen support for deliberate manual breaks.
- `shared/scene.js`: local CSS and DOM for three animation introductions.
- `ui/template.html`: single source for the popup, options and legacy stats entry point. `scripts/build_ui.py` generates their HTML; runtime uses `ui/app.js` and `ui/app.css`.
- `offscreen/`: optional completion sound.
- `tests/`: Node VM state-machine tests and isolated Chromium integration tests.

Automatic work alarm → quiet check → skip and start a new interval, or display a break. A floating break only earns one completion after its deadline and a valid message from its own visible tab. Dismissal, navigation and late sleep-delayed completion do not earn credit. Toolbar-only countdowns do not earn credit.

One timer is shared across Chrome windows in the same extension profile. Meeting checks include accessible background tabs. The target card uses the active tab of the last-focused window. Separate browser profiles have separate state.

Known meeting paths are intentionally narrower than entire domains. Custom domains remain broad. Providers can change URLs; submit a redacted pattern, never a real meeting token, when reporting a missed match.
