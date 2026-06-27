// Reshire AI Agent - Content Script
// Runs on LinkedIn Jobs and Naukri pages
// Adds match score badges to job listings

'use strict';

const RESHIRE_API = 'https://reshire.in';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getStoredResume() {
  return new Promise(resolve => {
    chrome.storage.local.get(['reshire_resume', 'reshire_token'], d => resolve(d));
  });
}

function createScoreBadge(score) {
  const badge = document.createElement('div');
  badge.className = 'reshire-score-badge';
  badge.dataset.reshireScore = score;
  const color = score >= 75 ? '#16a34a' : score >= 50 ? '#5b52e8' : '#dc2626';
  const bg = score >= 75 ? '#dcfce7' : score >= 50 ? '#ede9fe' : '#fee2e2';
  badge.innerHTML = `
    <span style="
      display:inline-flex;align-items:center;gap:4px;
      background:${bg};color:${color};
      border:1px solid ${color}22;
      padding:3px 8px;border-radius:99px;
      font-size:11px;font-weight:700;
      font-family:'DM Sans',sans-serif;
      white-space:nowrap;cursor:default;
    " title="Reshire AI Match Score">
      ⚡ ${score}% match
    </span>
  `;
  return badge;
}

// ─── LinkedIn Jobs ────────────────────────────────────────────────────────────
async function processLinkedInJobCard(card, resume, token) {
  if (card.querySelector('.reshire-score-badge')) return; // already processed

  const title = card.querySelector('.job-card-list__title, .job-card-container__link, .job-card-search__title')?.textContent?.trim() || '';
  const company = card.querySelector('.job-card-container__primary-description, .job-card-container__company-name')?.textContent?.trim() || '';
  if (!title) return;

  // Mark as processing
  card.style.position = 'relative';
  const placeholder = createScoreBadge('…');
  const insertTarget = card.querySelector('.job-card-list__footer-wrapper, .artdeco-entity-lockup__metadata');
  if (insertTarget) insertTarget.prepend(placeholder);
  else card.appendChild(placeholder);

  try {
    const res = await fetch(`${RESHIRE_API}/api/agent-match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ jobDescription: `${title} at ${company}`, resume })
    });
    const data = await res.json();
    const score = data.score || data.matchScore || 0;
    placeholder.replaceWith(createScoreBadge(score));
  } catch {
    placeholder.remove();
  }
}

async function observeLinkedIn() {
  const { reshire_resume: resume, reshire_token: token } = await getStoredResume();
  if (!resume || !token) return;

  const observer = new MutationObserver(() => {
    document.querySelectorAll('.job-card-list__entity-lockup, .job-card-container, .jobs-search-results__list-item').forEach(card => {
      processLinkedInJobCard(card, resume, token);
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Process existing cards
  document.querySelectorAll('.job-card-list__entity-lockup, .job-card-container, .jobs-search-results__list-item').forEach(card => {
    processLinkedInJobCard(card, resume, token);
  });
}

// ─── Naukri ───────────────────────────────────────────────────────────────────
async function processNaukriCard(card, resume, token) {
  if (card.querySelector('.reshire-score-badge')) return;

  const title = card.querySelector('.title, .jobTitle, [data-ga-track]')?.textContent?.trim() || '';
  const company = card.querySelector('.comp-name, .companyName')?.textContent?.trim() || '';
  if (!title) return;

  card.style.position = 'relative';
  const placeholder = createScoreBadge('…');
  const insertTarget = card.querySelector('.tags-container, .job-details-main') || card;
  insertTarget.prepend(placeholder);

  try {
    const res = await fetch(`${RESHIRE_API}/api/agent-match`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ jobDescription: `${title} at ${company}`, resume })
    });
    const data = await res.json();
    const score = data.score || data.matchScore || 0;
    placeholder.replaceWith(createScoreBadge(score));
  } catch {
    placeholder.remove();
  }
}

async function observeNaukri() {
  const { reshire_resume: resume, reshire_token: token } = await getStoredResume();
  if (!resume || !token) return;

  const observer = new MutationObserver(() => {
    document.querySelectorAll('.jobTuple, .srp-jobtuple-wrapper, .job-tuple-list').forEach(card => {
      processNaukriCard(card, resume, token);
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  document.querySelectorAll('.jobTuple, .srp-jobtuple-wrapper, .job-tuple-list').forEach(card => {
    processNaukriCard(card, resume, token);
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────
const host = window.location.hostname;
if (host.includes('linkedin.com')) {
  observeLinkedIn();
} else if (host.includes('naukri.com')) {
  observeNaukri();
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_JOB_DETAILS') {
    // LinkedIn
    const liTitle = document.querySelector('.job-details-jobs-unified-top-card__job-title h1')?.textContent?.trim()
      || document.querySelector('h1.t-24')?.textContent?.trim();
    const liCompany = document.querySelector('.job-details-jobs-unified-top-card__company-name a')?.textContent?.trim();
    const liDesc = document.querySelector('#job-details')?.innerText?.trim() || document.querySelector('.jobs-description')?.innerText?.trim();

    if (liTitle) {
      sendResponse({ title: liTitle, company: liCompany || '', description: liDesc || '', source: 'linkedin' });
      return true;
    }

    // Naukri
    const nTitle = document.querySelector('.styles_jd-header-title__rZwM1, .jd-header-title')?.textContent?.trim();
    const nCompany = document.querySelector('.styles_jd-header-comp-name__MvqAI a, .jd-header-comp-name a')?.textContent?.trim();
    const nDesc = document.querySelector('.styles_JDC__dang-inner-html__h0K4t, .job-desc')?.innerText?.trim();
    if (nTitle) {
      sendResponse({ title: nTitle, company: nCompany || '', description: nDesc || '', source: 'naukri' });
      return true;
    }

    sendResponse(null);
  }
});
