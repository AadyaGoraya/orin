export const CHAPTERS = [
  {
    id: 'overview',
    section: 'Overview',
    index: '01',
    badge: 'Open-Source · Chrome Extension (MV3)',
    title: 'Meet Orin.',
    subtitle:
      'Text Orin a task. It organizes your workspace tabs in Chrome, blocks distractions and tracks your focus.',
  },
  {
    id: 'text-task',
    section: 'How it works',
    index: '02',
    badge: 'Step 1 · Natural Input',
    title: 'Text it a task.',
    subtitle:
      'Type what you want to finish in plain English — like "Study React hooks for 45 mins" or "Ship Express API routes". No complex setup.',
  },
  {
    id: 'workspace',
    section: 'How it works',
    index: '03',
    badge: 'Step 2 · Instant Setup',
    title: 'Workspace ready.',
    subtitle:
      'Orin builds a clean set of grouped Chrome tabs tailored to your task — docs, repos, notes, and references opened in one click.',
  },
  {
    id: 'block',
    section: 'How it works',
    index: '04',
    badge: 'Step 3 · Focus Shield',
    title: 'Blocks distractions.',
    subtitle:
      'Powered by Manifest V3 declarativeNetRequest. While a session runs, distracting sites gently redirect to your calm Focus Shield.',
  },
  {
    id: 'timer',
    section: 'How it works',
    index: '05',
    badge: 'Step 4 · Deep Work Timer',
    title: 'Tracks your focus.',
    subtitle:
      'A built-in session timer counts your real deep-work minutes, runs calm break nudges, and saves every streak locally.',
  },
  {
    id: 'groups',
    section: 'How it works',
    index: '06',
    badge: 'Tab Organization',
    title: 'Smart tab groups.',
    subtitle:
      'Every mission lands inside a tidy amber Orin Chrome tab group — keeping research separate from the rest of your browser.',
  },
  {
    id: 'shield',
    section: 'How it works',
    index: '07',
    badge: 'Gentle Interstitial',
    title: 'Sail back in.',
    subtitle:
      'No harsh guilt trips. Drift onto YouTube or Instagram mid-sprint and Orin gently lights the way back to your active task.',
  },
  {
    id: 'blocklist',
    section: 'How it works',
    index: '08',
    badge: 'Your Rules',
    title: 'Custom blocklists.',
    subtitle:
      'Toggle social feeds, video sites, or add any custom domain in seconds. You stay in complete control of every rule.',
  },
  {
    id: 'breaks',
    section: 'How it works',
    index: '09',
    badge: 'Healthy Rhythm',
    title: 'Built-in breaks.',
    subtitle:
      'Pick 25, 45, or 60-minute sprints with chrome.alarms notifications so deep focus never turns into burnout.',
  },
  {
    id: 'stats',
    section: 'How it works',
    index: '10',
    badge: 'Focus History',
    title: 'See your momentum.',
    subtitle:
      'Review completed tasks, total focus minutes today, and session history stored right inside your browser.',
  },
  {
    id: 'privacy',
    section: 'Setup',
    index: '11',
    badge: 'Local-First',
    title: 'Private by default.',
    subtitle:
      'No account required, no analytics spying, no cloud history. Your tasks, blocklist, and focus stats never leave your device.',
  },
  {
    id: 'install',
    section: 'Setup',
    index: '12',
    badge: 'Quick Start',
    title: 'Ready in 30 seconds.',
    subtitle:
      'Load the included MV3 Chrome extension unpacked, or try every single feature right below — no download needed.',
  },
];

export const TASK_PRESETS = [
  'Study React hooks for 45 mins',
  'Build Express REST API routes for 60 mins',
  'Write DSA notes & practice graphs for 25 mins',
  'Finish portfolio polish for 30 mins',
];

export const DEFAULT_BLOCKLIST = [
  { domain: 'youtube.com', label: 'YouTube', enabled: true },
  { domain: 'instagram.com', label: 'Instagram', enabled: true },
  { domain: 'pinterest.com', label: 'Pinterest', enabled: true },
  { domain: 'x.com', label: 'X / Twitter', enabled: true },
  { domain: 'reddit.com', label: 'Reddit', enabled: true },
  { domain: 'netflix.com', label: 'Netflix', enabled: true },
  { domain: 'web.whatsapp.com', label: 'WhatsApp Web', enabled: false },
];
