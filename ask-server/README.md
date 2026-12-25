# Study buddy server

One function, `POST /api/ask`, that holds the Gemini key. The app is static files and
must never contain a key, so this is the only server The Sacred Shelves has.

## Deploy (once)

1. Google AI Studio (aistudio.google.com) > Get API key > create a key in a project
   **with no billing account**. A free-tier key cannot run up a bill: past Google's free
   limits it just answers 429.
2. Vercel > Add New > Project > import `renewalmateupdates/freelybible` again, set
   **Root Directory** to `ask-server`, Framework Preset "Other".
3. Environment variable `GEMINI_API_KEY` = the key. Deploy.
4. In the main `freelybible` project, set `NEXT_PUBLIC_ASK_URL` to
   `https://<the new project>.vercel.app/api/ask` and redeploy. The Ask panel only appears
   once that is set.

## What it keeps

Nothing. No database and no logs of questions. Limits: `FREE_DAILY` questions a day per device,
`MEMBER_DAILY` for a member and 40 per address, counted in memory per server instance (the app
counts too). Questions on
a free-tier key may be used by Google to improve its models; the app says so.

Models are asked in order (`MODELS` in `lib.mjs`), because Google retires and overloads models
without warning. One that says nothing for 4 seconds is joined by the next, and the first answer
wins. Update the list when one is retired.

## Accounts and Sacred Shelves Plus (added Dec 17, 2026)

The same server answers `GET/POST /api/membership` (who is a member, Stripe Checkout,
Stripe's billing page). Stripe is the record: a subscription's metadata `sacred_user`
holds the reader's account id. No webhook and no payments table.

Setup, once:

1. **Supabase:** create a free project for The Sacred Shelves (not SocialMate's). Run
   `supabase/reader_state.sql` in its SQL editor. Authentication > URL Configuration:
   Site URL `https://sacredshelves.com`, and add `https://sacredshelves.com/account/` to
   Redirect URLs. Google sign-in is optional
   (Authentication > Providers > Google).
2. **The app's Vercel project (`freelybible`):** set `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase > Project Settings > API). Redeploy.
3. **This server's Vercel project:** set `SUPABASE_URL`, `SUPABASE_ANON_KEY` (same two
   values) and `STRIPE_SECRET_KEY` (a restricted key with write access to Checkout
   Sessions and Billing Portal, read access to Subscriptions). Redeploy.
4. **Stripe:** Settings > Billing > Customer portal: turn it on (cancel and switch plan).

Limits: 5 answers a day per device for everyone, 60 a day per account for members
(`FREE_DAILY`, `MEMBER_DAILY` in `membership.mjs`; the app's copy is `lib/membership.ts`).
