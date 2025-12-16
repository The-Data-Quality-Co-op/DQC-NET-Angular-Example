/* eslint-disable no-console */
const { spawn } = require('child_process');
const path = require('path');

function withOpenSslLegacyProvider() {
  const major = Number(String(process.versions.node || '0').split('.')[0]);
  // Webpack 4 (Angular CLI 6) breaks on Node 17+ unless legacy provider is enabled.
  if (major >= 17) {
    const flag = '--openssl-legacy-provider';
    const existing = process.env.NODE_OPTIONS || '';
    if (!existing.includes(flag)) {
      process.env.NODE_OPTIONS = existing ? `${existing} ${flag}` : flag;
    }
  }
}

function resolveNgBin() {
  // Prefer the local CLI entrypoint to avoid global/local version mismatch.
  return path.resolve(__dirname, '..', 'node_modules', '@angular', 'cli', 'bin', 'ng');
}

withOpenSslLegacyProvider();

const ngBin = resolveNgBin();
const args = process.argv.slice(2);

const child = spawn(process.execPath, [ngBin, ...args], {
  stdio: 'inherit',
  env: process.env
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code == null ? 1 : code);
});


