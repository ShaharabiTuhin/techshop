import test from 'node:test'; import assert from 'node:assert'; import {seedProducts} from '../src/data/products.js';
test('seed has 240 products with price and slug',()=>{ assert.equal(seedProducts.length,240); assert.ok(seedProducts.every(p=>p.price>0&&p.slug&&p.image)); });
test('every category has at least 20 products',()=>{ const c={}; seedProducts.forEach(p=>c[p.category]=(c[p.category]||0)+1);
  for(const x of ['laptop','processor','graphics-card','motherboard','ram','storage','monitor','router','cctv','printer','gadget','office']) assert.ok(c[x]>=20,x+'='+c[x]); });
test('slugs are unique',()=>{ assert.equal(new Set(seedProducts.map(p=>p.slug)).size,seedProducts.length); });
