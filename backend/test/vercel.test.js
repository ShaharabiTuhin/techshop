import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import test from 'node:test';

for(const name of [
  'MONGODB_URI',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'JWT_SECRET',
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD',
  'CLIENT_URL'
]){
  process.env[name]='';
}

const {default:handler}=await import('../../api/[...route].js');

test('Vercel API function serves health, catalog, and recommendation routes',async()=>{
  const server=createServer(handler);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const {port}=server.address();

  try{
    const healthResponse=await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthResponse.status,200);
    assert.equal((await healthResponse.json()).ok,true);

    const productsResponse=await fetch(`http://127.0.0.1:${port}/api/products`);
    assert.equal(productsResponse.status,200);
    assert.equal((await productsResponse.json()).count,20);

    const registrationResponse=await fetch(`http://127.0.0.1:${port}/api/auth/register`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:'Vercel Test',email:'vercel-test@example.com',password:'test-password'})
    });
    assert.equal(registrationResponse.status,201);

    const loginResponse=await fetch(`http://127.0.0.1:${port}/api/auth/login`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:'vercel-test@example.com',password:'test-password'})
    });
    assert.equal(loginResponse.status,200);
    assert.ok((await loginResponse.json()).token);

    const recommendationResponse=await fetch(`http://127.0.0.1:${port}/api/recommendations/pc`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({minBudget:50000,maxBudget:150000,useCase:'office'})
    });
    assert.equal(recommendationResponse.status,503);
  }finally{
    await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
  }
});
