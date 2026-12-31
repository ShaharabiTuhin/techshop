import Offer from '../models/Offer.js';
const PLACEMENTS=['hero','top-deals','top-brands','daily-offers','featured','category-banner'];
const clean=o=>({id:String(o.id||Date.now()).slice(0,64),
  placement:PLACEMENTS.includes(o.placement)?o.placement:'hero',
  eyebrow:String(o.eyebrow||'').slice(0,120),title:String(o.title||'').slice(0,160),
  sub:String(o.sub||'').slice(0,400),cta:String(o.cta||'Shop now').slice(0,60),
  to:String(o.to||'/shop').slice(0,300),cat:String(o.cat||'').slice(0,60),brand:String(o.brand||'').slice(0,80),price:Math.max(0,Number(o.price)||0),discountPct:Math.min(90,Math.max(0,Number(o.discountPct)||0)),
  image:String(o.image||'').slice(0,200000),productSlug:String(o.productSlug||'').slice(0,160)});
export async function listOffers(req,res){
  try{ const offers=await Offer.find().lean(); res.json({offers}); }
  catch{ res.json({offers:[]}); }
}
export async function replaceOffers(req,res){
  let list=Array.isArray(req.body?.offers)?req.body.offers.slice(0,60).map(clean):null;
  if(list){ const per={}; list=list.filter(o=>{ per[o.placement]=(per[o.placement]||0)+1; return per[o.placement]<=10; }); }
  if(!list) return res.status(400).json({message:'offers array required'});
  await Offer.deleteMany({}); if(list.length) await Offer.insertMany(list);
  res.json({ok:true,offers:list});
}
