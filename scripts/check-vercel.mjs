import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const api = await import(path.join(root, 'api/index.js'));

if (typeof api.default !== 'function') {
  throw new Error('api/index.js must default-export the Express application');
}
if (config.outputDirectory !== 'dist') {
  throw new Error('Vercel outputDirectory must be dist');
}
if (config.rewrites?.[0]?.source !== '/api/:path*' || config.rewrites?.[0]?.destination !== '/api') {
  throw new Error('The /api rewrite must precede the SPA fallback');
}
if (config.rewrites?.at(-1)?.destination !== '/index.html') {
  throw new Error('The final rewrite must provide the Vite SPA fallback');
}

console.log('VERIFIED: Vercel API adapter, routing order and Vite output configuration');
