import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const index=path.join(root,'dist','index.html');
const release=path.join(root,'dist','build-info.json');
if(!fs.existsSync(index) || !fs.existsSync(release)) throw new Error('Missing V4.1 compiled site or build-info.json — run npm run build');
const build=JSON.parse(fs.readFileSync(release,'utf8'));
if(build.version !== '4.1.0' || build.feature !== 'product-manager-mongodb') throw new Error('Stale build detected — expected V4.1 product manager');
const html=fs.readFileSync(index,'utf8');
if(!html.includes('/assets/') || !html.includes('root')) throw new Error('Vite frontend assets are absent from dist/index.html');
const jsFiles=fs.readdirSync(path.join(root,'dist','assets')).filter(x=>x.endsWith('.js'));
if(!jsFiles.length) throw new Error('No compiled JavaScript bundle');
const js=jsFiles.map(x=>fs.readFileSync(path.join(root,'dist','assets',x),'utf8')).join('\n');
for(const feature of ['Product Manager','/api/admin/products','/api/site/products','Save changes']) {
 if(!js.includes(feature)) throw new Error('V4.1 feature missing from build: '+feature);
}
console.log('VERIFIED: V4.1 compiled website includes Product Manager, MongoDB API routes and public product feed');
