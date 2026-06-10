# Free Global Sync Backend (Nile + Cloudflare Worker)

## 1) Create tables in Nile
Run SQL in `cloudfree/nile/schema.sql`.

## 2) Deploy Worker
1. `cd cloudfree/worker`
2. `npm i`
3. `cp wrangler.toml.example wrangler.toml`
4. `npx wrangler secret put DATABASE_URL`
  Use your Nile Postgres connection string.
5. `npx wrangler secret put WECHAT_APPID`
6. `npx wrangler secret put WECHAT_SECRET`
5. `npm run deploy`

## 3) Configure mini program
- Mini program has fixed sync URL in code: `https://sync.7998888.xyz`
- Users only set display name in `同步` tab.
- All users share one global timeline automatically.

## 4) WeChat config
Add worker domain to mini-program request whitelist.
