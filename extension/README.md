# Orin Chrome Extension (Manifest V3)

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked** and select this `extension/` folder

Features:
- Groups your task tabs into a warm amber **Orin** Chrome tab group
- Real distraction blocking via `declarativeNetRequest` (redirects to `blocked.html`)
- `chrome.alarms` focus timer & native completion notification
- Local-first stats persisted in `chrome.storage.local`
