// Orin Manifest V3 Service Worker — Tab Groups, Distraction Blocking & Focus Alarms
const DEFAULT_BLOCKLIST = [
  'youtube.com',
  'instagram.com',
  'x.com',
  'twitter.com',
  'reddit.com',
  'netflix.com',
];

async function setBlockingRules(domains, active) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = existing.map((r) => r.id);
  const addRules = active
    ? domains.filter(Boolean).map((domain, idx) => ({
        id: idx + 1,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: { extensionPath: '/blocked.html' },
        },
        condition: {
          urlFilter: `||${domain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '')}^`,
          resourceTypes: ['main_frame'],
        },
      }))
    : [];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === 'START_FOCUS') {
    const { task, minutes = 25, urls = [], blocklist = DEFAULT_BLOCKLIST } = msg;
    const endAt = Date.now() + minutes * 60 * 1000;

    (async () => {
      await setBlockingRules(blocklist, true);
      chrome.alarms.create('orin-focus-end', { when: endAt });

      const tabIds = [];
      for (const u of urls.filter((x) => /^https?:\/\//i.test(x))) {
        const t = await chrome.tabs.create({ url: u, active: false });
        if (t?.id) tabIds.push(t.id);
      }
      if (tabIds.length && chrome.tabGroups) {
        const groupId = await chrome.tabs.group({ tabIds });
        await chrome.tabGroups.update(groupId, {
          title: (task || 'Orin Focus').slice(0, 18),
          color: 'orange',
        });
      }

      await chrome.storage.local.set({
        activeSession: { task, minutes, endAt, active: true },
        blocklist,
      });
      sendResponse({ ok: true, endAt, opened: tabIds.length });
    })();
    return true;
  }

  if (msg?.type === 'STOP_FOCUS') {
    (async () => {
      await setBlockingRules([], false);
      await chrome.alarms.clear('orin-focus-end');
      const { stats = { minutes: 0, sessions: 0 } } = await chrome.storage.local.get('stats');
      await chrome.storage.local.set({ activeSession: null, stats });
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (msg?.type === 'GET_STATE') {
    chrome.storage.local.get(
      { activeSession: null, blocklist: DEFAULT_BLOCKLIST, stats: { minutes: 0, sessions: 0 } },
      (data) => sendResponse({ ok: true, data })
    );
    return true;
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'orin-focus-end') return;
  const { activeSession, stats = { minutes: 0, sessions: 0 } } = await chrome.storage.local.get([
    'activeSession',
    'stats',
  ]);
  await setBlockingRules([], false);
  const mins = activeSession?.minutes || 25;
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
});
