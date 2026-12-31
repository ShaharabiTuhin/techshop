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
  const catalog=dbConnected? await Product.find({slug:{$in:[...wanted.keys()]}}).lean()
                             : mem.products.filter(p=>wanted.has(p.slug));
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
  // paymentStatus is never client-set: bKash/Card are not verified online,
  // so every order starts Unpaid (COD = pay on delivery) until admin confirms.
  const data={user:{id:String(req.user.id),email:req.user.email},email:req.user.email,items:lines,total,address,phone,payment,paymentStatus:'Unpaid',status:'Pending',createdAt:new Date()};
  if(dbConnected){ const o=await Order.create(data); return res.status(201).json(o); }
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
export async function updateOrderStatus(req,res){
  const status=req.body?.status, id=req.params.id;
  if(!STATUSES.includes(status)||!isStr(id,1,64)) return res.status(400).json({message:'Invalid order status'});
  if(dbConnected){
    if(!/^[a-f0-9]{24}$/i.test(id)) return res.status(404).json({message:'Order not found'});
    const o=await Order.findByIdAndUpdate(id,{status},{new:true}).lean();
    if(!o) return res.status(404).json({message:'Order not found'});
    return res.json(o);
  }
  const o=mem.orders.find(x=>String(x._id)===id);
  if(!o) return res.status(404).json({message:'Order not found'});
  o.status=status; res.json(o);
}
export async function stats(req,res){
  const products=dbConnected? await Product.find().lean() : mem.products;
  const orders=dbConnected? await Order.find().lean() : mem.orders;
  const byCategory={}; for(const pr of products){ byCategory[pr.category]=byCategory[pr.category]||{products:0,stock:0,inventoryValue:0,soldUnits:0}; const c=byCategory[pr.category]; c.products++; c.stock+=pr.stock||0; c.inventoryValue+=pr.price*(pr.stock||0); c.soldUnits+=pr.sold||0; }
  const byStatus={}; for(const o of orders) byStatus[o.status]=(byStatus[o.status]||0)+1;
  res.json({products:products.length,totalStock:products.reduce((s,p)=>s+(p.stock||0),0),inventoryValue:products.reduce((s,p)=>s+p.price*(p.stock||0),0),
    lowStock:products.filter(p=>p.stock<12).map(p=>({name:p.name,category:p.category,stock:p.stock})),topProducts:[...products].sort((a,b)=>b.sold-a.sold).slice(0,5).map(p=>({name:p.name,sold:p.sold,revenue:p.sold*p.price})),
    orders:orders.length,revenue:orders.reduce((s,o)=>s+(o.total||0),0),ordersByStatus:byStatus,byCategory,
    customers:new Set(orders.map(o=>o.email)).size,reviews:mem.reviews.length,feedback:mem.feedback.length,demoMode:!dbConnected});
}
