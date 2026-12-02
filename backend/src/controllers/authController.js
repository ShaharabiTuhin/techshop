import bcrypt from 'bcryptjs'; import User from '../models/User.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js'; import {getTokenSecret,signToken} from '../utils/token.js'; import {firebaseAdmin} from '../config/firebase.js';
const pub=(u)=>({id:u._id||u.id,name:u.name,email:u.email,role:u.role,phone:u.phone||''});
function tokenSecretUnavailable(res){
  if(getTokenSecret()) return false;
  res.status(503).json({message:'Authentication is unavailable because JWT_SECRET is not configured in the backend environment.'});
  return true;
}
export function isAdminGoogleIdentity(decoded,configuredEmail){
  const email=(decoded?.email||'').trim().toLowerCase();
  const allowedEmail=(configuredEmail||'').trim().toLowerCase();
  return Boolean(email&&decoded.email_verified===true&&(decoded.admin===true||(allowedEmail&&email===allowedEmail)));
}
export async function register(req,res){
  if(tokenSecretUnavailable(res)) return;
  const {name,email,password}=req.body; if(!name||!email||!password) return res.status(400).json({message:'Name, email and password required'});
  const hash=await bcrypt.hash(password,10);
  if(dbConnected){ if(await User.findOne({email})) return res.status(409).json({message:'Email already registered'}); const u=await User.create({name,email,passwordHash:hash}); return res.status(201).json({user:pub(u),token:signToken(u)}); }
  if(mem.users.find(u=>u.email===email)) return res.status(409).json({message:'Email already registered'});
  const u={id:String(Date.now()),name,email,passwordHash:hash,role:'customer'}; mem.users.push(u); res.status(201).json({user:pub(u),token:signToken(u)});
}
export async function demoLogin(req,res){
  if(tokenSecretUnavailable(res)) return;
  const requestedEmail=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
  const isAdmin=requestedEmail==='admin@techshop.bd';
  const role=isAdmin?'demo-admin':'customer';
  const u={
    id:isAdmin?'demo-admin':'demo-customer',
    name:isAdmin?'Admin (Demo)':'Demo Customer',
    email:isAdmin?'admin@techshop.bd':'demo@techshop.bd',
    role,
    demo:true
  };
  res.json({user:u,token:signToken(u),note:'Read-only demo account. Customer sign-up and live admin changes require configured authentication.'});
}
export async function login(req,res){
  if(tokenSecretUnavailable(res)) return;
  const {email,password}=req.body;
  const u=dbConnected? await User.findOne({email}).lean() : mem.users.find(x=>x.email===email);
  if(!u||!(await bcrypt.compare(password,u.passwordHash||''))) return res.status(401).json({message:'Wrong email or password'});
  res.json({user:pub(u),token:signToken(u)});
}
export async function firebaseLogin(req,res){
  if(tokenSecretUnavailable(res)) return;
  const {idToken,name:requestedName}=req.body||{};
  if(typeof idToken!=='string'||!idToken) return res.status(400).json({message:'Firebase sign-in token required'});
  const fb=firebaseAdmin();
  if(!fb) return res.status(503).json({message:'Firebase sign-in requires Firebase Admin credentials in the backend environment. Configure the service account and restart the backend.'});
  let decoded;
  try{
    decoded=await fb.auth().verifyIdToken(idToken);
  }catch{
    return res.status(401).json({message:'Firebase sign-in token is invalid or expired. Please sign in again.'});
  }
  if(!decoded.uid||!decoded.email) return res.status(401).json({message:'Firebase account must include a valid email address'});
  const name=typeof requestedName==='string'?requestedName.trim().slice(0,100):'';
  const user={id:decoded.uid,name:decoded.name||name||decoded.email.split('@')[0],email:decoded.email,role:'customer'};
  res.json({user,token:signToken(user)});
}
export async function adminLogin(req,res){
  if(tokenSecretUnavailable(res)) return;
  const {email,password}=req.body||{};
  if(!email||!password) return res.status(400).json({message:'Email and password required'});
  if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD&&email===process.env.ADMIN_EMAIL&&password===process.env.ADMIN_PASSWORD){
    const user={id:'configured-admin',name:process.env.ADMIN_NAME||'Store Admin',email,role:'admin'};
    return res.json({user,token:signToken(user)});
  }
  const u=dbConnected? await User.findOne({email}).lean() : mem.users.find(x=>x.email===email);
  if(!u||u.role!=='admin'||!(await bcrypt.compare(password,u.passwordHash||''))) return res.status(401).json({message:'Invalid admin email or password'});
  res.json({user:pub(u),token:signToken(u)});
}
export async function adminGoogleLogin(req,res){
  if(tokenSecretUnavailable(res)) return;
  const {idToken}=req.body||{};
  if(typeof idToken!=='string'||!idToken) return res.status(400).json({message:'Google sign-in token required'});
  const fb=firebaseAdmin();
  if(!fb) return res.status(503).json({message:'Admin Google sign-in requires Firebase Admin credentials in the backend environment'});
  let decoded;
  try{
    decoded=await fb.auth().verifyIdToken(idToken);
  }catch{
    return res.status(401).json({message:'Google sign-in token is invalid or expired'});
  }
  const email=(decoded.email||'').trim().toLowerCase();
  if(!isAdminGoogleIdentity(decoded,process.env.ADMIN_EMAIL)) return res.status(403).json({message:'This verified Google account is not authorized as an administrator'});
  const user={id:decoded.uid,name:decoded.name||process.env.ADMIN_NAME||'Store Admin',email,role:'admin'};
  res.json({user,token:signToken(user)});
}
export function me(req,res){ res.json({user:req.user}); }
