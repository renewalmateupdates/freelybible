# What The Sacred Shelves costs to run, and how anything paid would be priced

The Sacred Shelves' rule: **every book, and everything that costs nothing to run, is free. One optional
membership, Sacred Shelves Plus, pays for the AI study companion and the project's growth.** (Joshua, Dec 17,
2026; it replaced "charge only at cost".) This file is the working math behind that rule. The
short public version lives in `lib/costs.ts` and shows on `/about/#costs`; keep the two
in step.

Estimates are marked **(verify)**. Check the vendor's current price page before charging
anyone, and put the source and date next to the number when you do.

## Free forever (runs on the reader's phone, so it costs the same for 10 or 10 million readers)

- Nine collections of holy books in public-domain translations, bundled and offline
- Search, verse of the day, verse feed
- Highlights, notes, saved verses, reading plans
- Cross-references and side-by-side translation comparison
- Word-level highlighting and verse images for sharing
- Installing to the home screen
- Backup and restore to a file

## Fixed costs today

| Item | Cost | Notes |
| --- | --- | --- |
| Apple Developer Program | $99 / year | Needed for the App Store. |
| Google Play developer account | $25 once | Needed for Google Play. |
| Website hosting | $0 | The site is static files (about 150 MB, roughly 8,000 files). Cloudflare Pages' free plan has no bandwidth charge and allows 20,000 files per deploy (verify). Vercel's free Hobby plan is for non-commercial use (verify). |
| Domain | about $10–20 / year (verify) | For a .com or .app name. |

**First-year total: about $135–145.** Nothing else is needed to launch.

## Things that would cost money, and the proposed price

### Sync notes across devices (live, free)
- **What it needs:** a database for each reader's notes. A heavy user's notes are tens of kilobytes.
- **Cost:** Supabase's free plan covers 50,000 monthly active users and 500 MB of data; Pro is $25/month (verify).
- **Price:** free while it fits the free plan. If it ever outgrows it, split the server bill across the people who sync, about $1 a year each, and say so in the app.
- **Free alternative already shipped:** Settings > Back up your notes (download a file, restore it on the new phone).

### Audio Bible (live since Dec 9, 2026: $0)
- **What it uses:** LibriVox's King James readings, which LibriVox dedicates to the public domain, streamed straight from archive.org. We host nothing but a 138 KB map of chapter to recording (`public/data/audio-kjv.json`, built by `npm run audio`).
- **Cost:** nothing. If archive.org ever stops allowing it, the fallback is copying the files (about 2 GB at 64 kbps) to Cloudflare R2's free 10 GB (verify).
- **Price:** free. Some recordings hold a few chapters; the player says so. Bible collection only for now; other collections need their own public domain recordings.
- Professional narrations are licensed and would need their own price.

### Sacred Shelves Plus (live Dec 17, 2026: $4.99 a month or $39.99 a year)
- **Joshua's call, Dec 17, 2026:** every book and every feature that costs nothing stays free, and one optional membership pays for the AI companion and the project's growth. This replaces the earlier "at cost only" pricing for the AI buddy.
- **What it includes:** Ask Shelby, 60 answers a day (5 a day free without Plus), and "Explain" on any tapped verse. Accounts and sync are free for everyone.
- **What it costs us (verify):** Gemini runs on a key from a project with no billing account, so $0 until it outgrows Google's free limits; then about a tenth of a cent an answer, so even 60 a day every day is under $2 a month a member. Supabase's free plan holds the accounts. Stripe takes 2.9% + 30 cents a payment (about 45 cents of $4.99).
- **How it works:** `ask-server/membership.mjs` opens Stripe Checkout with `price_data` (no Stripe products to create) and finds members by subscription metadata `sacred_user`. No payments table and no webhook. The app's copy of the prices is `lib/membership.ts`; `scripts/membership.test.mjs` keeps them equal.
- **App stores:** the iOS and Android apps sell nothing (store rules require their own purchase systems for subscriptions). A member who joined on the web signs in there and gets Plus.
- **Free-tier note:** Google may use free-tier questions to improve its models; the app says so. Moving members to a billed key is the step to take once revenue covers it.
- Setup steps: `ask-server/README.md`.

### Modern copyrighted translations: NIV, ESV, NLT, CSB, NKJV, NASB (not built)
- **Owners:** Biblica (NIV, licensed through HarperCollins), Crossway (ESV), Tyndale (NLT), Lifeway (CSB), HarperCollins (NKJV), Lockman Foundation (NASB).
- **Cost:** set by each publisher. Crossway offers a free ESV API for non-commercial apps, and the American Bible Society's API.Bible offers many translations free for non-commercial use, usually online only and with limits (verify each license, and check whether taking donations affects "non-commercial").
- **Price:** free wherever the publisher allows it. Otherwise the publisher's fee for that one translation, passed through, with nothing added.

## Store rules to remember (verify before shipping)

- **In-app purchases:** Apple and Google take 15% from small developers. Any paid pack must include that in its price.
- **Donations:** on iOS, tips and donations to a developer generally have to go through in-app purchase. Approved nonprofits can link out to an external donation page instead (App Store Review Guidelines 3.1.1 and 3.2.1(vi)).
- **Ownership:** The Sacred Shelves has no entity of its own yet; Plus is sold through the Stripe account whose key is set on the server (STRIPE_SECRET_KEY): decide which business that is before taking the first payment.
