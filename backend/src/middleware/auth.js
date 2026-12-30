import jwt from 'jsonwebtoken'; import {firebaseAdmin} from '../config/firebase.js'; import {jwtSecret} from '../utils/secret.js';
export async function requireAuth(req,res,next){
  const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):null;
  if(!token) return res.status(401).json({message:'Login required'});
  // 1) Firebase ID token (when Firebase Admin is configured).
  //    Admin only via a Firebase custom claim - never from the email text.
  const fb=firebaseAdmin();
  if(fb){ try{ const d=await fb.auth().verifyIdToken(token); req.user={id:d.uid,email:d.email,name:d.name||'',role:d.admin===true?'admin':'customer'}; return next(); }catch{} }
  // 2) JWT issued by this API (register / login / demo customer / admin login)
  try{ const d=jwt.verify(token,jwtSecret(),{algorithms:['HS256']});
    req.user={id:String(d.id),email:d.email,name:d.name||'',role:d.role==='admin'?'admin':'customer'}; return next();
  }catch{ return res.status(401).json({message:'Invalid or expired token'}); }
}
export function requireAdmin(req,res,next){ if(req.user?.role!=='admin') return res.status(403).json({message:'Admin only'}); next(); }
