import mongoose from 'mongoose';
const s=new mongoose.Schema({name:String,email:{type:String,unique:true},passwordHash:String,firebaseUid:String,role:{type:String,enum:['customer','admin'],default:'customer'},phone:String,address:String},{timestamps:true});
export default mongoose.models.User||mongoose.model('User',s);
