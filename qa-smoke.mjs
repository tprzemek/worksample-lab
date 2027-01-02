import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import worker from './worker/src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Run build.mjs
console.log('1. Running build.mjs...');
execSync('node build.mjs', { cwd: __dirname, stdio: 'inherit' });

const pubDir = path.join(__dirname, 'worker', 'public');
const indexHtml = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('SpecMyMind'), 'index.html missing brand title SpecMyMind');
assert.ok(!/Worksample Lab|tprapps\.workers\.dev/i.test(indexHtml), 'index.html must not contain old Worksample Lab / tprapps.workers.dev references');
assert.ok(indexHtml.includes('Software & Systems Architect'), 'index.html missing expanded career catalog');
assert.ok(indexHtml.includes('$132K–$195K'), 'index.html missing salary range');
assert.ok(indexHtml.includes('wl-cloud-slot'), 'index.html missing cloud runtime slot');
assert.ok(!/O\*NET|USDOL\/ETA/i.test(indexHtml), 'index.html must not contain O*NET or USDOL/ETA attribution');
assert.ok(!indexHtml.includes('gstatic.com/antigravity'), 'index.html must not contain internal gstatic URL');

// Verify all inline scripts compile cleanly
const inlineScripts = [];
for (const m of indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  new Function(m[1]);
  inlineScripts.push(m[1]);
}
console.log('   ✓ All bundled inline scripts passed JS syntax check');

// Verify core SPA views execute with zero runtime ReferenceErrors / TypeErrors
{
  const makeEl = (id = '') => ({
    id, innerHTML: '', textContent: '', value: '', className: '', style: {}, dataset: {},
    classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
    addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, focus() {}, select() {}, click() {},
    setAttribute() {}, getAttribute() { return null; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    closest() { return null; }, children: [], childElementCount: 0
  });
  const appEl = makeEl('app');
  const store = new Map();
  const sandbox = {
    console, Math, Date, JSON, Array, Object, Set, Map, RegExp, Number, String, Boolean, Error, Promise, URLSearchParams, Uint8Array, TextEncoder, CSS: { escape: s => s },
    setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    window: { location: { origin: 'https://example.com', search: '', href: 'https://example.com/' }, scrollTo() {}, print() {}, history: { replaceState() {} }, addEventListener() {} },
    document: {
      documentElement: makeEl('html'),
      body: makeEl('body'),
      getElementById: id => id === 'app' ? appEl : (appEl.innerHTML.includes(`id="${id}"`) ? makeEl(id) : null),
      createElement: () => makeEl(),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {}
    },
    MutationObserver: class { observe() {} },
    fetch: async () => ({ ok: false, status: 404, json: async () => ({}) })
  };
  sandbox.window.document = sandbox.document;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const mainScript = inlineScripts.find(s => s.includes('function renderProfile()'));
  assert.ok(mainScript, 'Could not locate main SPA script');
  const instrumented = mainScript.replace(/\}\)\(\);\s*$/, 'window.__TEST__ = { state, renderHome, renderProfile, renderCompare };\n})();');
  vm.runInContext(instrumented, sandbox);
  const T = sandbox.window.__TEST__;
  T.renderHome();
  assert.ok(appEl.innerHTML.includes('id="pricing"'), 'renderHome failed to render pricing section');
  T.state.demoMode = true;
  T.renderProfile();
  assert.ok(appEl.innerHTML.includes('Sample Dossier') && appEl.innerHTML.length > 20000, 'renderProfile(demoMode=true) failed');
  T.state.demoMode = false;
  T.renderProfile();
  assert.ok(appEl.innerHTML.includes('No puzzles completed yet'), 'renderProfile(empty) failed');
  T.state.compareDemoMode = true;
  T.renderCompare();
  assert.ok(appEl.innerHTML.includes('Family') && appEl.innerHTML.length > 15000, 'renderCompare(demo) failed');
  T.state.compareDemoMode = false;
  T.renderCompare();
  console.log('   ✓ All core SPA views executed cleanly (Home, Sample Report, Personal Report, Family Demo & Roster)');
}

// Verify QR SVG generator produces explicit width/height and non-empty vector path
const qrMod = (await import('./src/qr.js')).default;
const testQr = qrMod.toSVG('https://specmymind.com/?family=WJHVMZ', { size: 184, quiet: 4 });
assert.ok(testQr.includes('width="184"') && testQr.includes('height="184"') && testQr.includes('<path d="M4,4'), 'QR.toSVG must include explicit width/height and vector modules');
console.log('   ✓ QR SVG generator verified (explicit width/height + ISO quiet zone)');

// Verify all 23 static SEO/GEO, pricing & trust pages exist and contain zero O*NET/USDOL/Reddit/old-brand strings
const seoFiles = [
  'pricing.html',
  'about.html',
  'contact.html',
  'guides.html',
  'high-school-career-aptitude-test.html',
  'what-major-should-i-choose.html',
  'graduated-college-dont-know-what-to-do.html',
  'no-idea-what-career-to-choose.html',
  'career-aptitude-test-for-adults.html',
  'ai-proof-careers-aptitude-guide.html',
  'career-change-at-30-40-without-degree.html',
  'best-career-aptitude-tests.html',
  'what-career-fits-my-brain.html',
  'johnson-oconnor-alternative.html',
  'youscience-alternative.html',
  'highlands-ability-battery-alternative.html',
  'aptitude-test-vs-personality-test.html',
  'family-aptitude-test.html',
  'free-paper-folding-test.html',
  'free-idea-fluency-test.html',
  'free-number-series-test.html',
  'career-aptitude-test-for-homeschoolers.html',
  'career-aptitude-test-for-adhd.html'
];
const cloudSrc = fs.readFileSync(path.join(__dirname, 'src', 'cloud-runtime.js'), 'utf8');
const freeModsMatch = cloudSrc.match(/freeModules:\s*\[([^\]]+)\]/);
assert.ok(freeModsMatch, 'Could not parse freeModules from src/cloud-runtime.js');
const freeModules = [...freeModsMatch[1].matchAll(/['"]([a-z0-9_-]+)['"]/g)].map(m => m[1]);
assert.deepEqual(freeModules, ['sv', 'id'], 'Expected freeModules to be [sv, id]');

for (const f of seoFiles) {
  const fp = path.join(pubDir, f);
  assert.ok(fs.existsSync(fp), `Missing SEO page ${f}`);
  const content = fs.readFileSync(fp, 'utf8');
  assert.ok(content.includes('SpecMyMind'), `${f} missing SpecMyMind brand`);
  assert.ok(content.includes('https://specmymind.com'), `${f} missing canonical https://specmymind.com`);
  assert.ok(content.includes('/favicon.svg') && content.includes('/apple-touch-icon.png') && content.includes('/img/og-card.png'), `${f} missing favicon or og-card.png meta`);
  assert.ok(!content.includes('article:published_time" content="2026-06-01"'), `${f} still has stale 2026-06-01 article:published_time`);
  assert.ok(!/Worksample Lab|tprapps\.workers\.dev/i.test(content), `${f} must not contain old Worksample Lab / tprapps.workers.dev references`);
  assert.ok(!/O\*NET|USDOL\/ETA/i.test(content), `${f} must not contain O*NET or USDOL/ETA`);
  assert.ok(!/\breddit\b/i.test(content), `${f} must not reference Reddit`);
  assert.ok(!/30-day|refund guarantee|satisfaction guarantee/i.test(content), `${f} must not promise refunds`);
  assert.ok(!/\b(?:3 free|three free|3 starter)\b/i.test(content), `${f} contains stale "3 free" copy (free tier is ${freeModules.length} puzzles)`);
  if (f !== 'pricing.html') {
    assert.ok(!/all sales final|final sale|non-refundable/i.test(content), `${f} must not repeat final-sale copy (keep in /pricing FAQ only)`);
  }
  // Every /?module=... deep-link across static pages must point ONLY to an unlocked FREE_MODULE
  for (const m of content.matchAll(/href="\/\?module=([a-z0-9_-]+)"/gi)) {
    assert.ok(freeModules.includes(m[1]), `${f} links to locked module /?module=${m[1]} (only ${freeModules.join(', ')} are free!)`);
  }
}

// Verify /guides Free Puzzles section matches FREE_MODULES count & slugs (no paid puzzles advertised as free)
const guidesHtml = fs.readFileSync(path.join(pubDir, 'guides.html'), 'utf8');
const freeGridMatch = guidesHtml.match(/data-wl-free-puzzles-grid[^>]*>([\s\S]*?)<\/section>/);
assert.ok(freeGridMatch, 'guides.html missing [data-wl-free-puzzles-grid] section');
const freeGridHrefs = [...freeGridMatch[1].matchAll(/<a\s+href="\/([^"]+)"/g)].map(m => m[1]);
assert.equal(freeGridHrefs.length, freeModules.length, `/guides Free Puzzles grid has ${freeGridHrefs.length} cards (${freeGridHrefs.join(', ')}), expected ${freeModules.length} matching FREE_MODULES`);
assert.ok(!freeGridHrefs.includes('free-number-series-test'), '/guides Free Puzzles grid must NOT include locked Number Series test');

// Verify free-number-series-test.html does NOT falsely claim to be a Free puzzle, and footers omit it from Free column
const nsHtml = fs.readFileSync(path.join(pubDir, 'free-number-series-test.html'), 'utf8');
const nsTitle = (nsHtml.match(/<title>([^<]+)<\/title>/i) || [])[1] || '';
const nsH1 = (nsHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '';
assert.ok(!/\bfree\b/i.test(nsTitle) && !/\bfree\b/i.test(nsH1), `free-number-series-test.html title/H1 must not promise a free Number Series puzzle (title="${nsTitle}", h1="${nsH1}")`);
assert.ok(nsHtml.includes('Worksample Guide'), 'free-number-series-test.html should be categorized as Worksample Guide');
for (const [label, html] of [['index.html', indexHtml], ['guides.html', guidesHtml]]) {
  const freeFooterCol = html.match(/Free 2-Min Puzzles &amp; Tools<\/div>([\s\S]*?)<\/div>\s*<\/div>/);
  assert.ok(freeFooterCol, `${label} missing Free 2-Min Puzzles & Tools footer column`);
  assert.ok(!freeFooterCol[1].includes('/free-number-series-test'), `${label} footer Free column must NOT list locked /free-number-series-test`);
}

assert.ok(indexHtml.includes('id="pricing"') && indexHtml.includes('data-wl-buy-direct="family"') && indexHtml.includes('WLCloud.canStartModule'), 'index.html missing Homepage pricing / WLCloud paywall guard');
assert.ok(indexHtml.includes('rel="canonical" href="https://specmymind.com/"') && indexHtml.includes('/favicon.svg') && indexHtml.includes('/img/og-card.png'), 'index.html missing canonical, favicon, or og-card.png');
assert.ok(!/Private local storage|Methodology, beta norms &amp; independence notice|all sales final|\b(?:3 free|three free|3 starter)\b/i.test(indexHtml), 'index.html must not contain cluttered footer notices, repeated all-sales-final copy, or stale 3-free copy');
console.log(`   ✓ All ${seoFiles.length} static SEO/GEO, pricing & trust pages generated, clean & aligned with ${freeModules.length} FREE_MODULES (${freeModules.join(', ')})`);

// Verify favicons, social card, 404.html, and all 8 Archetype illustrations exist
for (const iconFile of ['favicon.svg', 'favicon.ico', 'favicon-32x32.png', 'favicon-192x192.png', 'apple-touch-icon.png', '404.html']) {
  assert.ok(fs.existsSync(path.join(pubDir, iconFile)), `Missing bundled root asset ${iconFile}`);
}
const imgFiles = [
  'og-card.png',
  'spatial-inventor.jpg',
  'precision-builder.jpg',
  'idea-strategist.jpg',
  'abstract-specialist.jpg',
  'symbol-spatial-inventor.jpg',
  'symbol-precision-builder.jpg',
  'symbol-idea-strategist.jpg',
  'symbol-abstract-specialist.jpg'
];
for (const img of imgFiles) {
  assert.ok(fs.existsSync(path.join(pubDir, 'img', img)), `Missing bundled image img/${img}`);
}
console.log(`   ✓ Favicons (SVG/ICO/PNG/Apple), 404.html, og-card.png & all 8 Archetype illustrations bundled`);

// 2. Test Worker API endpoints with an in-memory KV + ASSETS mock
console.log('2. Testing Cloudflare Worker API routes...');
const kvMap = new Map();
const env = {
  PUBLIC_URL: 'https://specmymind.com',
  VIP_HOST_CODE: 'FamilyTest2026!',
  STRIPE_SECRET_KEY: 'sk_test_mock_key_123',
  STRIPE_WEBHOOK_SECRET: 'whsec_test_secret_12345',
  INDEXNOW_KEY: 'smm9f4c8e2a7b1d603f8c2e5a9b4d710',
  STORE: {
    async get(k) { return kvMap.has(k) ? kvMap.get(k) : null; },
    async put(k, v) { kvMap.set(k, v); }
  },
  ASSETS: {
    async fetch(req) {
      const u = new URL(req.url);
      const rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\//, '');
      const fp = path.join(pubDir, rel);
      if (fs.existsSync(fp)) {
        return new Response(fs.readFileSync(fp, 'utf8'), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      return new Response('Not Found', { status: 404 });
    }
  }
};

async function req(p, opts = {}, origin = 'https://specmymind.com') {
  return worker.fetch(new Request(`${origin}${p}`, opts), env);
}

// /api/info
const infoRes = await req('/api/info');
assert.equal(infoRes.status, 200);
const info = await infoRes.json();
assert.equal(info.mode, 'worker');
assert.equal(info.stripeEnabled, true);
assert.equal(info.stripeMode, 'test');
const rkInfo = await (await worker.fetch(new Request('https://specmymind.com/api/info'), { ...env, STRIPE_SECRET_KEY: 'rk_live_mock_key_123' })).json();
assert.equal(rkInfo.stripeMode, 'live', 'Restricted live key (rk_live_) must report stripeMode: live');
assert.equal(info.tiers.length, 3);
assert.equal(info.tiers[1].price, '$49');
assert.deepEqual(info.freeModules, freeModules, 'Worker /api/info freeModules must match cloud-runtime.js freeModules');
assert.ok(!info.tiers[0].perks.some(p => /AI Aptitude Counselor/i.test(p)), 'Tier perks must not promise AI Counselor when GEMINI_API_KEY is unset');
console.log('   ✓ GET /api/info OK (3 lifetime tiers, Stripe enabled, truthful perks, freeModules synced)');

// /api/funnel/event (first-touch SEO page funnel tracking)
const badFunnel = await req('/api/funnel/event', { method: 'POST', body: JSON.stringify({ slug: 'career-aptitude-test-for-homeschoolers', event: 'paid' }) });
assert.equal(badFunnel.status, 400, 'Client must not be able to forge paid events via /api/funnel/event');
for (const ev of ['landing', 'puzzle1_done', 'puzzle2_done']) {
  const fRes = await req('/api/funnel/event', {
    method: 'POST',
    body: JSON.stringify({ slug: 'career-aptitude-test-for-homeschoolers', event: ev })
  });
  assert.equal(fRes.status, 200);
}

// /api/checkout (verify Stripe Checkout payload, entry_slug metadata & same-origin custom-domain return URLs)
const origFetch = globalThis.fetch;
let capturedStripeBody = '';
globalThis.fetch = async (target, init) => {
  if (String(target) === 'https://api.stripe.com/v1/checkout/sessions') {
    capturedStripeBody = String(init.body || '');
    return new Response(JSON.stringify({ id: 'cs_test_live_checkout', url: 'https://checkout.stripe.com/c/pay/cs_test_live_checkout' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  return origFetch(target, init);
};
try {
  const coRes = await req('/api/checkout', {
    method: 'POST',
    body: JSON.stringify({ tier: 'family', entrySlug: 'career-aptitude-test-for-homeschoolers' })
  }, 'https://mycustomdomain.com');
  assert.equal(coRes.status, 200);
  const coJson = await coRes.json();
  assert.equal(coJson.ok, true);
  assert.ok(coJson.url.startsWith('https://checkout.stripe.com/'));
  const coParams = new URLSearchParams(capturedStripeBody);
  assert.equal(coParams.get('mode'), 'payment');
  assert.equal(coParams.get('line_items[0][price_data][unit_amount]'), '4900');
  assert.equal(coParams.get('invoice_creation[enabled]'), 'true');
  assert.equal(coParams.get('allow_promotion_codes'), 'true');
  assert.equal(coParams.get('customer_creation'), 'always');
  assert.equal(coParams.get('metadata[entry_slug]'), 'career-aptitude-test-for-homeschoolers');
  assert.equal(coParams.get('payment_method_types[0]'), null, 'Must omit payment_method_types so Apple Pay/Google Pay/Link auto-enable');
  assert.equal(coParams.get('success_url'), 'https://mycustomdomain.com/?session_id={CHECKOUT_SESSION_ID}');
  assert.equal(coParams.get('cancel_url'), 'https://mycustomdomain.com/?checkout=cancelled');
  console.log('   ✓ POST /api/checkout OK (Apple Pay/Google Pay/Invoices/entry_slug/Same-Origin Custom Domain)');
} finally {
  globalThis.fetch = origFetch;
}

// /api/vip-login
const badVip = await req('/api/vip-login', { method: 'POST', body: JSON.stringify({ code: 'wrong' }) });
assert.equal(badVip.status, 403);
const goodVip = await req('/api/vip-login', { method: 'POST', body: JSON.stringify({ code: 'FamilyTest2026!' }) });
assert.equal(goodVip.status, 200);
const vipJson = await goodVip.json();
assert.ok(vipJson.token.startsWith('vip_'));
const vipStatus = await (await req('/api/pass/status', { headers: { 'X-Pass-Token': vipJson.token } })).json();
assert.equal(vipStatus.tier, 'vip');
console.log('   ✓ POST /api/vip-login & GET /api/pass/status OK');

// /api/stripe-webhook HMAC verification, /api/pass/claim & /api/passes/export
const payload = JSON.stringify({
  type: 'checkout.session.completed',
  data: {
    object: {
      id: 'cs_test_999',
      payment_status: 'paid',
      amount_total: 4900,
      metadata: { tier: 'family', entry_slug: 'career-aptitude-test-for-homeschoolers' },
      customer_details: { email: 'dad@example.com' }
    }
  }
});
const ts = String(Math.floor(Date.now() / 1000));
const enc = new TextEncoder();
const key = await crypto.subtle.importKey('raw', enc.encode(env.STRIPE_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${payload}`));
const sigHex = [...new Uint8Array(sigBuf)].map(b => b.toString(16).padStart(2, '0')).join('');

const badWh = await req('/api/stripe-webhook', { method: 'POST', headers: { 'Stripe-Signature': `t=${ts},v1=deadbeef` }, body: payload });
assert.equal(badWh.status, 400);
const goodWh = await req('/api/stripe-webhook', { method: 'POST', headers: { 'Stripe-Signature': `t=${ts},v1=${sigHex}` }, body: payload });
assert.equal(goodWh.status, 200);

const claim = await (await req('/api/pass/claim?session_id=cs_test_999')).json();
assert.equal(claim.ok, true);
assert.equal(claim.pass.tier, 'family');
assert.equal(claim.pass.email, 'dad@example.com');
assert.ok(claim.pass.code.startsWith('SMM-'));

const unauthPasses = await req('/api/passes/export?vip=wrong');
assert.equal(unauthPasses.status, 401);
const exportedPasses = await (await req('/api/passes/export?vip=FamilyTest2026!')).json();
assert.equal(exportedPasses.passes.length, 1);
assert.equal(exportedPasses.passes[0].code, claim.pass.code);
console.log(`   ✓ Stripe HMAC webhook + instant /api/pass/claim + /api/passes/export OK (minted ${claim.pass.code})`);

// Verify end-to-end SEO-to-Stripe funnel attribution report (/api/analytics/funnel)
const unauthFunnel = await req('/api/analytics/funnel?vip=wrong');
assert.equal(unauthFunnel.status, 401);
const funnelReport = await (await req('/api/analytics/funnel?vip=FamilyTest2026!')).json();
assert.equal(funnelReport.ok, true);
const hsRow = funnelReport.pages.find(r => r.slug === 'career-aptitude-test-for-homeschoolers');
assert.ok(hsRow, 'Funnel analytics missing homeschoolers row');
assert.equal(hsRow.landings, 1);
assert.equal(hsRow.puzzle1, 1);
assert.equal(hsRow.puzzle2, 1);
assert.equal(hsRow.checkoutClicks, 1);
assert.equal(hsRow.paid, 1);
assert.equal(hsRow.revenueUsd, 49);
assert.equal(hsRow.visitToPaidPct, 100);
console.log('   ✓ Per-page SEO-to-Stripe funnel attribution (/api/funnel/event + /api/analytics/funnel) OK');

// Verify IndexNow ownership key file & VIP ping endpoint
const idxKeyRes = await req(`/${env.INDEXNOW_KEY}.txt`);
assert.equal(idxKeyRes.status, 200);
assert.equal((await idxKeyRes.text()).trim(), env.INDEXNOW_KEY);
const unauthIdx = await req('/api/seo/ping-indexnow?vip=wrong', { method: 'POST', body: '{}' });
assert.equal(unauthIdx.status, 401);
let capturedIdxBody = null;
globalThis.fetch = async (target, init) => {
  if (String(target) === 'https://api.indexnow.org/indexnow') {
    capturedIdxBody = JSON.parse(String(init.body || '{}'));
    return new Response('', { status: 202 });
  }
  return origFetch(target, init);
};
try {
  const pingRes = await req('/api/seo/ping-indexnow?vip=FamilyTest2026!', {
    method: 'POST',
    body: JSON.stringify({ paths: ['/career-aptitude-test-for-homeschoolers', '/career-aptitude-test-for-adhd'] })
  });
  assert.equal(pingRes.status, 200);
  const pingJson = await pingRes.json();
  assert.equal(pingJson.ok, true);
  assert.equal(pingJson.submitted, 2);
  assert.equal(capturedIdxBody.host, 'specmymind.com');
  assert.equal(capturedIdxBody.key, env.INDEXNOW_KEY);
  assert.equal(capturedIdxBody.keyLocation, `https://specmymind.com/${env.INDEXNOW_KEY}.txt`);
  assert.deepEqual(capturedIdxBody.urlList, [
    'https://specmymind.com/career-aptitude-test-for-homeschoolers',
    'https://specmymind.com/career-aptitude-test-for-adhd'
  ]);
  console.log('   ✓ IndexNow verification file & VIP /api/seo/ping-indexnow endpoint OK');
} finally {
  globalThis.fetch = origFetch;
}

// QR Family Sync Room
const room = await (await req('/api/family/create', { method: 'POST', body: JSON.stringify({ label: 'Smith Family' }) })).json();
assert.equal(room.ok, true);
assert.equal(room.code.length, 6);
await req(`/api/family/${room.code}/sync`, { method: 'POST', body: JSON.stringify({ id: 'm1', name: 'Mom', scores: { sv: { score: 82 }, id: { score: 77 } } }) });
await req(`/api/family/${room.code}/sync`, { method: 'POST', body: JSON.stringify({ id: 'm2', name: 'Maya', scores: { sv: { score: 34 }, id: { score: 89 } } }) });
const pulled = await (await req(`/api/family/${room.code}`)).json();
assert.equal(pulled.members.length, 2);
console.log(`   ✓ QR Family Sync Room OK (code ${room.code}, 2 members synced)`);

// Anonymized Empirical Norms
await req('/api/norms/submit', { method: 'POST', body: JSON.stringify({ moduleId: 'sv', score: 84 }) });
await req('/api/norms/submit', { method: 'POST', body: JSON.stringify({ moduleId: 'sv', score: 42 }) });
const norms = await (await req('/api/norms/stats')).json();
assert.equal(norms.modules.sv.count, 2);
console.log('   ✓ Anonymized empirical norm histogram OK');

// Waitlist & VIP export
await req('/api/waitlist', { method: 'POST', body: JSON.stringify({ email: 'parent@example.com', archetype: 'Spatial Inventor' }) });
const unauthExp = await req('/api/waitlist/export?vip=nope');
assert.equal(unauthExp.status, 401);
const exp = await (await req('/api/waitlist/export?vip=FamilyTest2026!')).json();
assert.equal(exp.emails.length, 1);
console.log('   ✓ Waitlist capture & VIP export OK');

// Canonical www -> apex 301 redirect check
const wwwRes = await req('/pricing?ref=test', {}, 'https://www.specmymind.com');
assert.equal(wwwRes.status, 301);
assert.equal(wwwRes.headers.get('location'), 'https://specmymind.com/pricing?ref=test');

// SEO & AI Discovery endpoints
const robots = await (await req('/robots.txt')).text();
assert.ok(robots.includes('Content-signal: search=yes') && robots.includes('https://specmymind.com/sitemap.xml'));
const sitemap = await (await req('/sitemap.xml')).text();
assert.ok(sitemap.includes('https://specmymind.com/pricing') && sitemap.includes('https://specmymind.com/johnson-oconnor-alternative'));
assert.ok(
  sitemap.includes('<loc>https://specmymind.com/career-aptitude-test-for-homeschoolers</loc><lastmod>2026-12-31</lastmod>') &&
  sitemap.includes('<loc>https://specmymind.com/career-aptitude-test-for-adhd</loc><lastmod>2026-12-31</lastmod>') &&
  sitemap.includes('<loc>https://specmymind.com/pricing</loc><lastmod>2026-12-30</lastmod>'),
  '/sitemap.xml must include Wave 1 URLs with staggered lastmod dates'
);
const llms = await (await req('/llms.txt')).text();
assert.ok(llms.includes('# SpecMyMind') && llms.includes('hello@specmymind.com') && llms.includes('/pricing') && llms.includes('/career-aptitude-test-for-homeschoolers'));
const seoPage = await req('/johnson-oconnor-alternative');
assert.equal(seoPage.status, 200);
const seoHtml = await seoPage.text();
assert.ok(seoHtml.includes('Online Alternative'));
assert.ok(seoHtml.includes("darkMode: 'class'") && seoHtml.includes('worksample_lab_theme'));
for (const wave1Slug of ['/career-aptitude-test-for-homeschoolers', '/career-aptitude-test-for-adhd']) {
  const wRes = await req(wave1Slug);
  assert.equal(wRes.status, 200, `${wave1Slug} failed`);
  const wHtml = await wRes.text();
  assert.ok(
    wHtml.includes('"datePublished":"2026-12-31"') &&
    wHtml.includes('article:published_time" content="2026-12-31"') &&
    wHtml.includes('smm_entry_slug'),
    `${wave1Slug} missing Wave 1 datePublished, article:published_time, or attribution beacon`
  );
}
const missingPage = await req('/this-page-does-not-exist-404');
assert.equal(missingPage.status, 404, 'Unknown non-API path must return HTTP 404');
const missingHtml = await missingPage.text();
assert.ok(missingHtml.includes('SpecMyMind') && missingHtml.includes('404') && missingHtml.includes('href="/guides"'), 'Branded 404 page missing expected markup');
const guidesPage = await req('/guides');
assert.equal(guidesPage.status, 200);
const pricingPage = await req('/pricing');
assert.equal(pricingPage.status, 200);
const pricingHtml = await pricingPage.text();
assert.ok(pricingHtml.includes('data-pricing-buy="family"') && pricingHtml.includes('"@type":"Product"'));
const pricingLdMatch = pricingHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
assert.ok(pricingLdMatch, '/pricing missing JSON-LD structured data');
const pricingGraph = JSON.parse(pricingLdMatch[1])['@graph'] || [];
const productNode = pricingGraph.find(n => n['@type'] === 'Product');
assert.ok(productNode && Array.isArray(productNode.image) && productNode.image.length >= 1, '/pricing Product JSON-LD missing image');
assert.ok(Array.isArray(productNode.offers) && productNode.offers.length === 4, '/pricing Product JSON-LD missing 4 offers');
for (const offer of productNode.offers) {
  assert.equal(offer.hasMerchantReturnPolicy?.['@type'], 'MerchantReturnPolicy', 'Offer missing hasMerchantReturnPolicy');
  assert.equal(offer.hasMerchantReturnPolicy?.returnPolicyCategory, 'https://schema.org/MerchantReturnNotPermitted');
  assert.equal(offer.shippingDetails?.['@type'], 'OfferShippingDetails', 'Offer missing shippingDetails');
  assert.equal(offer.shippingDetails?.shippingRate?.value, '0');
  assert.equal(offer.shippingDetails?.deliveryTime?.handlingTime?.unitCode, 'DAY');
  assert.equal(offer.shippingDetails?.deliveryTime?.transitTime?.unitCode, 'DAY');
}
const aboutPage = await req('/about');
assert.equal(aboutPage.status, 200);
const aboutHtml = await aboutPage.text();
const aboutMain = aboutHtml.match(/<main[\s\S]*?<\/main>/i)?.[0] || aboutHtml;
assert.ok(aboutMain.includes('Try Before You Buy'));
assert.ok(!/30-day|refund guarantee|highlands company|youscience|johnson o/i.test(aboutMain), '/about main body must not promise refunds or name competitors');
const contactPage = await req('/contact');
assert.equal(contactPage.status, 200);
const contactHtml = await contactPage.text();
assert.ok(contactHtml.includes('/api/contact') && contactHtml.includes('hello@specmymind.com'));
assert.ok(!/30-day|satisfaction guarantee/i.test(contactHtml), '/contact must not promise 30-day refunds');

// Contact form API + VIP export
const badContact = await req('/api/contact', { method: 'POST', body: JSON.stringify({ name: 'A', email: 'bad', message: 'hi' }) });
assert.equal(badContact.status, 400);
const goodContact = await (await req('/api/contact', {
  method: 'POST',
  body: JSON.stringify({ name: 'Alex', email: 'alex@example.com', topic: 'General Question', message: 'Really enjoyed the 3D spatial puzzle!' })
})).json();
assert.equal(goodContact.ok, true);
assert.ok(goodContact.ref.startsWith('SMM-'));
const unauthContacts = await req('/api/contact/export?vip=wrong');
assert.equal(unauthContacts.status, 401);
const exportedContacts = await (await req('/api/contact/export?vip=FamilyTest2026!')).json();
assert.equal(exportedContacts.messages.length, 1);
assert.equal(exportedContacts.messages[0].email, 'alex@example.com');
console.log('   ✓ Contact form API (/api/contact + VIP export) & /pricing, /about, /contact pages OK');

// P0 + P1 Security & Anti-Abuse Verification Suite
console.log('3. Testing P0 + P1 Security & Anti-Abuse controls...');
assert.ok(!indexHtml.includes('PERSPICACIOUS') && !indexHtml.includes('KALDOR') && !indexHtml.includes('Actuary / Quantitative Risk Analyst'),
  'P1: Static index.html must NOT embed paid puzzle banks or locked careers');

// /api/bundle/unlocked gated behind valid pass / VIP
const unauthBundle = await req('/api/bundle/unlocked');
assert.equal(unauthBundle.status, 402, 'GET /api/bundle/unlocked must reject unauthenticated callers with 402');
const vipBundleRes = await req('/api/bundle/unlocked', { headers: { 'X-Pass-Token': vipJson.token } });
assert.equal(vipBundleRes.status, 200);
const vipBundle = await vipBundleRes.json();
assert.equal(vipBundle.careers.length, 68, 'Unlocked bundle must return all 68 careers');
assert.equal(vipBundle.items.INDUCTIVE_ITEMS.length, 10);
assert.equal(vipBundle.items.VOCAB_ITEMS.length, 12);

// Soft device activation cap on Solo pass (maxDevices = 4 -> 5th device blocked)
const soloPayload = JSON.stringify({
  type: 'checkout.session.completed',
  data: {
    object: {
      id: 'cs_test_solo_cap',
      payment_status: 'paid',
      payment_intent: 'pi_test_solo_cap',
      amount_total: 2900,
      metadata: { tier: 'solo' },
      customer_details: { email: 'solo@example.com' }
    }
  }
});
const soloSigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${soloPayload}`));
const soloSigHex = [...new Uint8Array(soloSigBuf)].map(b => b.toString(16).padStart(2, '0')).join('');
assert.equal((await req('/api/stripe-webhook', { method: 'POST', headers: { 'Stripe-Signature': `t=${ts},v1=${soloSigHex}` }, body: soloPayload })).status, 200);
const soloClaim = await (await req('/api/pass/claim?session_id=cs_test_solo_cap')).json();
const soloCode = soloClaim.pass.code;
for (let d = 1; d <= 4; d++) {
  const st = await (await req('/api/pass/status', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': `dev_solo_${d}` } })).json();
  assert.equal(st.active, true, `Solo pass device #${d} should activate`);
}
const dev5 = await (await req('/api/pass/status', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': 'dev_solo_5' } })).json();
assert.equal(dev5.active, false);
assert.equal(dev5.deviceLimitReached, true, '5th distinct device on Solo pass must hit device limit');
const dev5Bundle = await req('/api/bundle/unlocked', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': 'dev_solo_5' } });
assert.equal(dev5Bundle.status, 403, 'Device-capped caller must be rejected from /api/bundle/unlocked with 403');
// Existing device #1 still works!
const dev1Again = await (await req('/api/pass/status', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': 'dev_solo_1' } })).json();
assert.equal(dev1Again.active, true, 'Previously activated device #1 must continue working');

// Stripe charge.refunded webhook immediately revokes pass
const refundPayload = JSON.stringify({
  type: 'charge.refunded',
  data: { object: { id: 'ch_test_1', payment_intent: 'pi_test_solo_cap' } }
});
const refSigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}.${refundPayload}`));
const refSigHex = [...new Uint8Array(refSigBuf)].map(b => b.toString(16).padStart(2, '0')).join('');
assert.equal((await req('/api/stripe-webhook', { method: 'POST', headers: { 'Stripe-Signature': `t=${ts},v1=${refSigHex}` }, body: refundPayload })).status, 200);
const revokedSt = await (await req('/api/pass/status', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': 'dev_solo_1' } })).json();
assert.equal(revokedSt.active, false);
assert.equal(revokedSt.revoked, true, 'Refunded pass must be immediately revoked');
assert.equal((await req('/api/bundle/unlocked', { headers: { 'X-Pass-Token': soloCode, 'X-Device-Id': 'dev_solo_1' } })).status, 403);

// VIP brute-force lockout (5 bad tries from an IP -> 6th returns 429)
for (let i = 0; i < 5; i++) {
  const r = await req('/api/vip-login', {
    method: 'POST',
    headers: { 'CF-Connecting-IP': '198.51.100.77' },
    body: JSON.stringify({ code: `guess_${i}` })
  });
  assert.equal(r.status, 403);
}
const lockedVip = await req('/api/vip-login', {
  method: 'POST',
  headers: { 'CF-Connecting-IP': '198.51.100.77' },
  body: JSON.stringify({ code: 'FamilyTest2026!' })
});
assert.equal(lockedVip.status, 429, '6th VIP attempt after 5 failures must be locked out with HTTP 429');

// Cross-origin CSRF rejected + arbitrary funnel slug collapsed to "other" + Family scores schema sanitized
const csrfRes = await req('/api/checkout', {
  method: 'POST',
  headers: { Origin: 'https://evil-attacker.example' },
  body: JSON.stringify({ tier: 'solo' })
});
assert.equal(csrfRes.status, 403, 'Cross-origin POST /api/checkout must be blocked with 403');

await req('/api/funnel/event', {
  method: 'POST',
  headers: { 'CF-Connecting-IP': '198.51.100.88' },
  body: JSON.stringify({ slug: 'injected-garbage-slug-9999', event: 'landing' })
});
const funnelAfter = await (await req('/api/analytics/funnel', { headers: { 'X-Vip-Code': 'FamilyTest2026!' } })).json();
assert.ok(!funnelAfter.pages.some(p => p.slug === 'injected-garbage-slug-9999'), 'Unknown funnel slugs must not pollute funnel:stats');
assert.ok(funnelAfter.pages.some(p => p.slug === 'other'), 'Unknown funnel slugs must collapse into "other"');

await req(`/api/family/${room.code}/sync`, {
  method: 'POST',
  body: JSON.stringify({ id: 'm3', name: 'Kid', scores: { sv: { score: 999, extraJunk: 'x' }, __proto__: { hacked: true }, evilKey: { score: 50 } } })
});
const pulled2 = await (await req(`/api/family/${room.code}`)).json();
const m3 = pulled2.members.find(m => m.id === 'm3');
assert.equal(m3.scores.sv.score, 100, 'Family sync must clamp score to 0..100');
assert.equal(m3.scores.evilKey, undefined, 'Family sync must strip unknown score keys');
console.log('   ✓ P0 + P1 security controls verified (Server-gated bundle, 4-device Solo cap, Refund revocation, VIP 429 lockout, CSRF block, Slug allowlist, Family schema sanitizer)');

// DataForSEO research script dry-run syntax & budget-cap sanity check
execSync('node scripts/seo-research.mjs --dry-run', { cwd: __dirname, stdio: 'pipe' });
console.log('   ✓ scripts/seo-research.mjs --dry-run OK');

console.log('   ✓ SEO & GEO endpoints (www 301, /robots.txt, staggered /sitemap.xml, /llms.txt, Wave 1 pages + theme sync) OK');

console.log('\nALL QA SMOKE TESTS PASSED!');
