import 'dotenv/config'; import mongoose from 'mongoose'; import Product from '../models/Product.js'; import {seedProducts} from '../data/products.js';
// Safe seed: upserts by slug, never deletes admin-added products.
await mongoose.connect(process.env.MONGODB_URI);
const ops=seedProducts.map(p=>({updateOne:{filter:{slug:p.slug},update:{$set:p},upsert:true}}));
const r=await Product.bulkWrite(ops);
console.log('Seeded',seedProducts.length,'products ('+r.upsertedCount+' new, rest updated)');
await mongoose.disconnect();
