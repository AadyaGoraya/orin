# Orin — AI Productivity Assistant

Text Orin a task. It gets your workspace ready in Chrome, blocks distractions, and tracks your focus.

## Features
- **Bodi-inspired 12-chapter showcase** (`← / →` keyboard navigation + interactive `Play film` modal)
- **Live Interactive Demo** (no download needed):
  - Plain-English task → workspace tab plan
  - Working focus timer (`25m / 45m / 60m`) with live progress ring & persisted session stats
  - Customizable distraction blocklist + calm **Focus Shield** preview
- **Manifest V3 Chrome Extension (`extension/`)**:
  - Creates warm amber **Orin** Chrome tab groups (`tabs` + `tabGroups`)
  - Real dynamic blocking via `declarativeNetRequest` redirecting to `blocked.html`
  - Native `chrome.alarms` + completion notification

## Run Locally
```bash
npm install
npm run dev
```

## Load Extension in Chrome
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → select `extension/`
