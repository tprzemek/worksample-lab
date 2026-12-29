# Worksample Lab — 5-Minute Commercial Production Deploy Guide

Deploy the full commercial **Cloudflare Workers + Static Assets + KV + Stripe Checkout + Gemini AI Career Counselor + QR Family Sync** version onto your custom domain for **~\$0–\$5/month fixed cost**.

---

## Step 1: Install Wrangler & Authenticate (1 minute)

```bash
cd worksample-lab/worker
npm install
npx wrangler login
```

---

## Step 2: Create Your Single KV Namespace (30 seconds)

```bash
npx wrangler kv namespace create STORE
```

Copy the printed `id` (e.g., `a1b2c3d4...`) and paste it into `worker/wrangler.toml` replacing `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.

> **Why KV only?** Profiles stay local-first in the user's browser (`localStorage`), so KV only stores lightweight Lifetime Pass codes, optional email captures, anonymized empirical norm histograms, and 7-day QR Family Sync rooms — zero database bills and zero Durable Object costs!

---

## Step 3: Set Your Encrypted Secrets (2 minutes)

```bash
# 1. Private VIP code for you & your family (unlocks all 11 worksamples + unlimited AI Counselor for free!)
npx wrangler secret put VIP_HOST_CODE

# 2. Optional: Google Gemini API key for the paid AI Career Counselor (~$0.02 per full user debrief)
npx wrangler secret put GEMINI_API_KEY

# 3. Optional now (add whenever ready to turn on commercial paywall & accept Cards / Apple Pay / Google Pay):
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

> **Smart Auto-Mode:** If you deploy *without* `STRIPE_SECRET_KEY`, Worksample Lab runs in **Open Family Beta Mode** (all 11 worksamples unlocked free, QR Family Sync active, anonymized norm collection active). The moment you set `STRIPE_SECRET_KEY`, the commercial freemium funnel (**3 free worksamples → \$29 Solo / \$49 Family / \$149 Coach Lifetime Passes**) activates automatically!

---

## Step 4: Bind Your Custom Domain & Deploy (1 minute)

1. Update `PUBLIC_URL` in `worker/wrangler.toml` to your domain (e.g., `https://worksamplelab.com`).
2. Uncomment the `routes` block at the top of `worker/wrangler.toml`:
   ```toml
   routes = [
     { pattern = "worksamplelab.com", custom_domain = true },
     { pattern = "www.worksamplelab.com", custom_domain = true }
   ]
   ```
3. Build & deploy globally:
   ```bash
   npm run deploy
   ```
   *(Automatically runs `node ../build.mjs` to bundle `worker/public/index.html` + all 8 SEO/GEO landing pages and deploys to Cloudflare's global edge in ~10 seconds.)*

---

## Step 5: Connect Stripe Webhook (1 minute, once Stripe is enabled)

1. In **Stripe Dashboard → Developers → Webhooks → Add endpoint**:
   - **Endpoint URL:** `https://YOUR_DOMAIN/api/stripe-webhook`
   - **Event:** `checkout.session.completed`
2. Copy the Signing Secret (`whsec_...`) and run:
   ```bash
   npx wrangler secret put STRIPE_WEBHOOK_SECRET
   ```
*(Even if a webhook lags, `/api/pass/claim` verifies the session directly against Stripe's API so buyers unlock immediately on redirect.)*

---

## Step 6: Post-Launch SEO Compounding Loop (Vaultaire Playbook)

1. Submit `https://YOUR_DOMAIN/sitemap.xml` in **Google Search Console**.
2. Add your site to free launch directories (Product Hunt, Show HN, AlternativeTo, etc.) for early backlinks.
3. Weekly/daily: check Google Search Console for queries with **high impressions & low clicks**, add new guides/comparisons to `src/seo-pages.mjs`, and re-run `npm run deploy`.

### Useful Admin Endpoints
- **Export captured emails:** `https://YOUR_DOMAIN/api/waitlist/export?vip=YOUR_VIP_HOST_CODE`
- **Inspect live empirical norm histograms:** `https://YOUR_DOMAIN/api/norms/stats`
