// Orin Manifest V3 Service Worker — Tab Groups, Distraction Blocking & Focus Alarms
const DEFAULT_BLOCKLIST = [
  'youtube.com',
  'instagram.com',
  'pinterest.com',
  'x.com',
  'twitter.com',
  'reddit.com',
  'netflix.com',
];

function sanitizeDomain(input) {
  const clean = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(clean) ? clean : '';
}

function clampMinutes(raw) {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? Math.max(5, Math.min(180, Math.round(parsed))) : 25;
}

async function setBlockingRules(domains, active) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((r) => r.id);
  const safeDomains = Array.from(new Set((domains || []).map(sanitizeDomain).filter(Boolean)));
  const addRules = active
    ? safeDomains.map((domain, idx) => ({
        id: idx + 1,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: { extensionPath: '/blocked.html' },
        },
        condition: {
          urlFilter: `||${domain}^`,
          resourceTypes: ['main_frame'],
        },
      }))
    : [];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === 'START_FOCUS') {
    const task = String(msg.task || '').trim() || 'Orin Focus';
    const minutes = clampMinutes(msg.minutes);
    const urls = Array.isArray(msg.urls) ? msg.urls : [];
    const blocklist = Array.isArray(msg.blocklist) ? msg.blocklist : DEFAULT_BLOCKLIST;
    const endAt = Date.now() + minutes * 60 * 1000;

    (async () => {
      try {
        await setBlockingRules(blocklist, true);
        await chrome.alarms.create('orin-focus-end', { when: endAt });

        const tabIds = [];
        for (const u of urls.filter((x) => /^https?:\/\//i.test(String(x)))) {
          try {
            const t = await chrome.tabs.create({ url: u, active: false });
            if (t?.id) tabIds.push(t.id);
          } catch (tabErr) {
            console.warn('Orin: failed to open tab', u, tabErr);
          }
        }
        if (tabIds.length && chrome.tabGroups) {
          try {
            const groupId = await chrome.tabs.group({ tabIds });
            await chrome.tabGroups.update(groupId, {
              title: task.slice(0, 18),
              color: 'orange',
            });
          } catch (groupErr) {
            console.warn('Orin: failed to group tabs', groupErr);
          }
        }

        await chrome.storage.local.set({
          activeSession: { task, minutes, endAt, active: true },
          blocklist: blocklist.map(sanitizeDomain).filter(Boolean),
        });
        sendResponse({ ok: true, endAt, opened: tabIds.length });
      } catch (err) {
        console.error('Orin START_FOCUS error:', err);
        sendResponse({ ok: false, error: err?.message || 'Failed to start focus session' });
      }
    })();
    return true;
  }

  if (msg?.type === 'STOP_FOCUS') {
    (async () => {
      try {
        await setBlockingRules([], false);
        await chrome.alarms.clear('orin-focus-end');
        const { stats = { minutes: 0, sessions: 0 } } = await chrome.storage.local.get('stats');
        await chrome.storage.local.set({ activeSession: null, stats });
        sendResponse({ ok: true });
      } catch (err) {
        console.error('Orin STOP_FOCUS error:', err);
        sendResponse({ ok: false, error: err?.message || 'Failed to stop focus session' });
      }
    })();
    return true;
  }

  if (msg?.type === 'GET_STATE') {
    chrome.storage.local.get(
      { activeSession: null, blocklist: DEFAULT_BLOCKLIST, stats: { minutes: 0, sessions: 0 } },
      (data) => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        sendResponse({ ok: true, data });
      }
    );
    return true;
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'orin-focus-end') return;
  try {
    const { activeSession, stats = { minutes: 0, sessions: 0 } } = await chrome.storage.local.get([
      'activeSession',
      'stats',
    ]);
    await setBlockingRules([], false);
    const mins = clampMinutes(activeSession?.minutes);
    await chrome.storage.local.set({
      activeSession: null,
      stats: { minutes: stats.minutes + mins, sessions: stats.sessions + 1 },
    });
    chrome.notifications.create('orin-done', {
      type: 'basic',
      iconUrl: 'orin-icon.png',
      title: 'Orin · Focus session complete!',
      message: `Nice work on "${activeSession?.task || 'your task'}" (${mins} min). Take a quick break.`,
      priority: 1,
    });
  } catch (err) {
    console.error('Orin onAlarm error:', err);
  }
});
