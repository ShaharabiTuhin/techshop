import Order from '../models/Order.js'; import Product from '../models/Product.js';
import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js';
import crypto from 'node:crypto';
import {isStr,cleanStr,isIntIn} from '../utils/validate.js';
const PAYMENTS=['Cash on Delivery','bKash','Card / EMI'];
const STATUSES=['Pending','Confirmed','Delivered','Cancelled'];
export async function createOrder(req,res){
  const items=req.body?.items, address=cleanStr(req.body?.address,300),
        phone=cleanStr(req.body?.phone,20), payment=req.body?.payment||'Cash on Delivery';
  if(!Array.isArray(items)||items.length<1||items.length>50) return res.status(400).json({message:'Cart is empty'});
  if(!isStr(address,5,300)||!/^[+0-9][0-9 -]{6,19}$/.test(phone)||!PAYMENTS.includes(payment))
    return res.status(400).json({message:'Valid address, phone and payment method required'});
  // Merge duplicate slugs; quantity is the only client value we trust.
  const wanted=new Map();
  for(const it of items){
    if(!isStr(it?.slug,1,200)||!isIntIn(it?.qty,1,20)) return res.status(400).json({message:'Invalid cart item'});
    wanted.set(it.slug,(wanted.get(it.slug)||0)+it.qty);
    if(wanted.get(it.slug)>20) return res.status(400).json({message:'Maximum 20 units per product per order'});
  }
  // Prices/names come from the server catalog - client-sent price/total are
  // ignored, so a tampered cart cannot change what an order costs.
  const catalog=dbConnected? await Product.find({slug:{$in:[...wanted.keys()]},deleted:{$ne:true}}).lean()
                             : mem.products.filter(p=>wanted.has(p.slug)&&!p.deleted);
  const bySlug=new Map(catalog.map(p=>[p.slug,p]));
  const lines=[]; let subtotal=0;
  for(const [slug,qty] of wanted){
    const p=bySlug.get(slug);
    if(!p) return res.status(400).json({message:'A cart item is no longer available'});
    if(!Number.isFinite(p.stock)||qty>p.stock) return res.status(400).json({message:`Only ${Math.max(0,p.stock||0)} left in stock: ${p.name}`});
    lines.push({slug,name:p.name,price:p.price,qty});
    subtotal+=p.price*qty;
  }
  const total=subtotal+(subtotal>50000?0:120); // same delivery rule as the cart UI
  // Sell/order auto-decreases stock server-side (atomic per product in DB
  // mode: stock>=qty guard, so two buyers cannot oversell the last unit;
  // partial decrements roll back). sold count rises with it.
  const reserved=[];
  const rollback=async()=>{ for(const l of reserved){
    if(dbConnected) await Product.updateOne({slug:l.slug},{$inc:{stock:l.qty,sold:-l.qty}});
    else { const p=mem.products.find(x=>x.slug===l.slug); if(p){p.stock+=l.qty; p.sold=Math.max(0,(p.sold||0)-l.qty);} } } };
  for(const l of lines){
    if(dbConnected){
      const r=await Product.findOneAndUpdate({slug:l.slug,deleted:{$ne:true},stock:{$gte:l.qty}},
        {$inc:{stock:-l.qty,sold:l.qty}},{new:true});
      if(!r){ await rollback();
        return res.status(400).json({message:'Not enough stock left: '+l.name}); }
    } else { const p=mem.products.find(x=>x.slug===l.slug); p.stock-=l.qty; p.sold=(p.sold||0)+l.qty; }
    reserved.push(l);
  }
  // paymentStatus is never client-set: bKash/Card are not verified online,
  // so every order starts Unpaid (COD = pay on delivery) until admin confirms.
  const data={user:{id:String(req.user.id),email:req.user.email},email:req.user.email,items:lines,total,address,phone,payment,paymentStatus:'Unpaid',status:'Pending',stockRestored:false,createdAt:new Date()};
  if(dbConnected){ try{ const o=await Order.create(data); return res.status(201).json(o); }
    catch(e){ await rollback(); throw e; } }
  const o={_id:'o-'+crypto.randomUUID(),...data}; mem.orders.unshift(o); res.status(201).json(o);
}
// Ownership: a customer only ever sees orders whose user.id is their own.
// There is deliberately no GET /orders/:id endpoint, so guessing another
// customer's order id returns nothing (404 from the router).
export async function myOrders(req,res){
  const items=dbConnected? await Order.find({'user.id':String(req.user.id)}).sort({createdAt:-1}).limit(200).lean()
                           : mem.orders.filter(o=>String(o.user.id)===String(req.user.id)).slice(0,200);
  res.json(items);
}
export async function allOrders(req,res){ res.json(dbConnected? await Order.find().sort({createdAt:-1}).limit(500).lean() : mem.orders.slice(0,500)); }
async function adjustStock(items,dir){ // dir -1 reserve, +1 restore
  const done=[];
  for(const l of items||[]){
    if(dbConnected){
      const filter=dir<0?{slug:l.slug,deleted:{$ne:true},stock:{$gte:l.qty}}:{slug:l.slug};
      const r=await Product.findOneAndUpdate(filter,{$inc:{stock:dir*l.qty,sold:-dir*l.qty}},{new:true});
      if(!r){ for(const d of done) await Product.updateOne({slug:d.slug},{$inc:{stock:-dir*d.qty,sold:dir*d.qty}});
        return false; }
    } else { const p=mem.products.find(x=>x.slug===l.slug);
      if(!p) continue; if(dir<0&&p.stock<l.qty){ for(const d of done){const q=mem.products.find(x=>x.slug===d.slug); q.stock-=dir*d.qty; q.sold=Math.max(0,(q.sold||0)+dir*d.qty);} return false; }
      p.stock+=dir*l.qty; p.sold=Math.max(0,(p.sold||0)-dir*l.qty); }
    done.push(l);
  }
  return true;
}
export async function updateOrderStatus(req,res){
  const status=req.body?.status, id=req.params.id;
  if(!STATUSES.includes(status)||!isStr(id,1,64)) return res.status(400).json({message:'Invalid order status'});
  let o;
  if(dbConnected){
    if(!/^[a-f0-9]{24}$/i.test(id)) return res.status(404).json({message:'Order not found'});
    o=await Order.findById(id); if(!o) return res.status(404).json({message:'Order not found'});
  } else { o=mem.orders.find(x=>String(x._id)===id);
    if(!o) return res.status(404).json({message:'Order not found'}); }
  // Cancelling returns the reserved units to stock exactly once
  // (stockRestored flag); un-cancelling reserves them again if available.
  if(status==='Cancelled'&&o.status!=='Cancelled'&&!o.stockRestored){
    await adjustStock(o.items,+1); o.stockRestored=true;
  } else if(status!=='Cancelled'&&o.status==='Cancelled'&&o.stockRestored){
    if(!await adjustStock(o.items,-1))
      return res.status(400).json({message:'Not enough stock to re-open this order'});
    o.stockRestored=false;
  }
  o.status=status;
  if(dbConnected) await o.save();
  res.json(o);
}
export async function stats(req,res){
  const products=(dbConnected? await Product.find().lean() : mem.products).filter(p=>!p.deleted);
  const orders=dbConnected? await Order.find().lean() : mem.orders;
  const byCategory={}; for(const pr of products){ byCategory[pr.category]=byCategory[pr.category]||{products:0,stock:0,inventoryValue:0,soldUnits:0}; const c=byCategory[pr.category]; c.products++; c.stock+=pr.stock||0; c.inventoryValue+=pr.price*(pr.stock||0); c.soldUnits+=pr.sold||0; }
  const byStatus={}; for(const o of orders) byStatus[o.status]=(byStatus[o.status]||0)+1;
  res.json({products:products.length,totalStock:products.reduce((s,p)=>s+(p.stock||0),0),inventoryValue:products.reduce((s,p)=>s+p.price*(p.stock||0),0),
    lowStock:products.filter(p=>p.stock<12).map(p=>({name:p.name,category:p.category,stock:p.stock})),topProducts:[...products].sort((a,b)=>b.sold-a.sold).slice(0,5).map(p=>({name:p.name,sold:p.sold,revenue:p.sold*p.price})),
    orders:orders.length,revenue:orders.reduce((s,o)=>s+(o.total||0),0),ordersByStatus:byStatus,byCategory,
    customers:new Set(orders.map(o=>o.email)).size,reviews:mem.reviews.length,feedback:mem.feedback.length,demoMode:!dbConnected});
}
