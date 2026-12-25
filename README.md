# The Sacred Shelves

**Holy books, free for everyone. Free because these books belong to everyone.** Free to read, no ads, no paywall; a free account unlocks study tools and offline downloads.

Every book, and everything that costs nothing to run, is free. One optional membership, Sacred Shelves
Plus ($4.99 a month or $39.99 a year), pays for Ask Shelby, the AI study companion, and the project's
growth. See [COSTS.md](COSTS.md).

Live at https://sacredshelves.com since Dec 17, 2026 (the address is fixed in `lib/site.ts`). Renamed from Freely Scripture on Dec 8, 2026; the repo name and the
storage keys (`freely:v1`, `freely-v1` cache, backup files) keep the old name on purpose, since
renaming them would wipe what readers saved.

## The library

All public domain or free to use with credit; every source is listed in the app's About page.

| Collection | Tradition | Translations |
| --- | --- | --- |
| Bible (66 books) | Christianity | Berean Standard Bible, KJV (Pure Cambridge, LORD restored), New Heart English Bible, ASV |
| Catholic Bible (73 books + Vulgate appendix) | Christianity | Douay-Rheims (Challoner), Catholic Public Domain Version |
| Tanakh | Judaism | Jewish Publication Society 1917 (this edition writes HaShem and G-d) |
| Quran | Islam | Pickthall 1930 (US public domain since 2026), with the Tanzil Arabic text alongside |
| Bhagavad Gita | Hinduism | Edwin Arnold, 1885 (verse; passages are his stanzas) |
| Dhammapada | Buddhism | F. Max Müller, 1881 (verse 127 is missing from the source and marked so) |
| Tao Te Ching | Taoism | James Legge, 1891 |
| Analects | Confucianism | James Legge |
| Book of Mormon | Latter-day Saints | 1830 text via Project Gutenberg |

## Features, all free

- **First open:** "What would you like to read?" Pick traditions, or see everything.
- **Reader:** tap a verse to save, note, study, copy or share; select any words to highlight
  just those. Five highlight colors, three themes, adjustable text size, poetry kept as verse,
  Arabic shown beside the Quran's English.
- **Share images:** verse cards (4:5, four styles, small Sacred Shelves mark) drawn on the device.
- **Study:** Bible cross-references from OpenBible.info; compare translations side by side.
- **Feed:** a fresh random mix from your library every visit, a Shuffle button, and it skips
  verses you have already seen.
- **Search:** every verse of a collection, plus references: John 3:16, Quran 2:255,
  Dhammapada 183, Analects 2.4, Alma 32:21, Tobit 4.
- **Plans:** 33 plans, including the Bible in a year (canonical or historical order), topical
  7-day plans, the Quran in 30 days by juz', the Gita in 18 days and the Tao Te Ching in 81.
- **Get the app:** installs to the home screen and saves your library for offline use.
- **Accounts:** reading needs none. A free account turns on highlights, notes, plans and offline
  downloads and syncs them; notes can also be backed up to a file.
- **Ask Shelby:** 5 answers a day free with an account, 60 with Plus.

## Stack

Next.js 16 static export, React 19, TypeScript, Tailwind CSS 4, Capacitor 8 for the iOS and
Android apps. Supabase holds accounts and synced notes. `ask-server/` is a separate Vercel project for
Ask Shelby (Gemini) and membership (Stripe). Fonts (Literata, Inter, Amiri) ship from npm, so they work offline.

## Hosting

**Cloudflare's free plan serves sacredshelves.com** (since Dec 25, 2026), as one Worker: `wrangler.jsonc`.
Pages, texts and images are plain files, so asking for them is free and runs no code.
`cloudflare/worker.mjs` runs only for `/api/*` (the four `ask-server/api` functions, as they are) and `/demo/*`
(an iPhone asks for a video in parts, and Cloudflare's own file server can't do that).

Vercel still has both of its projects. The site there is the way back: the domain's records still name Vercel,
and the Worker's route answers before them, so taking the route away puts Vercel back at once.

**Ask Shelby and membership still run on Vercel** (`ask-server/`), until their keys are at Cloudflare:

1. Cloudflare > the Worker `sacredshelves` > Settings > Variables and Secrets: `GEMINI_API_KEY`, `SUPABASE_URL`,
   `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, all as secrets.
2. Build once more with `NEXT_PUBLIC_ASK_URL` = `https://sacredshelves.com/api/ask`, and put it up.

To put a version up by hand: `npm run build` with `NEXT_PUBLIC_ASK_URL`, `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` set, then `npx wrangler deploy`.
**A merge alone changes only Vercel's copy** until the Worker is connected to this repository
(its Settings > Build, build command `npm run build`, deploy command `npx wrangler deploy`).

Visits are counted by Cloudflare Web Analytics, which adds its own script to every page: Cloudflare > Observability >
Analytics > Web analytics. `public/_redirects` saves a trip on chapter pages, and `scripts/name-segments.mjs` runs after
every build, because a build on Windows misnames the files that make page changes fast.

Ask Shelby counts a day's questions in the memory of each server copy, on either host. Cloudflare runs
more copies, so that count is looser there. The app's own count and Google's free limit still hold.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
npm test           # script tests
```

## Data

The app reads JSON under `public/data/` and the catalog in `lib/catalog.json`, both committed.
To rebuild them from the sources:

```bash
node scripts/fetch-sources.mjs   # downloads into data-src/ (git-ignored)
npm run data                     # build-data.mjs (Bible) then build-texts.mjs (everything else)
```

`lib/catalog.json` is generated; never edit it by hand. The Bible, Quran and short texts get a
pre-rendered page per chapter (`/read/<collection>/<book>/<chapter>/`); the larger collections
open in the client reader (`/reader/?c=...`) to keep the site small.

## Ship it

**Website:** Vercel builds `out/` from `main`. After page changes: `node scripts/indexnow-submit.mjs`.

**Phone apps** (needs Android Studio or Xcode, or a CI build):

```bash
npx cap add android
npx cap add ios
npm run cap:sync
```

App ID `app.freelyscripture` (kept from the old name: an app's ID can't change after it is
published, and nothing is published yet, so change it before the first store upload if wanted).

## Next

- A growth cofounder (Joshua is recruiting, Dec 2026).
- The app store releases.
- Not decided: whether it gets its own company, and the code license.
