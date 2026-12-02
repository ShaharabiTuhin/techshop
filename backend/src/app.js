import './config/env.js';
import express from 'express';
import cors from 'cors';
import {connectDB} from './config/db.js';
import {initFirebase} from './config/firebase.js';
import api from './routes/api.js';
import Product from './models/Product.js';
import {seedProducts} from './data/products.js';

export const app=express();
let initialization=null;

export async function initializeBackend(){
  if(!initialization){
    initialization=(async()=>{
      const connected=await connectDB(process.env.MONGODB_URI);
      initFirebase();
      if(connected&&(await Product.countDocuments())===0){
        await Product.insertMany(seedProducts);
        console.log('[seed] Inserted',seedProducts.length,'products');
      }
    })().catch(error=>{
      initialization=null;
      throw error;
    });
  }
  return initialization;
}

app.set('trust proxy',1);
const allowedOrigins=new Set((process.env.CLIENT_URL||'http://localhost:5173').split(',').map(origin=>origin.trim()).filter(Boolean));
if(process.env.NODE_ENV!=='production'){
  allowedOrigins.add('http://localhost:5173');
  allowedOrigins.add('http://127.0.0.1:5173');
}
app.use(cors({
  origin:(origin,callback)=>callback(null,!origin||allowedOrigins.has(origin)),
  credentials:true
}));
app.use(express.json({limit:'2mb'}));
app.use(async(req,res,next)=>{
  try{
    await initializeBackend();
    next();
  }catch(error){
    next(error);
  }
});
app.use('/api',api);
app.use((error,req,res,next)=>{
  console.error(error);
  res.status(500).json({message:'Server error'});
});

export default app;
