# Deploying AI Universe to Railway with a Custom Domain

## Prerequisites
- [Railway account](https://railway.app)
- [GitHub account](https://github.com)
- Your OpenAI API key

---

## Step 1 — Push to GitHub

1. Create a new **empty** repository on GitHub (e.g. `ai-universe`)
2. In the Replit Shell (Tools → Shell):
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/ai-universe.git
   git push -u origin main
   ```

---

## Step 2 — Deploy on Railway

1. Go to [railway.app](https://railway.app) → **New Project**
2. **Deploy from GitHub repo** → select `ai-universe`
3. Railway auto-detects `railway.toml` and starts the build

### Add a PostgreSQL database
4. In your Railway project → **+ New** → **Database** → **Add PostgreSQL**
5. Railway automatically injects `DATABASE_URL` into your service — nothing to do!

### Set environment variables
6. Click your **service** → **Variables** → **Raw Editor**, paste:
   ```
   OPENAI_API_KEY=sk-your-key-here
   ```
   > `DATABASE_URL` and `PORT` are injected automatically by Railway.

7. Click **Deploy** — Railway builds and starts (~2 min)

---

## Step 3 — Run the Database Migration (once)

After the first deploy, set up the database tables:

1. In Railway → your service → **Settings** → **Deploy**  
   Temporarily change **Start Command** to:
   ```
   pnpm --filter @workspace/db run push-force
   ```
2. Click **Deploy** — this pushes the schema
3. **Change Start Command back** to (leave blank to use `railway.toml`):
   ```
   NODE_ENV=production PORT=$PORT node --enable-source-maps artifacts/api-server/dist/index.mjs
   ```
4. Deploy again — your app is fully live!

> **Tip:** On future deploys you never need to run migrations again unless the schema changes.

---

## Step 4 — Add a Custom Domain

1. Railway → your service → **Settings** → **Networking**
2. **Generate Domain** for a free `*.up.railway.app` subdomain, OR
3. **+ Custom Domain** → enter e.g. `ai-universe.com`
4. Railway shows you a **CNAME record**:

   | Type | Host | Value |
   |---|---|---|
   | `CNAME` | `@` or `www` | `your-service.up.railway.app` |

5. Add this record at your DNS provider (Cloudflare, Namecheap, GoDaddy, etc.)
6. Wait 5–30 min for DNS propagation → your app is live on your own domain!

---

## Summary of Required Environment Variables

| Variable | Where it comes from | Description |
|---|---|---|
| `DATABASE_URL` | Railway (auto) | PostgreSQL connection string |
| `OPENAI_API_KEY` | You → Railway Variables | Your key from platform.openai.com |
| `PORT` | Railway (auto) | Do **not** set manually |

---

## Local Development

```bash
# Install dependencies
pnpm install

# Push DB schema (first time)
pnpm --filter @workspace/db run push

# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend (separate terminal)
pnpm --filter @workspace/ai-universe run dev
```
