import jwt from 'jsonwebtoken'; import {firebaseAdmin} from '../config/firebase.js';
export async function requireAuth(req,res,next){
  const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):null;
  if(!token) return res.status(401).json({message:'Login required'});
  // 1) Firebase ID token (when Firebase Admin is configured)
  const fb=firebaseAdmin();
  if(fb){ try{ const d=await fb.auth().verifyIdToken(token); req.user={id:d.uid,email:d.email,name:d.name||'',role:d.admin?'admin':'customer'}; return next(); }catch{} }
  // 2) Demo JWT issued by /api/auth/demo-login and /api/auth/register
  try{ req.user=jwt.verify(token,process.env.JWT_SECRET||'dev-secret'); return next(); }catch{ return res.status(401).json({message:'Invalid or expired token'}); }
}
export function requireAdmin(req,res,next){ if(req.user?.role!=='admin') return res.status(403).json({message:'Admin only'}); next(); }
