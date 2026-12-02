import Order from '../models/Order.js'; import Product from '../models/Product.js'; import Review from '../models/Review.js'; import Feedback from '../models/Feedback.js'; import {dbConnected} from '../config/db.js'; import {mem} from '../utils/store.js';
import {isDemoIdentity} from '../utils/demo.js';
export async function createOrder(req,res){
  if(isDemoIdentity(req.user)) return res.status(403).json({message:'Demo accounts are read-only. Sign in with a customer account to place an order.'});
  const {items,address,phone,payment='Cash on Delivery'}=req.body||{};
  if(!Array.isArray(items)||!items.length) return res.status(400).json({message:'Cart is empty'});
  if(typeof address!=='string'||!address.trim()||typeof phone!=='string'||!phone.trim()) return res.status(400).json({message:'Delivery address and phone are required'});
  if(payment!=='Cash on Delivery') return res.status(409).json({message:'Online payment methods are coming soon. Choose Cash on Delivery for now.'});
  const requestedQuantities=new Map();
  for(const item of items){
    const slug=typeof item?.slug==='string'?item.slug.trim():'';
    const qty=Number(item?.qty);
    if(!slug||!Number.isSafeInteger(qty)||qty<1) return res.status(400).json({message:'Cart items must have a product and a valid quantity'});
    requestedQuantities.set(slug,(requestedQuantities.get(slug)||0)+qty);
  }
  const requestedItems=[...requestedQuantities].map(([slug,qty])=>({slug,qty}));
  const catalog=dbConnected
    ? await Product.find({slug:{$in:requestedItems.map(item=>item.slug)}}).lean()
    : mem.products;
  const productsBySlug=new Map(catalog.map(product=>[product.slug,product]));
  const orderItems=[];
  let subtotal=0;
  for(const item of requestedItems){
    const product=productsBySlug.get(item.slug);
    if(!product) return res.status(400).json({message:`Product "${item.slug}" is no longer available`});
    if(item.qty>Number(product.stock||0)) return res.status(409).json({message:`Not enough stock for "${product.name}"`});
    const price=Number(product.price);
    if(!Number.isFinite(price)||price<0) return res.status(500).json({message:'Product pricing is unavailable'});
    orderItems.push({slug:product.slug,name:product.name,image:product.image,price,qty:item.qty});
    subtotal+=price*item.qty;
  }
  const delivery=subtotal>50000?0:120;
  const total=subtotal+delivery;
  if(!dbConnected){
    for(const item of requestedItems){
      const product=productsBySlug.get(item.slug);
      product.stock-=item.qty;
    }
  }
  const data={user:{id:req.user.id,email:req.user.email},email:req.user.email,items:orderItems,total,address,phone,payment,status:'Pending',createdAt:new Date()};
  if(dbConnected){ const o=await Order.create(data); return res.status(201).json(o); }
  const o={_id:String(Date.now()),...data}; mem.orders.unshift(o); res.status(201).json(o);
}
export async function myOrders(req,res){
  const items=dbConnected? await Order.find({'user.id':req.user.id}).sort({createdAt:-1}).lean() : mem.orders.filter(o=>o.user.id===req.user.id);
  res.json(items);
}
export async function allOrders(req,res){ res.json(dbConnected? await Order.find().sort({createdAt:-1}).lean() : mem.orders); }
export async function stats(req,res){
  const products=dbConnected?await Product.find().lean():mem.products;
  const orders=dbConnected?await Order.find().lean():mem.orders;
  const reviews=dbConnected?await Review.find().lean():mem.reviews;
  const feedback=dbConnected?await Feedback.find().lean():mem.feedback;
  const stockUnits=products.reduce((sum,p)=>sum+(Number(p.stock)||0),0);
  const revenue=orders.reduce((sum,o)=>sum+(Number(o.total)||0),0);
  const paidRevenue=orders.filter(o=>['Paid','Completed','Delivered'].includes(o.status)).reduce((sum,o)=>sum+(Number(o.total)||0),0);
  const categories=[...new Set(products.map(p=>p.category))].map(category=>{
    const items=products.filter(p=>p.category===category);
    return {category,products:items.length,stock:items.reduce((sum,p)=>sum+(Number(p.stock)||0),0),value:items.reduce((sum,p)=>sum+(Number(p.price)||0)*(Number(p.stock)||0),0)};
  });
  const byCategory=Object.fromEntries(categories.map(c=>[c.category,{products:c.products,stock:c.stock,inventoryValue:c.value,soldUnits:products.filter(p=>p.category===c.category).reduce((sum,p)=>sum+(Number(p.sold)||0),0)}]));
  const ordersByStatus={}; for(const order of orders) ordersByStatus[order.status]=(ordersByStatus[order.status]||0)+1;
  const lowStockProducts=products.filter(p=>(Number(p.stock)||0)<12).map(p=>({name:p.name,category:p.category,stock:Number(p.stock)||0}));
  const topProducts=[...products].sort((a,b)=>(Number(b.sold)||0)-(Number(a.sold)||0)).slice(0,5).map(p=>({name:p.name,sold:Number(p.sold)||0,revenue:(Number(p.sold)||0)*(Number(p.price)||0)}));
  res.json({
    products:products.length,orders:orders.length,revenue,paidRevenue,stockUnits,lowStock:products.filter(p=>(Number(p.stock)||0)<=5).length,
    reviews:reviews.length,feedback:feedback.filter(f=>(f.status||'New')==='New').length,categories,demoMode:!dbConnected,
    totalStock:stockUnits,inventoryValue:products.reduce((sum,p)=>sum+(Number(p.price)||0)*(Number(p.stock)||0),0),
    lowStockProducts,topProducts,ordersByStatus,byCategory,customers:new Set(orders.map(o=>o.email).filter(Boolean)).size,
    feedbackTotal:feedback.length
  });
}

export async function updateOrderStatus(req,res){
  const {status}=req.body||{};
  if(!['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled'].includes(status)) return res.status(400).json({message:'Invalid order status'});
  if(dbConnected){
    const order=await Order.findByIdAndUpdate(req.params.id,{status},{new:true,runValidators:true});
    if(!order) return res.status(404).json({message:'Order not found'});
    return res.json(order);
  }
  const order=mem.orders.find(o=>o._id===req.params.id);
  if(!order) return res.status(404).json({message:'Order not found'});
  order.status=status;
  res.json(order);
}
