# Contributing

Thanks for helping improve EyePal. Bug reports, accessibility checks, documentation and translation reviews are welcome.

## Before a change

Describe the problem and expected behavior. For larger features, open an issue first so the scope can be discussed. Keep eye-break reminders usable without payment or an account. Do not add telemetry, new permissions, remote scripts, medical efficacy claims or payment credentials as incidental changes.

## Local workflow

1. Use Chrome 123+ and Node 22+ with Python 3.
2. Edit `ui/template.html` for shared markup; run `python3 scripts/build_ui.py`. Commit the template and generated files together.
3. Edit `shared/i18n.js` for copy. Message IDs are stable; do not rename IDs when editing display text. Include both locales and matching placeholders. Use `data-i18n` for static labels and `EyePal.t(id, settings, params)` for dynamic text.
4. Run `node --test tests/*.test.cjs` and `python3 scripts/build_ui.py --check`.
5. For behavioral/UI changes, run Chromium tests in [testing](docs/testing.md). Inspect narrow layouts, both languages and keyboard focus.
6. Update current documentation and CHANGELOG for material behavior changes.
7. Package with `python3 scripts/package.py`. Do not commit `dist/`, browser profiles or dependencies.

PRs should explain the concrete behavior before and after, tests run, and any remaining limitations. Do not include screenshots of private meetings, personal tabs or payment details.

## Project boundaries

The project has no onboarding wizard or data-reset controls. Meeting URL matching is a heuristic, not reliable call detection. Animations are optional introductions to a real look-away break. Keep automatic quiet rules distinct from a user-requested break.
