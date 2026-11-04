# Support and feedback setup

## Current status

The home support link is configured to https://buy.stripe.com/dRm3cwdaMd0xfWWfww00000. The owner uses an optional suggestion field on the Stripe payment page. A separate feedback form and hosted thank-you page are not configured. The settings feedback entry stays hidden until a valid form URL is supplied. This repository change does not verify the Stripe account or payment completion.

## Configure public destinations

Edit `shared/links.js`: set `support` to your own HTTPS hosted payment page and `feedback` to your own HTTPS form. Never put a Stripe secret/API key here. Do not reuse the example payment link supplied during design; it belongs to someone else.

The home footer opens the payment page directly in a new tab. Settings opens the feedback form directly. Empty or non-HTTPS destinations remain unavailable; the settings feedback row is hidden. Clicking a link does not automatically attach browsing data or break records.

## Feedback form copy

Title: **Help improve EyePal / 幫助 EyePal 變得更好**

- Type / 類型: Bug / 使用問題; Suggestion / 功能建議; Other / 其他.
- Your idea or problem / 你的想法或遇到的問題: required multiline field.
- Email / 電子郵件: optional, only for users who want a reply.
- Note: **Feedback is welcome from everyone. Support does not guarantee implementation of a request. / 歡迎所有人提供建議；支持不代表保證實作指定功能。**

Keep responses private. Do not require payment proof, account creation, health data or screenshots with personal information. Publish who receives responses and how users can request deletion before collecting them.

## After payment

Use the payment provider's supported completion message or hosted redirect configuration. Suggested copy:

**Thank you for supporting EyePal. Have an idea? Share your feedback.**

**謝謝你支持 EyePal。有想法嗎？歡迎留下建議。**

A ready-to-host static layout lives in `docs/thank-you.html`; set its feedback URL before deployment. It does not verify payment and grants no privileges. The provider, not this page or the extension, remains the payment record of truth.

Stripe supports completion messages/redirects: https://docs.stripe.com/payment-links/post-payment

Before enabling a payment link, confirm the account owner is eligible to receive these payments and that the service description and privacy policy accurately describe the flow. Payment setup does not itself authorize employment or business activity.
