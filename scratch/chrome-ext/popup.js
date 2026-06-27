// Reshire AI Job Agent - Popup Logic
'use strict';

const API = 'https://reshire.in';

// ─── DOM refs ────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const screens = { loading: $('loading-screen'), login: $('login-screen'), main: $('main-screen') };

let currentPlan = 'free';
let currentUser = null;
let currentToken = '';

// ─── Utilities ───────────────────────────────────────────────────────────────
function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle('hidden', k !== name);
  });
}

function setPlanUI(plan) {
  currentPlan = plan;
  const pill = $('plan-pill');
  if (!pill) return;
  const labels = { gold: '★ Gold', premium: '★ Gold', pro: '⚡ Pro', free: 'Free' };
  pill.textContent = labels[plan] || 'Free';
  pill.className = 'plan-pill ' + (plan === 'premium' ? 'gold' : plan);

  // Enable/disable tailor button
  const tailorBtn = $('tailor-btn');
  const tailorNotice = $('tailor-notice');
  const tailorLock = $('tailor-lock');
  if (tailorBtn) {
    const canTailor = (plan === 'pro' || plan === 'gold' || plan === 'premium');
    tailorBtn.disabled = !canTailor;
    tailorNotice.style.display = canTailor ? 'none' : 'block';
    if (tailorLock) tailorLock.textContent = canTailor ? '' : '🔒 Pro plan required to tailor resume';
  }
}

function showTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  document.querySelectorAll('.tab-content').forEach(c => {
    c.classList.toggle('active', c.id === `tab-${name}`);
    c.classList.toggle('hidden', c.id !== `tab-${name}`);
  });
}

function detectCurrentSite(url) {
  if (!url) return '—';
  if (url.includes('linkedin.com/jobs')) return 'LinkedIn Jobs';
  if (url.includes('naukri.com')) return 'Naukri';
  if (url.includes('reshire.in')) return 'Reshire';
  return new URL(url).hostname;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
async function checkAuth() {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'GET_AUTH' }, (data) => {
      resolve(data || {});
    });
  });
}

async function signIn(email, password) {
  const res = await fetch(`${API}/api/auth/extension-signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return res.json();
}

// ─── Job Match ────────────────────────────────────────────────────────────────
async function matchJob(jobDescription, resume) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'MATCH_JOB', jobDescription, resume }, resolve);
  });
}

async function tailorResume(jobDescription, resume) {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'TAILOR_RESUME', jobDescription, resume }, resolve);
  });
}

// ─── Tracker ──────────────────────────────────────────────────────────────────
function getApplications() {
  return new Promise(resolve => {
    chrome.storage.local.get(['reshire_applications'], d => resolve(d.reshire_applications || []));
  });
}

function saveApplications(apps) {
  return new Promise(resolve => chrome.storage.local.set({ reshire_applications: apps }, resolve));
}

function renderTracker(apps) {
  const list = $('tracker-list');
  if (!apps.length) {
    list.innerHTML = '<p class="muted-text">No applications tracked yet. Apply to jobs and they\'ll appear here.</p>';
    return;
  }
  const stageClass = { applied: 'stage-applied', interview: 'stage-interview', offer: 'stage-offer', rejected: 'stage-rejected' };
  list.innerHTML = apps.map(a => `
    <div class="tracker-item">
      <span class="tracker-stage ${stageClass[a.stage] || 'stage-applied'}">${a.stage}</span>
      <div class="tracker-job">
        <div class="tracker-title">${a.title || 'Untitled Role'}</div>
        <div class="tracker-company">${a.company || ''}</div>
      </div>
    </div>
  `).join('');
}

// ─── Detect job on current page ───────────────────────────────────────────────
async function detectJobOnPage() {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const tab = tabs[0];
      if (!tab) { resolve(null); return; }
      try {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            // LinkedIn
            const liTitle = document.querySelector('.job-details-jobs-unified-top-card__job-title h1')?.textContent?.trim()
              || document.querySelector('h1.t-24.t-bold.inline')?.textContent?.trim()
              || document.querySelector('[data-test-id="job-details-name"]')?.textContent?.trim();
            const liCompany = document.querySelector('.job-details-jobs-unified-top-card__company-name a')?.textContent?.trim()
              || document.querySelector('.job-details-jobs-unified-top-card__primary-description-container a')?.textContent?.trim();
            const liDesc = document.querySelector('#job-details')?.innerText?.trim()
              || document.querySelector('.jobs-description')?.innerText?.trim();
            if (liTitle) return { title: liTitle, company: liCompany || '', description: liDesc || '', source: 'linkedin' };

            // Naukri
            const nTitle = document.querySelector('.styles_jd-header-title__rZwM1')?.textContent?.trim()
              || document.querySelector('h1.naukri-title')?.textContent?.trim()
              || document.querySelector('.jd-header-title')?.textContent?.trim();
            const nCompany = document.querySelector('.styles_jd-header-comp-name__MvqAI a')?.textContent?.trim()
              || document.querySelector('.jd-header-comp-name a')?.textContent?.trim();
            const nDesc = document.querySelector('.styles_JDC__dang-inner-html__h0K4t')?.innerText?.trim()
              || document.querySelector('.job-desc')?.innerText?.trim();
            if (nTitle) return { title: nTitle, company: nCompany || '', description: nDesc || '', source: 'naukri' };

            return null;
          }
        });
        resolve(results?.[0]?.result || null);
      } catch {
        resolve(null);
      }
    });
  });
}

// ─── Main init ────────────────────────────────────────────────────────────────
async function init() {
  showScreen('loading');

  // Check auth state
  const auth = await checkAuth();

  if (auth.token) {
    currentToken = auth.token;
    currentUser = auth.user;
    setPlanUI(auth.plan || 'free');
    showScreen('main');
    
    // Detect current site
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const url = tabs[0]?.url || '';
      $('current-site').textContent = detectCurrentSite(url);
    });

    // Load tracker
    getApplications().then(renderTracker);
  } else {
    showScreen('login');
  }
}

// ─── Event Listeners ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Login form
  const loginForm = $('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('email').value.trim();
      const password = $('password').value;
      const btn = $('login-btn');
      const btnText = $('login-btn-text');
      const spinner = $('login-spinner');
      const errorEl = $('login-error');

      btn.disabled = true;
      btnText.textContent = 'Signing in…';
      spinner.classList.remove('hidden');
      errorEl.classList.add('hidden');

      try {
        const data = await signIn(email, password);
        if (data.error) throw new Error(data.error);

        // Store auth
        await new Promise(resolve => {
          chrome.runtime.sendMessage({ type: 'SET_AUTH', token: data.access_token, plan: data.plan, user: email }, resolve);
        });

        currentToken = data.access_token;
        currentUser = email;
        setPlanUI(data.plan || 'free');
        showScreen('main');

        // Detect current site
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          const url = tabs[0]?.url || '';
          $('current-site').textContent = detectCurrentSite(url);
        });

        getApplications().then(renderTracker);
      } catch (err) {
        errorEl.textContent = err.message || 'Sign in failed. Check your credentials.';
        errorEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btnText.textContent = 'Sign In';
        spinner.classList.add('hidden');
      }
    });
  }

  // Sign out
  const signoutBtn = $('signout-btn');
  if (signoutBtn) {
    signoutBtn.addEventListener('click', async () => {
      await new Promise(resolve => chrome.runtime.sendMessage({ type: 'CLEAR_AUTH' }, resolve));
      showScreen('login');
    });
  }

  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => showTab(tab.dataset.tab));
  });

  // Match button
  const matchBtn = $('match-btn');
  if (matchBtn) {
    matchBtn.addEventListener('click', async () => {
      const jobDesc = $('job-desc').value.trim();
      const resumeText = $('resume-text').value.trim();
      if (!jobDesc || !resumeText) {
        alert('Please paste both a job description and your resume.');
        return;
      }

      const btnText = $('match-btn-text');
      const spinner = $('match-spinner');
      const resultEl = $('match-result');

      matchBtn.disabled = true;
      btnText.textContent = 'Scoring…';
      spinner.classList.remove('hidden');
      resultEl.classList.add('hidden');

      try {
        const result = await matchJob(jobDesc, resumeText);
        if (result.error) throw new Error(result.error);

        const score = result.score || result.matchScore || 0;
        const scoreClass = score >= 75 ? 'good' : score >= 50 ? 'mid' : 'low';
        const scoreLabel = score >= 75 ? '✅ Strong Match' : score >= 50 ? '⚡ Decent Match' : '⚠️ Weak Match';
        const gaps = result.gaps || result.missingSkills || [];
        const strengths = result.strengths || result.matchingSkills || [];

        resultEl.innerHTML = `
          <div class="score-big ${scoreClass}">${score}%</div>
          <div class="score-label">${scoreLabel}</div>
          ${strengths.length ? `<div class="strengths-title">Strengths</div>${strengths.slice(0, 3).map(s => `<div class="strength-item">✓ ${s}</div>`).join('')}` : ''}
          ${gaps.length ? `<div class="gaps-title" style="margin-top:8px">Gaps to Address</div>${gaps.slice(0, 4).map(g => `<div class="gap-item">• ${g}</div>`).join('')}` : ''}
        `;
        resultEl.classList.remove('hidden');
      } catch (err) {
        resultEl.innerHTML = `<div style="color:#dc2626;font-size:12px">Error: ${err.message}</div>`;
        resultEl.classList.remove('hidden');
      } finally {
        matchBtn.disabled = false;
        btnText.textContent = '⚡ Score Match';
        spinner.classList.add('hidden');
      }
    });
  }

  // Save resume to storage when typed
  const resumeTA = $('resume-text');
  if (resumeTA) {
    chrome.storage.local.get(['reshire_resume'], d => { if (d.reshire_resume) resumeTA.value = d.reshire_resume; });
    resumeTA.addEventListener('input', () => {
      chrome.storage.local.set({ reshire_resume: resumeTA.value });
    });
  }

  // Detect job button
  const detectBtn = $('detect-job-btn');
  if (detectBtn) {
    detectBtn.addEventListener('click', async () => {
      detectBtn.textContent = 'Detecting…';
      detectBtn.disabled = true;
      try {
        const job = await detectJobOnPage();
        const infoEl = $('page-job-info');
        if (job) {
          infoEl.innerHTML = `
            <div class="job-title">${job.title}</div>
            <div class="job-company">${job.company}</div>
          `;
          // Store detected job for tailor
          chrome.storage.local.set({ reshire_detected_job: job });

          // Pre-fill job description in match tab
          const jobDescTA = $('job-desc');
          if (jobDescTA && job.description) jobDescTA.value = job.description.slice(0, 2000);
        } else {
          infoEl.innerHTML = '<p class="muted-text">No job detected. Navigate to a LinkedIn or Naukri job page.</p>';
        }
      } finally {
        detectBtn.textContent = '🔍 Detect Job on This Page';
        detectBtn.disabled = false;
      }
    });
  }

  // Tailor Resume button
  const tailorBtn = $('tailor-btn');
  if (tailorBtn) {
    tailorBtn.addEventListener('click', async () => {
      tailorBtn.disabled = true;
      tailorBtn.textContent = 'Tailoring…';
      const resultEl = $('tailor-result');
      resultEl.classList.add('hidden');

      try {
        const auth = await checkAuth();
        chrome.storage.local.get(['reshire_resume', 'reshire_detected_job'], async (d) => {
          const resume = d.reshire_resume || '';
          const job = d.reshire_detected_job;
          if (!resume) { alert('Please add your resume text in the Match tab first.'); return; }
          if (!job?.description) { alert('Please detect a job first.'); return; }

          const result = await tailorResume(job.description, resume);
          if (result.error) throw new Error(result.error);

          const tailoredText = result.tailoredResume || result.resume || JSON.stringify(result);
          resultEl.textContent = tailoredText;
          resultEl.classList.remove('hidden');
        });
      } catch (err) {
        alert('Error: ' + err.message);
      } finally {
        tailorBtn.disabled = false;
        tailorBtn.textContent = '✨ Tailor Resume with AI';
      }
    });
  }

  // Add Application manually
  const addAppBtn = $('add-app-btn');
  if (addAppBtn) {
    addAppBtn.addEventListener('click', async () => {
      const title = prompt('Job Title:');
      if (!title) return;
      const company = prompt('Company:') || '';
      const apps = await getApplications();
      apps.unshift({ id: Date.now().toString(), title, company, stage: 'applied', date: new Date().toISOString() });
      await saveApplications(apps);
      renderTracker(apps);
    });
  }

  // Init
  init();
});
