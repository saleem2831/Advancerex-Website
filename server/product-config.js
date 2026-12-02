'use strict';
const SLUGS=['pdf-extractor','insurance-platform','grid-provider','calling-agent'];
const DEFAULTS=Object.freeze([
  {slug:'pdf-extractor',state:'live',url:''},
  {slug:'insurance-platform',state:'soon',url:''},
  {slug:'grid-provider',state:'soon',url:''},
  {slug:'calling-agent',state:'soon',url:''}
]);
function normalizeUrl(value){
  if(!value || !String(value).trim())return '';
  const raw=String(value).trim();
  if(raw.length>2048)throw new Error('Product URL is too long');
  let u;try{u=new URL(raw)}catch{throw new Error('Enter a valid HTTPS URL')}
  if(u.protocol!=='https:' || !u.hostname || u.username || u.password || /[\s]/.test(raw))throw new Error('Product URL must be HTTPS, without credentials');
  if(['localhost','127.0.0.1','0.0.0.0','::1'].includes(u.hostname.toLowerCase()))throw new Error('Public product URLs cannot point to localhost');
  return u.href;
}
function normalizeUpdate(slug,payload){
  if(typeof slug!=='string'||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>80)throw new Error('Use a product slug with lowercase letters, numbers and hyphens');
  const state=payload?.state;
  if(state!=='soon'&&state!=='live')throw new Error('Status must be Coming Soon or Live');
  const url=normalizeUrl(payload?.url||'');
  if(state==='live'&&!url)throw new Error('Add a live HTTPS URL before publishing the product');
  const result={slug,state,url};
  for(const [key,max] of Object.entries({name:100,eyebrow:100,short:300,desc:3000})){
    if(payload[key]!==undefined){
      if(typeof payload[key]!=='string'||!payload[key].trim()||payload[key].length>max)throw new Error(`${key} is required and must be at most ${max} characters`);
      result[key]=payload[key].trim();
    }
  }
  if(payload.highlights!==undefined){
    if(!Array.isArray(payload.highlights)||payload.highlights.length>12||payload.highlights.some(x=>typeof x!=='string'||!x.trim()||x.length>160))throw new Error('Use up to 12 highlights, each at most 160 characters');
    result.highlights=payload.highlights.map(x=>x.trim());
  }
  if(payload.theme!==undefined){
    if(!['blue','indigo','violet','cyan'].includes(payload.theme))throw new Error('Invalid product color');
    result.theme=payload.theme;
  }
  return result;
}
function mergePublished(docs){
  const lookup=new Map(DEFAULTS.map(p=>[p.slug,{...p}]));
  for(const d of docs||[]) {
    const safe={};
    for(const key of ['slug','state','url','name','eyebrow','short','desc','highlights','theme','updatedAt'])if(d[key]!==undefined)safe[key]=d[key];
    lookup.set(d.slug,{...lookup.get(d.slug),...safe});
  }
  return [...lookup.values()];
}
module.exports={SLUGS,DEFAULTS,normalizeUpdate,normalizeUrl,mergePublished};
