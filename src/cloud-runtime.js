// SpecMyMind — Cloud Runtime Plugin (Passes, Stripe Checkout, QR Family Sync, AI Counselor & Anonymized Norms)
// Zero dependencies. Auto-detects Cloudflare Worker backend (/api/info); degrades gracefully offline.

(() => {
  'use strict';

  const PASS_TOKEN_KEY = 'worksample_lab_pass_token';
  const DEVICE_ID_KEY = 'smm_device_id_v1';
  const ROOM_CODE_KEY = 'worksample_lab_family_room';
  const PROFILE_KEY = 'worksample_lab_profiles_v1';
  const SUBMITTED_NORMS_KEY = 'worksample_lab_norms_sent_v1';

  let apiInfo = {
    mode: 'static',
    managedAI: false,
    stripeEnabled: false,
    paywallEnabled: false,
    vipEnabled: false,
    kvEnabled: false,
    freeModules: ['sv', 'id'],
    tiers: []
  };

  let passState = { active: false, tier: null, code: null, aiCreditsRemaining: 0, maxProfiles: 6 };
  let bundleHydratedForToken = '';
  const freePreviewMode = new URLSearchParams(window.location.search).get('free_preview') === '1';
  let activeRoomCode = localStorage.getItem(ROOM_CODE_KEY) || '';
  let counselorHistory = [];
  let modalOpen = null; // null | 'pass' | 'family' | 'counselor'
  let passModalNotice = '';

  function getDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (!id || id.length < 12) {
        const bytes = new Uint8Array(16);
        if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
        else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
        id = 'dev_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return 'dev_ephemeral';
    }
  }

  function getStoredProfiles() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return { profiles: [], activeProfileId: null };
      const parsed = JSON.parse(raw);
      return {
        profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
        activeProfileId: parsed.activeProfileId || null
      };
    } catch (_) {
      return { profiles: [], activeProfileId: null };
    }
  }

  function getActiveProfile() {
    const store = getStoredProfiles();
    return store.profiles.find(p => p.id === store.activeProfileId) || store.profiles[0] || null;
  }

  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  }

  function isPaywallActive() {
    return !!(apiInfo.paywallEnabled || apiInfo.stripeEnabled || freePreviewMode);
  }

  function isPaywallLocked() {
    return isPaywallActive() && !(passState.active && !freePreviewMode);
  }

  function isModuleLocked(modId) {
    if (!isPaywallLocked()) return false;
    return !(apiInfo.freeModules || ['sv', 'id']).includes(modId);
  }

  async function hydrateUnlockedBundle(token) {
    if (!token || bundleHydratedForToken === token) return true;
    try {
      const bRes = await fetch('/api/bundle/unlocked', {
        headers: { 'X-Pass-Token': token, 'X-Device-Id': getDeviceId() }
      });
      if (bRes.ok) {
        const bundle = await bRes.json();
        if (typeof window.__SMM_HYDRATE_BUNDLE__ === 'function' && window.__SMM_HYDRATE_BUNDLE__(bundle)) {
          bundleHydratedForToken = token;
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  async function refreshPassStatus() {
    if (freePreviewMode) {
      passState = { active: false, tier: null, code: null, aiCreditsRemaining: 0, maxProfiles: 6 };
      bundleHydratedForToken = '';
      if (typeof window.__SMM_CLEAR_BUNDLE__ === 'function') window.__SMM_CLEAR_BUNDLE__();
      return;
    }
    const token = localStorage.getItem(PASS_TOKEN_KEY);
    if (!token || apiInfo.mode !== 'worker') {
      passState = { active: false, tier: null, code: null, aiCreditsRemaining: 0, maxProfiles: 6 };
      bundleHydratedForToken = '';
      if (typeof window.__SMM_CLEAR_BUNDLE__ === 'function') window.__SMM_CLEAR_BUNDLE__();
      return;
    }
    try {
      const res = await fetch('/api/pass/status', {
        headers: { 'X-Pass-Token': token, 'X-Device-Id': getDeviceId() }
      });
      if (res.ok) {
        const j = await res.json();
        if (j.active) {
          passState = j;
          await hydrateUnlockedBundle(token);
        } else {
          passState = { active: false, revoked: !!j.revoked, deviceLimitReached: !!j.deviceLimitReached };
          bundleHydratedForToken = '';
          if (typeof window.__SMM_CLEAR_BUNDLE__ === 'function') window.__SMM_CLEAR_BUNDLE__();
        }
      }
    } catch (_) {}
  }

  function getEntrySlug() {
    try {
      const existing = sessionStorage.getItem('smm_entry_slug');
      if (existing) return existing;
      const p = new URLSearchParams(window.location.search);
      const fromParam = (p.get('from') || '').trim();
      const modParam = (p.get('module') || '').trim();
      let slug = '';
      if (fromParam) {
        slug = fromParam;
      } else if (modParam) {
        slug = `module-${modParam}`;
      } else if (document.referrer) {
        try {
          const ref = new URL(document.referrer);
          if (ref.origin === window.location.origin && ref.pathname && ref.pathname !== '/') {
            slug = ref.pathname.replace(/^\/+|\/+$/g, '');
          }
        } catch (_) {}
      }
      if (!slug) slug = 'home';
      sessionStorage.setItem('smm_entry_slug', slug);
      return slug;
    } catch (_) {
      return 'home';
    }
  }

  function sendFunnelOnce(event) {
    if (apiInfo.mode !== 'worker' || !apiInfo.kvEnabled) return;
    try {
      const key = `smm_ev_${event}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
      const payload = JSON.stringify({ slug: getEntrySlug(), event });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/funnel/event', new Blob([payload], { type: 'application/json' }));
      } else {
        fetch('/api/funnel/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    } catch (_) {}
  }

  async function submitNewNormsAnonymously() {
    if (apiInfo.mode !== 'worker' || !apiInfo.kvEnabled) return;
    const prof = getActiveProfile();
    if (!prof || !prof.scores) return;
    const freeIds = apiInfo.freeModules || ['sv', 'id'];
    const doneFree = freeIds.filter(id => prof.scores[id] && typeof prof.scores[id].score === 'number').length;
    if (doneFree >= 1) sendFunnelOnce('puzzle1_done');
    if (doneFree >= 2) sendFunnelOnce('puzzle2_done');
    let sent = {};
    try { sent = JSON.parse(localStorage.getItem(SUBMITTED_NORMS_KEY) || '{}'); } catch (_) {}
    let changed = false;
    for (const [modId, entry] of Object.entries(prof.scores)) {
      if (!entry || typeof entry.score !== 'number') continue;
      const sig = `${prof.id}:${modId}:${entry.completedAt || entry.score}`;
      if (sent[sig]) continue;
      sent[sig] = 1;
      changed = true;
      fetch('/api/norms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId: modId, score: entry.score })
      }).catch(() => {});
    }
    if (changed) {
      try { localStorage.setItem(SUBMITTED_NORMS_KEY, JSON.stringify(sent)); } catch (_) {}
    }
  }

  function buildCounselorContext() {
    const store = getStoredProfiles();
    const prof = getActiveProfile();
    if (!prof) return 'No profile data yet.';
    const lines = [`Active Examinee: ${prof.name}${prof.note ? ` (${prof.note})` : ''}`];
    for (const [k, v] of Object.entries(prof.scores || {})) {
      if (v && typeof v.score === 'number') lines.push(`- ${k.toUpperCase()}: ${v.score}/99`);
    }
    if (store.profiles.length > 1) {
      lines.push('', 'Other Saved Family Members:');
      store.profiles.filter(p => p.id !== prof.id).forEach(p => {
        const summary = Object.entries(p.scores || {})
          .filter(([, v]) => v && typeof v.score === 'number')
          .map(([k, v]) => `${k.toUpperCase()}=${v.score}`)
          .join(', ');
        if (summary) lines.push(`- ${p.name}: ${summary}`);
      });
    }
    return lines.join('\n');
  }

  function ensurePortalRoot() {
    let modal = document.getElementById('wl-cloud-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'wl-cloud-modal';
      document.body.appendChild(modal);
    }
    return { slot: document.getElementById('wl-cloud-slot'), modal };
  }

  function syncPaywallVisibility() {
    document.querySelectorAll('[data-wl-hide-if-paid]').forEach(el => {
      const want = passState.active ? 'none' : '';
      if (el.style.display !== want) el.style.display = want;
    });
    document.querySelectorAll('[data-wl-show-if-paid]').forEach(el => {
      const want = passState.active ? '' : 'none';
      if (el.style.display !== want) el.style.display = want;
    });
    document.querySelectorAll('[data-wl-pass-label]').forEach(el => {
      if (passState.active) {
        const lbl = passState.tier === 'vip' ? 'VIP Unlimited' : `${(passState.tier || 'Lifetime').toUpperCase()} Pass Active`;
        if (el.textContent !== lbl) el.textContent = lbl;
      }
    });
  }

  function renderCloudBar() {
    if (apiInfo.mode !== 'worker') return;
    const { slot } = ensurePortalRoot();
    if (!slot) return;

    const sig = `${passState.active ? (passState.tier + ':' + passState.aiCreditsRemaining) : 'free'}|${activeRoomCode}|${apiInfo.stripeEnabled}|${isPaywallActive()}|${apiInfo.managedAI}|${apiInfo.kvEnabled}`;
    if (slot.dataset.wlSig === sig && slot.childElementCount > 0) return;
    slot.dataset.wlSig = sig;

    const passLabel = passState.active
      ? (passState.tier === 'vip' ? '✓ VIP' : `✓ ${(passState.tier || 'Pass').toUpperCase()}`)
      : (isPaywallActive() ? 'Unlock · $29' : 'Pricing');

    slot.innerHTML = `
      ${apiInfo.kvEnabled ? `<button id="wl-open-family-sync" title="Sync profiles across phones with a QR code" class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium">${activeRoomCode ? `QR · ${escHtml(activeRoomCode)}` : 'QR Sync'}</button>` : ''}
      ${apiInfo.managedAI ? `<button id="wl-open-counselor" title="Chat with the AI Career Guide" class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium">AI Guide</button>` : ''}
      <button id="wl-open-pass" class="${passState.active ? 'btn-secondary' : (isPaywallActive() ? 'btn-primary' : 'btn-secondary')} px-3 py-1.5 rounded-lg text-xs font-semibold">${passLabel}</button>
    `;

    const famBtn = document.getElementById('wl-open-family-sync');
    if (famBtn) famBtn.addEventListener('click', () => { modalOpen = 'family'; renderModal(); });
    const cBtn = document.getElementById('wl-open-counselor');
    if (cBtn) cBtn.addEventListener('click', () => {
      if (!passState.active) {
        passModalNotice = 'Unlock a Lifetime Pass (or enter your VIP code) to chat with the AI Career Counselor.';
        modalOpen = 'pass';
      } else {
        modalOpen = 'counselor';
      }
      renderModal();
    });
    const pBtn = document.getElementById('wl-open-pass');
    if (pBtn) pBtn.addEventListener('click', () => { passModalNotice = ''; modalOpen = 'pass'; renderModal(); });
  }

  function decorateLockedButtons() {
    if (!isPaywallActive() || (passState.active && !freePreviewMode)) return;
    document.querySelectorAll('[data-start-mod],[data-jump-mod]').forEach(el => {
      const modId = el.getAttribute('data-start-mod') || el.getAttribute('data-jump-mod');
      if (isModuleLocked(modId)) {
        if (!el.dataset.wlLocked) {
          el.dataset.wlLocked = '1';
          const cta = el.querySelector('[data-mod-cta]');
          if (cta) {
            cta.textContent = '🔒 Unlock →';
          } else if (el.tagName === 'BUTTON') {
            el.textContent = '🔒 Unlock';
          }
        }
      } else if (!el.dataset.wlFreeTag) {
        el.dataset.wlFreeTag = '1';
        const cta = el.querySelector('[data-mod-cta]');
        if (cta && !cta.textContent.includes('Free')) {
          cta.textContent = cta.textContent.replace('→', '· Free →');
        }
      }
    });
  }

  async function startStripeCheckout(tier, triggerBtn = null) {
    if (!apiInfo.stripeEnabled) {
      passModalNotice = 'Online card checkout activates as soon as Stripe live keys are connected. You can preview all 3 lifetime tiers below or enter an existing Pass / VIP code.';
      modalOpen = 'pass';
      renderModal();
      return;
    }
    const origText = triggerBtn ? triggerBtn.textContent : '';
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = 'Opening Stripe...';
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: tier || 'family', entrySlug: getEntrySlug() })
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok && j.url) {
        window.location.href = j.url;
        return;
      }
      passModalNotice = j.error || 'Could not start Stripe Checkout. Please try again.';
      modalOpen = 'pass';
      renderModal();
    } catch (_) {
      passModalNotice = 'Network error starting checkout. Please check your connection and try again.';
      modalOpen = 'pass';
      renderModal();
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = origText;
      }
    }
  }

  function renderModal() {
    const { modal } = ensurePortalRoot();
    if (!modalOpen) {
      modal.innerHTML = '';
      return;
    }

    let inner = '';

    if (modalOpen === 'pass') {
      const tiersHtml = (apiInfo.tiers || []).map(t => `
        <div class="subtle-surface rounded-2xl p-4 flex flex-col justify-between gap-3 ${t.featured ? 'border-2 border-[var(--primary)] shadow-sm' : ''}">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-mono uppercase tracking-wider text-[var(--primary)] font-semibold">${escHtml(t.badge)}</span>
              <span class="text-xl font-bold font-mono text-[var(--foreground)]">${escHtml(t.price)}</span>
            </div>
            <div class="text-sm font-semibold text-[var(--foreground)]">${escHtml(t.title)}</div>
            <div class="text-xs text-[var(--muted-foreground)]">${escHtml(t.sub)}</div>
            <ul class="text-xs text-[var(--muted-foreground)] space-y-1.5 pt-1 list-disc pl-4 leading-relaxed">
              ${(t.perks || []).map(p => `<li>${escHtml(p)}</li>`).join('')}
            </ul>
          </div>
          <button data-wl-buy="${escHtml(t.key)}" ${!apiInfo.stripeEnabled ? 'disabled' : ''} class="${t.featured ? 'btn-primary' : 'btn-secondary'} w-full py-2.5 rounded-full text-xs font-semibold disabled:opacity-60">
            ${apiInfo.stripeEnabled ? `Unlock ${escHtml(t.title.split(' ')[0])} — ${escHtml(t.price)} →` : `Checkout Coming Live (${escHtml(t.price)})`}
          </button>
        </div>
      `).join('');

      const activePassBox = passState.active ? `
        <div class="rounded-2xl p-4 space-y-3 border" style="background: var(--forest-soft); border-color: color-mix(in srgb, var(--success) 40%, var(--border));">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="space-y-0.5">
              <div class="text-[10px] font-mono uppercase tracking-wider font-bold" style="color: var(--success)">✓ Lifetime Access Active</div>
              <div class="text-sm font-semibold text-[var(--foreground)]">Pass Code: <code id="wl-active-pass-code" class="font-mono px-2 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] select-all">${escHtml(passState.code || 'VIP')}</code></div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              ${passState.code && passState.code !== 'VIP' ? `
                <button id="wl-copy-pass" type="button" class="btn-secondary px-3 py-1.5 rounded-full text-xs font-semibold">Copy Code</button>
                <button id="wl-download-pass" type="button" class="btn-secondary px-3 py-1.5 rounded-full text-xs font-semibold">Save Receipt (.txt)</button>
              ` : ''}
              <button id="wl-signout-pass" type="button" class="btn-ghost px-2.5 py-1.5 rounded-full text-xs underline">Remove</button>
            </div>
          </div>
          <p class="text-[11px] text-[var(--muted-foreground)]">
            ${passState.tier === 'vip' ? 'VIP Unlimited access active on this browser.' : `Save your code to unlock all 11 puzzles on any other phone, tablet, or computer (${passState.maxProfiles || 2} profiles included).`}
          </p>
        </div>
      ` : '';

      inner = `
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-[10px] font-mono uppercase tracking-widest text-[var(--primary)] font-semibold">One-Time Payment &middot; No Subscriptions</div>
              <h3 class="font-display text-xl font-semibold text-[var(--foreground)] mt-0.5">Unlock All 11 Puzzles &amp; 68-Role Career Explorer</h3>
              <p class="text-xs text-[var(--muted-foreground)] mt-0.5">Try your first 2 puzzles free forever (3D Paper Folding &amp; Idea Sprint). Pay once via Stripe (Cards, Apple Pay, Google Pay &amp; Link) for instant permanent access${apiInfo.managedAI ? ' + AI Career Counselor' : ''}.</p>
            </div>
            <button id="wl-close-modal" class="btn-ghost px-2.5 py-1 rounded-lg text-base leading-none">&times;</button>
          </div>
          ${passModalNotice ? `<div class="subtle-surface rounded-xl px-3.5 py-2.5 text-xs text-[var(--foreground)] border-[var(--primary)]">${escHtml(passModalNotice)}</div>` : ''}
          ${activePassBox}
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">${tiersHtml}</div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)] px-1">
            <span>🔒 Secured by Stripe &middot; Automatic email receipt &middot; Promo codes supported</span>
            <span>Try 2 puzzles free first &middot; One-time payment, zero subscriptions</span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--card-border)]">
            <form id="wl-redeem-form" class="subtle-surface rounded-xl p-3.5 space-y-2">
              <div class="text-xs font-semibold text-[var(--foreground)]">Already have a Pass Code or VIP Code?</div>
              <div class="flex gap-2">
                <input id="wl-redeem-inp" type="text" required placeholder="SMM-XXXX-XXXX or VIP code"
                  class="flex-1 px-3 py-1.5 rounded-lg bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs font-mono" />
                <button type="submit" class="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-medium">Apply</button>
              </div>
              <div id="wl-redeem-msg" class="text-xs text-[var(--muted-foreground)]"></div>
            </form>

            <form id="wl-email-form" class="subtle-surface rounded-xl p-3.5 space-y-2">
              <div class="text-xs font-semibold text-[var(--foreground)]">Not ready yet? Save a reminder &amp; updates</div>
              <div class="flex gap-2">
                <input id="wl-email-inp" type="email" required placeholder="you@example.com"
                  class="flex-1 px-3 py-1.5 rounded-lg bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs" />
                <button type="submit" class="btn-secondary px-3.5 py-1.5 rounded-lg text-xs font-medium">Save</button>
              </div>
              <div id="wl-email-msg" class="text-xs text-[var(--muted-foreground)]"></div>
            </form>
          </div>
        </div>
      `;
    }

    if (modalOpen === 'family') {
      const shareUrl = activeRoomCode ? `${window.location.origin}/?family=${encodeURIComponent(activeRoomCode)}` : '';
      const qrApi = (typeof window !== 'undefined' && window.QR) || (typeof QR !== 'undefined' ? QR : null);
      let qrSvg = '';
      if (shareUrl && qrApi) {
        try {
          qrSvg = qrApi.toSVG(shareUrl, { fg: '#1E1B18', bg: '#FFFFFF', quiet: 4, size: 184 });
        } catch (err) {
          qrSvg = `<div class="text-[11px] text-[#B84F2C] text-center p-2">Could not render QR (${escHtml(err.message || 'error')}). Share the code or link instead.</div>`;
        }
      }

      inner = `
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-semibold text-[var(--foreground)]">QR Family Sync Room</h3>
              <p class="text-xs text-[var(--muted-foreground)]">Test simultaneously on separate phones or laptops and merge everyone into one Family Comparison Radar &amp; Matrix (auto-expires after 7 days).</p>
            </div>
            <button id="wl-close-modal" class="btn-ghost px-2.5 py-1 rounded-lg text-xs">&times;</button>
          </div>

          ${activeRoomCode ? `
            <div class="grid grid-cols-1 sm:grid-cols-[204px_1fr] gap-4 items-center subtle-surface rounded-xl p-4">
              <div style="width:204px;height:204px;background:#FFFFFF;" class="mx-auto shrink-0 rounded-xl overflow-hidden border border-[var(--border)] p-2.5 shadow-sm flex items-center justify-center">${qrSvg}</div>
              <div class="space-y-2.5 min-w-0">
                <div class="text-xs text-[var(--muted-foreground)]">Room Code (scan QR or share link):</div>
                <div class="text-2xl font-mono font-bold tracking-widest text-[var(--foreground)]">${escHtml(activeRoomCode)}</div>
                <div class="flex items-center gap-2">
                  <div class="text-[11px] font-mono break-all text-[var(--muted-foreground)] flex-1">${escHtml(shareUrl)}</div>
                  <button id="wl-sync-copy" class="btn-secondary px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0">Copy Link</button>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                  <button id="wl-sync-push" class="btn-primary px-3.5 py-2 rounded-lg text-xs font-medium">Upload My Profile to Room</button>
                  <button id="wl-sync-pull" class="btn-secondary px-3.5 py-2 rounded-lg text-xs font-medium">Pull Family into Roster</button>
                  <button id="wl-sync-leave" class="btn-ghost px-2.5 py-2 rounded-lg text-xs">Leave Room</button>
                </div>
                <div id="wl-sync-status" class="text-xs text-[var(--muted-foreground)]"></div>
              </div>
            </div>
          ` : `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="subtle-surface rounded-xl p-4 space-y-3">
                <div class="text-sm font-semibold text-[var(--foreground)]">Start a New Family Room</div>
                <p class="text-xs text-[var(--muted-foreground)]">Creates a 6-character code &amp; scannable QR barcode for your household.</p>
                <button id="wl-room-create" class="btn-primary px-4 py-2 rounded-lg text-xs font-medium">Create QR Room</button>
              </div>
              <form id="wl-room-join" class="subtle-surface rounded-xl p-4 space-y-3">
                <div class="text-sm font-semibold text-[var(--foreground)]">Join Existing Family Room</div>
                <input id="wl-room-code-inp" type="text" required maxlength="8" placeholder="Enter 6-char code (e.g., K7M2P9)"
                  class="w-full px-3 py-2 rounded-lg bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs font-mono uppercase" />
                <button type="submit" class="btn-secondary px-4 py-2 rounded-lg text-xs font-medium">Join Room</button>
              </form>
            </div>
            <div id="wl-sync-status" class="text-xs text-[var(--muted-foreground)]"></div>
          `}
        </div>
      `;
    }

    if (modalOpen === 'counselor') {
      const starters = [
        'Which 3 career directions fit my highest and lowest scores best?',
        'What college majors or projects should I explore first?',
        'Where are my biggest career watch-outs or friction points?',
        'How do my family members complement each other?'
      ];
      inner = `
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-semibold text-[var(--foreground)]">AI Aptitude Counselor</h3>
              <p class="text-xs text-[var(--muted-foreground)]">Grounded in your saved worksample scores &middot; ${passState.tier === 'vip' ? 'Unlimited VIP turns' : `${passState.aiCreditsRemaining} turns remaining`}</p>
            </div>
            <button id="wl-close-modal" class="btn-ghost px-2.5 py-1 rounded-lg text-xs">&times;</button>
          </div>

          <div id="wl-chat-log" class="subtle-surface rounded-xl p-4 space-y-3 max-h-[340px] overflow-y-auto text-xs leading-relaxed">
            ${counselorHistory.length === 0 ? `
              <p class="text-[var(--muted-foreground)]">Ask anything about your aptitude pattern, career tradeoffs, college majors, or family dynamics. Pick a starter below or type your own question:</p>
              <div class="flex flex-wrap gap-1.5 pt-1">
                ${starters.map(q => `<button data-wl-starter="${escHtml(q)}" class="chip px-2.5 py-1.5 rounded-lg text-xs text-left hover:border-[var(--primary)]">${escHtml(q)}</button>`).join('')}
              </div>
            ` : counselorHistory.map(m => `
              <div class="${m.role === 'user' ? 'text-right' : ''}">
                <div class="inline-block max-w-[90%] rounded-xl px-3.5 py-2.5 text-left whitespace-pre-wrap ${m.role === 'user' ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]'}">${escHtml(m.text)}</div>
              </div>
            `).join('')}
          </div>

          <form id="wl-chat-form" class="flex gap-2">
            <input id="wl-chat-inp" type="text" required placeholder="Ask about your aptitude pattern, career options, or next step..."
              class="flex-1 px-3.5 py-2 rounded-lg bg-[var(--content)] text-[var(--foreground)] border border-[var(--border)] text-xs focus:outline-none focus:border-[var(--primary)]" />
            <button id="wl-chat-send" type="submit" class="btn-primary px-4 py-2 rounded-lg text-xs font-medium">Send</button>
          </form>
        </div>
      `;
    }

    modal.innerHTML = `
      <div id="wl-modal-backdrop" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(10, 14, 24, 0.62);">
        <div class="card-surface rounded-2xl p-5 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in">
          ${inner}
        </div>
      </div>
    `;

    const backdrop = document.getElementById('wl-modal-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) { modalOpen = null; renderModal(); }
      });
    }
    const closeBtn = document.getElementById('wl-close-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => { modalOpen = null; renderModal(); });

    // Bind Pass Modal handlers
    modal.querySelectorAll('[data-wl-buy]').forEach(btn => {
      btn.addEventListener('click', () => startStripeCheckout(btn.getAttribute('data-wl-buy'), btn));
    });

    const copyPassBtn = document.getElementById('wl-copy-pass');
    if (copyPassBtn && passState.code) {
      copyPassBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(passState.code);
          copyPassBtn.textContent = 'Copied!';
          setTimeout(() => { copyPassBtn.textContent = 'Copy Code'; }, 1600);
        } catch (_) {}
      });
    }

    const dlPassBtn = document.getElementById('wl-download-pass');
    if (dlPassBtn && passState.code) {
      dlPassBtn.addEventListener('click', () => {
        const lines = [
          'SpecMyMind — Lifetime Pass Receipt',
          '==================================',
          `Pass Code: ${passState.code}`,
          `Plan Tier: ${(passState.tier || 'lifetime').toUpperCase()}`,
          `Included Profiles: ${passState.maxProfiles || 2}`,
          `Website: ${window.location.origin}/`,
          'Support: hello@specmymind.com',
          `Saved On: ${new Date().toISOString().slice(0, 10)}`,
          '',
          'To unlock on any other device:',
          `1. Open ${window.location.origin}/`,
          '2. Click "Unlock" or "Pricing" in the top right',
          `3. Paste your code (${passState.code}) and click Apply.`
        ].join('\n');
        const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `specmymind-pass-${passState.code}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      });
    }

    const signoutBtn = document.getElementById('wl-signout-pass');
    if (signoutBtn) {
      signoutBtn.addEventListener('click', async () => {
        localStorage.removeItem(PASS_TOKEN_KEY);
        await refreshPassStatus();
        renderCloudBar();
        syncPaywallVisibility();
        renderModal();
      });
    }

    const redeemForm = document.getElementById('wl-redeem-form');
    if (redeemForm) {
      redeemForm.addEventListener('submit', async e => {
        e.preventDefault();
        const code = document.getElementById('wl-redeem-inp').value.trim();
        const msg = document.getElementById('wl-redeem-msg');
        msg.textContent = 'Checking code...';
        // Try as Pass Code first, then VIP Host Code
        try {
          const sRes = await fetch('/api/pass/status', {
            headers: { 'X-Pass-Token': code, 'X-Device-Id': getDeviceId() }
          });
          const sj = await sRes.json().catch(() => ({}));
          if (sj.active) {
            localStorage.setItem(PASS_TOKEN_KEY, code.toUpperCase());
            await refreshPassStatus();
            renderCloudBar();
            modalOpen = null;
            renderModal();
            window.location.reload();
            return;
          }
          if (sj.revoked) {
            msg.textContent = 'This pass code was refunded or deactivated.';
            return;
          }
          if (sj.deviceLimitReached) {
            msg.textContent = sj.error || 'This pass has reached its maximum device activations. Contact hello@specmymind.com for help.';
            return;
          }
          const vRes = await fetch('/api/vip-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
          });
          const vj = await vRes.json().catch(() => ({}));
          if (vRes.status === 429) {
            msg.textContent = vj.error || 'Too many attempts. Please wait 15 minutes and try again.';
            return;
          }
          if (vRes.ok && vj.token) {
            localStorage.setItem(PASS_TOKEN_KEY, vj.token);
            await refreshPassStatus();
            renderCloudBar();
            modalOpen = null;
            renderModal();
            window.location.reload();
            return;
          }
          msg.textContent = 'Code not recognized. Check spelling and try again.';
        } catch (_) {
          msg.textContent = 'Could not verify code right now.';
        }
      });
    }

    const emailForm = document.getElementById('wl-email-form');
    if (emailForm) {
      emailForm.addEventListener('submit', async e => {
        e.preventDefault();
        const email = document.getElementById('wl-email-inp').value.trim();
        const msg = document.getElementById('wl-email-msg');
        try {
          const res = await fetch('/api/waitlist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, archetype: getActiveProfile()?.name || '' })
          });
          msg.textContent = res.ok ? 'Saved! We will keep you posted.' : 'Please enter a valid email.';
        } catch (_) {
          msg.textContent = 'Unable to save right now.';
        }
      });
    }

    // Bind Family Sync handlers
    const copyLinkBtn = document.getElementById('wl-sync-copy');
    if (copyLinkBtn && activeRoomCode) {
      copyLinkBtn.addEventListener('click', async () => {
        const url = `${window.location.origin}/?family=${encodeURIComponent(activeRoomCode)}`;
        try {
          await navigator.clipboard.writeText(url);
          copyLinkBtn.textContent = 'Copied!';
          setTimeout(() => { copyLinkBtn.textContent = 'Copy Link'; }, 1600);
        } catch (_) {
          const st = document.getElementById('wl-sync-status');
          if (st) st.textContent = 'Select and copy the link above.';
        }
      });
    }

    const createRoomBtn = document.getElementById('wl-room-create');
    if (createRoomBtn) {
      createRoomBtn.addEventListener('click', async () => {
        const st = document.getElementById('wl-sync-status');
        createRoomBtn.disabled = true;
        createRoomBtn.textContent = 'Creating Room...';
        if (st) st.textContent = '';
        try {
          const res = await fetch('/api/family/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label: 'Family Session' })
          });
          const j = await res.json().catch(() => ({}));
          if (res.ok && j.code) {
            activeRoomCode = j.code;
            localStorage.setItem(ROOM_CODE_KEY, j.code);
            renderCloudBar();
            renderModal();
            return;
          }
          if (st) st.textContent = j.error || `Could not create room (HTTP ${res.status}).`;
        } catch (_) {
          if (st) st.textContent = 'Could not reach sync server. Please try again.';
        }
        createRoomBtn.disabled = false;
        createRoomBtn.textContent = 'Create QR Room';
      });
    }

    const joinForm = document.getElementById('wl-room-join');
    if (joinForm) {
      joinForm.addEventListener('submit', async e => {
        e.preventDefault();
        const code = document.getElementById('wl-room-code-inp').value.trim().toUpperCase();
        const st = document.getElementById('wl-sync-status');
        try {
          const res = await fetch(`/api/family/${encodeURIComponent(code)}`);
          if (!res.ok) { st.textContent = 'Room code not found or expired.'; return; }
          activeRoomCode = code;
          localStorage.setItem(ROOM_CODE_KEY, code);
          renderCloudBar();
          renderModal();
        } catch (_) { st.textContent = 'Could not reach sync server.'; }
      });
    }

    const pushBtn = document.getElementById('wl-sync-push');
    if (pushBtn) {
      pushBtn.addEventListener('click', async () => {
        const prof = getActiveProfile();
        const st = document.getElementById('wl-sync-status');
        if (!prof) return;
        st.textContent = `Uploading ${prof.name}...`;
        try {
          const res = await fetch(`/api/family/${encodeURIComponent(activeRoomCode)}/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(prof)
          });
          const j = await res.json();
          st.textContent = res.ok
            ? `Synced ${prof.name}! Room now has ${j.members.length} member(s).`
            : (j.error || 'Sync failed.');
        } catch (_) { st.textContent = 'Sync network error.'; }
      });
    }

    const pullBtn = document.getElementById('wl-sync-pull');
    if (pullBtn) {
      pullBtn.addEventListener('click', async () => {
        const st = document.getElementById('wl-sync-status');
        st.textContent = 'Pulling family members...';
        try {
          const res = await fetch(`/api/family/${encodeURIComponent(activeRoomCode)}`);
          const j = await res.json();
          if (!res.ok || !Array.isArray(j.members)) { st.textContent = j.error || 'Pull failed.'; return; }
          const store = getStoredProfiles();
          let merged = 0;
          for (const m of j.members) {
            const idx = store.profiles.findIndex(p => p.id === m.id || p.name.toLowerCase() === m.name.toLowerCase());
            if (idx >= 0) store.profiles[idx] = { ...store.profiles[idx], ...m };
            else store.profiles.push(m);
            merged++;
          }
          localStorage.setItem(PROFILE_KEY, JSON.stringify({ version: 2, activeProfileId: store.activeProfileId || store.profiles[0]?.id, profiles: store.profiles }));
          st.textContent = `Merged ${merged} member(s)! Reloading Family view...`;
          setTimeout(() => window.location.reload(), 650);
        } catch (_) { st.textContent = 'Pull network error.'; }
      });
    }

    const leaveBtn = document.getElementById('wl-sync-leave');
    if (leaveBtn) {
      leaveBtn.addEventListener('click', () => {
        activeRoomCode = '';
        localStorage.removeItem(ROOM_CODE_KEY);
        renderCloudBar();
        renderModal();
      });
    }

    // Bind AI Counselor handlers
    async function sendCounselorQuestion(q) {
      const token = localStorage.getItem(PASS_TOKEN_KEY) || '';
      counselorHistory.push({ role: 'user', text: q });
      renderModal();
      const log = document.getElementById('wl-chat-log');
      if (log) log.scrollTop = log.scrollHeight;
      const sendBtn = document.getElementById('wl-chat-send');
      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'Thinking...'; }
      try {
        const res = await fetch('/api/counselor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Pass-Token': token },
          body: JSON.stringify({
            question: q,
            profileSummary: buildCounselorContext(),
            history: counselorHistory.slice(0, -1)
          })
        });
        const j = await res.json();
        if (res.ok && j.reply) {
          counselorHistory.push({ role: 'model', text: j.reply });
          if (typeof j.aiCreditsRemaining === 'number') passState.aiCreditsRemaining = j.aiCreditsRemaining;
        } else {
          counselorHistory.push({ role: 'model', text: `Error: ${j.error || 'Could not reach counselor.'}` });
        }
      } catch (_) {
        counselorHistory.push({ role: 'model', text: 'Network error reaching counselor.' });
      }
      renderCloudBar();
      renderModal();
      const log2 = document.getElementById('wl-chat-log');
      if (log2) log2.scrollTop = log2.scrollHeight;
    }

    modal.querySelectorAll('[data-wl-starter]').forEach(btn => {
      btn.addEventListener('click', () => sendCounselorQuestion(btn.getAttribute('data-wl-starter')));
    });

    const chatForm = document.getElementById('wl-chat-form');
    if (chatForm) {
      chatForm.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('wl-chat-inp');
        const q = inp.value.trim();
        if (q) sendCounselorQuestion(q);
      });
    }
  }

  // Escape key closes open cloud modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOpen) {
      modalOpen = null;
      renderModal();
    }
  });

  // Expose public WLCloud API so core SPA router & pricing CTAs integrate cleanly
  window.WLCloud = {
    isPaywallLocked() {
      return isPaywallLocked();
    },
    canStartModule(modId) {
      if (!isModuleLocked(modId)) return true;
      passModalNotice = 'Your first 2 puzzles (3D Paper Folding & Idea Sprint) + live 2×2 Archetype are free. Unlock all 11 puzzles & all 68 Career & Salary Matches with a one-time Lifetime Pass.';
      modalOpen = 'pass';
      renderModal();
      return false;
    },
    openPassModal(notice = '') {
      passModalNotice = notice;
      modalOpen = 'pass';
      renderModal();
    },
    startCheckout(tier = 'family', btn = null) {
      return startStripeCheckout(tier, btn);
    },
    getStatus() {
      return {
        mode: apiInfo.mode,
        stripeEnabled: !!apiInfo.stripeEnabled,
        paywallEnabled: isPaywallActive(),
        locked: isPaywallLocked(),
        stripeMode: apiInfo.stripeMode || 'off',
        active: !!passState.active,
        tier: passState.tier || null,
        code: passState.code || null,
        freeModules: apiInfo.freeModules || ['sv', 'id']
      };
    }
  };

  // Global click delegation for locked puzzles & purchase entry points anywhere on the site
  document.addEventListener('click', e => {
    const buyDirect = e.target.closest('[data-wl-buy-direct]');
    if (buyDirect) {
      e.preventDefault();
      startStripeCheckout(buyDirect.getAttribute('data-wl-buy-direct'), buyDirect);
      return;
    }
    const openPass = e.target.closest('[data-wl-open-pass]');
    if (openPass) {
      e.preventDefault();
      passModalNotice = openPass.getAttribute('data-wl-notice') || '';
      modalOpen = 'pass';
      renderModal();
      return;
    }
    const btn = e.target.closest('[data-start-mod],[data-jump-mod]');
    if (!btn) return;
    const modId = btn.getAttribute('data-start-mod') || btn.getAttribute('data-jump-mod');
    if (isModuleLocked(modId)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.WLCloud.canStartModule(modId);
    }
  }, true);

  // Observe DOM updates from the core SPA to hydrate header cloud controls, sync upsell banners, decorate locked buttons & push anonymized norms
  const appEl = document.getElementById('app');
  const obs = new MutationObserver(() => {
    obs.disconnect();
    try {
      renderCloudBar();
      decorateLockedButtons();
      syncPaywallVisibility();
      submitNewNormsAnonymously();
    } finally {
      if (appEl) obs.observe(appEl, { childList: true, subtree: true });
    }
  });
  if (appEl) obs.observe(appEl, { childList: true, subtree: true });

  // Bootstrap cloud capabilities + URL deep-links (?session_id=, ?checkout=cancelled, ?buy=, ?family=, ?module=)
  (async function initCloud() {
    const params = new URLSearchParams(window.location.search);

    try {
      const res = await fetch('/api/info');
      if (res.ok) {
        apiInfo = await res.json();
        sendFunnelOnce('landing');
      }
    } catch (_) {
      return; // Pure static offline mode — zero overhead!
    }

    // Handle post-Stripe Checkout return (?session_id=cs_...) with automatic short retry
    const sid = params.get('session_id');
    if (sid && sid.startsWith('cs_')) {
      let claimed = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const cRes = await fetch(`/api/pass/claim?session_id=${encodeURIComponent(sid)}`);
          const cj = await cRes.json().catch(() => ({}));
          if (cj.ok && cj.pass?.code) {
            claimed = cj.pass;
            break;
          }
        } catch (_) {}
        if (attempt < 2) await new Promise(r => setTimeout(r, 700));
      }
      if (claimed?.code) {
        localStorage.setItem(PASS_TOKEN_KEY, claimed.code);
        passModalNotice = `Payment confirmed! All 11 puzzles & the 68-role Career Explorer are now unlocked. Save your permanent Pass Code (${claimed.code}) below so you can use it on any other device.`;
        modalOpen = 'pass';
        window.history.replaceState({}, '', '/');
      } else {
        passModalNotice = 'Your payment is being finalized by Stripe. Refresh in a few seconds, or reach out on our Contact page with your Stripe receipt email.';
        modalOpen = 'pass';
      }
    }

    if (params.get('checkout') === 'cancelled') {
      passModalNotice = 'Checkout was canceled — your scores are safely saved locally, and your first 2 puzzles remain free anytime.';
      modalOpen = 'pass';
      window.history.replaceState({}, '', '/');
    }

    await refreshPassStatus();
    renderCloudBar();
    decorateLockedButtons();
    syncPaywallVisibility();
    window.dispatchEvent(new CustomEvent('wl-cloud-ready'));
    if (modalOpen) renderModal();

    // Handle direct purchase deep-link (?buy=1 | ?buy=solo | ?buy=family | ?buy=coach)
    const buyParam = params.get('buy');
    if (buyParam && !modalOpen) {
      window.history.replaceState({}, '', '/');
      if (['solo', 'family', 'coach'].includes(buyParam) && apiInfo.stripeEnabled && !passState.active) {
        passModalNotice = `Ready to unlock the ${buyParam.toUpperCase()} Lifetime Pass — click below to continue to secure Stripe Checkout.`;
      }
      modalOpen = 'pass';
      renderModal();
    }

    // Handle QR Family Room deep-link (?family=CODE)
    const famCode = params.get('family');
    if (famCode && apiInfo.kvEnabled) {
      activeRoomCode = famCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      localStorage.setItem(ROOM_CODE_KEY, activeRoomCode);
      renderCloudBar();
      modalOpen = 'family';
      renderModal();
      window.history.replaceState({}, '', '/');
    }

    // Handle Free Micro-Tool deep-link (?module=sv|id)
    const modParam = params.get('module');
    if (modParam) {
      const targetBtn = document.querySelector(`[data-start-mod="${CSS.escape(modParam)}"]`);
      if (targetBtn) targetBtn.click();
    }
  })();
})();
