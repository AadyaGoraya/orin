function truncateLabel(text, max = 28) {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > max * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[&,:\-–—]+$/, '').trim()}…`;
}

export function planWorkspaceFromTask(rawTask) {
  const text = String(rawTask || '').trim() || 'Deep focus session';
  const low = text.toLowerCase();

  // Extract minutes from prompt like "for 45 mins" or "60m"
  const mMatch = low.match(/\b(\d{1,3})\s*(min|mins|minute|minutes|m)\b/);
  const minutes = mMatch ? Math.max(5, Math.min(180, Number(mMatch[1]))) : 25;

  const tabs = [];
  let category = 'General Focus';

  if (/\b(node|node\.js|express|rest|api|backend|mongo|mongodb|sql|postgres|server|fastify|django|flask)\b/.test(low)) {
    category = 'Backend & APIs';
    tabs.push(
      { title: 'Express Docs', url: 'https://expressjs.com/', kind: 'Docs' },
      { title: 'Node.js Docs', url: 'https://nodejs.org/docs/latest/api/', kind: 'Reference' },
      { title: 'MongoDB Manual', url: 'https://www.mongodb.com/docs/', kind: 'Database' }
    );
  } else if (/\b(dsa|graph|graphs|tree|trees|leetcode|algo|algorithm|algorithms|cp|dynamic programming|dp)\b/.test(low)) {
    category = 'DSA & Practice';
    tabs.push(
      { title: 'LeetCode Problems', url: 'https://leetcode.com/problemset/', kind: 'Practice' },
      { title: 'CP-Algorithms', url: 'https://cp-algorithms.com/', kind: 'Notes' },
      { title: 'Visualgo', url: 'https://visualgo.net/', kind: 'Visualizer' }
    );
  } else if (/\b(react|next\.js|nextjs|frontend|ui|ux|css|tailwind|portfolio|html|vite|javascript|typescript)\b/.test(low)) {
    category = 'Frontend & UI';
    if (/\bportfolio\b/.test(low)) {
      tabs.push(
        { title: 'Web.dev Measure', url: 'https://web.dev/explore/learn-core-web-vitals', kind: 'Audit' },
        { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', kind: 'Reference' },
        { title: 'GitHub', url: 'https://github.com/', kind: 'Code' }
      );
    } else {
      tabs.push(
        { title: 'React Docs', url: 'https://react.dev/reference/react', kind: 'Docs' },
        { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', kind: 'Reference' },
        { title: 'GitHub', url: 'https://github.com/', kind: 'Code' }
      );
    }
  } else if (/\b(essay|history|write|writing|draft|blog|report|english|literature|notes|reading)\b/.test(low)) {
    category = 'Writing & Study';
    tabs.push(
      { title: 'Google Scholar', url: 'https://scholar.google.com/', kind: 'Sources' },
      { title: 'Notion', url: 'https://www.notion.so/', kind: 'Draft' },
      { title: 'Purdue OWL', url: 'https://owl.purdue.edu/', kind: 'Guide' }
    );
  } else if (/\b(llm|ai|ml|eval|research|paper|papers|pytorch|tensorflow|data science|python)\b/.test(low)) {
    category = 'AI & Research';
    tabs.push(
      { title: 'arXiv CS', url: 'https://arxiv.org/list/cs.CL/recent', kind: 'Papers' },
      { title: 'Python Docs', url: 'https://docs.python.org/3/', kind: 'Docs' },
      { title: 'Google Scholar', url: 'https://scholar.google.com/', kind: 'Search' }
    );
  } else {
    tabs.push(
      { title: 'Google Docs', url: 'https://docs.google.com/', kind: 'Workspace' },
      { title: 'Notion', url: 'https://www.notion.so/', kind: 'Notes' },
      { title: 'GitHub', url: 'https://github.com/', kind: 'Code' }
    );
  }

  const cleanedTask = text.replace(/\bfor\s+\d+\s*(min|mins|minute|minutes|m)\b/i, '').trim() || 'Orin Focus';

  return {
    task: text,
    groupName: truncateLabel(cleanedTask, 28),
    category,
    minutes,
    tabs,
  };
}

export function isValidDomain(input) {
  const clean = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
  if (!clean || /\s/.test(clean)) return false;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(clean);
}

export function normalizeDomain(input) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '');
}

export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
