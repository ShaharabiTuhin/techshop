import '../config/env.js'; import mongoose from 'mongoose'; import Product from '../models/Product.js'; import {seedProducts} from '../data/products.js';
await mongoose.connect(process.env.MONGODB_URI); await Product.deleteMany({}); await Product.insertMany(seedProducts); console.log('Seeded',seedProducts.length,'products'); await mongoose.disconnect();
