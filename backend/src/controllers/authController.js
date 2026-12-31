import bcrypt from 'bcryptjs'; import crypto from 'node:crypto';
import User from '../models/User.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js'; import {signToken} from '../utils/token.js';
import {firebaseAdmin} from '../config/firebase.js';
import {isStr,cleanStr,cleanEmail,isEmail} from '../utils/validate.js';
const pub=(u)=>({id:String(u._id||u.id),name:u.name,email:u.email,role:u.role==='admin'?'admin':'customer',phone:u.phone||''});
// Public dummy hash so login timing does not reveal whether an email exists.
const DUMMY_HASH='$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
const validPassword=(p)=>isStr(p,8,72);
export async function register(req,res){
  const name=cleanStr(req.body?.name,80), email=cleanEmail(req.body?.email), password=req.body?.password;
  if(!isStr(name,2,80)||!isEmail(email)||!validPassword(password))
    return res.status(400).json({message:'Name, a valid email and a password of 8+ characters are required'});
  const hash=await bcrypt.hash(password,10);
  // Role is ALWAYS customer here - an email containing "admin" grants nothing.
  if(dbConnected){ if(await User.findOne({email})) return res.status(409).json({message:'Email already registered'});
    const u=await User.create({name,email,passwordHash:hash,role:'customer'}); return res.status(201).json({user:pub(u),token:signToken(u)}); }
  if(mem.users.find(u=>u.email===email)) return res.status(409).json({message:'Email already registered'});
  const u={id:'u-'+crypto.randomUUID(),name,email,passwordHash:hash,role:'customer'}; mem.users.push(u);
  res.status(201).json({user:pub(u),token:signToken(u)});
}
export async function demoLogin(req,res){
  // Demo login is customer-only and ignores any email/role the client sends.
  // Unique id per demo session, so demo users never see each other's orders.
  const u={id:'demo-'+crypto.randomUUID(),name:'Demo Customer',email:'demo@techshop.bd',role:'customer'};
  res.json({user:u,token:signToken(u),note:'Demo customer login'});
}
export async function login(req,res){
  const email=cleanEmail(req.body?.email), password=req.body?.password;
  if(!isEmail(email)||typeof password!=='string'||!password||password.length>72)
    return res.status(400).json({message:'Valid email and password required'});
  const u=dbConnected? await User.findOne({email}).lean() : mem.users.find(x=>x.email===email);
  const ok=await bcrypt.compare(password,u?.passwordHash||DUMMY_HASH);
  if(!u||!ok) return res.status(401).json({message:'Wrong email or password'});
  res.json({user:pub(u),token:signToken(u)});
}
function safeEqual(a,b){
  const ha=crypto.createHash('sha256').update(String(a)).digest();
  const hb=crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha,hb);
}
export async function adminLogin(req,res){
  const email=cleanEmail(req.body?.email), password=req.body?.password;
  if(!isEmail(email)||typeof password!=='string'||!password||password.length>200)
    return res.status(400).json({message:'Valid email and password required'});
  // Public demo-admin credentials (frontend sandbox) must NEVER mint a real
  // admin token, even if the hosting env were mis-set to them.
  if(email==='demo.admin@techshop.bd'&&password==='demo1234')
    return res.status(401).json({message:'Wrong email or password'});
  // Env admin: only when ADMIN_EMAIL + a real ADMIN_PASSWORD are set in the
  // hosting env. There is NO hard-coded fallback password.
  const ADMIN_EMAIL=cleanEmail(process.env.ADMIN_EMAIL||''), ADMIN_PASSWORD=process.env.ADMIN_PASSWORD||'';
  if(ADMIN_PASSWORD&&ADMIN_PASSWORD.length<12) console.warn('[auth] ADMIN_PASSWORD is shorter than 12 characters — set a strong unique password in the hosting env.');
  if(ADMIN_EMAIL&&ADMIN_PASSWORD&&email===ADMIN_EMAIL&&safeEqual(password,ADMIN_PASSWORD)){
    const u={id:'admin-1',name:process.env.ADMIN_NAME||'Store Admin',email,role:'admin'};
    return res.json({user:u,token:signToken(u)});
  }
  const u=dbConnected? await User.findOne({email}).lean() : mem.users.find(x=>x.email===email);
  const ok=await bcrypt.compare(password,u?.passwordHash||DUMMY_HASH);
  // One generic message: never reveal whether the email exists / is an admin.
  if(!u||u.role!=='admin'||!ok) return res.status(401).json({message:'Wrong email or password'});
  res.json({user:pub(u),token:signToken(u)});
}
export function me(req,res){ res.json({user:req.user}); }
export async function firebaseLogin(req,res){
  const idToken=req.body?.idToken;
  if(!isStr(idToken,10,5000)) return res.status(400).json({message:'Firebase ID token required'});
  const admin=firebaseAdmin(); if(!admin) return res.status(503).json({message:'Firebase Admin not configured on server'});
  let decoded; try{ decoded=await admin.auth().verifyIdToken(idToken); }catch{ return res.status(401).json({message:'Invalid Firebase token'}); }
  const email=cleanEmail(decoded.email||''); if(!isEmail(email)) return res.status(400).json({message:'Firebase account has no email'});
  // An unverified Firebase email proves nothing: anyone can register a
  // Firebase account with someone else's email. Never link by email alone.
  if(decoded.email_verified!==true) return res.status(401).json({message:'Please verify your email first'});
  // Admin via Firebase only from the custom claim, never from a DB row that
  // happens to share the email (same rule as requireAuth).
  const claimRole=decoded.admin===true?'admin':'customer';
  const name=cleanStr(decoded.name||email.split('@')[0],80);
  if(dbConnected){
    let u=await User.findOne({email});
    // Random unusable password hash (never the uid, which is not a secret).
    if(!u) u=await User.create({name,email,passwordHash:await bcrypt.hash(crypto.randomBytes(32).toString('hex'),10),role:'customer',firebaseUid:decoded.uid});
    else if(u.firebaseUid&&u.firebaseUid!==decoded.uid) return res.status(401).json({message:'This email is linked to a different sign-in'});
    else if(!u.firebaseUid){ u.firebaseUid=decoded.uid; await u.save(); }
    const safe={...pub(u),role:claimRole};
    return res.json({user:safe,token:signToken({...u.toObject(),role:claimRole})});
  }
  let u=mem.users.find(x=>x.email===email);
  if(!u){ u={id:'fb-'+decoded.uid,name,email,role:'customer'}; mem.users.push(u); }
  const safe={...pub(u),role:claimRole};
  res.json({user:safe,token:signToken({...u,role:claimRole})});
}
