# Stripe + Custom Domain Go-Live Checklist (5 Minutes)

Everything in the Worksample Lab backend, frontend paywall, `/pricing` page, pass minting, and receipt export is already built and tested. Once you buy your domain in Cloudflare and create your Stripe account, follow these 4 quick steps from your Mac inside `worksample-lab/worker`:

---

## Step 1: Connect Your Custom Domain in Cloudflare

1. Open `worker/wrangler.toml` and:
   - Uncomment the `routes` block at the top and put your new domain:
     ```toml
     routes = [
       { pattern = "yourdomain.com", custom_domain = true },
       { pattern = "www.yourdomain.com", custom_domain = true }
     ]
     ```
   - Update `PUBLIC_URL` at the bottom of `worker/wrangler.toml`:
     ```toml
     PUBLIC_URL = "https://yourdomain.com"
     ```
2. Deploy once:
   ```bash
   git pull && npm run deploy
   ```
   - Cloudflare automatically provisions DNS + SSL for your custom domain.
   - `build.mjs` automatically reads `PUBLIC_URL` from `wrangler.toml` so every canonical URL, OpenGraph tag, `sitemap.xml`, `llms.txt`, and JSON-LD schema updates automatically.
   - Stripe Checkout `success_url` and `cancel_url` automatically use whichever HTTPS domain the customer bought from, so `localStorage` profiles always stay intact.

---

## Step 2: Set Your 3 Cloudflare Worker Secrets

Run these from `worksample-lab/worker` (paste each secret when prompted):

```bash
# 1. Your own free unlimited family/owner code (pick any secret passphrase)
npx wrangler secret put VIP_HOST_CODE

# 2. Stripe Secret Key (use sk_test_... first to test, then swap to sk_live_...)
npx wrangler secret put STRIPE_SECRET_KEY

# 3. Stripe Webhook Signing Secret (whsec_... from Step 3 below)
npx wrangler secret put STRIPE_WEBHOOK_SECRET
```

> **Note:** `PAYWALL_ENABLED = "true"` is already active in `wrangler.toml`, so new users see the real 2-free-puzzle experience (`Paper Folding` + `Idea Sprint` → live 2×2 Archetype + #1 career preview) with puzzles #3–#11 and Careers #2–#68 gated behind a one-time Lifetime Pass. The instant you set `STRIPE_SECRET_KEY`, the live Stripe Checkout buttons activate automatically across the entire site.

---

## Step 3: Create the Stripe Webhook & Enable Wallets

In your **Stripe Dashboard**:

1. **Payment Methods** → **Settings → Payment methods**:
   - Enable **Cards**, **Apple Pay**, **Google Pay**, and **Link**.
   - *(Worksample Lab intentionally omits hardcoded `payment_method_types` so Stripe automatically surfaces every wallet you enable.)*
2. **Automatic Customer Receipts** → **Settings → Emails**:
   - Turn ON **"Successful payments"** email receipts. *(Checkout also passes `invoice_creation[enabled]=true` so buyers receive clean invoices automatically.)*
3. **Webhook** → **Developers → Webhooks → Add destination**:
   - **Endpoint URL:** `https://yourdomain.com/api/stripe-webhook`
   - **Events to listen to:**
     - `checkout.session.completed`
     - `checkout.session.async_payment_succeeded`
   - Copy the **Signing secret (`whsec_...`)** and save it via `npx wrangler secret put STRIPE_WEBHOOK_SECRET`.
4. **Optional Promo Codes** → **Product Catalog → Coupons / Promotion codes**:
   - Checkout already has `allow_promotion_codes=true` enabled! Create a 95% off or `$1` promo code anytime for launch discounts or live-mode smoke testing.

---

## Step 4: Verify Live Purchase & Owner Exports

1. Visit `https://yourdomain.com/pricing` and click **Unlock Solo — $29** (test with a Stripe Test Mode card `4242 4242 4242 4242` first, or a live promo code).
2. Confirm Stripe returns you to `https://yourdomain.com/?session_id=cs_...` and immediately displays your permanent **`WL-XXXX-XXXX`** pass code with **Copy Code** and **Save Receipt (.txt)** buttons.
3. Keep your own VIP access handy: click **Unlock** → enter your `VIP_HOST_CODE` → permanent unlimited access for you & your family on any device.

### Owner Admin Export URLs (Protected by `VIP_HOST_CODE`)
- **All Sold Passes & Customer Emails:**
  `https://yourdomain.com/api/passes/export?vip=YOUR_VIP_CODE`
- **Contact Form / Pass Recovery Messages:**
  `https://yourdomain.com/api/contact/export?vip=YOUR_VIP_CODE`
- **Email Reminder Signups:**
  `https://yourdomain.com/api/waitlist/export?vip=YOUR_VIP_CODE`
