import Review from '../models/Review.js'; import Feedback from '../models/Feedback.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js';
import {isStr,cleanStr,cleanEmail,isEmail,isIntIn} from '../utils/validate.js';
export async function productReviews(req,res){
  const slug=typeof req.params.slug==='string'?req.params.slug.slice(0,200):'';
  const items=dbConnected? await Review.find({productSlug:slug}).sort({createdAt:-1}).lean() : mem.reviews.filter(r=>r.productSlug===slug);
  res.json(items);
}
export async function allReviews(req,res){ res.json(dbConnected? await Review.find().sort({createdAt:-1}).lean() : [...mem.reviews].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))); }
export async function addReview(req,res){
  const productSlug=cleanStr(req.body?.productSlug,200), productName=cleanStr(req.body?.productName,200),
        rating=req.body?.rating, comment=cleanStr(req.body?.comment,1000);
  if(!isStr(productSlug,1,200)||!isIntIn(rating,1,5)||!isStr(comment,1,1000))
    return res.status(400).json({message:'Product, a 1-5 star rating and a comment are required'});
  const data={productSlug,productName,userName:cleanStr(req.user.name,80)||'Customer',email:req.user.email,rating,comment,createdAt:new Date()};
  if(dbConnected){ const r=await Review.create(data); return res.status(201).json(r); }
  const r={_id:'r'+Date.now(),...data}; mem.reviews.unshift(r); res.status(201).json(r);
}
export async function addFeedback(req,res){
  const name=cleanStr(req.body?.name,80), email=cleanEmail(req.body?.email||''),
        topic=cleanStr(req.body?.topic,60)||'General', message=cleanStr(req.body?.message,2000);
  if(!isStr(name,1,80)||!isStr(message,1,2000)||(email&&!isEmail(email)))
    return res.status(400).json({message:'Name, a valid email (if given) and a message are required'});
  const data={name,email,topic,message,createdAt:new Date()};
  if(dbConnected){ const f=await Feedback.create(data); return res.status(201).json(f); }
  const f={_id:'f'+Date.now(),...data}; mem.feedback.unshift(f); res.status(201).json(f);
}
export async function allFeedback(req,res){ res.json(dbConnected? await Feedback.find().sort({createdAt:-1}).lean() : [...mem.feedback].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))); }
