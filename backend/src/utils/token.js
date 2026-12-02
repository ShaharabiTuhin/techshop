import jwt from 'jsonwebtoken';
export const signToken=(u)=>jwt.sign({id:u._id||u.id,email:u.email,role:u.role,name:u.name},process.env.JWT_SECRET||'dev-secret',{expiresIn:'7d'});
