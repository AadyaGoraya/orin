import { execFileSync } from 'node:child_process';
import { existsSync, rmSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const outZip = resolve(root, 'public/orin-extension.zip');

try {
  execFileSync('which', ['zip'], { stdio: 'ignore' });
} catch {
  if (existsSync(outZip)) {
    console.log('package-extension: `zip` not available; keeping existing public/orin-extension.zip');
    process.exit(0);
  }
  console.error('package-extension: `zip` command is required to build public/orin-extension.zip');
  process.exit(1);
}

rmSync(outZip, { force: true });
execFileSync('zip', ['-r', '-q', 'public/orin-extension.zip', 'extension', '-x', '*.DS_Store'], {
  cwd: root,
  stdio: 'inherit',
});

const size = statSync(outZip).size;
console.log(`package-extension: wrote public/orin-extension.zip (${size} bytes)`);
