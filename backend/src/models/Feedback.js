import mongoose from 'mongoose';
const s=new mongoose.Schema({
  name:String,
  email:String,
  topic:{type:String,default:'General'},
  type:String,
  message:String,
  status:{type:String,default:'New'}
},{timestamps:true});
export default mongoose.models.Feedback||mongoose.model('Feedback',s);
