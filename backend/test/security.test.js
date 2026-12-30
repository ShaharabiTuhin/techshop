import test from 'node:test'; import assert from 'node:assert';
process.env.JWT_SECRET='test-secret-test-secret-test-secret-123456';
const {demoLogin,register,login,adminLogin}=await import('../src/controllers/authController.js');
const {createOrder,myOrders,updateOrderStatus}=await import('../src/controllers/orderController.js');
const {createProduct}=await import('../src/controllers/productController.js');
const {mem}=await import('../src/utils/store.js');
const {rateLimit}=await import('../src/middleware/rateLimit.js');

function mockRes(){ return {statusCode:200,body:null,
  status(c){this.statusCode=c;return this;}, json(b){this.body=b;return this;}, set(){return this;} }; }
const decode=(t)=>JSON.parse(Buffer.from(t.split('.')[1],'base64url').toString());

test('demo login can never mint an admin token',async()=>{
  const res=mockRes(); await demoLogin({body:{email:'admin@evil.example',role:'admin'}},res);
  assert.equal(res.body.user.role,'customer'); assert.equal(decode(res.body.token).role,'customer');
});
test('register with admin-like email stays customer',async()=>{
  const res=mockRes();
  await register({body:{name:'Admin Wannabe',email:'admin-wannabe@example.com',password:'password123'}},res);
  assert.equal(res.statusCode,201); assert.equal(res.body.user.role,'customer');
  assert.equal(decode(res.body.token).role,'customer');
});
test('login rejects NoSQL operator objects',async()=>{
  const res=mockRes(); await login({body:{email:{$gt:''},password:{$gt:''}}},res);
  assert.equal(res.statusCode,400);
});
test('admin login has no default password and generic error',async()=>{
  delete process.env.ADMIN_EMAIL; delete process.env.ADMIN_PASSWORD;
  const res=mockRes(); await adminLogin({body:{email:'admin@techshop.bd',password:'wrong-default-password'}},res);
  assert.equal(res.statusCode,401); assert.equal(res.body.message,'Wrong email or password');
});
test('order total is recomputed server-side (price tampering ignored)',async()=>{
  const p=mem.products[0];
  const res=mockRes();
  await createOrder({user:{id:'cust-1',email:'c@example.com'},
    body:{items:[{slug:p.slug,qty:1,price:1}],total:1,address:'Agrabad, Chattogram',phone:'01700000000',payment:'Cash on Delivery'}},res);
  assert.equal(res.statusCode,201);
  assert.equal(res.body.items[0].price,p.price);
  assert.equal(res.body.total,p.price+(p.price>50000?0:120));
});
test('myOrders only returns the caller\'s orders (IDOR/ownership)',async()=>{
  mem.orders.unshift({_id:'other-1',user:{id:'someone-else',email:'x@example.com'},email:'x@example.com',items:[],total:1,status:'Pending'});
  const res=mockRes(); await myOrders({user:{id:'cust-1',email:'c@example.com'}},res);
  assert.ok(res.body.length>=1); assert.ok(res.body.every(o=>String(o.user.id)==='cust-1'));
});
test('order status update validates enum and existence',async()=>{
  const bad=mockRes(); await updateOrderStatus({params:{id:'o1'},body:{status:'Hacked'}},bad);
  assert.equal(bad.statusCode,400);
  const missing=mockRes(); await updateOrderStatus({params:{id:'nope'},body:{status:'Confirmed'}},missing);
  assert.equal(missing.statusCode,404);
});
test('product image guard rejects SVG data URLs, whitelist blocks mass assignment',async()=>{
  const svg=mockRes();
  await createProduct({body:{name:'Test Gadget',category:'gadget',brand:'X',price:1000,stock:5,
    image:'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='}},svg);
  assert.equal(svg.statusCode,400);
  const ok=mockRes();
  await createProduct({body:{name:'Test Gadget',category:'gadget',brand:'X',price:1000,stock:5,
    image:'data:image/png;base64,iVBORw0KGgo=',sold:99999,rating:5,featured:true}},ok);
  assert.equal(ok.statusCode,201); assert.equal(ok.body.sold,0); assert.equal(ok.body.featured,false);
});
test('rate limiter blocks after max attempts',()=>{
  const mw=rateLimit({windowMs:60000,max:2}); let passed=0;
  for(let i=0;i<3;i++){ const res=mockRes(); mw({ip:'1.2.3.4',baseUrl:'/api',path:'/auth/login'},res,()=>passed++);
    if(i===2) assert.equal(res.statusCode,429); }
  assert.equal(passed,2);
});
