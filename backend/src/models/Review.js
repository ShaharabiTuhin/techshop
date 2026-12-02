import mongoose from 'mongoose';
const s=new mongoose.Schema({
  productSlug:String,
  productName:String,
  userName:String,
  name:String,
  email:String,
  rating:{type:Number,min:1,max:5},
  comment:String
},{timestamps:true});
export default mongoose.models.Review||mongoose.model('Review',s);
