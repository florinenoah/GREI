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

## GREI account and assistant

The profile form is a front-end demonstration stored in the visitor's browser; it is not connected to a customer database or authentication service. Favourites remain in the current browsing session.

The assistant endpoint answers common questions locally and can use an OpenAI-compatible chat-completions API for broader questions. To enable natural-language responses, set `OPENAI_API_KEY` in `.env.local` (server-side only). Optionally set `OPENAI_MODEL` and `OPENAI_BASE_URL` for a compatible provider. Never use a `NEXT_PUBLIC_` prefix for the API key. Without a key, the assistant uses a limited local guide and should not be described as a full AI assistant. It does not diagnose skin or scalp conditions.

Product ingredient lists and product-specific claims are intentionally marked as awaiting verification because GREI's confirmed formulas were not provided. Replace the draft catalogue content in `lib/catalog.ts` with supplier-approved details before publishing products for sale.
