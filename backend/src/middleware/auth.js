import jwt from 'jsonwebtoken'; import {firebaseAdmin} from '../config/firebase.js'; import {jwtSecret} from '../utils/secret.js';
import User from '../models/User.js'; import {dbConnected} from '../config/db.js';
export async function requireAuth(req,res,next){
  const h=req.headers.authorization||''; const token=h.startsWith('Bearer ')?h.slice(7):null;
  if(!token) return res.status(401).json({message:'Login required'});
  // 1) Firebase ID token (when Firebase Admin is configured).
  //    Admin only via a Firebase custom claim - never from the email text.
  const fb=firebaseAdmin();
  if(fb){ try{ const d=await fb.auth().verifyIdToken(token); req.user={id:d.uid,email:d.email,name:d.name||'',role:d.admin===true?'admin':'customer'}; return next(); }catch{} }
  // 2) JWT issued by this API (register / login / demo customer / admin login)
  let d; try{ d=jwt.verify(token,jwtSecret(),{algorithms:['HS256']}); }
  catch{ return res.status(401).json({message:'Invalid or expired token'}); }
  req.user={id:String(d.id),email:d.email,name:d.name||'',role:d.role==='admin'?'admin':'customer'};
  // DB-issued tokens: re-check the account so deletion/demotion takes
  // effect immediately instead of at token expiry. Env-admin/demo/Firebase
  // ids are not ObjectIds and skip this.
  if(dbConnected&&/^[a-f0-9]{24}$/i.test(req.user.id)){
    let u; try{ u=await User.findById(req.user.id).select('name email role').lean(); }
    catch{ return res.status(503).json({message:'Auth temporarily unavailable'}); }
    if(!u) return res.status(401).json({message:'Account no longer exists'});
    req.user={id:String(u._id),email:u.email,name:u.name||'',role:u.role==='admin'?'admin':'customer'};
  }
  return next();
}
export function requireAdmin(req,res,next){ if(req.user?.role!=='admin') return res.status(403).json({message:'Admin only'}); next(); }
