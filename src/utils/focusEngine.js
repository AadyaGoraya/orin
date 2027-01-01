export function planWorkspaceFromTask(rawTask) {
  const text = String(rawTask || '').trim() || 'Deep focus session';
  const low = text.toLowerCase();

  // Extract minutes from prompt like "for 45 mins" or "60m"
  const mMatch = low.match(/\b(\d{1,3})\s*(min|mins|minute|minutes|m)\b/);
  const minutes = mMatch ? Math.max(5, Math.min(180, Number(mMatch[1]))) : 25;

  const tabs = [];
  if (/(react|next|frontend|ui|css|tailwind|portfolio)/.test(low)) {
    tabs.push(
      { title: 'React Docs', url: 'https://react.dev/reference/react', kind: 'Docs' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', kind: 'Reference' },
      { title: 'GitHub', url: 'https://github.com/', kind: 'Code' }
    );
  } else if (/(node|express|api|backend|mongo|sql|postgres|server)/.test(low)) {
    tabs.push(
      { title: 'Express Docs', url: 'https://expressjs.com/', kind: 'Docs' },
      { title: 'Node.js Docs', url: 'https://nodejs.org/docs/latest/api/', kind: 'Reference' },
      { title: 'MongoDB Manual', url: 'https://www.mongodb.com/docs/', kind: 'Database' }
    );
  } else if (/(dsa|graph|tree|leetcode|algo|cp|java|python)/.test(low)) {
    tabs.push(
      { title: 'LeetCode Problems', url: 'https://leetcode.com/problemset/', kind: 'Practice' },
      { title: 'CP-Algorithms', url: 'https://cp-algorithms.com/', kind: 'Notes' },
      { title: 'Visualgo', url: 'https://visualgo.net/', kind: 'Visualizer' }
    );
  } else if (/(llm|ai|ml|eval|research|paper|study)/.test(low)) {
    tabs.push(
      { title: 'arXiv CS', url: 'https://arxiv.org/list/cs.CL/recent', kind: 'Papers' },
      { title: 'Python Docs', url: 'https://docs.python.org/3/', kind: 'Docs' },
      { title: 'Google Scholar', url: 'https://scholar.google.com/', kind: 'Search' }
    );
  } else {
    tabs.push(
      { title: 'GitHub', url: 'https://github.com/', kind: 'Code' },
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', kind: 'Docs' },
      { title: 'Notion', url: 'https://www.notion.so/', kind: 'Notes' }
    );
  }

  return {
    task: text,
    groupName: text.replace(/\bfor\s+\d+\s*(min|mins|minute|minutes|m)\b/i, '').trim().slice(0, 20) || 'Orin Focus',
    minutes,
    tabs,
  };
}

export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
