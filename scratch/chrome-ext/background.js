// Reshire AI Job Agent - Background Service Worker
// Handles extension lifecycle, messaging, badge updates

const API_BASE = 'https://reshire.in';

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});

// Handle messages from popup / content scripts
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_AUTH') {
    chrome.storage.local.get(['reshire_token', 'reshire_plan', 'reshire_user'], (data) => {
      sendResponse({ token: data.reshire_token, plan: data.reshire_plan, user: data.reshire_user });
    });
    return true; // async
  }

  if (msg.type === 'SET_AUTH') {
    chrome.storage.local.set({
      reshire_token: msg.token,
      reshire_plan: msg.plan,
      reshire_user: msg.user
    }, () => {
      updateBadge(msg.plan);
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type === 'CLEAR_AUTH') {
    chrome.storage.local.remove(['reshire_token', 'reshire_plan', 'reshire_user'], () => {
      chrome.action.setBadgeText({ text: '' });
      sendResponse({ ok: true });
    });
    return true;
  }

  if (msg.type === 'MATCH_JOB') {
    chrome.storage.local.get(['reshire_token'], async (data) => {
      if (!data.reshire_token) {
        sendResponse({ error: 'Not signed in' });
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/agent-match`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${data.reshire_token}`
          },
          body: JSON.stringify({ jobDescription: msg.jobDescription, resume: msg.resume })
        });
        const result = await res.json();
        sendResponse(result);
      } catch (err) {
        sendResponse({ error: err.message });
      }
    });
    return true;
  }

  if (msg.type === 'TAILOR_RESUME') {
    chrome.storage.local.get(['reshire_token'], async (data) => {
      if (!data.reshire_token) {
        sendResponse({ error: 'Not signed in' });
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/agent-tailor`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${data.reshire_token}`
          },
          body: JSON.stringify({ jobDescription: msg.jobDescription, resume: msg.resume })
        });
        const result = await res.json();
        sendResponse(result);
      } catch (err) {
        sendResponse({ error: err.message });
      }
    });
    return true;
  }

  if (msg.type === 'OPEN_SIDEPANEL') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.sidePanel.open({ tabId: tabs[0].id });
        sendResponse({ ok: true });
      }
    });
    return true;
  }
});

// Update badge based on plan
function updateBadge(plan) {
  if (plan === 'gold' || plan === 'premium') {
    chrome.action.setBadgeText({ text: '★' });
    chrome.action.setBadgeBackgroundColor({ color: '#d4a017' });
  } else if (plan === 'pro') {
    chrome.action.setBadgeText({ text: '⚡' });
    chrome.action.setBadgeBackgroundColor({ color: '#5b52e8' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// On install / update
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Open the onboarding page on reshire.in
    chrome.tabs.create({ url: 'https://reshire.in/dashboard/chrome-agent' });
  }
  // Set default badge state
  chrome.storage.local.get(['reshire_plan'], (data) => {
    if (data.reshire_plan) updateBadge(data.reshire_plan);
  });
});
