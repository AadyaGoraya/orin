# Contributing to Orin

Contributions, bug reports, and UI/accessibility suggestions are welcome!

## Local Setup
```bash
npm install
npm run dev
```

## Before Opening a Pull Request
1. Run `npm test` to verify planner and domain-validation unit tests pass.
2. Run `npm run build` — this automatically packages `public/orin-extension.zip` via `prebuild` and builds `dist/`.
3. If modifying `extension/`, reload the unpacked extension at `chrome://extensions` and test tab grouping + distraction redirects.

## Reporting Issues
Open a GitHub issue with steps to reproduce, browser version, and any console errors.
