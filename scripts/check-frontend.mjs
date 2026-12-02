import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let ts;
try{ts=require('typescript')}
catch{ts=require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript')}
const source=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const result=ts.transpileModule(source,{fileName:'App.jsx',reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const errors=(result.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error);
for(const err of errors)console.error(ts.flattenDiagnosticMessageText(err.messageText,'\n'));
if(errors.length)process.exit(1);
console.log('Frontend JSX syntax check passed');
