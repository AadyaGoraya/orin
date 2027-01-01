const taskEl = document.getElementById('task');
const minsEl = document.getElementById('mins');
const toggleBtn = document.getElementById('toggleBtn');
const pill = document.getElementById('pill');
const statusEl = document.getElementById('status');
const blockListEl = document.getElementById('blockList');
const statMins = document.getElementById('statMins');
const statSessions = document.getElementById('statSessions');

let active = false;
let currentBlocklist = [];

function pickUrlsForTask(rawTask) {
  const low = String(rawTask || '').toLowerCase();
  if (/\b(node|node\.js|express|rest|api|backend|mongo|mongodb|sql|postgres|server)\b/.test(low)) {
    return ['https://expressjs.com/', 'https://nodejs.org/docs/latest/api/', 'https://www.mongodb.com/docs/'];
  }
  if (/\b(dsa|graph|graphs|tree|trees|leetcode|algo|algorithm|algorithms|cp)\b/.test(low)) {
    return ['https://leetcode.com/problemset/', 'https://cp-algorithms.com/', 'https://visualgo.net/'];
  }
  if (/\b(react|frontend|ui|ux|css|tailwind|portfolio|vite|javascript|typescript)\b/.test(low)) {
    return ['https://react.dev/reference/react', 'https://developer.mozilla.org/', 'https://github.com/'];
  }
  if (/\b(essay|history|write|writing|draft|blog|report|notes|reading)\b/.test(low)) {
    return ['https://scholar.google.com/', 'https://www.notion.so/', 'https://owl.purdue.edu/'];
  }
  return ['https://docs.google.com/', 'https://www.notion.so/', 'https://github.com/'];
}

function render(state) {
  currentBlocklist = state.blocklist || [];
  blockListEl.replaceChildren(
    ...currentBlocklist.map((d) => {
      const li = document.createElement('li');
      li.textContent = d;
      return li;
    })
  );
  statMins.textContent = state.stats?.minutes || 0;
  statSessions.textContent = state.stats?.sessions || 0;
  active = Boolean(state.activeSession?.active);
  pill.textContent = active ? 'Focusing' : 'Idle';
  pill.classList.toggle('is-on', active);
  toggleBtn.textContent = active ? 'End Focus' : 'Start Focus';
  toggleBtn.classList.toggle('is-stop', active);
  if (active && state.activeSession?.task) {
    taskEl.value = state.activeSession.task;
    const rem = Math.max(1, Math.round((state.activeSession.endAt - Date.now()) / 60000));
    statusEl.textContent = `Shield active · ~${rem} min left`;
  } else {
    statusEl.textContent = '';
  }
}

chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => {
  if (res?.ok) render(res.data);
});

toggleBtn.addEventListener('click', () => {
  if (!active) {
    const task = taskEl.value.trim() || 'Deep focus';
    const parsed = Number(minsEl.value);
    const minutes = Number.isFinite(parsed) ? Math.max(5, Math.min(180, parsed)) : 25;
    const urls = pickUrlsForTask(task);
    chrome.runtime.sendMessage({ type: 'START_FOCUS', task, minutes, urls, blocklist: currentBlocklist }, () => {
      chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => res?.ok && render(res.data));
    });
  } else {
    chrome.runtime.sendMessage({ type: 'STOP_FOCUS' }, () => {
      chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => res?.ok && render(res.data));
    });
  }
});
