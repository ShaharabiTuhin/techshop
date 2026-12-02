import mongoose from 'mongoose';
const s=new mongoose.Schema({slug:{type:String,unique:true},name:String,category:String,brand:String,price:Number,oldPrice:Number,stock:Number,image:String,shortDescription:String,featured:Boolean,rating:Number,reviews:Number,sold:Number,warranty:String,emiAvailable:Boolean,specs:Object},{timestamps:true});
export default mongoose.models.Product||mongoose.model('Product',s);
