import mongoose from 'mongoose';
const offerSchema=new mongoose.Schema({
  id:{type:String,required:true},placement:{type:String,enum:['hero','top-deals','top-brands','daily-offers','featured','category-banner'],default:'hero'},
  eyebrow:String,title:String,sub:String,cta:String,to:String,cat:String,brand:String,price:Number,discountPct:Number,image:String,productSlug:String,
},{timestamps:true});
export default mongoose.model('Offer',offerSchema);
