'use strict';
require('dotenv').config();
const path=require('node:path');
const fs=require('node:fs');
const express=require('express');
const crypto=require('node:crypto');
const nodemailer=require('nodemailer');
const {MongoClient}=require('mongodb');
const {verifyPassword,createToken,verifyToken}=require('./security');
const {SLUGS,DEFAULTS,normalizeUpdate,mergePublished}=require('./product-config');

const RELEASE='4.1.0';
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',1);
app.use(express.json({limit:'20kb'}));
app.use((req,res,next)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options','DENY');
  if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');
  const allowed=String(process.env.CORS_ORIGIN||'').split(',').map(s=>s.trim()).filter(Boolean);
  const origin=req.get('origin');
  if(origin&&allowed.includes(origin)){
    res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods','GET, POST, PATCH, OPTIONS');
  }
  if(req.method==='OPTIONS')return res.sendStatus(origin&&allowed.includes(origin)?204:403);
  next();
});

let db;
let mongoClient;
let databasePromise;
const loginAttempts=new Map();
const contactAttempts=new Map();
function httpError(status,msg){const e=new Error(msg);e.status=status;return e}
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const adminEmail=()=>String(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
async function getDatabase(){
  if(db)return db;
  if(!databasePromise){
    databasePromise=(async()=>{
      const uri=process.env.MONGODB_URI;
      if(!uri)throw new Error('MONGODB_URI is required for persistent product settings');
      mongoClient=new MongoClient(uri,{serverSelectionTimeoutMS:12000});
      await mongoClient.connect();
      const database=mongoClient.db(process.env.MONGODB_DB||'ADVANCEREX_WEBSITE');
      await database.collection('productCatalog').createIndex({slug:1},{unique:true});
      for(const p of DEFAULTS)await database.collection('productCatalog').updateOne({slug:p.slug},{$setOnInsert:{...p,createdAt:new Date()}},{upsert:true});
      db=database;
      return db;
    })().catch(error=>{databasePromise=null;mongoClient=null;throw error});
  }
  return databasePromise;
}
function adminOnly(req,res,next){
  const bearer=req.get('authorization')||'';
  const token=bearer.startsWith('Bearer ')?bearer.slice(7):'';
  if(!verifyToken(token,adminEmail(),process.env.ADMIN_SESSION_SECRET||''))return next(httpError(401,'Admin session expired or invalid. Sign in again.'));
  next();
}
function checkLimit(map,key,max,windowMs){
  const now=Date.now();const prev=map.get(key);
  if(!prev||prev.resetAt<=now){map.set(key,{count:1,resetAt:now+windowMs});return}
  prev.count++;if(prev.count>max)throw httpError(429,'Too many attempts. Try again later.');
}
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'advancerex-website-api',version:RELEASE}));
app.get('/api/ready',wrap(async(_req,res)=>{await getDatabase();res.json({ok:true,database:'connected',version:RELEASE})}));
app.get('/api/version',(_req,res)=>res.json({service:'advancerex-website-api',version:RELEASE,feature:'product-manager-mongodb'}));
app.get('/api/site/products',wrap(async(_req,res)=>{
  const database=await getDatabase();
  const rows=await database.collection('productCatalog').find({}).toArray();
  res.json({products:mergePublished(rows)});
}));
app.post('/api/admin/login',wrap(async(req,res)=>{
  checkLimit(loginAttempts,req.ip||'unknown',10,15*60*1000);
  const email=String(req.body?.email||'').trim().toLowerCase();
  const pass=String(req.body?.password||'');
  if(!process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_SESSION_SECRET || !adminEmail())throw httpError(503,'Admin credentials not configured');
  if(email!==adminEmail() || !verifyPassword(pass,process.env.ADMIN_PASSWORD_HASH))throw httpError(401,'Incorrect admin email or password');
  loginAttempts.delete(req.ip||'unknown');
  res.json({token:createToken(email,process.env.ADMIN_SESSION_SECRET),expiresInSeconds:7200});
}));
app.get('/api/admin/products',adminOnly,wrap(async(_req,res)=>{
  const database=await getDatabase();
  const rows=await database.collection('productCatalog').find({}).toArray();
  res.json({products:mergePublished(rows)});
}));
app.post('/api/admin/products',adminOnly,wrap(async(req,res)=>{
  let product;
  try{
    product=normalizeUpdate(req.body?.slug,req.body);
    for(const field of ['name','eyebrow','short','desc'])if(!product[field])throw new Error(`${field} is required`);
  }catch(e){throw httpError(400,e.message)}
  const now=new Date();
  const database=await getDatabase();
  try{await database.collection('productCatalog').insertOne({...product,createdAt:now,updatedAt:now,updatedBy:adminEmail()})}
  catch(e){if(e.code===11000)throw httpError(409,'That product slug already exists');throw e}
  res.status(201).json({product:{...product,updatedAt:now}});
}));
app.patch('/api/admin/products/:slug',adminOnly,wrap(async(req,res)=>{
  let update;try{update=normalizeUpdate(req.params.slug,req.body)}catch(e){throw httpError(400,e.message)}
  const database=await getDatabase();
  if(!await database.collection('productCatalog').findOne({slug:update.slug}))throw httpError(404,'Product not found');
  const now=new Date();
  await database.collection('productCatalog').updateOne({slug:update.slug},{$set:{...update,updatedAt:now,updatedBy:adminEmail()}});
  await database.collection('adminAudit').insertOne({action:'product_config_update',product:update.slug,state:update.state,url:update.url,changedBy:adminEmail(),createdAt:now});
  res.json({product:{...update,updatedAt:now},message:'Product updated. The public website will show this status without rebuilding.'});
}));
function safeText(x,max=200){return String(x||'').trim().slice(0,max)}
function validEmail(x){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) && x.length<=254}
app.post('/api/contact',wrap(async(req,res)=>{
  checkLimit(contactAttempts,req.ip||'unknown',8,60*60*1000);
  if(req.body?.website)return res.json({success:true}); // honeypot
  const name=safeText(req.body?.name,100),email=safeText(req.body?.email,254),company=safeText(req.body?.company,120),interest=safeText(req.body?.interest,100),message=safeText(req.body?.message,2000);
  if(name.length<2||!validEmail(email)||message.length<10)throw httpError(400,'Name, a valid email and a message of at least 10 characters are required');
  const {SMTP_HOST,SMTP_PORT,SMTP_USER,SMTP_PASSWORD,MAIL_FROM,INQUIRY_TO}=process.env;
  if(!SMTP_HOST||!SMTP_USER||!SMTP_PASSWORD||!MAIL_FROM||!INQUIRY_TO)throw httpError(503,'Contact email delivery has not been configured');
  const port=Number(SMTP_PORT||465);
  const transport=nodemailer.createTransport({host:SMTP_HOST,port,secure:port===465,requireTLS:port!==465,auth:{user:SMTP_USER,pass:SMTP_PASSWORD},tls:{minVersion:'TLSv1.2'},connectionTimeout:12000,greetingTimeout:12000,socketTimeout:15000});
  // Plain-text email avoids HTML injection. The customer address is used as replyTo only.
  await transport.sendMail({from:MAIL_FROM,to:INQUIRY_TO,replyTo:email,subject:`Advancerex website enquiry: ${interest||'General'}`,
    text:`Name: ${name}\nEmail: ${email}\nCompany: ${company||'Not provided'}\nProduct: ${interest||'General'}\n\n${message}`});
  res.json({success:true,message:'Your enquiry has been sent successfully.'});
}));
app.use('/api',(req,res)=>res.status(404).json({message:'API route not found'}));
app.use((err,req,res,next)=>{
  if(err.status)res.status(err.status).json({message:err.message});
  else {console.error('Advancerex API error:',err);res.status(500).json({message:'Unexpected server error'});}
});
const dist=path.join(__dirname,'../dist');
if(process.env.VERCEL!=='1' && fs.existsSync(path.join(dist,'index.html'))){
  app.use(express.static(dist,{index:false,maxAge:'1h'}));
  app.get('*',(_req,res)=>{res.setHeader('Cache-Control','no-cache, must-revalidate');res.sendFile(path.join(dist,'index.html'));});
}
async function start(){
  if(process.env.NODE_ENV==='production' && process.env.SERVE_FRONTEND!=='false'){
    const buildFile=path.join(dist,'build-info.json');
    if(!fs.existsSync(path.join(dist,'index.html')) || !fs.existsSync(buildFile))
      throw new Error('Missing compiled V4.1 frontend. Set build command: npm install && npm run build; publish as Node Web Service, not Static Site.');
    const info=JSON.parse(fs.readFileSync(buildFile,'utf8'));
    if(info.version!==RELEASE || info.feature!=='product-manager-mongodb')
      throw new Error('Stale frontend build: expected V4.1 Product Manager. Rebuild frontend from updated repository.');
  }
  if(!adminEmail()||!process.env.ADMIN_PASSWORD_HASH||!process.env.ADMIN_SESSION_SECRET)throw new Error('ADMIN_EMAIL, ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET are required');
  await getDatabase();
  const port=Number(process.env.PORT||5000);
  app.listen(port,'0.0.0.0',()=>console.log(`Advancerex website running on port ${port}`));
}
if(require.main===module)start().catch(e=>{console.error('Startup failure:',e.message);process.exitCode=1});
module.exports={app,start,getDatabase};
