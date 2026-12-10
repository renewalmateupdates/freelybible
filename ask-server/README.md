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

Nothing. No database and no logs of questions. Limits: 10 questions a day per device and
40 per address, counted in memory per server instance (the app counts too). Questions on
a free-tier key may be used by Google to improve its models; the app says so.

Models are tried in order (`MODELS` in `lib.mjs`), 10 seconds each, because Google
retires and overloads models without warning. Update the list when one is retired.
