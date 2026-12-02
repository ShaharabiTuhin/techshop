import bcrypt from 'bcryptjs'; import User from '../models/User.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js'; import {signToken} from '../utils/token.js';
const pub=(u)=>({id:u._id||u.id,name:u.name,email:u.email,role:u.role,phone:u.phone||''});
export async function register(req,res){
  const {name,email,password}=req.body; if(!name||!email||!password) return res.status(400).json({message:'Name, email and password required'});
  const hash=await bcrypt.hash(password,10);
  if(dbConnected){ if(await User.findOne({email})) return res.status(409).json({message:'Email already registered'}); const u=await User.create({name,email,passwordHash:hash}); return res.status(201).json({user:pub(u),token:signToken(u)}); }
  if(mem.users.find(u=>u.email===email)) return res.status(409).json({message:'Email already registered'});
  const u={id:String(Date.now()),name,email,passwordHash:hash,role:'customer'}; mem.users.push(u); res.status(201).json({user:pub(u),token:signToken(u)});
}
export async function demoLogin(req,res){
  const {email='demo@techshop.bd'}=req.body||{};
  const role=email.includes('admin')?'admin':'customer';
  if(role==='admin'&&process.env.NODE_ENV==='production') return res.status(403).json({message:'Demo admin login is disabled in production'});
  const u={id:'demo-'+role,name:role==='admin'?'Admin (Demo)':'Demo Customer',email,role}; res.json({user:u,token:signToken(u),note:'Demo login - use Firebase login on the site when your Firebase config is added'});
}
export async function login(req,res){
  const {email,password}=req.body;
  const u=dbConnected? await User.findOne({email}).lean() : mem.users.find(x=>x.email===email);
  if(!u||!(await bcrypt.compare(password,u.passwordHash||''))) return res.status(401).json({message:'Wrong email or password'});
  res.json({user:pub(u),token:signToken(u)});
}
export async function adminLogin(req,res){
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
export function me(req,res){ res.json({user:req.user}); }
