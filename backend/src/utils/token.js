import jwt from 'jsonwebtoken';

export function getTokenSecret(){
  if(process.env.JWT_SECRET) return process.env.JWT_SECRET;
  return process.env.NODE_ENV==='production'?null:'dev-secret';
}

export const signToken=(u)=>{
  const secret=getTokenSecret();
  if(!secret) throw new Error('JWT_SECRET must be configured in production');
  return jwt.sign({id:u._id||u.id,email:u.email,role:u.role,name:u.name,demo:u.demo===true},secret,{expiresIn:'7d'});
};
