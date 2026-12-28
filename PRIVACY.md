# EyePal privacy policy

Updated: 2026-11-03. Applies to versions 0.4.0–0.5.0. [繁體中文](PRIVACY.zh-TW.md)

EyePal sends no usage data to the developer. It has no analytics, advertising, tracking SDK, remote fonts or remote animations. The optional support link opens Stripe; a separate feedback form is not configured.

## Local storage

Chrome local storage holds reminder/display preferences, language, custom quiet domains, quiet expiry and reminder deadlines, the active reminder's tab/window IDs, up to 90 recorded dates of floating-card completion counts, and the tree's last displayed state.

The current app does not write Chrome sync storage. A one-time migration may read preferences previously stored there. Existing legacy sync data is not automatically deleted, so data from an older version may already have been synced by Chrome.

## Website access and permissions

- `tabs`: inspect accessible tab URLs locally, including background tabs, to identify known meeting paths, custom quiet domains and pages that cannot host a card. URLs are not stored as browsing history or sent elsewhere.
- Website access and `scripting`: display the reminder and optional color overlay; inspect fullscreen, visibility and large playing-video state. No page text, form values or account content is collected.
- `idle`: check idle/locked state; no keystroke or mouse-content recording.
- `alarms`: schedule reminders locally.
- `storage`: save the state described above.
- `offscreen`: play the optional local completion sound; no recording.

EyePal uses no camera, microphone or eye tracking. It cannot tell whether a user actually looked away. Meeting URL checks do not establish that a call or screen share is active.

## External links

Clicking Support EyePal opens a Stripe-hosted payment page, which includes an optional suggestion field. Submitted suggestions are available to the developer through Stripe. The provider handles information users choose to submit under its own policies. EyePal does not automatically attach tab URLs, break history or payment data. No Stripe keys or payment details are stored in the extension. The extension does not verify payments or grant paid features.

## Removal

Uninstalling the extension removes its Chrome local storage. Legacy Chrome sync data is separate. Custom quiet domains can be removed individually in settings. There is no in-app data-reset feature.
