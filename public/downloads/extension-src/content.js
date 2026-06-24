/**
 * Reshire AI Agent — Content Script
 * Injects "Apply via Reshire" and "Check ATS Score" buttons on LinkedIn & Naukri job pages.
 * Gold users only get the full feature set.
 * Uses strict DOMPurify-style escaping for any injected content.
 */

'use strict';

const API_BASE = 'https://reshire.in';

// ── Security: safe text injection ─────────────────────────────────────────────

function safeText(str) {
  const div = document.createElement('div');
  div.textContent = String(str || '');
  return div.innerHTML;
}

// ── Wait for element ───────────────────────────────────────────────────────────

function waitForElement(selector, timeout = 8000) {
  return new Promise((resolve, reject) => {
    const el = document.querySelector(selector);
    if (el) return resolve(el);

    const observer = new MutationObserver(() => {
      const found = document.querySelector(selector);
      if (found) { observer.disconnect(); resolve(found); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { observer.disconnect(); reject(new Error('Timeout')); }, timeout);
  });
}

// ── Get session from background ────────────────────────────────────────────────

async function getSession() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'GET_SESSION' }, (res) => {
      resolve(res || { token: null, plan: 'free' });
    });
  });
}

// ── Detect current page type ───────────────────────────────────────────────────

function detectPage() {
  const host = location.hostname;
  const path = location.pathname;
  if (host.includes('linkedin.com') && path.includes('/jobs/view/')) return 'linkedin-job';
  if (host.includes('linkedin.com') && path.includes('/jobs/')) return 'linkedin-list';
  if (host.includes('naukri.com') && path.includes('-jobs-')) return 'naukri-job';
  return null;
}

// ── Create Reshire action bar ──────────────────────────────────────────────────

function createActionBar(plan, jobTitle, applyUrl) {
  const isGold = plan === 'gold';
  const isPro  = plan === 'pro';

  // Don't inject for free users
  if (!isGold && !isPro) return null;

  const bar = document.createElement('div');
  bar.id = 'reshire-agent-bar';
  bar.setAttribute('data-reshire', '1');

  bar.style.cssText = `
    all: initial;
    display: flex !important;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    background: linear-gradient(135deg, #1e1b4b, #312e81);
    border-radius: 12px;
    margin: 12px 0;
    font-family: 'DM Sans', -apple-system, sans-serif;
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    border: 1px solid rgba(255,255,255,0.1);
    box-sizing: border-box;
    flex-wrap: wrap;
  `;

  const logo = document.createElement('span');
  logo.textContent = '⚡';
  logo.style.cssText = 'font-size:16px';

  const label = document.createElement('span');
  label.textContent = 'Reshire AI Agent';
  label.style.cssText = 'font-weight:700;font-size:13px;color:white;font-family:inherit';

  const planBadge = document.createElement('span');
  planBadge.textContent = isGold ? '👑 Gold' : '⚡ Pro';
  planBadge.style.cssText = `
    font-size:9px;font-weight:800;padding:2px 8px;border-radius:99px;
    background:${isGold ? 'rgba(245,158,11,0.2)' : 'rgba(91,82,232,0.2)'};
    color:${isGold ? '#f59e0b' : '#818cf8'};
    border:1px solid ${isGold ? 'rgba(245,158,11,0.35)' : 'rgba(91,82,232,0.35)'};
    font-family:inherit;
  `;

  bar.appendChild(logo);
  bar.appendChild(label);
  bar.appendChild(planBadge);

  const spacer = document.createElement('div');
  spacer.style.cssText = 'flex:1;min-width:8px';
  bar.appendChild(spacer);

  // Apply button (Pro + Gold)
  if (applyUrl) {
    const applyBtn = document.createElement('button');
    applyBtn.textContent = 'Apply via Reshire ↗';
    applyBtn.style.cssText = `
      padding:7px 14px;border-radius:9px;
      background:rgba(22,163,74,0.2);color:#4ade80;
      border:1px solid rgba(22,163,74,0.35);
      font-size:12px;font-weight:700;cursor:pointer;
      font-family:inherit;transition:opacity 0.2s;
    `;
    applyBtn.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'GET_SESSION' }, (session) => {
        // Track application
        chrome.storage.local.get(['reshire_applications'], (res) => {
          const apps = JSON.parse(res.reshire_applications || '[]');
          if (!apps.find(a => a.url === applyUrl)) {
            apps.unshift({ id: Date.now().toString(), title: safeText(jobTitle), company: '—', stage: 'applied', appliedAt: Date.now(), url: applyUrl });
            chrome.storage.local.set({ reshire_applications: JSON.stringify(apps) });
          }
        });
        window.open(applyUrl, '_blank', 'noopener,noreferrer');
      });
    });
    bar.appendChild(applyBtn);
  }

  // ATS score button (Gold only)
  if (isGold) {
    const atsBtn = document.createElement('button');
    atsBtn.textContent = '🎯 ATS Score';
    atsBtn.style.cssText = `
      padding:7px 14px;border-radius:9px;
      background:rgba(91,82,232,0.2);color:#818cf8;
      border:1px solid rgba(91,82,232,0.35);
      font-size:12px;font-weight:700;cursor:pointer;
      font-family:inherit;transition:opacity 0.2s;
    `;
    atsBtn.addEventListener('click', async () => {
      atsBtn.textContent = 'Checking…';
      atsBtn.disabled = true;
      try {
        const session = await getSession();
        if (!session.token) { atsBtn.textContent = '🎯 Sign In Required'; return; }

        // Get job description from page
        const jdEl = document.querySelector('.job-description__container, .description__text, [data-testid="job-description"]');
        const jd = jdEl ? jdEl.innerText : '';

        // Get stored resume
        chrome.storage.sync.get(['reshire_profile'], async (res) => {
          const profile = res.reshire_profile ? JSON.parse(res.reshire_profile) : {};
          const resp = await fetch(`${API_BASE}/api/ats`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
            body: JSON.stringify({ resume: profile.resume || '', jobDescription: jd }),
          });
          const data = await resp.json();
          const score = data.score || 0;
          atsBtn.textContent = `🎯 ATS: ${score}%`;
          atsBtn.style.background = score >= 75 ? 'rgba(22,163,74,0.25)' : score >= 55 ? 'rgba(91,82,232,0.25)' : 'rgba(239,68,68,0.2)';
          atsBtn.style.color = score >= 75 ? '#4ade80' : score >= 55 ? '#818cf8' : '#f87171';
          atsBtn.disabled = false;
        });
      } catch {
        atsBtn.textContent = '🎯 Error';
        atsBtn.disabled = false;
      }
    });
    bar.appendChild(atsBtn);
  } else {
    // Show lock for pro users
    const lockBtn = document.createElement('span');
    lockBtn.textContent = '👑 ATS Score · Gold only';
    lockBtn.style.cssText = 'font-size:11px;color:rgba(255,255,255,0.3);font-family:inherit;cursor:default';
    bar.appendChild(lockBtn);
  }

  return bar;
}

// ── LinkedIn injection ─────────────────────────────────────────────────────────

async function injectLinkedIn(plan) {
  try {
    const container = await waitForElement('.jobs-details__main-content, .job-details-jobs-unified-top-card__container');
    if (document.getElementById('reshire-agent-bar')) return; // already injected

    const titleEl = document.querySelector('.jobs-unified-top-card__job-title, .t-24');
    const applyBtn = document.querySelector('.jobs-apply-button, [data-control-name="jobdetails_topcard_inapply"]');
    const jobTitle = titleEl ? titleEl.innerText.trim() : 'This Job';
    const applyUrl = applyBtn ? location.href : null;

    const bar = createActionBar(plan, jobTitle, applyUrl);
    if (bar) container.insertBefore(bar, container.firstChild);
  } catch {}
}

// ── Naukri injection ───────────────────────────────────────────────────────────

async function injectNaukri(plan) {
  try {
    const container = await waitForElement('.styles_jd-header__main___MIWbs, .jd-header, [class*="jd-header"]');
    if (document.getElementById('reshire-agent-bar')) return;

    const titleEl = document.querySelector('h1');
    const applyBtn = document.querySelector('[id*="apply"], .apply-button');
    const jobTitle = titleEl ? titleEl.innerText.trim() : 'This Job';
    const applyUrl = applyBtn ? location.href : null;

    const bar = createActionBar(plan, jobTitle, applyUrl);
    if (bar) container.insertBefore(bar, container.firstChild);
  } catch {}
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main() {
  const session = await getSession();
  if (!session.token || session.plan === 'free') return; // Don't inject for free users

  const plan = session.plan;
  const pageType = detectPage();

  if (pageType === 'linkedin-job') await injectLinkedIn(plan);
  if (pageType === 'naukri-job') await injectNaukri(plan);

  // Re-inject on SPA navigation (LinkedIn is a SPA)
  let lastUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      const newPageType = detectPage();
      if (newPageType === 'linkedin-job') setTimeout(() => injectLinkedIn(plan), 1500);
      if (newPageType === 'naukri-job') setTimeout(() => injectNaukri(plan), 1500);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

main().catch(() => {});
