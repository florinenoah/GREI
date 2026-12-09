# GREI

A GREI skincare storefront built with Next.js, TypeScript, Tailwind CSS, and Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

## WhatsApp ordering

`NEXT_PUBLIC_GREI_WHATSAPP_NUMBER` is set to GREI's official number (`237687686682`) in `.env.local`. It is used to open WhatsApp for support and to prepare order messages. Keep the value in international format with digits only.

Copy `.env.example` to `.env.local` and add the official number before running the app. No payment or banking details are collected.

## Customer features

Customer profiles, favorites, order history, routine tracking, and product reviews are local prototypes stored in the browser. They remain available after sign-out and are restored when the same profile signs in again on that browser. Multiple profiles can be saved on one browser, but data is not shared across devices and email-only sign-in does not verify identity. If browser data is cleared or the device/browser changes, those profiles cannot be recovered. Do not enter sensitive information in these demo features.

The site sends standard security headers and limits assistant request size. Keep `OPENAI_API_KEY` server-side and configure HTTPS and request rate limiting at the hosting provider before enabling the assistant for public production use.

## GREI assistant

The assistant endpoint answers common questions locally and can use OpenAI chat completions for broader questions. To enable natural-language responses, set `OPENAI_API_KEY` in `.env.local` (server-side only). Optionally set `OPENAI_MODEL`. Never use a `NEXT_PUBLIC_` prefix for the API key. Without a key, the assistant uses a limited local guide and should not be described as a full AI assistant. It does not diagnose skin or scalp conditions.

Product ingredient lists and product-specific claims are intentionally marked as awaiting verification because GREI's confirmed formulas were not provided. Replace the draft catalogue content in `lib/catalog.ts` with supplier-approved details before publishing products for sale.
