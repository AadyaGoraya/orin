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

function render(state) {
  currentBlocklist = state.blocklist || [];
  blockListEl.innerHTML = currentBlocklist.map((d) => `<li>${d}</li>`).join('');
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
    const minutes = Number(minsEl.value) || 25;
    chrome.runtime.sendMessage({ type: 'START_FOCUS', task, minutes, blocklist: currentBlocklist }, () => {
      chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => res?.ok && render(res.data));
    });
  } else {
    chrome.runtime.sendMessage({ type: 'STOP_FOCUS' }, () => {
      chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => res?.ok && render(res.data));
    });
  }
});
