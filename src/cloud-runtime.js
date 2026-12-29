// Worksample Lab — Cloud Runtime Plugin (Passes, Stripe Checkout, QR Family Sync, AI Counselor & Anonymized Norms)
// Zero dependencies. Auto-detects Cloudflare Worker backend (/api/info); degrades gracefully offline.

(() => {
  'use strict';

  const PASS_TOKEN_KEY = 'worksample_lab_pass_token';
  const ROOM_CODE_KEY = 'worksample_lab_family_room';
  const PROFILE_KEY = 'worksample_lab_profiles_v1';
  const SUBMITTED_NORMS_KEY = 'worksample_lab_norms_sent_v1';

  let apiInfo = {
    mode: 'static',
    managedAI: false,
    stripeEnabled: false,
    vipEnabled: false,
    kvEnabled: false,
    freeModules: ['sv', 'id', 'ir'],
    tiers: []
  };

  let passState = { active: false, tier: null, code: null, aiCreditsRemaining: 0, maxProfiles: 6 };
  let activeRoomCode = localStorage.getItem(ROOM_CODE_KEY) || '';
  let counselorHistory = [];
  let modalOpen = null; // null | 'pass' | 'family' | 'counselor'
  let passModalNotice = '';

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

  function isModuleLocked(modId) {
    if (!apiInfo.stripeEnabled) return false;
    if (passState.active) return false;
    return !(apiInfo.freeModules || ['sv', 'id', 'ir']).includes(modId);
  }

  async function refreshPassStatus() {
    const token = localStorage.getItem(PASS_TOKEN_KEY);
    if (!token || apiInfo.mode !== 'worker') {
      passState = { active: false, tier: null, code: null, aiCreditsRemaining: 0, maxProfiles: 6 };
      return;
    }
    try {
      const res = await fetch('/api/pass/status', { headers: { 'X-Pass-Token': token } });
      if (res.ok) {
        const j = await res.json();
        passState = j.active ? j : { active: false };
      }
    } catch (_) {}
  }

  async function submitNewNormsAnonymously() {
    if (apiInfo.mode !== 'worker' || !apiInfo.kvEnabled) return;
    const prof = getActiveProfile();
    if (!prof || !prof.scores) return;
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

  function renderCloudBar() {
    if (apiInfo.mode !== 'worker') return;
    const { slot } = ensurePortalRoot();
    if (!slot) return;

    const sig = `${passState.active ? (passState.tier + ':' + passState.aiCreditsRemaining) : 'free'}|${activeRoomCode}|${apiInfo.stripeEnabled}|${apiInfo.managedAI}|${apiInfo.kvEnabled}`;
    if (slot.dataset.wlSig === sig && slot.childElementCount > 0) return;
    slot.dataset.wlSig = sig;

    const passLabel = passState.active
      ? (passState.tier === 'vip' ? 'VIP' : `${(passState.tier || 'Pass').toUpperCase()}`)
      : (apiInfo.stripeEnabled ? 'Unlock' : 'Pass');

    slot.innerHTML = `
      ${apiInfo.kvEnabled ? `<button id="wl-open-family-sync" title="Sync profiles across phones with a QR code" class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium">${activeRoomCode ? `QR · ${escHtml(activeRoomCode)}` : 'QR Sync'}</button>` : ''}
      ${apiInfo.managedAI ? `<button id="wl-open-counselor" title="Chat with the AI Career Guide" class="btn-secondary px-2.5 py-1.5 rounded-lg text-xs font-medium">AI Guide</button>` : ''}
      ${apiInfo.stripeEnabled || apiInfo.vipEnabled || passState.active ? `<button id="wl-open-pass" class="${passState.active ? 'btn-secondary' : (apiInfo.stripeEnabled ? 'btn-primary' : 'btn-ghost')} px-2.5 py-1.5 rounded-lg text-xs font-medium">${passLabel}</button>` : ''}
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
    if (!apiInfo.stripeEnabled || passState.active) return;
    document.querySelectorAll('[data-start-mod],[data-jump-mod]').forEach(el => {
      const modId = el.getAttribute('data-start-mod') || el.getAttribute('data-jump-mod');
      if (isModuleLocked(modId) && !el.dataset.wlLocked) {
        el.dataset.wlLocked = '1';
        const cta = el.querySelector('[data-mod-cta]');
        if (cta) {
          cta.textContent = 'Unlock';
        } else if (el.tagName === 'BUTTON') {
          el.textContent = 'Unlock';
        }
      }
    });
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
        <div class="subtle-surface rounded-xl p-4 flex flex-col justify-between gap-3 ${t.featured ? 'border-[var(--primary)]' : ''}">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-mono uppercase text-[var(--primary)] font-semibold">${escHtml(t.badge)}</span>
              <span class="text-lg font-bold font-mono text-[var(--foreground)]">${escHtml(t.price)}</span>
            </div>
            <div class="text-sm font-semibold text-[var(--foreground)]">${escHtml(t.title)}</div>
            <div class="text-xs text-[var(--muted-foreground)]">${escHtml(t.sub)}</div>
            <ul class="text-xs text-[var(--muted-foreground)] space-y-1 pt-1 list-disc pl-4">
              ${(t.perks || []).map(p => `<li>${escHtml(p)}</li>`).join('')}
            </ul>
          </div>
          <button data-wl-buy="${escHtml(t.key)}" ${!apiInfo.stripeEnabled ? 'disabled' : ''} class="${t.featured ? 'btn-primary' : 'btn-secondary'} w-full py-2 rounded-lg text-xs font-semibold">
            ${apiInfo.stripeEnabled ? `Unlock ${escHtml(t.title)} (${escHtml(t.price)})` : 'Stripe Not Enabled Yet'}
          </button>
        </div>
      `).join('');

      inner = `
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-semibold text-[var(--foreground)]">One-Time Lifetime Pass (No Subscriptions)</h3>
              <p class="text-xs text-[var(--muted-foreground)]">Try 3 puzzles free forever. Pay once to unlock all 11 puzzles, full career &amp; salary matching, QR Family Sync, and AI Career Counselor.</p>
            </div>
            <button id="wl-close-modal" class="btn-ghost px-2.5 py-1 rounded-lg text-xs">&times;</button>
          </div>
          ${passModalNotice ? `<div class="subtle-surface rounded-lg px-3 py-2 text-xs text-[var(--foreground)] border-[var(--primary)]">${escHtml(passModalNotice)}</div>` : ''}
          ${passState.active ? `
            <div class="subtle-surface rounded-lg p-3.5 text-xs flex flex-wrap items-center justify-between gap-2 border-[var(--success)]">
              <span><strong>Active Pass:</strong> <code class="font-mono">${escHtml(passState.code || 'VIP')}</code> (${escHtml(passState.tier)} &middot; ${passState.aiCreditsRemaining} AI Counselor turns left)</span>
              <button id="wl-signout-pass" class="btn-ghost px-2.5 py-1 rounded text-xs underline">Remove Pass</button>
            </div>
          ` : ''}
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">${tiersHtml}</div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[var(--card-border)]">
            <form id="wl-redeem-form" class="subtle-surface rounded-xl p-3.5 space-y-2">
              <div class="text-xs font-semibold text-[var(--foreground)]">Have a Pass Code or VIP Host Code?</div>
              <div class="flex gap-2">
                <input id="wl-redeem-inp" type="text" required placeholder="WL-XXXX-XXXX or VIP code"
                  class="flex-1 px-3 py-1.5 rounded-lg bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs font-mono" />
                <button type="submit" class="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-medium">Apply</button>
              </div>
              <div id="wl-redeem-msg" class="text-xs text-[var(--muted-foreground)]"></div>
            </form>

            <form id="wl-email-form" class="subtle-surface rounded-xl p-3.5 space-y-2">
              <div class="text-xs font-semibold text-[var(--foreground)]">Not ready yet? Save a reminder &amp; get beta updates</div>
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
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background: rgba(10, 14, 24, 0.62);">
        <div class="card-surface rounded-2xl p-5 sm:p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in">
          ${inner}
        </div>
      </div>
    `;

    const closeBtn = document.getElementById('wl-close-modal');
    if (closeBtn) closeBtn.addEventListener('click', () => { modalOpen = null; renderModal(); });

    // Bind Pass Modal handlers
    modal.querySelectorAll('[data-wl-buy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const tier = btn.getAttribute('data-wl-buy');
        btn.disabled = true;
        btn.textContent = 'Opening Stripe Checkout...';
        try {
          const res = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tier })
          });
          const j = await res.json();
          if (j.url) window.location.href = j.url;
          else { passModalNotice = j.error || 'Checkout unavailable'; renderModal(); }
        } catch (_) {
          passModalNotice = 'Network error starting checkout.';
          renderModal();
        }
      });
    });

    const signoutBtn = document.getElementById('wl-signout-pass');
    if (signoutBtn) {
      signoutBtn.addEventListener('click', async () => {
        localStorage.removeItem(PASS_TOKEN_KEY);
        await refreshPassStatus();
        renderCloudBar();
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
          const sRes = await fetch(`/api/pass/status?token=${encodeURIComponent(code)}`);
          const sj = await sRes.json();
          if (sj.active) {
            localStorage.setItem(PASS_TOKEN_KEY, code.toUpperCase());
            await refreshPassStatus();
            renderCloudBar();
            modalOpen = null;
            renderModal();
            window.location.reload();
            return;
          }
          const vRes = await fetch('/api/vip-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
          });
          const vj = await vRes.json();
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

  // Intercept locked module clicks in capture phase when Stripe commercial paywall is enabled
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-start-mod],[data-jump-mod]');
    if (!btn) return;
    const modId = btn.getAttribute('data-start-mod') || btn.getAttribute('data-jump-mod');
    if (isModuleLocked(modId)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      passModalNotice = 'You have 3 free puzzles (Paper Folding, Concept Links, Idea Sprint). Unlock all 11 puzzles + career & salary matcher with a one-time Lifetime Pass!';
      modalOpen = 'pass';
      renderModal();
    }
  }, true);

  // Observe DOM updates from the core SPA to hydrate header cloud controls, decorate locked buttons & push anonymized norms
  const obs = new MutationObserver(() => {
    renderCloudBar();
    decorateLockedButtons();
    submitNewNormsAnonymously();
  });
  const appEl = document.getElementById('app');
  if (appEl) obs.observe(appEl, { childList: true, subtree: true });

  // Bootstrap cloud capabilities + URL deep-links (?session_id=, ?family=, ?module=)
  (async function initCloud() {
    const params = new URLSearchParams(window.location.search);

    try {
      const res = await fetch('/api/info');
      if (res.ok) {
        apiInfo = await res.json();
      }
    } catch (_) {
      return; // Pure static offline mode — zero overhead!
    }

    // Handle post-Stripe Checkout return (?session_id=cs_...)
    const sid = params.get('session_id');
    if (sid && sid.startsWith('cs_')) {
      try {
        const cRes = await fetch(`/api/pass/claim?session_id=${encodeURIComponent(sid)}`);
        const cj = await cRes.json();
        if (cj.ok && cj.pass?.code) {
          localStorage.setItem(PASS_TOKEN_KEY, cj.pass.code);
          passModalNotice = `Payment confirmed! Your permanent Lifetime Pass code is ${cj.pass.code} — save it anywhere to unlock on other devices.`;
          modalOpen = 'pass';
          window.history.replaceState({}, '', '/');
        }
      } catch (_) {}
    }

    await refreshPassStatus();
    renderCloudBar();
    decorateLockedButtons();
    if (modalOpen) renderModal();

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

    // Handle Free Micro-Tool deep-link (?module=sv|id|ns)
    const modParam = params.get('module');
    if (modParam) {
      const targetBtn = document.querySelector(`[data-start-mod="${CSS.escape(modParam)}"]`);
      if (targetBtn) targetBtn.click();
    }
  })();
})();
