# Orin — Chrome Focus Extension (MV3) & Interactive Web Sandbox

Text Orin a task. It organizes your Chrome workspace into amber tab groups, blocks distractions with Manifest V3 `declarativeNetRequest`, and tracks your focus.

**Live demo:** https://orin-jade.vercel.app/  
**Source:** https://github.com/AadyaGoraya/orin

![Orin Chrome Extension creating an amber tab group and redirecting blocked sites to the Focus Shield](./public/assets/orin-extension-demo.gif)

## What's Inside
- **Interactive 12-chapter showcase** (`← / →` keyboard navigation + interactive `Play story` modal + talking SVG mascot with Web Speech / Web Audio voice styles)
- **Client-side web sandbox** (no download needed):
  - Local keyword & duration task planner (matches Backend/APIs, Frontend/UI, DSA, Writing/Study, and AI/Research tasks)
  - Working focus timer (`25m / 45m / 60m`) with live progress ring, optional completion chime, and `localStorage` persistence
  - Customizable distraction blocklist with `role="switch"` accessibility, inline validation, and calm **Focus Shield** preview modal
- **Manifest V3 Chrome Extension (`extension/`)** — also downloadable as a `.zip` directly from the site:
  - Creates warm amber **Orin** Chrome tab groups (`tabs` + `tabGroups`)
  - Real dynamic blocking via `declarativeNetRequest` redirecting to `blocked.html`
  - Native `chrome.alarms` + completion notifications + `chrome.storage.local` stats

## Run Locally
```bash
npm install
npm run dev
```

## Test, Build & Package Extension
```bash
npm test          # Runs unit tests for focusEngine.js (node:test)
npm run build     # Auto-packages public/orin-extension.zip (via prebuild) and builds dist/
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, `npm test`, `npm run build`, and verifies build artifacts on every push and pull request to `main`.

## Load Extension in Chrome
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → select `extension/` (or unzip `public/orin-extension.zip`)


