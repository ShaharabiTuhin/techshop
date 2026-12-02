import jwt from 'jsonwebtoken'; import {firebaseAdmin} from '../config/firebase.js'; import {getTokenSecret} from '../utils/token.js'; import {isDemoIdentity} from '../utils/demo.js';
export async function requireAuth(req,res,next){
  const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):null;
  if(!token) return res.status(401).json({message:'Login required'});
  // 1) Firebase ID token (when Firebase Admin is configured)
  const fb=firebaseAdmin();
  if(fb){ try{ const d=await fb.auth().verifyIdToken(token); req.user={id:d.uid,email:d.email,name:d.name||'',role:d.admin?'admin':'customer'}; return next(); }catch{} }
  // 2) Demo JWT issued by /api/auth/demo-login and /api/auth/register
  const secret=getTokenSecret();
  if(!secret) return res.status(503).json({message:'Authentication is unavailable because JWT_SECRET is not configured in the backend environment.'});
  try{ req.user=jwt.verify(token,secret); return next(); }catch{ return res.status(401).json({message:'Invalid or expired token'}); }
}
export function requireAdmin(req,res,next){ if(req.user?.role!=='admin'||isDemoIdentity(req.user)) return res.status(403).json({message:'Admin only'}); next(); }
