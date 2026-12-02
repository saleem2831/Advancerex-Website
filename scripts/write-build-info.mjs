import fs from 'node:fs';
import path from 'node:path';
const build = {
  app: 'advancerex-corporate-website',
  version: '4.1.1',
  feature: 'product-manager-mongodb',
  builtAt: new Date().toISOString(),
};
fs.mkdirSync(path.join(process.cwd(), 'public'), {recursive:true});
fs.writeFileSync(path.join(process.cwd(), 'public', 'build-info.json'), JSON.stringify(build, null, 2) + '\n');
console.log('Building Advancerex website', build.version, build.feature);
