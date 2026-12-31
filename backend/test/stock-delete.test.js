import test from 'node:test'; import assert from 'node:assert';
import {mem} from '../src/utils/store.js';
import {deleteProduct,listProducts} from '../src/controllers/productController.js';
import {createOrder,updateOrderStatus} from '../src/controllers/orderController.js';
const mockRes=()=>{ const r={code:200,body:null,
  status(c){r.code=c;return r;}, json(b){r.body=b;return r;} }; return r; };
const orderReq=(slug,qty)=>({user:{id:'u1',email:'a@b.com'},
  body:{items:[{slug,qty}],address:'Agrabad, Chattogram',phone:'01700000000',payment:'Cash on Delivery'}});

test('order auto-decreases stock and sold, cancel restores once',async()=>{
  const p=mem.products.find(x=>!x.deleted&&x.stock>5);
  const s0=p.stock, sold0=p.sold;
  let res=mockRes(); await createOrder(orderReq(p.slug,2),res);
  assert.equal(res.code,201); assert.equal(p.stock,s0-2); assert.equal(p.sold,sold0+2);
  const oid=res.body._id;
  res=mockRes(); await updateOrderStatus({params:{id:oid},body:{status:'Cancelled'}},res);
  assert.equal(p.stock,s0); assert.equal(p.sold,sold0);
  res=mockRes(); await updateOrderStatus({params:{id:oid},body:{status:'Cancelled'}},res);
  assert.equal(p.stock,s0); // no double restore
  res=mockRes(); await createOrder(orderReq(p.slug,p.stock+1),res);
  assert.equal(res.code,400); assert.equal(p.stock,s0); // oversell rejected, stock untouched
});
test('delete validated: bad id 400, unknown 404, slug soft-deletes + tombstone listed',async()=>{
  let res=mockRes(); await deleteProduct({params:{id:'../etc'}},res); assert.equal(res.code,400);
  res=mockRes(); await deleteProduct({params:{id:'no-such-product-xyz'}},res); assert.equal(res.code,404);
  const p=mem.products.find(x=>!x.deleted);
  res=mockRes(); await deleteProduct({params:{id:p.slug}},res);
  assert.equal(res.code,200); assert.equal(res.body.slug,p.slug); assert.equal(p.deleted,true);
  res=mockRes(); await deleteProduct({params:{id:p.slug}},res); assert.equal(res.code,404);
  res=mockRes(); await listProducts({query:{}},res);
  assert.ok(res.body.deletedSlugs.includes(p.slug));
  assert.ok(!res.body.products.some(x=>x.slug===p.slug));
});
