import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import worker from './worker/src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 1. Run build.mjs
console.log('1. Running build.mjs...');
execSync('node build.mjs', { cwd: __dirname, stdio: 'inherit' });

const pubDir = path.join(__dirname, 'worker', 'public');
const indexHtml = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('Worksample Lab'), 'index.html missing brand title');
assert.ok(indexHtml.includes('Software & Systems Architect'), 'index.html missing expanded career catalog');
assert.ok(indexHtml.includes('$132K–$195K'), 'index.html missing salary range');
assert.ok(indexHtml.includes('wl-cloud-slot'), 'index.html missing cloud runtime slot');
assert.ok(!/O\*NET|USDOL\/ETA/i.test(indexHtml), 'index.html must not contain O*NET or USDOL/ETA attribution');
assert.ok(!indexHtml.includes('gstatic.com/antigravity'), 'index.html must not contain internal gstatic URL');

// Verify all inline scripts compile cleanly
for (const m of indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
  new Function(m[1]);
}
console.log('   ✓ All bundled inline scripts passed JS syntax check');

// Verify QR SVG generator produces explicit width/height and non-empty vector path
const qrMod = (await import('./src/qr.js')).default;
const testQr = qrMod.toSVG('https://worksample-lab.tprapps.workers.dev/?family=WJHVMZ', { size: 184, quiet: 4 });
assert.ok(testQr.includes('width="184"') && testQr.includes('height="184"') && testQr.includes('<path d="M4,4'), 'QR.toSVG must include explicit width/height and vector modules');
console.log('   ✓ QR SVG generator verified (explicit width/height + ISO quiet zone)');

// Verify all 20 static SEO/GEO & trust pages exist and contain zero O*NET/USDOL/Reddit strings
const seoFiles = [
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
  'free-number-series-test.html'
];
for (const f of seoFiles) {
  const fp = path.join(pubDir, f);
  assert.ok(fs.existsSync(fp), `Missing SEO page ${f}`);
  const content = fs.readFileSync(fp, 'utf8');
  assert.ok(!/O\*NET|USDOL\/ETA/i.test(content), `${f} must not contain O*NET or USDOL/ETA`);
  assert.ok(!/\breddit\b/i.test(content), `${f} must not reference Reddit`);
  assert.ok(!/30-day|refund guarantee|satisfaction guarantee/i.test(content), `${f} must not promise refunds`);
}
console.log(`   ✓ All ${seoFiles.length} static SEO/GEO editorial pages generated & clean`);

// Verify all 8 Archetype illustrations exist (4 inclusive characters + 4 symbolic still-life)
const imgFiles = [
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
  assert.ok(fs.existsSync(path.join(pubDir, 'img', img)), `Missing archetype illustration img/${img}`);
}
console.log(`   ✓ All ${imgFiles.length} Archetype illustrations (4 character + 4 symbolic) bundled`);

// 2. Test Worker API endpoints with an in-memory KV + ASSETS mock
console.log('2. Testing Cloudflare Worker API routes...');
const kvMap = new Map();
const env = {
  PUBLIC_URL: 'https://worksamplelab.com',
  VIP_HOST_CODE: 'FamilyTest2026!',
  STRIPE_WEBHOOK_SECRET: 'whsec_test_secret_12345',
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

async function req(p, opts = {}) {
  return worker.fetch(new Request(`https://worksamplelab.com${p}`, opts), env);
}

// /api/info
const infoRes = await req('/api/info');
assert.equal(infoRes.status, 200);
const info = await infoRes.json();
assert.equal(info.mode, 'worker');
assert.equal(info.tiers.length, 3);
assert.equal(info.tiers[1].price, '$49');
console.log('   ✓ GET /api/info OK (3 lifetime tiers)');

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

// /api/stripe-webhook HMAC verification & /api/pass/claim
const payload = JSON.stringify({
  type: 'checkout.session.completed',
  data: { object: { id: 'cs_test_999', metadata: { tier: 'family' }, customer_details: { email: 'dad@example.com' } } }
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
assert.equal(claim.pass.aiCreditsRemaining, 60);
assert.ok(claim.pass.code.startsWith('WL-'));
console.log(`   ✓ Stripe HMAC webhook + instant /api/pass/claim OK (minted ${claim.pass.code})`);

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

// SEO & AI Discovery endpoints
const robots = await (await req('/robots.txt')).text();
assert.ok(robots.includes('Content-signal: search=yes'));
const sitemap = await (await req('/sitemap.xml')).text();
assert.ok(sitemap.includes('/johnson-oconnor-alternative'));
const llms = await (await req('/llms.txt')).text();
assert.ok(llms.includes('# Worksample Lab'));
const seoPage = await req('/johnson-oconnor-alternative');
assert.equal(seoPage.status, 200);
const seoHtml = await seoPage.text();
assert.ok(seoHtml.includes('Online Alternative'));
assert.ok(seoHtml.includes("darkMode: 'class'") && seoHtml.includes('worksample_lab_theme'));
const guidesPage = await req('/guides');
assert.equal(guidesPage.status, 200);
const aboutPage = await req('/about');
assert.equal(aboutPage.status, 200);
const aboutHtml = await aboutPage.text();
const aboutMain = aboutHtml.match(/<main[\s\S]*?<\/main>/i)?.[0] || aboutHtml;
assert.ok(aboutMain.includes('Try Before You Buy'));
assert.ok(!/30-day|refund guarantee|highlands company|youscience|johnson o/i.test(aboutMain), '/about main body must not promise refunds or name competitors');
const contactPage = await req('/contact');
assert.equal(contactPage.status, 200);
const contactHtml = await contactPage.text();
assert.ok(contactHtml.includes('/api/contact'));
assert.ok(!/30-day|satisfaction guarantee/i.test(contactHtml), '/contact must not promise 30-day refunds');

// Contact form API + VIP export
const badContact = await req('/api/contact', { method: 'POST', body: JSON.stringify({ name: 'A', email: 'bad', message: 'hi' }) });
assert.equal(badContact.status, 400);
const goodContact = await (await req('/api/contact', {
  method: 'POST',
  body: JSON.stringify({ name: 'Alex', email: 'alex@example.com', topic: 'General Question', message: 'Really enjoyed the 3D spatial puzzle!' })
})).json();
assert.equal(goodContact.ok, true);
assert.ok(goodContact.ref.startsWith('WL-'));
const unauthContacts = await req('/api/contact/export?vip=wrong');
assert.equal(unauthContacts.status, 401);
const exportedContacts = await (await req('/api/contact/export?vip=FamilyTest2026!')).json();
assert.equal(exportedContacts.messages.length, 1);
assert.equal(exportedContacts.messages[0].email, 'alex@example.com');
console.log('   ✓ Contact form API (/api/contact + VIP export) & /about, /contact pages OK');

console.log('   ✓ SEO & GEO endpoints (/robots.txt, /sitemap.xml, /llms.txt, /guides, static pages + theme sync) OK');

console.log('\nALL QA SMOKE TESTS PASSED!');
