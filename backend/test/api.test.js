import test from 'node:test'; import assert from 'node:assert'; import jwt from 'jsonwebtoken'; import {seedProducts} from '../src/data/products.js';
import {addFeedback,addReview,productReviews,updateFeedbackStatus} from '../src/controllers/reviewController.js';
import {adminLogin,demoLogin,isAdminGoogleIdentity,register} from '../src/controllers/authController.js';
import {createOrder,stats} from '../src/controllers/orderController.js';
import {recommendPc} from '../src/controllers/recommendationController.js';
import {requireAdmin} from '../src/middleware/auth.js';
import {mem} from '../src/utils/store.js';
test('seed has 20 products with price and slug',()=>{ assert.equal(seedProducts.length,20); assert.ok(seedProducts.every(p=>p.price>0&&p.slug)); });
test('categories cover shop sections',()=>{ const c=new Set(seedProducts.map(p=>p.category)); for(const x of ['laptop','cctv','router','printer']) assert.ok(c.has(x),x); });
test('product reviews are validated and listed by product slug',async()=>{
  const original=[...mem.reviews];
  const bad=response(); await addReview({body:{productSlug:'test',rating:6,comment:'Too high'},user:{name:'Test',email:'test@example.com'}},bad);
  assert.equal(bad.statusCode,400);
  const created=response(); await addReview({body:{productSlug:'test-product',productName:'Test Product',rating:5,comment:'Good'},user:{name:'Test User',email:'test@example.com'}},created);
  assert.equal(created.statusCode,201);
  const listed=response(); await productReviews({params:{slug:'test-product'}},listed);
  assert.equal(listed.body[0]._id,created.body._id);
  assert.equal(created.body.userName,'Test User');
  mem.reviews.splice(0,mem.reviews.length,...original);
});
test('feedback accepts legacy type, starts New, and can be resolved',async()=>{
  const original=[...mem.feedback];
  const created=response(); await addFeedback({body:{name:'Test User',type:'Service',message:'Helpful'},},created);
  assert.equal(created.statusCode,201);
  assert.equal(created.body.topic,'Service');
  assert.equal(created.body.status,'New');
  const updated=response(); await updateFeedbackStatus({params:{id:created.body._id},body:{status:'Resolved'}},updated);
  assert.equal(updated.body.status,'Resolved');
  const invalid=response(); await updateFeedbackStatus({params:{id:created.body._id},body:{status:'Unknown'}},invalid);
  assert.equal(invalid.statusCode,400);
  mem.feedback.splice(0,mem.feedback.length,...original);
});
test('configured admin credentials work and demo accounts stay limited in production',async()=>{
  const priorEmail=process.env.ADMIN_EMAIL,priorPassword=process.env.ADMIN_PASSWORD,priorName=process.env.ADMIN_NAME,priorNodeEnv=process.env.NODE_ENV,priorJwtSecret=process.env.JWT_SECRET;
  process.env.ADMIN_EMAIL='owner@example.com'; process.env.ADMIN_PASSWORD='test-admin-pass'; process.env.ADMIN_NAME='Test Owner'; process.env.NODE_ENV='production'; process.env.JWT_SECRET='test-demo-secret';
  try{
    const invalid=response(); await adminLogin({body:{email:'owner@example.com',password:'wrong'}},invalid);
    assert.equal(invalid.statusCode,401);
    const valid=response(); await adminLogin({body:{email:'owner@example.com',password:'test-admin-pass'}},valid);
    assert.equal(valid.body.user.role,'admin');
    const demo=response(); await demoLogin({body:{email:'admin@techshop.bd'}},demo);
    assert.equal(demo.statusCode,200);
    assert.equal(demo.body.user.role,'demo-admin');
    assert.equal(demo.body.user.demo,true);
    assert.equal(jwt.verify(demo.body.token,process.env.JWT_SECRET).demo,true);
    const customer=response(); await demoLogin({body:{email:'someone-else@example.com'}},customer);
    assert.equal(customer.body.user.role,'customer');
    assert.equal(customer.body.user.email,'demo@techshop.bd');
  }finally{
    if(priorEmail===undefined) delete process.env.ADMIN_EMAIL; else process.env.ADMIN_EMAIL=priorEmail;
    if(priorPassword===undefined) delete process.env.ADMIN_PASSWORD; else process.env.ADMIN_PASSWORD=priorPassword;
    if(priorName===undefined) delete process.env.ADMIN_NAME; else process.env.ADMIN_NAME=priorName;
    if(priorNodeEnv===undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV=priorNodeEnv;
    if(priorJwtSecret===undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET=priorJwtSecret;
  }
});
test('demo identities cannot access admin data or make live changes',async()=>{
  const forbiddenAdmin=response();
  requireAdmin({user:{id:'demo-admin',role:'demo-admin',demo:true}},forbiddenAdmin,()=>{});
  assert.equal(forbiddenAdmin.statusCode,403);
  const legacyDemoAdmin=response();
  requireAdmin({user:{id:'demo-admin',role:'admin'}},legacyDemoAdmin,()=>{});
  assert.equal(legacyDemoAdmin.statusCode,403);

  const beforeOrders=mem.orders.length,beforeReviews=mem.reviews.length;
  const order=response();
  await createOrder({body:{items:[{slug:'test',qty:1}],address:'Demo address',phone:'01XXXXXXXXX'},user:{id:'demo-customer',email:'demo@techshop.bd'}},order);
  assert.equal(order.statusCode,403);
  assert.match(order.body.message,/read-only/i);

  const review=response();
  await addReview({body:{productSlug:'test',rating:5,comment:'Demo review'},user:{id:'demo-customer',email:'demo@techshop.bd'}},review);
  assert.equal(review.statusCode,403);
  assert.equal(mem.orders.length,beforeOrders);
  assert.equal(mem.reviews.length,beforeReviews);
});
test('production demo login requires a configured JWT secret',async()=>{
  const priorNodeEnv=process.env.NODE_ENV,priorJwtSecret=process.env.JWT_SECRET;
  process.env.NODE_ENV='production';
  delete process.env.JWT_SECRET;
  try{
    const result=response();
    await demoLogin({body:{email:'demo@techshop.bd'}},result);
    assert.equal(result.statusCode,503);
    assert.match(result.body.message,/JWT_SECRET/);
  }finally{
    if(priorNodeEnv===undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV=priorNodeEnv;
    if(priorJwtSecret===undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET=priorJwtSecret;
  }
});
test('registering an admin-like email does not grant admin role',async()=>{
  const original=[...mem.users];
  try{
    const result=response();
    await register({body:{name:'Test User',email:'admin@example.com',password:'safe-test-password'}},result);
    assert.equal(result.statusCode,201);
    assert.equal(result.body.user.role,'customer');
  }finally{
    mem.users.splice(0,mem.users.length,...original);
  }
});
test('admin Google sign-in requires a verified allowlisted email or Firebase admin claim',()=>{
  assert.equal(isAdminGoogleIdentity({email:'OWNER@example.com',email_verified:true},'owner@example.com'),true);
  assert.equal(isAdminGoogleIdentity({email:'other@example.com',email_verified:true},'owner@example.com'),false);
  assert.equal(isAdminGoogleIdentity({email:'owner@example.com',email_verified:false},'owner@example.com'),false);
  assert.equal(isAdminGoogleIdentity({email:'claimed@example.com',email_verified:true,admin:true},''),true);
});
test('orders require delivery details and reject unavailable online payments',async()=>{
  const missingDetails=response();
  await createOrder({body:{items:[{slug:'test',qty:1}],payment:'Cash on Delivery'},user:{id:'test-user',email:'test@example.com'}},missingDetails);
  assert.equal(missingDetails.statusCode,400);
  const onlinePayment=response();
  await createOrder({body:{items:[{slug:'test',qty:1}],address:'Test address',phone:'0123456789',payment:'bKash'},user:{id:'test-user',email:'test@example.com'}},onlinePayment);
  assert.equal(onlinePayment.statusCode,409);
  assert.match(onlinePayment.body.message,/coming soon/i);
});
test('orders use catalog prices and reject invalid quantities',async()=>{
  const product=mem.products.find(item=>item.stock>0);
  const originalStock=product.stock;
  const originalOrders=[...mem.orders];
  try{
    const invalid=response();
    await createOrder({body:{items:[{slug:product.slug,qty:0}],address:'Test address',phone:'0123456789'},user:{id:'test-user',email:'test@example.com'}},invalid);
    assert.equal(invalid.statusCode,400);
    const result=response();
    await createOrder({body:{items:[{slug:product.slug,qty:1,price:1}],total:1,address:'Test address',phone:'0123456789'},user:{id:'test-user',email:'test@example.com'}},result);
    assert.equal(result.statusCode,201);
    assert.equal(result.body.items[0].price,product.price);
    assert.equal(result.body.total,product.price+(product.price>50000?0:120));
    assert.equal(product.stock,originalStock-1);
  }finally{
    product.stock=originalStock;
    mem.orders.splice(0,mem.orders.length,...originalOrders);
  }
});
test('admin stats include both legacy and enhanced dashboard fields',async()=>{
  const result=response();
  await stats({},result);
  assert.equal(typeof result.body.stockUnits,'number');
  assert.equal(typeof result.body.totalStock,'number');
  assert.ok(Array.isArray(result.body.lowStockProducts));
  assert.ok(Array.isArray(result.body.topProducts));
  assert.ok(Array.isArray(result.body.categories));
});
test('Gemini recommendations use only in-budget catalog products',async()=>{
  const priorKey=process.env.GEMINI_API_KEY,priorModel=process.env.GEMINI_MODEL,originalFetch=globalThis.fetch;
  const processor=seedProducts.find(product=>product.category==='processor');
  const motherboard=seedProducts.find(product=>product.category==='motherboard');
  const ram=seedProducts.find(product=>product.category==='ram');
  const storage=seedProducts.find(product=>product.category==='storage');
  const graphics=seedProducts.find(product=>product.category==='graphics-card');
  const laptop=seedProducts.find(product=>product.category==='laptop'&&product.price>=50000&&product.price<=150000);
  let generated={
    pcBuildSlugs:[processor.slug,motherboard.slug,ram.slug,storage.slug,graphics.slug],
    pcReason:'The dedicated graphics card suits gaming.',
    laptops:[{slug:laptop.slug,reason:'A portable option within budget.'}]
  };
  process.env.GEMINI_API_KEY='test-key';
  delete process.env.GEMINI_MODEL;
  globalThis.fetch=async(url,options)=>{
    assert.match(url,/gemini-3\.5-flash:generateContent$/);
    assert.equal(options.headers['x-goog-api-key'],'test-key');
    const text=JSON.stringify(generated);
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text}]}}]})};
  };
  try{
    const result=response();
    await recommendPc({ip:'test-gemini-success',body:{minBudget:50000,maxBudget:150000,useCase:'gaming',details:'Gaming and school'}},result);
    assert.equal(result.statusCode,200);
    assert.equal(result.body.pcBuild.products.length,5);
    assert.ok(result.body.pcBuild.total<=150000);
    assert.equal(result.body.laptops[0].product.slug,laptop.slug);
    const equalBudget=response();
    await recommendPc({ip:'test-equal-budget',body:{minBudget:50000,maxBudget:50000,useCase:'gaming'}},equalBudget);
    assert.equal(equalBudget.statusCode,400);
    assert.match(equalBudget.body.message,/greater than minimum budget/i);
    generated={...generated,pcBuildSlugs:[seedProducts.find(product=>product.name.startsWith('Intel Core i5')).slug,...generated.pcBuildSlugs.slice(1)]};
    const incompatible=response();
    await recommendPc({ip:'test-gemini-success',body:{minBudget:50000,maxBudget:150000,useCase:'gaming'}},incompatible);
    assert.equal(incompatible.statusCode,502);
    generated={...generated,pcBuildSlugs:['not-in-catalog',...generated.pcBuildSlugs.slice(1)]};
    const invalid=response();
    await recommendPc({ip:'test-gemini-success',body:{minBudget:50000,maxBudget:150000,useCase:'gaming'}},invalid);
    assert.equal(invalid.statusCode,502);
  }finally{
    globalThis.fetch=originalFetch;
    if(priorKey===undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY=priorKey;
    if(priorModel===undefined) delete process.env.GEMINI_MODEL; else process.env.GEMINI_MODEL=priorModel;
  }
});
test('catalog recommendations work within budget when Gemini is not configured',async()=>{
  const priorKey=process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try{
    const result=response();
    await recommendPc({ip:'test-gemini-missing-key',body:{minBudget:50000,maxBudget:150000,useCase:'gaming'}},result);
    assert.equal(result.statusCode,200);
    assert.equal(result.body.mode,'catalog-preview');
    assert.ok(result.body.pcBuild.total>=50000&&result.body.pcBuild.total<=150000);
    assert.ok(result.body.pcBuild.products.some(product=>product.category==='graphics-card'));
    assert.ok(result.body.laptops.every(({product})=>product.price>=50000&&product.price<=150000));
  }finally{
    if(priorKey===undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY=priorKey;
  }
});

function response(){
  return {
    statusCode:200,
    status(code){this.statusCode=code;return this},
    json(body){this.body=body;return this}
  };
}
