import Review from '../models/Review.js';
import Feedback from '../models/Feedback.js';
import {dbConnected} from '../config/db.js';
import {mem} from '../utils/store.js';
import {isDemoIdentity} from '../utils/demo.js';

export async function productReviews(req,res){
  const items=dbConnected
    ? await Review.find({productSlug:req.params.slug}).sort({createdAt:-1}).lean()
    : mem.reviews.filter(review=>review.productSlug===req.params.slug);
  res.json(items);
}

export async function allReviews(req,res){
  const items=dbConnected
    ? await Review.find().sort({createdAt:-1}).lean()
    : [...mem.reviews].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  res.json(items);
}

export async function addReview(req,res){
  if(isDemoIdentity(req.user)) return res.status(403).json({message:'Demo accounts are read-only. Sign in with a customer account to submit a review.'});
  const {productSlug,productName,rating,comment}=req.body||{};
  const score=Number(rating);
  if(typeof comment!=='string'||!comment.trim()||!Number.isInteger(score)||score<1||score>5){
    return res.status(400).json({message:'A comment and a rating from 1 to 5 are required'});
  }
  const data={
    productSlug:productSlug||'',
    productName:productName||'General',
    userName:req.user.name||'Customer',
    name:req.user.name||'Customer',
    email:req.user.email,
    rating:score,
    comment:comment.trim(),
    createdAt:new Date()
  };
  if(dbConnected) return res.status(201).json(await Review.create(data));
  const review={_id:'r'+Date.now(),...data};
  mem.reviews.unshift(review);
  res.status(201).json(review);
}

export async function addFeedback(req,res){
  const {name,email,topic,type,message}=req.body||{};
  if(typeof name!=='string'||!name.trim()||typeof message!=='string'||!message.trim()) return res.status(400).json({message:'Name and message are required'});
  const feedback={
    name:name.trim(),email:email||'',topic:topic||type||'General',type:type||topic||'General',
    message:message.trim(),status:'New',createdAt:new Date()
  };
  if(dbConnected) return res.status(201).json(await Feedback.create(feedback));
  const item={_id:'f'+Date.now(),...feedback};
  mem.feedback.unshift(item);
  res.status(201).json(item);
}

export async function allFeedback(req,res){
  const items=dbConnected
    ? await Feedback.find().sort({createdAt:-1}).lean()
    : [...mem.feedback].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  res.json(items);
}

export async function updateFeedbackStatus(req,res){
  const {status}=req.body||{};
  if(!['New','In Review','Resolved'].includes(status)) return res.status(400).json({message:'Invalid feedback status'});
  if(dbConnected){
    const item=await Feedback.findByIdAndUpdate(req.params.id,{status},{new:true,runValidators:true});
    if(!item) return res.status(404).json({message:'Feedback not found'});
    return res.json(item);
  }
  const item=mem.feedback.find(feedback=>feedback._id===req.params.id);
  if(!item) return res.status(404).json({message:'Feedback not found'});
  item.status=status;
  res.json(item);
}
