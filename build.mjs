import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CAREERS_CATALOG } from './src/careers-catalog.js';
import { SEO_PAGES, renderSeoPageHtml, renderGuidesHubHtml, renderAboutPageHtml, renderContactPageHtml, renderPricingPageHtml } from './src/seo-pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function readWranglerPublicUrl() {
  try {
    const toml = fs.readFileSync(path.join(__dirname, 'worker', 'wrangler.toml'), 'utf8');
    const m = toml.match(/^\s*PUBLIC_URL\s*=\s*"([^"]+)"/m);
    if (m && m[1]) return m[1];
  } catch (_) {}
  return 'https://specmymind.com';
}
const BASE_URL = (process.env.PUBLIC_URL || readWranglerPublicUrl()).replace(/\/+$/, '');

const outDir = path.join(__dirname, 'worker', 'public');
fs.mkdirSync(outDir, { recursive: true });

let html = fs.readFileSync(path.join(__dirname, 'src', 'base-app.html'), 'utf8');
const qrCode = fs.readFileSync(path.join(__dirname, 'src', 'qr.js'), 'utf8');
const cloudRuntime = fs.readFileSync(path.join(__dirname, 'src', 'cloud-runtime.js'), 'utf8');

// 1. Replace the 24-role starter CAREERS array with the expanded 68-role CAREERS_CATALOG
const careersStart = html.indexOf('const CAREERS = [');
const careersEnd = html.indexOf('// =========================================================================\n    // 3. STATE MANAGEMENT', careersStart);
if (careersStart < 0 || careersEnd < 0) {
  throw new Error('Could not locate CAREERS array block in src/base-app.html');
}
html =
  html.slice(0, careersStart) +
  `const CAREERS = ${JSON.stringify(CAREERS_CATALOG, null, 2)};\n\n    ` +
  html.slice(careersEnd);

// 2. Inject JSON-LD WebApplication + Offer structured data into <head>
const ldJson = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'SpecMyMind',
  alternateName: 'Spec My Mind',
  url: `${BASE_URL}/`,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any (Web Browser)',
  isAccessibleForFree: true,
  description: 'Read your mind’s career spec sheet: 11 timed cognitive worksample puzzles, 68-role whole-spectrum career & salary matching, multi-profile family comparison, and zero-account local privacy.',
  offers: [
    { '@type': 'Offer', name: 'Free Starter (2 Timed Puzzles + 2x2 Archetype)', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Solo Lifetime Pass', price: '29', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Family Lifetime Pack (Up to 6)', price: '49', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Coach / Counselor Pack (15 Seats)', price: '149', priceCurrency: 'USD' }
  ]
});
html = html.replace('</head>', `  <script type="application/ld+json">${ldJson}</script>\n</head>`);

// 3. Inject zero-dep QR SVG generator + Cloud Runtime Plugin before </body>
html = html.replace(
  '</body>',
  `  <script>\n${qrCode}\n  </script>\n  <script>\n${cloudRuntime}\n  </script>\n</body>`
);

// Write production bundle to worker/public/index.html AND root index.html
fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');

// Copy bespoke archetype illustrations to worker/public/img/ and root img/
const srcImgDir = path.join(__dirname, 'src', 'assets', 'img');
if (fs.existsSync(srcImgDir)) {
  const pubImgDir = path.join(outDir, 'img');
  const rootImgDir = path.join(__dirname, 'img');
  fs.mkdirSync(pubImgDir, { recursive: true });
  fs.mkdirSync(rootImgDir, { recursive: true });
  for (const file of fs.readdirSync(srcImgDir)) {
    fs.copyFileSync(path.join(srcImgDir, file), path.join(pubImgDir, file));
    fs.copyFileSync(path.join(srcImgDir, file), path.join(rootImgDir, file));
  }
}

// 4. Generate all static SEO/GEO editorial guides, free micro-tool pages, /guides, /pricing, /about, /contact
for (const page of SEO_PAGES) {
  const pageHtml = renderSeoPageHtml(page, BASE_URL);
  fs.writeFileSync(path.join(outDir, `${page.slug}.html`), pageHtml, 'utf8');
}
fs.writeFileSync(path.join(outDir, 'guides.html'), renderGuidesHubHtml(SEO_PAGES, BASE_URL), 'utf8');
fs.writeFileSync(path.join(outDir, 'pricing.html'), renderPricingPageHtml(BASE_URL), 'utf8');
fs.writeFileSync(path.join(outDir, 'about.html'), renderAboutPageHtml(BASE_URL), 'utf8');
fs.writeFileSync(path.join(outDir, 'contact.html'), renderContactPageHtml(BASE_URL), 'utf8');

console.log(`Built worker/public/index.html (${Math.round(html.length / 1024)} KB, ${CAREERS_CATALOG.length} careers) + ${SEO_PAGES.length + 4} static editorial & info pages (base: ${BASE_URL}).`);
