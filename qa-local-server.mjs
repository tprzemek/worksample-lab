// Local Worker harness for real-browser Playwright E2E testing
// Runs the exact production worker/src/index.js against worker/public + in-memory KV + mocked Stripe API.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './worker/src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pubDir = path.join(__dirname, 'worker', 'public');
const PORT = Number(process.env.QA_PORT || 4173);
const ORIGIN = `http://127.0.0.1:${PORT}`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

// Mock outbound Stripe API calls so E2E tests verify exact checkout + claim flows offline
const origFetch = globalThis.fetch;
globalThis.fetch = async (target, init = {}) => {
  const u = String(target);
  if (u === 'https://api.stripe.com/v1/checkout/sessions' && init.method === 'POST') {
    const body = new URLSearchParams(String(init.body || ''));
    const tier = body.get('metadata[tier]') || 'family';
    const sessionId = `cs_e2e_${tier}_${Date.now()}`;
    return new Response(
      JSON.stringify({
        id: sessionId,
        url: `${ORIGIN}/__mock_stripe_checkout?tier=${encodeURIComponent(tier)}&session_id=${encodeURIComponent(sessionId)}`
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
  if (u.startsWith('https://api.stripe.com/v1/checkout/sessions/cs_e2e_')) {
    const sid = u.split('/').pop();
    const tier = sid.includes('_solo_') ? 'solo' : sid.includes('_coach_') ? 'coach' : 'family';
    return new Response(
      JSON.stringify({
        id: sid,
        status: 'complete',
        payment_status: 'paid',
        amount_total: tier === 'solo' ? 2900 : tier === 'coach' ? 14900 : 4900,
        metadata: { tier },
        customer_details: { email: 'e2e-buyer@example.com' }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
  return origFetch(target, init);
};

const kvMap = new Map();
const env = {
  PUBLIC_URL: ORIGIN,
  VIP_HOST_CODE: 'FamilyTest2026!',
  STRIPE_SECRET_KEY: 'sk_test_e2e_local',
  STRIPE_WEBHOOK_SECRET: 'whsec_e2e_local',
  STORE: {
    async get(k) { return kvMap.has(k) ? kvMap.get(k) : null; },
    async put(k, v) { kvMap.set(k, v); }
  },
  ASSETS: {
    async fetch(req) {
      const u = new URL(req.url);
      let rel = u.pathname === '/' ? 'index.html' : u.pathname.replace(/^\/+/, '');
      let fp = path.join(pubDir, rel);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        const htmlTry = path.join(pubDir, `${rel}.html`);
        if (fs.existsSync(htmlTry)) fp = htmlTry;
      }
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        return new Response('Not Found', { status: 404 });
      }
      const ext = path.extname(fp).toLowerCase();
      return new Response(fs.readFileSync(fp), {
        status: 200,
        headers: { 'Content-Type': MIME[ext] || 'application/octet-stream' }
      });
    }
  }
};

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', ORIGIN);
    if (reqUrl.pathname === '/__mock_stripe_checkout') {
      const tier = reqUrl.searchParams.get('tier') || 'family';
      const sid = reqUrl.searchParams.get('session_id') || 'cs_e2e_family_1';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><html><body><h1>Mock Stripe Checkout</h1><div id="tier">${tier}</div><a id="complete" href="/?session_id=${encodeURIComponent(sid)}">Pay</a></body></html>`);
      return;
    }

    const chunks = [];
    for await (const ch of req) chunks.push(ch);
    const bodyBuf = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(', '));
    }

    const webReq = new Request(reqUrl.toString(), {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method || 'GET') ? undefined : bodyBuf
    });
    const webRes = await worker.fetch(webReq, env);
    const outHeaders = {};
    webRes.headers.forEach((val, key) => { outHeaders[key] = val; });
    res.writeHead(webRes.status, outHeaders);
    const arr = Buffer.from(await webRes.arrayBuffer());
    res.end(arr);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(String(err?.stack || err));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`QA_SERVER_READY ${ORIGIN}`);
});
