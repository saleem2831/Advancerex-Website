import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(root, '.env');

if (!fs.existsSync(envPath)) {
  console.error([
    '',
    'Local API setup is incomplete: .env was not found.',
    'Copy .env.example to .env, add your MongoDB and admin settings, then run npm run dev again.',
    'Windows PowerShell: Copy-Item .env.example .env',
    ''
  ].join('\n'));
  process.exit(1);
}

dotenv.config({ path: envPath });

const required = ['MONGODB_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'ADMIN_SESSION_SECRET'];
const placeholderPatterns = [/USER:PASSWORD/, /your-admin@example\.com/i, /^PASTE_/i, /^GENERATE_/i];
const invalid = required.filter((key) => {
  const value = String(process.env[key] || '').trim();
  return !value || placeholderPatterns.some((pattern) => pattern.test(value));
});

if (invalid.length) {
  console.error([
    '',
    `Complete these values in .env: ${invalid.join(', ')}`,
    'Generate ADMIN_PASSWORD_HASH with: npm run hash:admin -- "YOUR_PASSWORD"',
    'ADMIN_SESSION_SECRET must be a private random value of at least 32 characters.',
    ''
  ].join('\n'));
  process.exit(1);
}

if (String(process.env.ADMIN_SESSION_SECRET).length < 32) {
  console.error('\nADMIN_SESSION_SECRET in .env must contain at least 32 characters.\n');
  process.exit(1);
}

const children = new Set();
let stopping = false;

function launch(label, args) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: process.env,
    stdio: 'inherit'
  });
  children.add(child);
  child.on('exit', (code, signal) => {
    children.delete(child);
    if (!stopping && code !== 0) {
      console.error(`\n${label} stopped${signal ? ` (${signal})` : ` with exit code ${code}`}.`);
      stop(code || 1);
    }
  });
  return child;
}

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(exitCode), 250).unref();
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

console.log('Starting Advancerex API on http://localhost:5000 and Vite on http://localhost:5173');
launch('API', [path.join(root, 'server', 'index.js')]);
launch('Vite', [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--host', '0.0.0.0']);
