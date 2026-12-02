'use strict';
const crypto = require('node:crypto');

function hashPassword(password, salt=crypto.randomBytes(16).toString('hex')) {
  if (typeof password !== 'string' || password.length < 12) throw new Error('Admin password needs at least 12 characters');
  const hash=crypto.scryptSync(password,salt,64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}
function verifyPassword(password, encoded) {
  if (!encoded || typeof encoded !== 'string' || !encoded.startsWith('scrypt:')) return false;
  const [,salt,stored]=encoded.split(':');
  if (!salt || !/^[a-f\d]{128}$/i.test(stored||'')) return false;
  const actual=crypto.scryptSync(String(password||''),salt,64);
  return crypto.timingSafeEqual(actual,Buffer.from(stored,'hex'));
}
function b64url(data){return Buffer.from(data).toString('base64url')}
function createToken(email,secret,now=Date.now()){
  if(!secret||secret.length<32) throw new Error('ADMIN_SESSION_SECRET must have at least 32 characters');
  const h=b64url(JSON.stringify({alg:'HS256',typ:'JWT'}));
  const p=b64url(JSON.stringify({sub:email,iat:Math.floor(now/1000),exp:Math.floor(now/1000)+2*3600}));
  const signature=crypto.createHmac('sha256',secret).update(`${h}.${p}`).digest('base64url');
  return `${h}.${p}.${signature}`;
}
function verifyToken(token, email, secret, now=Date.now()){
  const parts=String(token||'').split('.');
  if(parts.length!==3 || !secret || secret.length<32) return false;
  const expected=crypto.createHmac('sha256',secret).update(`${parts[0]}.${parts[1]}`).digest();
  let supplied;try{supplied=Buffer.from(parts[2],'base64url')}catch{return false}
  if(supplied.length!==expected.length || !crypto.timingSafeEqual(supplied,expected))return false;
  try{
    const header=JSON.parse(Buffer.from(parts[0],'base64url').toString());
    const claims=JSON.parse(Buffer.from(parts[1],'base64url').toString());
    return header.alg==='HS256' && claims.sub===email && claims.exp>Math.floor(now/1000) && claims.iat<=Math.floor(now/1000)+30;
  }catch{return false}
}
module.exports={hashPassword,verifyPassword,createToken,verifyToken};
