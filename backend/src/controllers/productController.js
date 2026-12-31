import crypto from 'node:crypto';
import Product from '../models/Product.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js';
import {isStr,cleanStr,isIntIn,isNumIn} from '../utils/validate.js'; import {seedProducts} from '../data/products.js';
const CATEGORIES=['laptop','processor','graphics-card','motherboard','ram','storage','monitor','router','cctv','printer','gadget','office','psu','case'];
const strParam=(v)=>typeof v==='string'?v.slice(0,200):'';
export async function listProducts(req,res){
  const q=strParam(req.query.q),category=strParam(req.query.category),brand=strParam(req.query.brand),
        sort=strParam(req.query.sort),featured=req.query.featured;
  const all = dbConnected ? await Product.find().lean() : [...mem.products];
  const deletedSlugs=all.filter(p=>p.deleted).map(p=>p.slug);
  let items=all.filter(p=>!p.deleted);
  if(featured==='true') items=items.filter(p=>p.featured);
  if(category) items=items.filter(p=>p.category===category);
  if(brand) items=items.filter(p=>(p.brand||'').toLowerCase()===brand.toLowerCase());
  if(q) items=items.filter(p=>(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(q.toLowerCase()));
  if(sort==='price-low') items.sort((a,b)=>a.price-b.price); if(sort==='price-high') items.sort((a,b)=>b.price-a.price); if(sort==='popular') items.sort((a,b)=>b.sold-a.sold);
  res.json({count:items.length,products:items,deletedSlugs});
}
export async function getProduct(req,res){
  const slug=strParam(req.params.slug);
  const item = dbConnected ? await Product.findOne({slug}).lean() : mem.products.find(p=>p.slug===slug);
  if(!item||item.deleted) return res.status(404).json({message:'Product not found'}); res.json(item);
}
const MAX_IMAGE_CHARS=600000; // ~450KB binary - resized uploads are far below this
function imageError(image){
  if(!image) return null;
  if(typeof image!=='string') return 'Image must be a URL or uploaded image';
  if(image.startsWith('data:')){
    const m=image.match(/^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/);
    if(!m) return 'Only WebP/JPEG/PNG image uploads are allowed'; // SVG/data:text/html etc. rejected
    if(image.length>MAX_IMAGE_CHARS) return 'Image too large after resize - please use a smaller image';
    // Magic bytes must match the claimed type (label alone is not proof).
    const head=Buffer.from(m[2].slice(0,64),'base64');
    const ok=m[1]==='png'?head.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]))
      :m[1]==='jpeg'?head[0]===0xff&&head[1]===0xd8&&head[2]===0xff
      :head.subarray(0,4).toString('ascii')==='RIFF'&&head.subarray(8,12).toString('ascii')==='WEBP';
    return ok?null:'Image file content does not match its type';
  }
  if(image.length>2048) return 'Image URL is not valid';
  try{ const u=new URL(image); if(!['http:','https:'].includes(u.protocol)||u.username||u.password) return 'Image URL is not valid'; }
  catch{ return 'Image URL is not valid'; }
  return null;
}
export async function createProduct(req,res){
  const b=req.body||{};
  const imgErr=imageError(b.image); if(imgErr) return res.status(400).json({message:imgErr});
  // Whitelist + validate: never pass req.body straight into the model
  // (mass assignment could set rating/sold/featured/slug).
  const name=cleanStr(b.name,160), brand=cleanStr(b.brand,80), category=cleanStr(b.category,40);
  const price=b.price, stock=b.stock??0, oldPrice=(b.oldPrice===null||b.oldPrice===undefined||b.oldPrice==='')?null:b.oldPrice;
  if(!isStr(name,2,160)||!CATEGORIES.includes(category)||!isNumIn(price,1,10000000)||
     !isIntIn(stock,0,100000)||(oldPrice!==null&&!isNumIn(oldPrice,1,10000000)))
    return res.status(400).json({message:'Valid name, category, price and stock are required'});
  const slugBase=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'product';
  const data={slug:`${slugBase}-${crypto.randomBytes(4).toString('hex')}`,name,category,brand,price,oldPrice,discountManual:oldPrice!==null&&oldPrice>price,stock,
    image:typeof b.image==='string'?b.image:'',shortDescription:cleanStr(b.shortDescription,1000),
    featured:false,rating:4.5,reviews:0,sold:0,warranty:cleanStr(b.warranty,120),emiAvailable:Boolean(b.emiAvailable)};
  if(dbConnected){ const p=await Product.create(data); return res.status(201).json(p); }
  const pid='p-'+crypto.randomUUID(); const p={_id:pid,id:pid,...data}; mem.products.unshift(p); res.status(201).json(p);
}
export async function updateProduct(req,res){
  const id=req.params.id, b=req.body||{};
  if(!isStr(id,1,64)) return res.status(400).json({message:'Invalid product id'});
  const patch={};
  if(b.discountPct!==undefined){ const pct=b.discountPct;
    if(!isNumIn(pct,0,90)) return res.status(400).json({message:'Discount must be 0-90%'});
    patch._discountPct=pct; }
  if(b.oldPrice!==undefined){ if(b.oldPrice!==null&&b.oldPrice!==''&&!isNumIn(b.oldPrice,1,10000000))
      return res.status(400).json({message:'Invalid old price'});
    patch.oldPrice=(b.oldPrice===null||b.oldPrice==='')?null:b.oldPrice; }
  if(b.price!==undefined){ if(!isNumIn(b.price,1,10000000)) return res.status(400).json({message:'Invalid price'}); patch.price=b.price; }
  for(const k of ['name','brand','category','shortDescription','image']){ if(b[k]!==undefined){ if(typeof b[k]!=='string'||b[k].length>200000) return res.status(400).json({message:'Invalid '+k}); patch[k]=b[k].trim(); } }
  if(patch.category&&!/^[a-z-]{2,30}$/.test(patch.category)) return res.status(400).json({message:'Invalid category'});
  if(b.stock!==undefined){ if(!Number.isInteger(b.stock)||b.stock<0||b.stock>100000) return res.status(400).json({message:'Invalid stock'}); patch.stock=b.stock; }
  const apply=p=>{ if(!p) return null; const price=patch.price??p.price;
    if(patch._discountPct!==undefined){ p.oldPrice=patch._discountPct>0?Math.round(price/(1-patch._discountPct/100)):null; }
    else if('oldPrice' in patch) p.oldPrice=patch.oldPrice;
    if(patch.price!==undefined) p.price=price;
    for(const k of ['name','brand','category','shortDescription','image','stock']) if(patch[k]!==undefined) p[k]=patch[k];
    p.discountManual=!!(p.oldPrice&&p.oldPrice>p.price); return p; };
  if(dbConnected){ if(!/^[a-f0-9]{24}$/i.test(id)) return res.status(404).json({message:'Product not found'});
    const p=await Product.findById(id); if(!p||p.deleted) return res.status(404).json({message:'Product not found'});
    apply(p); await p.save(); return res.json(p); }
  const p=mem.products.find(x=>String(x._id)===id||String(x.id)===id);
  if(!p||p.deleted) return res.status(404).json({message:'Product not found'}); res.json(apply(p));
}
export async function deleteProduct(req,res){
  // Admin-only route. Accepts a Mongo id or a product slug (shop cards send
  // the slug, so catalog/fallback products can be removed too). Soft delete:
  // the row stays as a tombstone so seed sync / frontend fallback catalog
  // cannot resurrect a removed product, and listProducts reports its slug.
  const id=req.params.id;
  if(!isStr(id,1,200)||!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(id))
    return res.status(400).json({message:'Invalid product id'});
  if(dbConnected){
    const p=/^[a-f0-9]{24}$/i.test(id)?await Product.findById(id):await Product.findOne({slug:id});
    if(p){ if(p.deleted) return res.status(404).json({message:'Product not found'});
      p.deleted=true; p.stock=0; await p.save();
      return res.json({message:'Product removed',slug:p.slug}); }
    const seed=seedProducts.find(s=>s.slug===id);
    if(!seed) return res.status(404).json({message:'Product not found'});
    await Product.create({...seed,deleted:true,stock:0}); // tombstone only
    return res.json({message:'Product removed',slug:id});
  }
  const p=mem.products.find(x=>String(x._id)===id||String(x.id)===id||x.slug===id);
  if(!p||p.deleted) return res.status(404).json({message:'Product not found'});
  p.deleted=true; p.stock=0;
  res.json({message:'Product removed',slug:p.slug});
}
