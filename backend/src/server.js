import './config/env.js'; import express from 'express'; import cors from 'cors';
import {connectDB} from './config/db.js'; import {initFirebase} from './config/firebase.js'; import api from './routes/api.js';
import Product from './models/Product.js'; import {seedProducts} from './data/products.js';
const app=express(); app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173',credentials:true})); app.use(express.json({limit:'2mb'}));
app.use('/api',api); app.use((err,req,res,next)=>{console.error(err); res.status(500).json({message:'Server error'})});
const port=process.env.PORT||5000;
const connected=await connectDB(process.env.MONGODB_URI); initFirebase();
if(connected && (await Product.countDocuments())===0){ await Product.insertMany(seedProducts); console.log('[seed] Inserted',seedProducts.length,'products'); }
app.listen(port,()=>console.log(`TechShop BD API running on http://localhost:${port}`));
