# 3000 Studios VIP — Secrets, Deploy & Ops

## Auto-deploy (Cloudflare only)

- GitHub is source control only.
- Cloudflare Pages project `3000studios-vip` is connected to `3000Studios/3000studios.vip`.
- **Every push to `main` auto-builds and deploys.**
- Only one branch: `main`.
- Build: `npm ci && npm run build` → output `apps/web/dist`

GitHub Actions and manual Wrangler Pages deploys are not used. Cloudflare Pages Git integration is the only web release path.

## global.env source

Secrets stay outside Git. The canonical global env file is:

`C:\Users\MrJws\Documents\global.env`

Keep this file clean, organized, and deduplicated. Scripts may load values from it for trusted local commands and deployment injection, but they must print names/readiness only and never print, commit, screenshot, upload, or expose secret values.

Run:

```powershell
npm run env:sync
```

The scripts print variable names and counts only. They do not print secret values.

## Required secrets to inject

### Cloudflare Pages (production + preview)

- NODE_VERSION=20
- APP_ENV=production
- VITE_API_BASE=https://api.3000studios.vip
- OWNER_EMAIL / VITE_VAULT_USERNAME = Mr.jwswain@gmail.com
- VITE_VAULT_PASSCODE_SHA256 (sha256 hex of owner passcode)
- VITE_VAULT_SECRET_ANSWER_SHA256 (sha256 hex of secret answer lowercase)
- VITE_STREAM_CUSTOMER_CODE / VITE_STREAM_LIVE_INPUT_ID / VITE_STREAM_TITLE when Cloudflare Stream is enabled

### Worker `apex-citadel-api` (deploy with wrangler)

```bash
npm run env:sync
```

Vars already in `apps/api/wrangler.toml`: OWNER_EMAIL, APP_ENV, ACCESS_REQUIRED, D1 binding.

## Google AdSense

- Client: ca-pub-5800977493749262
- ads.txt present at root and public/
- Script loaded in index.html
- Ready for ad units; add `<ins class="adsbygoogle">` blocks in components as needed.

## Media assets

Place full tracks under `apps/web/public/media/` (or R2 CDN):

- always-feel-like.mp3 (already present)
- cinema/opening-film-16x9.mp4 and cinema/opening-film-9x16.mp4 (face-free opener, built by apps/web/scripts/make_cinema_media.py)
- Add the rest of the catalog listed in `src/data/music.ts`

## Secret admin entrance

1. Tap © at bottom 10 times
2. Enter code `5555`
3. Then owner email + passcode + secret answer
4. Routes to `/vault` dashboard (existing auth preserved)

## Content / auto blogs / music upload

Dashboard (protected) already supports site ops, AdSense health, stream vault, and command surface. Extend `/vault` with media manager as next iteration using R2.
