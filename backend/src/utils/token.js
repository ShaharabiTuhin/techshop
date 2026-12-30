import jwt from 'jsonwebtoken';
import {jwtSecret} from './secret.js';
export const signToken=(u)=>jwt.sign(
  {id:String(u._id||u.id),email:u.email,role:u.role==='admin'?'admin':'customer',name:u.name},
  jwtSecret(),{expiresIn:'1d',algorithm:'HS256'});
