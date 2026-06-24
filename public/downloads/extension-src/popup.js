/**
 * Reshire AI Agent — Popup Script (MV3 Secure)
 *
 * Architecture:
 * - Authentication is proxied through Reshire backend (no Supabase keys in extension)
 * - Tokens stored ONLY in chrome.storage.session (ephemeral — wiped on browser close)
 * - Every feature API call carries Bearer token verified server-side
 * - Plan is ALWAYS re-verified from server — no client-side trust
 */

'use strict';

const API_BASE = 'https://reshire.in';

// ── Utilities ──────────────────────────────────────────────────────────────────

function $(id) { return document.getElementById(id); }

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = $(`screen-${name}`);
  if (el) el.classList.add('active');
}

function showError(id, msg) {
  const el = $(id);
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
}

function hideError(id) {
  const el = $(id);
  if (el) el.style.display = 'none';
}

// ── Session Storage (ephemeral — cleared on browser close) ─────────────────────

function saveSession(token, userId, plan) {
  return chrome.storage.session.set({
    reshire_token: token,
    reshire_user_id: userId,
    reshire_plan: plan
  });
}

function getSession() {
  return new Promise(resolve => {
    chrome.storage.session.get(['reshire_token', 'reshire_user_id', 'reshire_plan'], res => {
      if (!res.reshire_token) return resolve(null);
      resolve({ token: res.reshire_token, userId: res.reshire_user_id, plan: res.reshire_plan || 'free' });
    });
  });
}

function clearSession() {
  return chrome.storage.session.remove(['reshire_token', 'reshire_user_id', 'reshire_plan']);
}

// ── Profile storage (sync — persisted) ────────────────────────────────────────

function saveProfile(profile) {
  return chrome.storage.sync.set({ reshire_profile: JSON.stringify(profile) });
}

function getProfile() {
  return new Promise(resolve => {
    chrome.storage.sync.get(['reshire_profile'], res => {
      try { resolve(res.reshire_profile ? JSON.parse(res.reshire_profile) : {}); }
      catch { resolve({}); }
    });
  });
}

// ── Applications storage ────────────────────────────────────────────────────────

function getApplications() {
  return new Promise(resolve => {
    chrome.storage.local.get(['reshire_applications'], res => {
      try { resolve(res.reshire_applications ? JSON.parse(res.reshire_applications) : []); }
      catch { resolve([]); }
    });
  });
}

async function addApplicationLocal(job) {
  const apps = await getApplications();
  if (!apps.find(a => a.id === job.id)) {
    apps.unshift({ id: job.id || Date.now().toString(), title: job.title, company: job.company || '—', stage: 'applied', appliedAt: Date.now() });
    chrome.storage.local.set({ reshire_applications: JSON.stringify(apps) });
  }
}

// ── Auth via Reshire proxy (no Supabase keys in extension) ─────────────────────

async function signInViaAPI(email, password) {
  const res = await fetch(`${API_BASE}/api/auth/extension-signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error || 'Sign in failed. Check your credentials.');
  return { token: data.access_token, userId: data.user_id, plan: data.plan || 'free' };
}

async function verifyPlanFromServer(token) {
  const res = await fetch(`${API_BASE}/api/credits`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Session expired. Please sign in again.');
  const data = await res.json();
  if (!data.success) throw new Error('Could not verify plan.');
  return data.plan === 'premium' ? 'gold' : (data.plan || 'free');
}

// ── Jobs API ───────────────────────────────────────────────────────────────────

async function fetchLiveJobs(token, query = '', location = '') {
  const res = await fetch(`${API_BASE}/api/agent-jobs/live`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, location }),
  });
  return res.json();
}

async function getATSScore(token, resume, jobDescription) {
  const res = await fetch(`${API_BASE}/api/ats`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ resume, jobDescription }),
  });
  return res.json();
}

async function tailorResume(token, resume, job, plan) {
  const res = await fetch(`${API_BASE}/api/agent-tailor`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ resume, job, plan }),
  });
  return res.json();
}

// ── Render Jobs ────────────────────────────────────────────────────────────────

function getSourceBadgeClass(source) {
  if (source === 'linkedin') return 'badge-linkedin';
  if (source === 'naukri') return 'badge-naukri';
  return 'badge-other';
}

function getSourceLabel(source) {
  const map = { linkedin: 'LinkedIn', naukri: 'Naukri', indeed: 'Indeed', glassdoor: 'Glassdoor', direct: 'Direct' };
  return map[source] || 'Other';
}

function renderJobs(jobs, plan, token) {
  const list = $('jobs-list');
  const loadingEl = $('jobs-loading');
  const errorEl = $('jobs-error');

  if (loadingEl) loadingEl.style.display = 'none';
  if (!list) return;

  const isGold = plan === 'gold';

  if (!jobs || jobs.length === 0) {
    list.innerHTML = `<div style="padding:24px;text-align:center;color:rgba(255,255,255,0.4);font-size:12px">
      No jobs found. Try a different search.
    </div>`;
    list.style.display = 'block';
    return;
  }

  list.innerHTML = jobs.slice(0, 20).map((job, i) => {
    const isAdminJob = !!job.isAdminJob;
    const isGoldJob = job.planRequired === 'gold';
    const skills = (job.requirements || []).slice(0, 3)
      .map(s => `<span class="badge badge-other" style="background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.45)">${s}</span>`)
      .join('');

    const applyBtn = job.applyUrl
      ? `<button class="btn-apply" data-action="apply" data-url="${job.applyUrl.replace(/"/g, '&quot;')}" data-idx="${i}"
           style="background:rgba(22,163,74,0.18);color:#4ade80;border:1px solid rgba(22,163,74,0.3)">Apply ↗</button>`
      : '';

    const tailorBtn = isGold
      ? `<button class="btn-apply btn-tailor" data-action="tailor" data-idx="${i}">✦ Tailor</button>`
      : `<button class="btn-apply btn-gold-lock" data-action="upgrade">👑 Tailor</button>`;

    const scoreBtn = `<button class="btn-apply btn-score" data-action="score" data-idx="${i}">🎯 ATS</button>`;

    return `
      <div class="job-card">
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:5px">
          ${isGoldJob ? '<span class="badge badge-gold">👑 Gold</span>' : ''}
          ${isAdminJob ? '<span class="badge badge-admin">✦ Reshire</span>' : ''}
          <span class="badge ${getSourceBadgeClass(job.source)}">${getSourceLabel(job.source)}</span>
          <span class="badge badge-live">● LIVE</span>
        </div>
        <div class="job-title">${job.title || 'Untitled Role'}</div>
        <div class="job-company">${job.company || '—'}</div>
        <div class="job-location">${job.location || '—'}${job.remote ? ' · Remote' : ''}</div>
        ${skills ? `<div class="job-badges" style="margin-top:5px">${skills}</div>` : ''}
        ${job.summary ? `<div style="font-size:11px;color:rgba(255,255,255,0.45);margin-top:4px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${job.summary}</div>` : ''}
        <div class="job-actions">${applyBtn}${tailorBtn}${scoreBtn}</div>
        <div id="job-result-${i}" style="display:none;margin-top:8px"></div>
      </div>
    `;
  }).join('');

  list.style.display = 'block';

  // Attach event listeners safely
  list.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      const idx = parseInt(btn.dataset.idx || '0');
      const job = jobs[idx];
      const resultEl = $(`job-result-${idx}`);

      if (action === 'apply' && btn.dataset.url) {
        chrome.tabs.create({ url: btn.dataset.url });
        if (job) addApplicationLocal(job);

      } else if (action === 'upgrade') {
        chrome.tabs.create({ url: `${API_BASE}/dashboard/settings` });

      } else if (action === 'score') {
        if (!resultEl) return;
        resultEl.style.display = 'block';
        resultEl.innerHTML = `<div class="result-panel"><div class="label">Checking ATS Match…</div><div class="spinner" style="width:20px;height:20px;margin:6px auto"></div></div>`;
        try {
          const profile = await getProfile();
          const data = await getATSScore(token, profile.resume || '', job?.summary || '');
          const score = data.score || 0;
          const cls = score >= 75 ? 'good' : score >= 55 ? 'mid' : 'low';
          resultEl.innerHTML = `
            <div class="result-panel">
              <div class="label">ATS Match Score</div>
              <div class="score-ring ${cls}">${score}%</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.45);margin-top:4px;line-height:1.5">${(data.reasons || []).slice(0,3).join(' · ')}</div>
              ${(data.missing || []).length ? `<div style="font-size:10px;color:#f87171;margin-top:3px">Missing: ${data.missing.slice(0,3).join(', ')}</div>` : ''}
            </div>`;
        } catch {
          resultEl.innerHTML = `<div class="result-panel" style="color:#f87171;font-size:11px">Could not get score. Try again.</div>`;
        }

      } else if (action === 'tailor') {
        if (!isGold || !resultEl) return;
        resultEl.style.display = 'block';
        resultEl.innerHTML = `<div class="result-panel"><div class="label">Tailoring resume…</div><div class="spinner" style="width:20px;height:20px;margin:6px auto"></div></div>`;
        try {
          const profile = await getProfile();
          const data = await tailorResume(token, profile.resume || '', job, plan);
          resultEl.innerHTML = `
            <div class="result-panel">
              <div class="label">Tailored Suggestions</div>
              <div class="tailor-text">${data.tailored || 'No suggestions generated.'}</div>
              ${(data.changes || []).length ? `<div style="font-size:10px;color:#4ade80;margin-top:4px">✓ ${data.changes.slice(0,2).join(' · ')}</div>` : ''}
            </div>`;
        } catch {
          resultEl.innerHTML = `<div class="result-panel" style="color:#f87171;font-size:11px">Tailor failed. Try again.</div>`;
        }
      }
    });
  });
}

// ── Render Tracker ─────────────────────────────────────────────────────────────

async function renderTracker(plan) {
  const isGold = plan === 'gold';
  const lockEl = $('tracker-lock');
  const contentEl = $('tracker-content');

  if (!isGold) {
    if (lockEl) lockEl.style.display = 'block';
    if (contentEl) contentEl.style.display = 'none';
    return;
  }
  if (lockEl) lockEl.style.display = 'none';
  if (contentEl) contentEl.style.display = 'block';

  const apps = await getApplications();
  const listEl = $('tracker-list');
  if (!listEl) return;

  const stages = ['applied', 'screening', 'interview', 'offer'];
  if (apps.length === 0) {
    listEl.innerHTML = `<div style="padding:24px;text-align:center;color:rgba(255,255,255,0.35);font-size:12px">
      No tracked applications yet.<br>Apply to a job and it appears here.
    </div>`;
    return;
  }

  listEl.innerHTML = stages.map(stage => {
    const items = apps.filter(a => a.stage === stage);
    if (!items.length) return '';
    return `
      <div class="stage-col">
        <div class="stage-title">
          <span>${stage.charAt(0).toUpperCase() + stage.slice(1)}</span>
          <span>${items.length}</span>
        </div>
        ${items.map(a => `
          <div class="stage-card">
            <div class="job-title">${a.title}</div>
            <div class="job-company">${a.company}</div>
            <div style="font-size:10px;color:rgba(255,255,255,0.3);margin-top:2px">${new Date(a.appliedAt).toLocaleDateString()}</div>
          </div>
        `).join('')}
      </div>
    `;
  }).filter(Boolean).join('');
}

// ── Load Jobs ──────────────────────────────────────────────────────────────────

async function loadJobs(token, plan, query, location) {
  const loadingEl = $('jobs-loading');
  const listEl = $('jobs-list');
  const errorEl = $('jobs-error');

  if (loadingEl) loadingEl.style.display = 'block';
  if (listEl) listEl.style.display = 'none';
  if (errorEl) errorEl.style.display = 'none';

  try {
    const data = await fetchLiveJobs(token, query, location);

    if (data.tierBlocked) {
      // Session valid but plan changed to free — redirect
      await saveSession(token, '', 'free');
      showScreen('free');
      setupFreeScreen();
      return;
    }

    renderJobs(data.jobs || [], plan, token);
  } catch (err) {
    if (loadingEl) loadingEl.style.display = 'none';
    if (errorEl) {
      errorEl.textContent = 'Could not load jobs. Check connection.';
      errorEl.style.display = 'block';
    }
  }
}

// ── Screen Setups ──────────────────────────────────────────────────────────────

function setupFreeScreen() {
  $('free-logout-btn')?.addEventListener('click', async () => {
    await clearSession();
    showScreen('auth');
  });
}

async function setupJobsScreen(token, plan) {
  const isGold = plan === 'gold';

  // Update header badges
  const planBadge = $('plan-badge');
  if (planBadge) {
    planBadge.textContent = isGold ? '👑 Gold' : '⚡ Pro';
    planBadge.className = `plan-badge ${isGold ? 'gold' : 'pro'}`;
  }
  const headerSub = $('header-sub');
  if (headerSub) headerSub.textContent = isGold ? 'Full AI access active' : 'Jobs & apply active';

  // Load initial profile
  const profile = await getProfile();
  const headlineEl = $('resume-headline');
  const locationEl = $('resume-location');
  if (headlineEl) headlineEl.value = profile.headline || '';
  if (locationEl) locationEl.value = profile.location || '';

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;

      // Hide all tab panels
      document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
      const tabEl = $(`tab-${tab}`);
      if (tabEl) tabEl.style.display = 'flex';

      if (tab === 'jobs') {
        if (tabEl) tabEl.style.display = 'block';
        // Reload if jobs not yet shown
        const listEl = $('jobs-list');
        if (!listEl?.children.length) {
          const prof = await getProfile();
          await loadJobs(token, plan, '', prof.location || '');
        }
      }
      if (tab === 'tracker') await renderTracker(plan);
      if (tab === 'ats') {
        if (isGold) {
          const atsContent = $('ats-content');
          if (atsContent) atsContent.style.display = 'flex';
          const atsLock = $('ats-gold-lock');
          if (atsLock) atsLock.style.display = 'none';
        } else {
          const atsContent = $('ats-content');
          if (atsContent) atsContent.style.display = 'none';
          const atsLock = $('ats-gold-lock');
          if (atsLock) atsLock.style.display = 'block';
        }
      }
      if (tab === 'resume') {
        if (tabEl) tabEl.style.display = 'flex';
      }
    });
  });

  // Show initial tab
  const initTab = $('tab-jobs');
  if (initTab) initTab.style.display = 'block';

  // Search
  const searchFn = async () => {
    const query = $('job-search')?.value || '';
    const prof = await getProfile();
    await loadJobs(token, plan, query, prof.location || '');
  };
  $('btn-search')?.addEventListener('click', searchFn);
  $('job-search')?.addEventListener('keydown', e => { if (e.key === 'Enter') searchFn(); });

  // Save profile
  $('btn-save-profile')?.addEventListener('click', async () => {
    const headline = $('resume-headline')?.value || '';
    const location = $('resume-location')?.value || '';
    const prof = await getProfile();
    await saveProfile({ ...prof, headline, location });
    const status = $('resume-status');
    if (status) {
      status.innerHTML = '<div class="success-msg" style="margin:0">✓ Profile saved!</div>';
      setTimeout(() => { status.innerHTML = ''; }, 3000);
    }
  });

  // Resume file upload — store text for ATS/tailor
  $('resume-file')?.addEventListener('change', async e => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const label = $('resume-label');
    if (label) label.textContent = `✓ ${file.name}`;
    const reader = new FileReader();
    reader.onload = async ev => {
      const text = String(ev.target?.result || '');
      const prof = await getProfile();
      await saveProfile({ ...prof, resume: text, resumeFile: file.name });
      const status = $('resume-status');
      if (status) {
        status.innerHTML = '<div class="success-msg" style="margin:0">✓ Resume saved!</div>';
        setTimeout(() => { status.innerHTML = ''; }, 3000);
      }
    };
    reader.readAsText(file);
  });

  // ATS Score button (Gold only)
  $('btn-ats-score')?.addEventListener('click', async () => {
    if (!isGold) return;
    const jd = $('ats-jd')?.value?.trim() || '';
    if (!jd) return;
    const btn = $('btn-ats-score');
    const origText = btn.textContent;
    btn.textContent = 'Checking…'; btn.disabled = true;
    const resultEl = $('ats-result');
    try {
      const prof = await getProfile();
      const data = await getATSScore(token, prof.resume || '', jd);
      const score = data.score || 0;
      const cls = score >= 75 ? 'good' : score >= 55 ? 'mid' : 'low';
      if (resultEl) {
        resultEl.style.display = 'block';
        resultEl.innerHTML = `
          <div class="result-panel">
            <div class="label">ATS Match Score</div>
            <div class="score-ring ${cls}">${score}%</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:6px;line-height:1.5">${(data.reasons || []).join(' · ')}</div>
            ${(data.missing || []).length ? `<div style="font-size:11px;color:#f87171;margin-top:4px">Missing: ${data.missing.join(', ')}</div>` : ''}
          </div>`;
      }
    } catch {
      if (resultEl) {
        resultEl.style.display = 'block';
        resultEl.innerHTML = '<div class="error-msg" style="margin:0">Could not get ATS score. Try again.</div>';
      }
    } finally {
      btn.textContent = origText; btn.disabled = false;
    }
  });

  // Logout
  $('main-logout-btn')?.addEventListener('click', async () => {
    await clearSession();
    showScreen('auth');
  });

  // Initial job load
  await loadJobs(token, plan, '', profile.location || '');
}

// ── Auth handler ───────────────────────────────────────────────────────────────

$('btn-signin')?.addEventListener('click', async () => {
  const email = ($('auth-email')?.value || '').trim();
  const password = $('auth-password')?.value || '';
  hideError('auth-error');

  if (!email || !password) {
    showError('auth-error', 'Please enter your email and password.');
    return;
  }

  const loadingEl = $('auth-loading');
  const btn = $('btn-signin');
  if (loadingEl) loadingEl.style.display = 'block';
  if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; btn.style.opacity = '0.7'; }

  try {
    const { token, userId, plan } = await signInViaAPI(email, password);
    await saveSession(token, userId, plan);

    if (plan === 'free') {
      showScreen('free');
      setupFreeScreen();
    } else {
      showScreen('jobs');
      await setupJobsScreen(token, plan);
    }
  } catch (err) {
    showError('auth-error', err.message || 'Sign in failed. Check your credentials.');
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; btn.style.opacity = '1'; }
  } finally {
    if (loadingEl) loadingEl.style.display = 'none';
  }
});

// Allow Enter key to submit
['auth-email', 'auth-password'].forEach(id => {
  $(id)?.addEventListener('keydown', e => {
    if (e.key === 'Enter') $('btn-signin')?.click();
  });
});

// ── Boot ───────────────────────────────────────────────────────────────────────

async function boot() {
  const session = await getSession();
  if (!session) {
    showScreen('auth');
    return;
  }

  try {
    // Always re-verify plan from server — never trust local storage for plan
    const plan = await verifyPlanFromServer(session.token);
    await saveSession(session.token, session.userId, plan);

    if (plan === 'free') {
      showScreen('free');
      setupFreeScreen();
    } else {
      showScreen('jobs');
      await setupJobsScreen(session.token, plan);
    }
  } catch {
    // Token invalid or network error — force re-auth
    await clearSession();
    showScreen('auth');
  }
}

document.addEventListener('DOMContentLoaded', boot);
