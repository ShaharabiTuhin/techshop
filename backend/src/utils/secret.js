import crypto from 'node:crypto';
// JWT secret must come from the environment in production. If it is missing
// we generate an ephemeral per-process secret instead of using a known
// hard-coded fallback, so tokens can never be forged with a public value.
// (Tokens then stop working on restart / across instances — set JWT_SECRET.)
let ephemeral=null;
export function jwtSecret(){
  const s=process.env.JWT_SECRET;
  if(s&&s.length>=32) return s;
  if(s) console.warn('[auth] JWT_SECRET is shorter than 32 characters — use a long random value.');
  if(!ephemeral){ ephemeral=crypto.randomBytes(48).toString('hex'); console.warn('[auth] JWT_SECRET not set — using an ephemeral secret. Set JWT_SECRET (32+ chars) in backend/.env / hosting env.'); }
  return ephemeral;
}
