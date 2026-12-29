import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CAREERS_CATALOG } from './src/careers-onet.js';
import { SEO_PAGES, renderSeoPageHtml } from './src/seo-pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = (process.env.PUBLIC_URL || 'https://worksample-lab.tprapps.workers.dev').replace(/\/+$/, '');

const outDir = path.join(__dirname, 'worker', 'public');
fs.mkdirSync(outDir, { recursive: true });

let html = fs.readFileSync(path.join(__dirname, 'src', 'base-app.html'), 'utf8');
const qrCode = fs.readFileSync(path.join(__dirname, 'src', 'qr.js'), 'utf8');
const cloudRuntime = fs.readFileSync(path.join(__dirname, 'src', 'cloud-runtime.js'), 'utf8');

// 1. Replace the 24-role starter CAREERS array with the expanded 42-role O*NET-aligned CAREERS_CATALOG
const careersStart = html.indexOf('const CAREERS = [');
const careersEnd = html.indexOf('// =========================================================================\n    // 3. STATE MANAGEMENT', careersStart);
if (careersStart < 0 || careersEnd < 0) {
  throw new Error('Could not locate CAREERS array block in src/base-app.html');
}
html =
  html.slice(0, careersStart) +
  `const CAREERS = ${JSON.stringify(CAREERS_CATALOG, null, 2)};\n\n    ` +
  html.slice(careersEnd);

// 2. Enhance career match cards to display BLS salary range, outlook & O*NET-SOC code
html = html.replace(
  `<div class="text-xs text-[var(--muted-foreground)]">\${esc(c.domain)}</div>`,
  `<div class="text-xs text-[var(--muted-foreground)]">\${esc(c.domain)}\${c.salary ? \` &middot; <strong class="text-[var(--foreground)]">\${esc(c.salary)}</strong>\` : ''}\${c.outlook ? \` &middot; \${esc(c.outlook)}\` : ''}</div>`
);
html = html.replace(
  `O*NET&reg; exploration keywords: \${esc(c.onet)}`,
  `O*NET&reg; \${c.soc ? \`(\${esc(c.soc)}) \` : ''}exploration keywords: \${esc(c.onet)}`
);

// 3. Inject JSON-LD WebApplication + Offer structured data into <head>
const ldJson = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Worksample Lab',
  url: `${BASE_URL}/`,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any (Web Browser)',
  isAccessibleForFree: true,
  description: 'Performance-based cognitive aptitude battery with 11 timed worksamples, O*NET®-aligned career & salary matching, multi-profile family comparison, and zero-account local privacy.',
  offers: [
    { '@type': 'Offer', name: 'Free Starter (3 Worksamples + 2x2 Archetype)', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Solo Lifetime Pass', price: '29', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Family Lifetime Pack (Up to 6)', price: '49', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Coach / Counselor Pack (15 Seats)', price: '149', priceCurrency: 'USD' }
  ]
});
html = html.replace('</head>', `  <script type="application/ld+json">${ldJson}</script>\n</head>`);

// 4. Inject zero-dep QR SVG generator + Cloud Runtime Plugin before </body>
html = html.replace(
  '</body>',
  `  <script>\n${qrCode}\n  </script>\n  <script>\n${cloudRuntime}\n  </script>\n</body>`
);

// Write production bundle to worker/public/index.html AND root index.html
fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');

// 5. Generate all static SEO/GEO comparison & free micro-tool pages
for (const page of SEO_PAGES) {
  const pageHtml = renderSeoPageHtml(page, BASE_URL);
  fs.writeFileSync(path.join(outDir, `${page.slug}.html`), pageHtml, 'utf8');
}

console.log(`Built worker/public/index.html (${Math.round(html.length / 1024)} KB, ${CAREERS_CATALOG.length} O*NET® careers) + ${SEO_PAGES.length} SEO/GEO landing pages.`);
