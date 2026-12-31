#!/usr/bin/env node
/**
 * Ping IndexNow (Bing, Yandex, Naver, Seznam — feeds ChatGPT Search) via your live Worker.
 * Usage:
 *   VIP_HOST_CODE="your-vip-code" node scripts/ping-indexnow.mjs
 *   VIP_HOST_CODE="your-vip-code" node scripts/ping-indexnow.mjs /career-aptitude-test-for-homeschoolers /career-aptitude-test-for-adhd
 */

const vip = process.env.VIP_HOST_CODE || '';
const baseUrl = (process.env.PUBLIC_URL || 'https://specmymind.com').replace(/\/+$/, '');
const paths = process.argv.slice(2);

if (!vip) {
  console.error('Usage: VIP_HOST_CODE="your-vip-code" node scripts/ping-indexnow.mjs [/optional-path ...]');
  process.exit(1);
}

const res = await fetch(`${baseUrl}/api/seo/ping-indexnow?vip=${encodeURIComponent(vip)}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(paths.length ? { paths } : {})
});
const data = await res.json().catch(() => ({}));
console.log(`HTTP ${res.status}:`, JSON.stringify(data, null, 2));
if (!res.ok) process.exit(1);
