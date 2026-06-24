/**
 * Reshire AI Agent — Background Service Worker (MV3)
 * Handles session validation and badge updates.
 */

'use strict';

const API_BASE = 'https://reshire.in';

// ── Session validation on startup ──────────────────────────────────────────────

async function validateSession() {
  return new Promise((resolve) => {
    chrome.storage.session.get(['reshire_token', 'reshire_plan'], async (res) => {
      if (!res.reshire_token) {
        chrome.action.setBadgeText({ text: '' });
        return resolve(null);
      }

      try {
        const resp = await fetch(`${API_BASE}/api/credits`, {
          headers: { Authorization: `Bearer ${res.reshire_token}` },
        });

        if (!resp.ok) {
          // Token invalid — clear session
          chrome.storage.session.remove(['reshire_token', 'reshire_user', 'reshire_plan']);
          chrome.action.setBadgeText({ text: '' });
          return resolve(null);
        }

        const data = await resp.json();
        const plan = data.plan === 'premium' ? 'gold' : (data.plan || 'free');

        // Update stored plan
        chrome.storage.session.set({ reshire_plan: plan });

        // Set badge
        if (plan === 'gold') {
          chrome.action.setBadgeText({ text: 'GOLD' });
          chrome.action.setBadgeBackgroundColor({ color: '#d97706' });
        } else if (plan === 'pro') {
          chrome.action.setBadgeText({ text: 'PRO' });
          chrome.action.setBadgeBackgroundColor({ color: '#5b52e8' });
        } else {
          chrome.action.setBadgeText({ text: '' });
        }

        resolve({ token: res.reshire_token, plan });
      } catch {
        chrome.action.setBadgeText({ text: '' });
        resolve(null);
      }
    });
  });
}

// ── Periodic session refresh every 30 minutes ──────────────────────────────────

chrome.alarms.create('session-refresh', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'session-refresh') {
    validateSession().catch(() => {});
  }
});

// ── On install / startup ───────────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener(() => {
  validateSession().catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  validateSession().catch(() => {});
});

// ── Message handler (from popup/content) ──────────────────────────────────────

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_SESSION') {
    chrome.storage.session.get(['reshire_token', 'reshire_plan'], (res) => {
      sendResponse({ token: res.reshire_token || null, plan: res.reshire_plan || 'free' });
    });
    return true; // async
  }

  if (msg.type === 'VALIDATE_SESSION') {
    validateSession().then(sendResponse).catch(() => sendResponse(null));
    return true;
  }

  if (msg.type === 'CLEAR_SESSION') {
    chrome.storage.session.remove(['reshire_token', 'reshire_user', 'reshire_plan'], () => {
      chrome.action.setBadgeText({ text: '' });
      sendResponse({ ok: true });
    });
    return true;
  }
});
