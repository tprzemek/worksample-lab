// SpecMyMind Production Backend — Cloudflare Workers + Static Assets + KV + Stripe + Gemini
// Zero external npm runtime dependencies (100% Web Standards APIs).

const PASS_TIERS = {
  solo: {
    name: 'SpecMyMind — Solo Lifetime Pass',
    description: 'Lifetime unlock of all 11 cognitive puzzles, full 68-role whole-spectrum career & U.S. salary explorer, and printable PDF report.',
    amountCents: 2900,
    aiCredits: 20,
    maxProfiles: 2,
    badge: 'SOLO LIFETIME',
    title: 'Solo Lifetime Pass',
    sub: 'One-time payment · No subscription',
    perks: [
      'All 11 timed puzzles unlocked forever (10 core + audio bonus)',
      'Full 68-role Career & U.S. Salary Explorer with Entry-Path filters',
      'Printable PDF dossier + 1-click copyable summary',
      'Up to 2 saved profiles on your device · Private local memory'
    ],
    aiPerk: '20 turns with the AI Aptitude Counselor',
    featured: false
  },
  family: {
    name: 'SpecMyMind — Family Lifetime Pack (Up to 6)',
    description: 'Lifetime unlock for up to 6 family members or partners: all 11 timed puzzles, QR Family Sync Room, and overlaid Radar & 2x2 Matrix.',
    amountCents: 4900,
    aiCredits: 60,
    maxProfiles: 6,
    badge: 'MOST POPULAR · UP TO 6',
    title: 'Family / Partner Pack',
    sub: 'One-time payment · Up to 6 people',
    perks: [
      'Everything in Solo for up to 6 family members or partners',
      'QR Family Sync Room — test on separate phones & merge live',
      'Overlaid Family Radar, 2×2 Matrix & Complementarity Dynamics',
      'Permanent pass code works across every household device'
    ],
    aiPerk: '60 turns with the AI Aptitude Counselor (individual + group)',
    featured: true
  },
  coach: {
    name: 'SpecMyMind — Coach & Counselor Pack (15 Seats)',
    description: 'Lifetime access for up to 15 client profiles, QR sync sessions, and printable client debrief reports with zero annual fees.',
    amountCents: 14900,
    aiCredits: 200,
    maxProfiles: 15,
    badge: 'COACHES & EDUCATORS',
    title: 'Coach / Counselor Pack',
    sub: 'One-time · 15 client seats · Receipt included',
    perks: [
      'Up to 15 client profiles & QR sync sessions',
      'Full 68-role Career & Salary Explorer across Degree, Portfolio & Trade lanes',
      'Printable PDF & copyable client debrief summaries',
      'Zero annual certification fees or subscriptions'
    ],
    aiPerk: '200 AI Career Counselor turns across clients',
    featured: false
  }
};

const FREE_MODULES = ['sv', 'id'];
const SEO_SLUGS = [
  'pricing',
  'about',
  'contact',
  'guides',
  'high-school-career-aptitude-test',
  'what-major-should-i-choose',
  'graduated-college-dont-know-what-to-do',
  'no-idea-what-career-to-choose',
  'career-aptitude-test-for-adults',
  'ai-proof-careers-aptitude-guide',
  'career-change-at-30-40-without-degree',
  'best-career-aptitude-tests',
  'what-career-fits-my-brain',
  'johnson-oconnor-alternative',
  'youscience-alternative',
  'highlands-ability-battery-alternative',
  'aptitude-test-vs-personality-test',
  'family-aptitude-test',
  'free-paper-folding-test',
  'free-idea-fluency-test',
  'free-number-series-test',
  'career-aptitude-test-for-homeschoolers',
  'career-aptitude-test-for-adhd'
];

// Honest per-page lastmod dates so Google/Bing see gradual organic site growth
const SEO_LASTMOD = {
  '/': '2026-12-31',
  guides: '2026-12-31',
  'career-aptitude-test-for-homeschoolers': '2026-12-31',
  'career-aptitude-test-for-adhd': '2026-12-31'
};

const FUNNEL_EVENTS = new Set(['landing', 'puzzle1_done', 'puzzle2_done', 'checkout_click', 'paid']);

function sanitizeSlug(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/^\/+/, '').replace(/\/+$/, '').replace(/[^a-z0-9_-]/g, '-').slice(0, 80);
  return s || 'direct';
}

async function recordFunnelEvent(env, rawSlug, event, revenueCents = 0) {
  if (!env.STORE || !FUNNEL_EVENTS.has(event)) return;
  try {
    const slug = sanitizeSlug(rawSlug);
    const raw = await env.STORE.get('funnel:stats');
    const stats = raw ? JSON.parse(raw) : {};
    if (!stats[slug]) {
      stats[slug] = { landing: 0, puzzle1_done: 0, puzzle2_done: 0, checkout_click: 0, paid: 0, revenueCents: 0 };
    }
    stats[slug][event] = (stats[slug][event] || 0) + 1;
    if (event === 'paid' && Number(revenueCents) > 0) {
      stats[slug].revenueCents = (stats[slug].revenueCents || 0) + Number(revenueCents);
    }
    stats[slug].updatedAt = Date.now();
    await env.STORE.put('funnel:stats', JSON.stringify(stats));
  } catch (_) {}
}

function publicTiers(env = {}) {
  const withAI = !!env.GEMINI_API_KEY;
  return Object.entries(PASS_TIERS).map(([key, t]) => ({
    key,
    price: `$${(t.amountCents / 100).toFixed(2).replace(/\.00$/, '')}`,
    amountCents: t.amountCents,
    aiCredits: withAI ? t.aiCredits : 0,
    maxProfiles: t.maxProfiles,
    badge: t.badge,
    title: t.title,
    sub: t.sub,
    perks: withAI && t.aiPerk ? [...t.perks, t.aiPerk] : t.perks,
    featured: t.featured
  }));
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders
    }
  });
}

async function hmacHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function mintVipToken(env) {
  return 'vip_' + (await hmacHex(env.VIP_HOST_CODE, 'worksample-lab-vip-v1')).slice(0, 32);
}

async function isValidVipToken(env, token) {
  if (!token || !env.VIP_HOST_CODE) return false;
  const expected = await mintVipToken(env);
  return timingSafeEqual(token, expected);
}

function randomCode(len = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return [...bytes].map(b => alphabet[b % alphabet.length]).join('');
}

function makePassCode() {
  return `SMM-${randomCode(4)}-${randomCode(4)}`;
}

async function verifyStripeSignature(rawBody, sigHeader, secret) {
  if (!sigHeader || !secret) return false;
  const parts = Object.fromEntries(
    sigHeader.split(',').map(kv => {
      const idx = kv.indexOf('=');
      return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : ['', ''];
    })
  );
  const ts = parts.t;
  const v1 = parts.v1;
  if (!ts || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const expected = await hmacHex(secret, `${ts}.${rawBody}`);
  return timingSafeEqual(expected, v1);
}

async function mintPaidPassForSession(env, session) {
  if (!env.STORE || !session || !session.id) return null;
  const existingCode = await env.STORE.get(`stripe_session:${session.id}`);
  if (existingCode) {
    const raw = await env.STORE.get(`pass:${existingCode}`);
    if (raw) return JSON.parse(raw);
  }
  const tierKey = session.metadata?.tier && PASS_TIERS[session.metadata.tier] ? session.metadata.tier : 'solo';
  const tier = PASS_TIERS[tierKey];
  const code = makePassCode();
  const email = String(session.customer_details?.email || session.customer_email || '').trim().toLowerCase();
  const record = {
    code,
    tier: tierKey,
    aiCreditsRemaining: tier.aiCredits,
    aiCreditsTotal: tier.aiCredits,
    maxProfiles: tier.maxProfiles,
    email,
    amountTotal: typeof session.amount_total === 'number' ? session.amount_total : tier.amountCents,
    sessionId: session.id,
    createdAt: Date.now()
  };
  await env.STORE.put(`pass:${code}`, JSON.stringify(record));
  await env.STORE.put(`stripe_session:${session.id}`, code, { expirationTtl: 86400 * 60 });

  // Index by customer email & recent sales audit log (non-blocking best-effort)
  try {
    if (email) {
      const eRaw = await env.STORE.get(`email_passes:${email}`);
      const codes = eRaw ? JSON.parse(eRaw) : [];
      if (!codes.includes(code)) {
        codes.unshift(code);
        await env.STORE.put(`email_passes:${email}`, JSON.stringify(codes.slice(0, 20)));
      }
    }
    const idxRaw = await env.STORE.get('passes:index');
    const list = idxRaw ? JSON.parse(idxRaw) : [];
    const entrySlug = sanitizeSlug(session.metadata?.entry_slug || 'direct');
    list.unshift({ code, tier: tierKey, email, amountTotal: record.amountTotal, entrySlug, sessionId: session.id, createdAt: record.createdAt });
    await env.STORE.put('passes:index', JSON.stringify(list.slice(0, 500)));
    await recordFunnelEvent(env, entrySlug, 'paid', record.amountTotal || tier.amountCents);
  } catch (_) {}

  return record;
}

async function resolvePass(env, token) {
  if (!token) return null;
  if (await isValidVipToken(env, token)) {
    return {
      active: true,
      tier: 'vip',
      code: 'VIP',
      aiCreditsRemaining: 999,
      aiCreditsTotal: 999,
      maxProfiles: 50
    };
  }
  if (!env.STORE) return null;
  const normalized = token.trim().toUpperCase();
  const raw = await env.STORE.get(`pass:${normalized}`);
  if (!raw) return null;
  const rec = JSON.parse(raw);
  return { active: true, ...rec };
}

function sanitizeRoomCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function resolveCheckoutOrigin(request, env, url) {
  // Always return the buyer to the exact HTTPS/localhost domain they initiated checkout from,
  // so localStorage profiles & saved scores match seamlessly across custom domains and workers.dev.
  if (url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return url.origin.replace(/\/+$/, '');
  }
  return String(env.PUBLIC_URL || url.origin).replace(/\/+$/, '');
}

async function handleApi(request, env, url) {
  const { pathname } = url;

  // 1. Runtime capability discovery
  if (pathname === '/api/info' && request.method === 'GET') {
    return json({
      mode: 'worker',
      managedAI: !!env.GEMINI_API_KEY,
      stripeEnabled: !!env.STRIPE_SECRET_KEY,
      paywallEnabled: env.PAYWALL_ENABLED === 'true' || !!env.STRIPE_SECRET_KEY,
      stripeMode: env.STRIPE_SECRET_KEY ? (/^(?:sk|rk)_live_/.test(env.STRIPE_SECRET_KEY) ? 'live' : 'test') : 'off',
      vipEnabled: !!env.VIP_HOST_CODE,
      kvEnabled: !!env.STORE,
      freeModules: FREE_MODULES,
      publicUrl: env.PUBLIC_URL || url.origin,
      tiers: publicTiers(env)
    });
  }

  // 2. VIP Host Code login (for owner & family free unlimited access)
  if (pathname === '/api/vip-login' && request.method === 'POST') {
    if (!env.VIP_HOST_CODE) return json({ error: 'VIP access is not configured' }, 404);
    const body = await request.json().catch(() => ({}));
    const code = String(body.code || '').trim();
    if (!timingSafeEqual(code, env.VIP_HOST_CODE)) {
      return json({ error: 'Invalid VIP code' }, 403);
    }
    const token = await mintVipToken(env);
    return json({ ok: true, token, tier: 'vip', aiCreditsRemaining: 999, maxProfiles: 50 });
  }

  // 3. Create Stripe Checkout Session (One-Time Lifetime Pass — Cards, Apple Pay, Google Pay, Link)
  if (pathname === '/api/checkout' && request.method === 'POST') {
    if (!env.STRIPE_SECRET_KEY) return json({ error: 'Stripe Checkout is not configured yet' }, 503);
    const body = await request.json().catch(() => ({}));
    const tierKey = PASS_TIERS[body.tier] ? body.tier : 'family';
    const tier = PASS_TIERS[tierKey];
    const base = resolveCheckoutOrigin(request, env, url);
    const entrySlug = sanitizeSlug(body.entrySlug || 'direct');
    await recordFunnelEvent(env, entrySlug, 'checkout_click');

    const params = new URLSearchParams({
      mode: 'payment',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(tier.amountCents),
      'line_items[0][price_data][product_data][name]': tier.name,
      'line_items[0][price_data][product_data][description]': tier.description,
      'line_items[0][quantity]': '1',
      customer_creation: 'always',
      'invoice_creation[enabled]': 'true',
      billing_address_collection: 'auto',
      'metadata[tier]': tierKey,
      'metadata[product]': 'specmymind',
      'metadata[entry_slug]': entrySlug,
      'metadata[origin]': base,
      allow_promotion_codes: 'true',
      submit_type: 'pay',
      success_url: `${base}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/?checkout=cancelled`
    });
    const email = String(body.email || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      params.set('customer_email', email);
    }

    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });
    const j = await res.json();
    if (!res.ok) return json({ error: j?.error?.message || 'Stripe checkout error' }, 502);
    return json({ ok: true, url: j.url, sessionId: j.id });
  }

  // 4. Stripe Webhook -> Mint Permanent Lifetime Pass in KV
  if (pathname === '/api/stripe-webhook' && request.method === 'POST') {
    const rawBody = await request.text();
    const sig = request.headers.get('Stripe-Signature');
    const valid = await verifyStripeSignature(rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
    if (!valid) return json({ error: 'Invalid webhook signature' }, 400);
    const event = JSON.parse(rawBody);
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const sess = event.data?.object;
      if (sess && (sess.payment_status === 'paid' || sess.payment_status === 'no_payment_required' || !sess.payment_status)) {
        await mintPaidPassForSession(env, sess);
      }
    }
    return json({ received: true });
  }

  // 5. Instant Post-Checkout Claim (verifies directly with Stripe API so buyers never wait on webhook latency)
  if (pathname === '/api/pass/claim' && request.method === 'GET') {
    const sid = url.searchParams.get('session_id') || '';
    if (!sid.startsWith('cs_')) return json({ error: 'Invalid session_id' }, 400);
    if (env.STORE) {
      const existingCode = await env.STORE.get(`stripe_session:${sid}`);
      if (existingCode) {
        const raw = await env.STORE.get(`pass:${existingCode}`);
        if (raw) return json({ ok: true, pass: JSON.parse(raw) });
      }
    }
    if (env.STRIPE_SECRET_KEY) {
      const sRes = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sid)}`, {
        headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` }
      });
      if (sRes.ok) {
        const session = await sRes.json();
        if (session.payment_status === 'paid' || (session.status === 'complete' && session.payment_status === 'no_payment_required')) {
          const minted = await mintPaidPassForSession(env, session);
          if (minted) return json({ ok: true, pass: minted });
        }
      }
    }
    return json({ error: 'Payment not confirmed yet. Please retry in a moment.' }, 404);
  }

  // 6. Pass Status Check & Owner Sales Audit Export
  if (pathname === '/api/pass/status' && request.method === 'GET') {
    const token = request.headers.get('X-Pass-Token') || url.searchParams.get('token') || '';
    const pass = await resolvePass(env, token);
    if (!pass) return json({ active: false });
    return json(pass);
  }

  if (pathname === '/api/passes/export' && request.method === 'GET') {
    const vip = url.searchParams.get('vip') || '';
    if (!env.VIP_HOST_CODE || !timingSafeEqual(vip, env.VIP_HOST_CODE)) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const raw = env.STORE ? await env.STORE.get('passes:index') : null;
    return json({ ok: true, passes: raw ? JSON.parse(raw) : [] });
  }

  // 7. Metered AI Aptitude Counselor (Gemini 2.5 Flash — <$0.02 per full user debrief!)
  if (pathname === '/api/counselor' && request.method === 'POST') {
    if (!env.GEMINI_API_KEY) return json({ error: 'AI Counselor is not configured on this deployment' }, 503);
    const token = request.headers.get('X-Pass-Token') || '';
    const pass = await resolvePass(env, token);
    if (!pass) return json({ error: 'Lifetime Pass or VIP code required for AI Career Counselor' }, 402);
    if (pass.tier !== 'vip' && pass.aiCreditsRemaining <= 0) {
      return json({ error: 'AI Counselor credits exhausted for this pass' }, 402);
    }

    const body = await request.json().catch(() => ({}));
    const question = String(body.question || '').trim().slice(0, 1200);
    const profileSummary = String(body.profileSummary || '').trim().slice(0, 4000);
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    if (!question) return json({ error: 'Missing question' }, 400);

    const systemPrompt = [
      'You are an expert, empathetic career & aptitude counselor interpreting results from SpecMyMind (a performance-based cognitive aptitude battery).',
      'Core principles:',
      '1. There are no "good" or "bad" scores. Low 3D Spatial Reasoning = Abstract/Non-Spatial strength (law, business, writing, strategy, human domains). Low Idea Fluency = Convergent Focus strength (engineering, auditing, surgery, precision operations).',
      '2. Always interpret APTITUDE COMBINATIONS and watch-outs (e.g., High Idea Fluency + Low Perceptual Speed = delegate/automate clerical tasks; unused high aptitudes cause career restlessness).',
      '3. Give concrete, practical advice: specific roles, college majors, side-project experiments, or job-crafting adjustments tailored to the user\'s question and life stage.',
      '4. Keep responses structured, warm, concise (under 280 words unless asked for depth), and never claim clinical diagnosis or official affiliation with third-party testing foundations.',
      '',
      'EXAMINEE PROFILE DATA:',
      profileSummary || 'No scores provided yet.'
    ].join('\n');

    const contents = [
      ...history.map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(h.text || '').slice(0, 1500) }]
      })),
      { role: 'user', parts: [{ text: question }] }
    ];

    const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
    const gRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 700 }
        })
      }
    );
    const gj = await gRes.json();
    if (!gRes.ok) return json({ error: gj?.error?.message || 'AI provider error' }, 502);
    const reply = gj?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'No response generated.';

    // Decrement credit on non-VIP passes
    let remaining = pass.aiCreditsRemaining;
    if (pass.tier !== 'vip' && env.STORE) {
      remaining = Math.max(0, (pass.aiCreditsRemaining || 1) - 1);
      const updated = { ...pass, aiCreditsRemaining: remaining };
      delete updated.active;
      await env.STORE.put(`pass:${pass.code}`, JSON.stringify(updated));
    }

    return json({ ok: true, reply, aiCreditsRemaining: remaining });
  }

  // 8. QR Family Sync Room (Pure KV, 7-day TTL, Zero Durable Objects!)
  if (pathname === '/api/family/create' && request.method === 'POST') {
    if (!env.STORE) return json({ error: 'KV store not configured' }, 503);
    const body = await request.json().catch(() => ({}));
    const code = randomCode(6);
    const room = {
      code,
      label: String(body.label || 'Family Session').slice(0, 40),
      createdAt: Date.now(),
      members: {}
    };
    await env.STORE.put(`family:${code}`, JSON.stringify(room), { expirationTtl: 86400 * 7 });
    return json({ ok: true, code, expiresInDays: 7 });
  }

  const famMatch = pathname.match(/^\/api\/family\/([A-Za-z0-9]{4,8})(\/sync)?$/);
  if (famMatch) {
    if (!env.STORE) return json({ error: 'KV store not configured' }, 503);
    const code = sanitizeRoomCode(famMatch[1]);
    const isSync = Boolean(famMatch[2]);
    const raw = await env.STORE.get(`family:${code}`);
    if (!raw) return json({ error: 'Family room not found or expired' }, 404);
    const room = JSON.parse(raw);

    if (request.method === 'GET' && !isSync) {
      return json({ ok: true, code: room.code, label: room.label, members: Object.values(room.members || {}) });
    }

    if (request.method === 'POST' && isSync) {
      const body = await request.json().catch(() => ({}));
      const memberId = String(body.id || randomCode(6)).slice(0, 32);
      const existingCount = Object.keys(room.members || {}).length;
      if (!room.members[memberId] && existingCount >= 15) {
        return json({ error: 'Family room member limit (15) reached' }, 400);
      }
      room.members[memberId] = {
        id: memberId,
        name: String(body.name || 'Member').slice(0, 40),
        note: String(body.note || '').slice(0, 60),
        colorVar: String(body.colorVar || '--chart-1').slice(0, 16),
        scores: body.scores && typeof body.scores === 'object' ? body.scores : {},
        syncedAt: Date.now()
      };
      await env.STORE.put(`family:${code}`, JSON.stringify(room), { expirationTtl: 86400 * 7 });
      return json({ ok: true, code: room.code, members: Object.values(room.members) });
    }
  }

  // 9. Anonymized Empirical Norm Collector (Zero PII — builds real population percentiles over time!)
  if (pathname === '/api/norms/submit' && request.method === 'POST') {
    if (!env.STORE) return json({ ok: true, stored: false });
    const body = await request.json().catch(() => ({}));
    const modId = String(body.moduleId || '').toLowerCase();
    const score = Number(body.score);
    const validMods = ['sv', 'ir', 'ar', 'id', 'gr', 'ns', 'sil', 'md', 'fo', 'wa', 'vocab', 'aud'];
    if (!validMods.includes(modId) || !Number.isFinite(score) || score < 0 || score > 100) {
      return json({ error: 'Invalid norm submission' }, 400);
    }
    const bucket = Math.min(19, Math.max(0, Math.floor(score / 5))); // 20 buckets (0-4 .. 95-100)
    const key = `norms:${modId}`;
    const raw = await env.STORE.get(key);
    const hist = raw ? JSON.parse(raw) : { count: 0, buckets: Array(20).fill(0) };
    hist.count += 1;
    hist.buckets[bucket] = (hist.buckets[bucket] || 0) + 1;
    await env.STORE.put(key, JSON.stringify(hist));
    return json({ ok: true, count: hist.count });
  }

  if (pathname === '/api/norms/stats' && request.method === 'GET') {
    if (!env.STORE) return json({ ok: true, modules: {} });
    const mods = ['sv', 'ir', 'ar', 'id', 'gr', 'ns', 'sil', 'md', 'fo', 'wa', 'vocab', 'aud'];
    const out = {};
    for (const m of mods) {
      const raw = await env.STORE.get(`norms:${m}`);
      if (raw) out[m] = JSON.parse(raw);
    }
    return json({ ok: true, modules: out });
  }

  // 10. Optional Delayed-Funnel Email Capture + VIP Export
  if (pathname === '/api/waitlist' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please enter a valid email' }, 400);
    if (env.STORE) {
      const raw = await env.STORE.get('waitlist:emails');
      const list = raw ? JSON.parse(raw) : [];
      if (!list.some(x => x.email === email)) {
        list.push({ email, archetype: String(body.archetype || '').slice(0, 60), ts: Date.now() });
        await env.STORE.put('waitlist:emails', JSON.stringify(list));
      }
    }
    return json({ ok: true });
  }

  if (pathname === '/api/waitlist/export' && request.method === 'GET') {
    const vip = url.searchParams.get('vip') || '';
    if (!env.VIP_HOST_CODE || !timingSafeEqual(vip, env.VIP_HOST_CODE)) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const raw = env.STORE ? await env.STORE.get('waitlist:emails') : null;
    return json({ ok: true, emails: raw ? JSON.parse(raw) : [] });
  }

  // 11. Contact & Support Form Submission + VIP Export
  if (pathname === '/api/contact' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    // Silent honeypot for automated bots
    if (String(body.website || '').trim()) {
      return json({ ok: true, ref: 'SMM-OK' });
    }
    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 120);
    const topic = String(body.topic || 'General Question').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 2500);
    if (!name) return json({ error: 'Please enter your name.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please enter a valid email address.' }, 400);
    if (message.length < 10) return json({ error: 'Please enter a message (at least 10 characters).' }, 400);
    const ref = `SMM-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    if (env.STORE) {
      const raw = await env.STORE.get('contact:messages');
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ ref, name, email, topic, message, ts: Date.now() });
      await env.STORE.put('contact:messages', JSON.stringify(list.slice(0, 500)));
    }
    return json({ ok: true, ref });
  }

  if (pathname === '/api/contact/export' && request.method === 'GET') {
    const vip = url.searchParams.get('vip') || '';
    if (!env.VIP_HOST_CODE || !timingSafeEqual(vip, env.VIP_HOST_CODE)) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const raw = env.STORE ? await env.STORE.get('contact:messages') : null;
    return json({ ok: true, messages: raw ? JSON.parse(raw) : [] });
  }

  // 12. First-Party Zero-Cookie SEO-to-Stripe Funnel Attribution
  if (pathname === '/api/funnel/event' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const ev = String(body.event || '').trim();
    if (!['landing', 'puzzle1_done', 'puzzle2_done', 'checkout_click'].includes(ev)) {
      return json({ error: 'Invalid event' }, 400);
    }
    await recordFunnelEvent(env, body.slug || 'direct', ev);
    return json({ ok: true });
  }

  if (pathname === '/api/analytics/funnel' && request.method === 'GET') {
    const vip = url.searchParams.get('vip') || '';
    if (!env.VIP_HOST_CODE || !timingSafeEqual(vip, env.VIP_HOST_CODE)) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const raw = env.STORE ? await env.STORE.get('funnel:stats') : null;
    const stats = raw ? JSON.parse(raw) : {};
    const rows = Object.entries(stats).map(([slug, s]) => {
      const landings = s.landing || 0;
      const paid = s.paid || 0;
      return {
        slug,
        landings,
        puzzle1: s.puzzle1_done || 0,
        puzzle2: s.puzzle2_done || 0,
        checkoutClicks: s.checkout_click || 0,
        paid,
        revenueUsd: Number(((s.revenueCents || 0) / 100).toFixed(2)),
        visitToPaidPct: landings > 0 ? Number(((paid / landings) * 100).toFixed(2)) : 0
      };
    }).sort((a, b) => (b.revenueUsd - a.revenueUsd) || (b.landings - a.landings));
    return json({ ok: true, pages: rows });
  }

  // 13. IndexNow Instant Indexing Ping (Bing / ChatGPT Search / Yandex)
  if (pathname === '/api/seo/ping-indexnow' && request.method === 'POST') {
    const vip = url.searchParams.get('vip') || '';
    if (!env.VIP_HOST_CODE || !timingSafeEqual(vip, env.VIP_HOST_CODE)) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const key = String(env.INDEXNOW_KEY || '').trim();
    if (!key) return json({ error: 'INDEXNOW_KEY not configured' }, 503);
    const baseUrl = String(env.PUBLIC_URL || url.origin).replace(/\/+$/, '');
    const host = new URL(baseUrl).hostname;
    const body = await request.json().catch(() => ({}));
    const reqPaths = Array.isArray(body.paths) && body.paths.length
      ? body.paths.map(p => String(p).startsWith('/') ? String(p) : `/${p}`)
      : ['/', ...SEO_SLUGS.map(s => `/${s}`)];
    const urlList = [...new Set(reqPaths)].slice(0, 100).map(p => `${baseUrl}${p === '/' ? '/' : p.replace(/\/+$/, '')}`);
    const payload = { host, key, keyLocation: `${baseUrl}/${key}.txt`, urlList };
    const idxRes = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return json({ ok: idxRes.ok || idxRes.status === 202, indexNowStatus: idxRes.status, submitted: urlList.length, urlList });
  }

  return json({ error: 'Not found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // Canonical 301 redirect: www.specmymind.com -> https://specmymind.com (keeps SEO authority unified)
    if (url.hostname === 'www.specmymind.com') {
      return Response.redirect(`https://specmymind.com${pathname}${url.search}`, 301);
    }

    if (pathname.startsWith('/api/')) {
      return handleApi(request, env, url);
    }

    // SEO & AI-Search Discovery (/robots.txt, /sitemap.xml, /llms.txt, IndexNow key + SEO pages)
    if (request.method === 'GET' || request.method === 'HEAD') {
      const baseUrl = String(env.PUBLIC_URL || url.origin).replace(/\/+$/, '');
      const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
      const contentSignal = 'search=yes, ai-input=yes, ai-train=yes';
      const linkHeader = '</sitemap.xml>; rel="sitemap"; type="application/xml", </llms.txt>; rel="describedby"; type="text/markdown"';

      // IndexNow ownership verification file (e.g., /<INDEXNOW_KEY>.txt)
      const indexNowKey = String(env.INDEXNOW_KEY || '').trim();
      if (indexNowKey && cleanPath === `/${indexNowKey}.txt`) {
        return new Response(indexNowKey, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
        });
      }

      if (cleanPath === '/robots.txt') {
        const robots = [
          'User-agent: *',
          `Content-signal: ${contentSignal}`,
          'Allow: /',
          'Disallow: /api/',
          '',
          `Sitemap: ${baseUrl}/sitemap.xml`
        ].join('\n');
        return new Response(robots, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      if (cleanPath === '/sitemap.xml') {
        const defaultMod = '2026-12-30';
        const urls = [
          { loc: `${baseUrl}/`, prio: '1.0', lastmod: SEO_LASTMOD['/'] || defaultMod },
          ...SEO_SLUGS.map(s => ({ loc: `${baseUrl}/${s}`, prio: '0.85', lastmod: SEO_LASTMOD[s] || defaultMod }))
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>weekly</changefreq><priority>${u.prio}</priority></url>`)
          .join('\n')}\n</urlset>`;
        return new Response(xml, {
          headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      if (cleanPath === '/llms.txt') {
        const llms = [
          '# SpecMyMind',
          '',
          '> Read your mind’s career spec sheet: a performance-based cognitive aptitude battery (11 timed puzzles, not self-report personality quizzes) with 68-role whole-spectrum career & salary matching, multi-profile family comparison, and zero-account local privacy.',
          '',
          '## Key Facts',
          '- Website: https://specmymind.com',
          '- Contact: hello@specmymind.com',
          '- Method: Timed cognitive worksamples across 3D Spatial Reasoning, Diagnostic Synthesis, Logical Structuring, Idea Fluency, Perceptual Speed, Quantitative Patterns, Associative Word Memory, Visual Recall & Inspection, Planning Horizon, Work Style & Vocabulary, and optional Auditory Precision.',
          '- Pricing: 2 timed puzzles + 2x2 Archetype & #1 career match free ($0, zero signup). Solo Lifetime Pass $29 one-time. Family Lifetime Pack (up to 6 people + QR Family Sync) $49 one-time. Coach Pack (15 seats) $149 one-time. No subscriptions.',
          '- Privacy: Local-first browser storage, zero mandatory login, recommended ages 14+.',
          '- Independence: Independent, original digital cognitive aptitude battery; not affiliated with any third-party foundation or testing organization.',
          '',
          '## Guides & Free Micro-Tools',
          ...SEO_SLUGS.map(s => `- ${baseUrl}/${s}`)
        ].join('\n');
        return new Response(llms, {
          headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
        });
      }

      // Serve generated static SEO landing pages (e.g., /johnson-oconnor-alternative -> /johnson-oconnor-alternative.html)
      const slug = cleanPath.replace(/^\//, '');
      if (SEO_SLUGS.includes(slug) && env.ASSETS) {
        const assetUrl = new URL(`/${slug}.html`, url.origin);
        const res = await env.ASSETS.fetch(new Request(assetUrl, request));
        if (res.ok) {
          const headers = new Headers(res.headers);
          headers.set('Link', linkHeader);
          return new Response(res.body, { status: res.status, headers });
        }
      }

      if (env.ASSETS) {
        const res = await env.ASSETS.fetch(request);
        if (cleanPath === '/' && res.ok) {
          const headers = new Headers(res.headers);
          headers.set('Link', linkHeader);
          return new Response(res.body, { status: res.status, headers });
        }
        if (res.status === 404) {
          const notFoundRes = await env.ASSETS.fetch(new Request(new URL('/404.html', url.origin)));
          if (notFoundRes.ok) {
            return new Response(notFoundRes.body, {
              status: 404,
              headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
            });
          }
        }
        return res;
      }
    }

    return new Response('Not Found', { status: 404 });
  }
};
