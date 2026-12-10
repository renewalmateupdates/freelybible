# What The Sacred Shelves costs to run, and how anything paid would be priced

The Sacred Shelves' rule: **give away everything that costs nothing to run, and charge only for what
costs money, at what it costs.** This file is the working math behind that rule. The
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

### Sync notes across devices (not built)
- **What it needs:** a database for each reader's notes. A heavy user's notes are tens of kilobytes.
- **Cost:** Supabase's free plan covers 50,000 monthly active users and 500 MB of data; Pro is $25/month (verify).
- **Price:** free while it fits the free plan. If it ever outgrows it, split the server bill across the people who sync, about $1 a year each, and say so in the app.
- **Free alternative already shipped:** Settings > Back up your notes (download a file, restore it on the new phone).

### Audio Bible (live since Dec 9, 2026: $0)
- **What it uses:** LibriVox's King James readings, which LibriVox dedicates to the public domain, streamed straight from archive.org. We host nothing but a 138 KB map of chapter to recording (`public/data/audio-kjv.json`, built by `npm run audio`).
- **Cost:** nothing. If archive.org ever stops allowing it, the fallback is copying the files (about 2 GB at 64 kbps) to Cloudflare R2's free 10 GB (verify).
- **Price:** free. Some recordings hold a few chapters; the player says so. Bible collection only for now; other collections need their own public domain recordings.
- Professional narrations are licensed and would need their own price.

### AI study buddy, "ask about this passage" (planned: $4.99/month, decided Nov 2026)
- **What it needs:** a call to an AI model for every question.
- **Cost per question (verify):** tokens in × input price + tokens out × output price. A question with a passage attached is roughly 1,500 tokens in and 400 out. On a small, fast model that is around a tenth of a cent.
- **Price:** **$4.99 a month** with a fair-use cap, chosen over small packs because Stripe's 30-cent fee eats a third of a $1 purchase. Recheck the cap whenever the AI provider changes its prices, and publish what it is built on and what it cannot do.
- **Guardrails:** a hard daily cap per device, so a bug or an abuser cannot run up a bill.
- **Built Dec 9, 2026, free first (Joshua's call):** `ask-server/` (one Vercel function holding a Gemini key from a project with no billing account, so its cost is $0 and the worst case is Google's own free limits) and the "Ask about this passage" panel. 10 questions a day per device. The panel says questions go to Google, which may use free-tier questions to improve its models. The $4.99 plan waits for the ownership decision and for real usage. Setup steps: `ask-server/README.md`.

### Modern copyrighted translations: NIV, ESV, NLT, CSB, NKJV, NASB (not built)
- **Owners:** Biblica (NIV, licensed through HarperCollins), Crossway (ESV), Tyndale (NLT), Lifeway (CSB), HarperCollins (NKJV), Lockman Foundation (NASB).
- **Cost:** set by each publisher. Crossway offers a free ESV API for non-commercial apps, and the American Bible Society's API.Bible offers many translations free for non-commercial use, usually online only and with limits (verify each license, and check whether taking donations affects "non-commercial").
- **Price:** free wherever the publisher allows it. Otherwise the publisher's fee for that one translation, passed through, with nothing added.

## Store rules to remember (verify before shipping)

- **In-app purchases:** Apple and Google take 15% from small developers. Any paid pack must include that in its price.
- **Donations:** on iOS, tips and donations to a developer generally have to go through in-app purchase. Approved nonprofits can link out to an external donation page instead (App Store Review Guidelines 3.1.1 and 3.2.1(vi)).
- **Money and ownership** are not decided yet: who owns the app (Gilgamesh Enterprise LLC or a nonprofit) and whether to take donations at all.
