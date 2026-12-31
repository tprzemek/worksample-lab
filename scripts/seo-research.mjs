#!/usr/bin/env node
/**
 * SpecMyMind — Cost-Capped DataForSEO Keyword & Competitor Research Script
 * Zero dependencies (Node 18+ built-in fetch). Never stores credentials in git.
 *
 * Usage (dry run first — $0):
 *   node scripts/seo-research.mjs --dry-run
 *
 * Usage (live — spends ~$0.08–$0.15 of your $1 DataForSEO trial credit, hard-capped at $0.25):
 *   DATAFORSEO_LOGIN="hello@specmymind.com" DATAFORSEO_PASSWORD="YOUR_API_PASSWORD" node scripts/seo-research.mjs
 */

import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DRY_RUN = process.argv.includes('--dry-run');
const MAX_BUDGET_USD = 0.25;
const API_BASE = 'https://api.dataforseo.com/v3';

// 55 targeted high-intent SpecMyMind keyword candidates across our 5 SEO wedges
const CANDIDATE_KEYWORDS = [
  // Wedge A: Competitor & Method Alternatives
  'johnson o connor aptitude test alternative',
  'online alternative to johnson o connor',
  'youscience alternative',
  'youscience alternative for adults',
  'highlands ability battery alternative',
  'highlands ability battery cost',
  'careerexplorer alternative',
  'sokanu career test alternative',
  'truity career test alternative',
  'cliftonstrengths vs aptitude test',
  'holland code vs aptitude test',
  'asvab career test for civilians',
  'aptitude test vs personality test',
  'non personality career test',
  'timed career aptitude test online',

  // Wedge B: Underserved Niches (Homeschool, ADHD, Family, Coaches, Switchers)
  'career aptitude test for homeschoolers',
  'career aptitude test for homeschool high school',
  'career aptitude test for teens',
  'career aptitude test for high school students',
  'career aptitude test for adhd',
  'career test for adhd adults',
  'career test for neurodivergent adults',
  'family career aptitude test',
  'couples career aptitude test',
  'aptitude test for career coaches',
  'career assessment tools for coaches',
  'career aptitude test for adults',
  'career change at 30 without degree',
  'career change at 40 without degree',
  'trade school vs college aptitude test',
  'what major should i choose quiz',
  'graduated college dont know what to do',
  'no idea what career to choose',
  'ai proof careers test',
  'what career fits my brain',

  // Wedge C: Interactive Micro-Tools (Our 2 Free Puzzles)
  'free paper folding test',
  '3d paper folding spatial test',
  'free spatial reasoning test for careers',
  'spatial visualization aptitude test',
  'divergent thinking test online',
  'idea fluency test',
  'convergent vs divergent thinking test',
  'mechanical spatial aptitude test',

  // Wedge D: High-Anxiety "Should I Become a [Role]?" Decisions
  'should i go to law school quiz',
  'should i become a software engineer quiz',
  'ux design vs product management quiz',
  'architecture vs civil engineering aptitude',
  'accounting vs finance aptitude test',
  'pilot spatial aptitude test',
  'best career aptitude test 2026',
  'most accurate career aptitude test',
  'what am i naturally good at test',
  'cognitive aptitude test for career',
  'free career aptitude test no signup',
  'worksample aptitude test online'
];

const COMPETITOR_DOMAINS = [
  'jocrf.org',
  'highlandsco.com',
  'youscience.com'
];

function authHeader() {
  const login = process.env.DATAFORSEO_LOGIN || '';
  const pass = process.env.DATAFORSEO_PASSWORD || '';
  if (!login || !pass) {
    console.error('Missing credentials. Run with:\n  DATAFORSEO_LOGIN="..." DATAFORSEO_PASSWORD="..." node scripts/seo-research.mjs');
    process.exit(1);
  }
  return 'Basic ' + Buffer.from(`${login}:${pass}`).toString('base64');
}

function httpsJsonRequest(urlStr, method, headers, bodyStr, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const reqHeaders = {
      ...headers,
      Connection: 'close',
      'Accept-Encoding': 'identity'
    };
    if (bodyStr) {
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyStr);
    }
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: `${u.pathname}${u.search}`,
        method,
        agent: false,
        headers: reqHeaders,
        timeout: timeoutMs
      },
      res => {
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          try {
            resolve({ status: res.statusCode || 0, data: JSON.parse(text) });
          } catch (e) {
            reject(new Error(`Invalid JSON (HTTP ${res.statusCode}): ${text.slice(0, 300)}`));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error(`Request timed out after ${timeoutMs / 1000}s`)));
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

const RETRYABLE_TASK_CODES = new Set([40101, 40103, 50000, 50301, 50401]);
const sleep = ms => new Promise(r => setTimeout(r, ms));

let spentUsd = 0;

async function callDfs(endpoint, method = 'POST', body = null, maxRetries = 2) {
  if (spentUsd >= MAX_BUDGET_USD) {
    throw new Error(`Hard budget cap ($${MAX_BUDGET_USD.toFixed(2)}) reached ($${spentUsd.toFixed(4)} spent). Stopping safely.`);
  }
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const { status, data } = await httpsJsonRequest(
      `${API_BASE}/${endpoint}`,
      method,
      {
        Authorization: authHeader(),
        'Content-Type': 'application/json'
      },
      body ? JSON.stringify(body) : null
    );
    const task = data.tasks?.[0];
    const callCost = Number(data.cost || 0);
    if (callCost > 0) spentUsd += callCost;

    const isHttpOk = status >= 200 && status < 300;
    const isTopOk = data.status_code === 20000;
    const isTaskOk = !task || task.status_code === 20000;

    if (isHttpOk && isTopOk && isTaskOk) {
      return { result: task?.result || [], cost: callCost };
    }

    const taskDetail = task ? ` | task=${task.status_code} (${task.status_message})` : '';
    const errMsg = `DataForSEO error on ${endpoint}: HTTP ${status}, status=${data.status_code} (${data.status_message})${taskDetail}`;
    const retryable = status >= 500 || (task && RETRYABLE_TASK_CODES.has(task.status_code));
    if (retryable && attempt < maxRetries) {
      const waitMs = (attempt + 1) * 2000;
      console.log(`   Transient error (${errMsg}) — retrying in ${waitMs / 1000}s...`);
      await sleep(waitMs);
      continue;
    }
    throw new Error(errMsg);
  }
}

function fmtRow(cols) {
  return `| ${cols.join(' | ')} |`;
}

async function main() {
  console.log(`SpecMyMind DataForSEO Research (${DRY_RUN ? 'DRY RUN — $0' : `LIVE — Hard Cap $${MAX_BUDGET_USD.toFixed(2)}`})`);
  console.log(`- Call 1: keyword_overview/live (${CANDIDATE_KEYWORDS.length} US keywords, est. ~$0.02)`);
  console.log(`- Calls 2–4: ranked_keywords/live for ${COMPETITOR_DOMAINS.join(', ')} (40 rows each, est. ~$0.06–$0.09)`);

  if (DRY_RUN) {
    console.log('\nDry run complete. Estimated total cost: ~$0.08–$0.14 (well inside your $1.00 credit).');
    console.log('To run live:\n  DATAFORSEO_LOGIN="YOUR_API_LOGIN" DATAFORSEO_PASSWORD="YOUR_API_PASSWORD" node scripts/seo-research.mjs');
    return;
  }

  // Check starting balance (free endpoint)
  const userInfo = await callDfs('appendix/user_data', 'GET', null, 1);
  const startBal = userInfo.result?.[0]?.money?.balance;
  if (startBal != null) console.log(`Starting DataForSEO balance: $${Number(startBal).toFixed(4)}`);

  const notes = [];
  let kwItems = [];

  // 1. Batch keyword overview for all 55 candidates (single API call!)
  console.log('\n1/4 Fetching US search volume, KD & CPC for 55 candidate keywords...');
  try {
    const kwResp = await callDfs('dataforseo_labs/google/keyword_overview/live', 'POST', [
      {
        keywords: CANDIDATE_KEYWORDS,
        location_code: 2840,
        language_code: 'en'
      }
    ]);
    kwItems = (kwResp.result?.[0]?.items || []).map(it => ({
      keyword: it.keyword,
      volume: it.keyword_info?.search_volume ?? 0,
      kd: it.keyword_properties?.keyword_difficulty ?? null,
      cpc: it.keyword_info?.cpc ?? 0,
      intent: it.search_intent_info?.main_intent || '—'
    }));
    kwItems.sort((a, b) => (b.volume || 0) - (a.volume || 0));
    console.log(`   Done (${kwItems.length} keywords returned, cost $${kwResp.cost.toFixed(4)})`);
  } catch (err) {
    console.error(`   Step 1 skipped after retries: ${err.message}`);
    notes.push(`Step 1 (keyword_overview/live) failed: ${err.message}`);
  }

  // 2–4. Competitor easy-win ranked keywords (KD <= 35)
  const compTables = {};
  for (let i = 0; i < COMPETITOR_DOMAINS.length; i++) {
    const domain = COMPETITOR_DOMAINS[i];
    console.log(`${i + 2}/4 Pulling top low-KD keywords for ${domain}...`);
    try {
      const r = await callDfs('dataforseo_labs/google/ranked_keywords/live', 'POST', [
        {
          target: domain,
          location_code: 2840,
          language_code: 'en',
          limit: 40,
          filters: [
            ['keyword_data.keyword_properties.keyword_difficulty', '<=', 35],
            'and',
            ['keyword_data.keyword_info.search_volume', '>=', 50]
          ],
          order_by: ['ranked_serp_element.serp_item.etv,desc']
        }
      ]);
      compTables[domain] = (r.result?.[0]?.items || []).map(it => ({
        keyword: it.keyword_data?.keyword || '',
        volume: it.keyword_data?.keyword_info?.search_volume ?? 0,
        kd: it.keyword_data?.keyword_properties?.keyword_difficulty ?? null,
        pos: it.ranked_serp_element?.serp_item?.rank_group ?? '—',
        cpc: it.keyword_data?.keyword_info?.cpc ?? 0
      }));
      console.log(`   Done (${compTables[domain].length} low-KD gems, cost $${r.cost.toFixed(4)})`);
    } catch (err) {
      console.error(`   Step ${i + 2} (${domain}) skipped: ${err.message}`);
      notes.push(`Step ${i + 2} (${domain}) failed: ${err.message}`);
      compTables[domain] = [];
    }
  }

  // Build crisp Markdown report
  const md = [
    `# SpecMyMind — DataForSEO Keyword Research (${new Date().toISOString().slice(0, 10)})`,
    '',
    `- **Total API Spend:** $${spentUsd.toFixed(4)} (Cap: $${MAX_BUDGET_USD.toFixed(2)})`,
    ...(notes.length ? ['- **Notes:** ' + notes.join(' ; ')] : []),
    '',
    '## 1. Quick-Win Candidates (US Volume >= 50, KD <= 35)',
    fmtRow(['Keyword', 'US Vol/mo', 'KD', 'CPC', 'Intent']),
    fmtRow(['---', '---:', '---:', '---:', '---']),
    ...kwItems
      .filter(k => (k.volume || 0) >= 50 && (k.kd === null || k.kd <= 35))
      .map(k => fmtRow([k.keyword, String(k.volume), k.kd ?? 'n/a', `$${Number(k.cpc || 0).toFixed(2)}`, k.intent])),
    '',
    '## 2. All Candidate Keywords Returned (Sorted by US Volume)',
    fmtRow(['Keyword', 'US Vol/mo', 'KD', 'CPC', 'Intent']),
    fmtRow(['---', '---:', '---:', '---:', '---']),
    ...kwItems.map(k => fmtRow([k.keyword, String(k.volume), k.kd ?? 'n/a', `$${Number(k.cpc || 0).toFixed(2)}`, k.intent])),
    ''
  ];

  for (const domain of COMPETITOR_DOMAINS) {
    md.push(`## 3. Low-KD Keywords Ranking on ${domain} (KD <= 35, Vol >= 50)`);
    md.push(fmtRow(['Keyword', 'US Vol/mo', 'KD', 'Pos', 'CPC']));
    md.push(fmtRow(['---', '---:', '---:', '---:', '---:']));
    for (const k of compTables[domain] || []) {
      md.push(fmtRow([k.keyword, String(k.volume), k.kd ?? 'n/a', String(k.pos), `$${Number(k.cpc || 0).toFixed(2)}`]));
    }
    md.push('');
  }

  const outPath = path.join(__dirname, '..', 'seo-research-report.md');
  fs.writeFileSync(outPath, md.join('\n'), 'utf8');
  console.log(`\nSaved report to ${outPath}`);
  console.log(`Total spend: $${spentUsd.toFixed(4)} — paste seo-research-report.md back into chat to lock in Waves 2–6!`);
}

main().catch(err => {
  console.error('\nError:', err.message);
  if (err.cause) console.error('Cause:', err.cause);
  process.exit(1);
});
