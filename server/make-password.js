'use strict';
const {hashPassword}=require('./security');
const pass=process.argv[2];
if(!pass){console.error('Usage: npm run hash:admin -- "a strong 12+ character password"');process.exit(1)}
console.log(hashPassword(pass));
