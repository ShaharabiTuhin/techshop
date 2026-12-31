const BASE=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
export async function api(path,opts={}){
  const token=localStorage.getItem('ts_token');
  const res=await fetch(BASE+path,{...opts,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...(opts.headers||{})}});
  const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.message||'Request failed'); return data;
}
// Serve right-sized WebP from Unsplash (admin-uploaded data URLs pass through).
export const imgUrl=(src,w=640)=>{ if(!src||src.startsWith('data:')||!src.includes('images.unsplash.com')) return src;
  try{ const u=new URL(src); u.searchParams.set('w',String(w)); u.searchParams.set('fm','webp'); u.searchParams.set('q','75'); return u.toString(); }catch{ return src; } };
export const specText=(v)=>typeof v==='string'?v:v&&typeof v==='object'?Object.entries(v).map(([k,val])=>`${k}: ${val}`).join(' • '):'';
export const normalizeProduct=(p)=>{ if(!p||typeof p!=='object') return null;
  const price=Number(p.price)||0;
  return {...p,slug:String(p.slug||p._id||p.id||p.name||'product'),name:String(p.name||'Product'),
    category:String(p.category||''),price,oldPrice:Number(p.oldPrice)||0,stock:Number(p.stock??1),
    rating:Number(p.rating)||0,reviews:Number(p.reviews)||0,sold:Number(p.sold)||0,
    image:typeof p.image==='string'?p.image:'',shortDescription:typeof p.shortDescription==='string'?p.shortDescription:'',
    specs:specText(p.specs),warranty:typeof p.warranty==='string'?p.warranty:''}; };
export const productsOf=(d)=>{const list=Array.isArray(d?.products)?d.products:Array.isArray(d)?d:Array.isArray(d?.items)?d.items:[];
  return list.map(normalizeProduct).filter(Boolean);};
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
