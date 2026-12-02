import Product from '../models/Product.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js';
export async function listProducts(req,res){
  const {q='',category='',brand='',sort='',featured}=req.query;
  let items = dbConnected ? await Product.find().lean() : [...mem.products];
  if(featured==='true') items=items.filter(p=>p.featured);
  if(category) items=items.filter(p=>p.category===category);
  if(brand) items=items.filter(p=>p.brand.toLowerCase()===brand.toLowerCase());
  if(q) items=items.filter(p=>(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(q.toLowerCase()));
  if(sort==='price-low') items.sort((a,b)=>a.price-b.price); if(sort==='price-high') items.sort((a,b)=>b.price-a.price); if(sort==='popular') items.sort((a,b)=>b.sold-a.sold);
  res.json({count:items.length,products:items});
}
export async function getProduct(req,res){
  const item = dbConnected ? await Product.findOne({slug:req.params.slug}).lean() : mem.products.find(p=>p.slug===req.params.slug);
  if(!item) return res.status(404).json({message:'Product not found'}); res.json(item);
}
export async function createProduct(req,res){
  if(dbConnected){ const p=await Product.create(req.body); return res.status(201).json(p); }
  const p={_id:String(Date.now()),id:String(Date.now()),rating:4.5,reviews:0,sold:0,...req.body,slug:(req.body.name||'product').toLowerCase().replace(/[^a-z0-9]+/g,'-')}; mem.products.unshift(p); res.status(201).json(p);
}
export async function deleteProduct(req,res){
  if(dbConnected) await Product.findByIdAndDelete(req.params.id); else mem.products=mem.products.filter(p=>String(p._id)!==req.params.id&&String(p.id)!==req.params.id);
  res.json({message:'Deleted'});
}

export async function updateProduct(req,res){
  if(dbConnected){
    const p=await Product.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});
    if(!p) return res.status(404).json({message:'Product not found'});
    return res.json(p);
  }
  const index=mem.products.findIndex(p=>String(p._id)===req.params.id||String(p.id)===req.params.id);
  if(index<0) return res.status(404).json({message:'Product not found'});
  mem.products[index]={...mem.products[index],...req.body};
  res.json(mem.products[index]);
}
