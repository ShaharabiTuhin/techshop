import mongoose from 'mongoose';
const s=new mongoose.Schema({user:Object,email:String,items:Array,total:Number,payment:{type:String,default:'Cash on Delivery'},paymentStatus:{type:String,default:'Unpaid'},status:{type:String,default:'Pending'},stockRestored:{type:Boolean,default:false},address:String,phone:String},{timestamps:true});
export default mongoose.models.Order||mongoose.model('Order',s);
