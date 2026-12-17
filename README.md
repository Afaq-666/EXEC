# EXEC · An Execution Layer for Tasks

Plan tomorrow tonight. Do it tomorrow. See what slipped, without guilt.

## Run it on your computer

```
npm install
npm run dev
```

Open the address it prints. `npm run dev` also prints a `Network:` address you
can open on your phone over the same Wi-Fi to try the app. It won't install from
there, because installing needs https.

## Put it on your phone

Phones only install web apps served over **https**, so the app has to be hosted.
It's a static site (just the `dist/` folder), so any free static host works.

**Cloudflare Pages, connected to GitHub (deploys on every push)**
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
3. Build settings: preset **Vite** (or None), build command `npm run build`, output directory `dist`.
4. Optional, for sync: under **Environment variables**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`. Vite bakes them into the build, so after you change
   them you have to redeploy.

**Cloudflare Pages, direct upload (no Git)**
```
npm run build
npx wrangler pages deploy dist --project-name exec
```
With direct upload, the Supabase keys come from your local `.env.local` at build time.

`.node-version` pins Node 24 for Cloudflare's build. `public/_headers` stops
installed copies from holding on to an old version after a deploy.

**Install it**
- **iPhone (Safari):** Share button → *Add to Home Screen*.
- **Android (Chrome):** ⋮ menu → *Add to Home screen* / *Install app*.

It then opens full-screen like a native app, and it opens offline after the first visit.

> Each installed copy keeps its own data until you turn on sync. On iPhone the
> home-screen app and Safari don't share storage either.

## Turn on sync (phone ↔ laptop), optional

1. Create a free project at supabase.com.
2. **SQL Editor:** paste and run `supabase/schema.sql`.
3. **Authentication → Users → Add user:** create your account (email + password).
   Then under **Authentication → Sign In / Providers**, turn off "Allow new users
   to sign up" so nobody else can make an account.
4. Copy `.env.example` to `.env.local` and fill in the URL and anon key from
   **Project Settings → API**.
5. `npm run build` and re-deploy.
6. In the app: **Plan → settings icon → Sign in**, on each device.

Tasks you already made on a device are uploaded the first time you sign in there.

**Why a password and not a magic link?** On iPhone, an email link opens in
Safari, not in the installed app, so the app itself would never be signed in. A
password works everywhere.
