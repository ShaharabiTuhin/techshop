import crypto from 'node:crypto';
import Offer from '../models/Offer.js'; import {dbConnected} from '../config/db.js';
const PLACEMENTS=['hero','top-deals','top-brands','daily-offers','featured','category-banner'];
const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
// Offer links are internal only: no javascript:/data:/protocol-relative or
// external URLs can be stored and later rendered as a home-page link.
const safeTo=v=>{ const t=str(v,300);
  return /^\/(?!\/)[^\s\\]*$/.test(t)&&!/^[\x00-\x1f]/.test(t)?t:'/shop'; };
// Same image rule as products: http(s) URL without credentials, or a
// WebP/JPEG/PNG data URL (no SVG). Anything else is dropped, not stored.
const safeImage=v=>{ const t=str(v,200000); if(!t) return '';
  if(t.startsWith('data:')) return /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(t)?t:'';
  if(t.length>2048) return '';
  try{ const u=new URL(t); return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?t:''; }
  catch{ return ''; } };
const num=(v,min,max)=>{ const n=typeof v==='number'||typeof v==='string'?Number(v):NaN;
  return Number.isFinite(n)?Math.min(max,Math.max(min,n)):0; };
const clean=o=>{
  if(!o||typeof o!=='object'||Array.isArray(o)) return null;
  const id=/^[A-Za-z0-9_-]{1,64}$/.test(o.id||'')?o.id:'o-'+crypto.randomUUID();
  return {id,placement:PLACEMENTS.includes(o.placement)?o.placement:'hero',
    eyebrow:str(o.eyebrow,120),title:str(o.title,160),sub:str(o.sub,400),
    cta:str(o.cta,60)||'Shop now',to:safeTo(o.to),cat:str(o.cat,60),brand:str(o.brand,80),
    price:num(o.price,0,10000000),discountPct:num(o.discountPct,0,90),
    image:safeImage(o.image),productSlug:str(o.productSlug,160)};
};
export async function listOffers(req,res){
  if(!dbConnected) return res.json({offers:[]}); // frontend uses local/default offers
  try{ const offers=await Offer.find().limit(80).lean(); res.json({offers:offers.map(clean).filter(Boolean)}); }
  catch{ res.json({offers:[]}); }
}
export async function replaceOffers(req,res){
  if(!Array.isArray(req.body?.offers)) return res.status(400).json({message:'offers array required'});
  let list=req.body.offers.slice(0,80).map(clean).filter(Boolean);
  const per={},seen=new Set();
  list=list.filter(o=>{ if(seen.has(o.id)) o.id='o-'+crypto.randomUUID(); seen.add(o.id);
    per[o.placement]=(per[o.placement]||0)+1;
    return per[o.placement]<=(o.placement==='daily-offers'?20:10); }); // daily max 20, others max 10
  if(!dbConnected) return res.status(503).json({message:'Database not connected — offers saved locally only'});
  try{ await Offer.deleteMany({}); if(list.length) await Offer.insertMany(list); }
  catch{ return res.status(503).json({message:'Could not save offers to the database'}); }
  res.json({ok:true,offers:list});
}
