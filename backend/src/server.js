import 'dotenv/config'; import express from 'express'; import cors from 'cors';
import {connectDB} from './config/db.js'; import {initFirebase} from './config/firebase.js'; import api from './routes/api.js';
import Product from './models/Product.js'; import {seedProducts} from './data/products.js';
const app=express();
app.disable('x-powered-by');
// Set TRUST_PROXY=1 only behind a trusted proxy (Render/Vercel) so the
// rate limiter sees the real client IP.
if(process.env.TRUST_PROXY==='1') app.set('trust proxy',1);
// CORS: exact allowlist from CLIENT_URL (comma-separated for several origins).
// No wildcard reflection; credentials only for listed origins.
const origins=(process.env.CLIENT_URL||'http://localhost:5173').split(',').map(s=>s.trim()).filter(Boolean);
app.use(cors({origin:(origin,cb)=>cb(null,!origin||origins.includes(origin)),credentials:true,
  methods:['GET','POST','PUT','PATCH','DELETE'],allowedHeaders:['Content-Type','Authorization']}));
app.use((req,res,next)=>{ // basic security headers for the API
  res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
           'Content-Security-Policy':"default-src 'none'",'Cache-Control':'no-store',
           'Permissions-Policy':'camera=(), microphone=(), geolocation=()'});
  if(req.secure||req.headers['x-forwarded-proto']==='https')
    res.set('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  next(); });
app.use(express.json({limit:'1mb'}));
app.use('/api',api);
app.use((err,req,res,next)=>{
  if(err?.type==='entity.too.large') return res.status(413).json({message:'Request too large'});
  if(err instanceof SyntaxError) return res.status(400).json({message:'Invalid JSON'});
  console.error(err); res.status(500).json({message:'Server error'}); // generic - no stack/details to client
});
const port=process.env.PORT||5000;
const connected=await connectDB(process.env.MONGODB_URI); initFirebase();
if(connected){ // Catalog sync: insert seed products by slug only when missing
  // ($setOnInsert), so admin price/name/stock edits to existing products are
  // NEVER overwritten on restart/deploy, and admin-added products are never
  // touched or deleted. New seed products still appear automatically.
  const ops=seedProducts.map(p=>({updateOne:{filter:{slug:p.slug},update:{$setOnInsert:p},upsert:true}}));
  const r=await Product.bulkWrite(ops); console.log('[seed] Catalog synced:',seedProducts.length,'products,',r.upsertedCount,'new'); }
app.listen(port,()=>console.log(`TechShop BD API running on http://localhost:${port}`));
