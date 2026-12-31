import {FALLBACK_CATALOG} from '../lib/fallbackCatalog.js';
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
const WRONG_IMG=['1557862921','1558002038','1580983218765','1562979314','1541029071515','1562564055','1547394765','1497366216548','1524758631624','1563986768609','1609091839311','1597138804453','1628557044797','1591488322849'];
const CAT_IMG={cctv:'photo-1557597774-9d273605dfa9',ram:'photo-1518770660439-4636190af475',printer:'photo-1612815154858-60aa4c59eaa6',monitor:'photo-1588508065123-287b28e013da',office:'photo-1544197150-b99a580bb7a8',gadget:'photo-1505740420928-5e560c06d30e',storage:'photo-1597852074816-d933c7d2b988','graphics-card':'photo-1587202372775-e229f172b9d7'};
export const fixImage=(image,category)=>{ if(typeof image!=='string'||!image) return CAT_IMG[category]?`https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`:'';
  if(WRONG_IMG.some(id=>image.includes(id))&&CAT_IMG[category]) return `https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`; return image; };
export const normalizeProduct=(p)=>{ if(!p||typeof p!=='object') return null;
  const price=Number(p.price)||0;
  return {...p,slug:String(p.slug||p._id||p.id||p.name||'product'),name:String(p.name||'Product'),
    category:String(p.category||''),price,oldPrice:Number(p.oldPrice)||0,stock:Number(p.stock??1),
    rating:Number(p.rating)||0,reviews:Number(p.reviews)||0,sold:Number(p.sold)||0,
    image:fixImage(p.image,String(p.category||'')),shortDescription:typeof p.shortDescription==='string'?p.shortDescription:'',
    specs:specText(p.specs),warranty:typeof p.warranty==='string'?p.warranty:''}; };
// Full 240 catalog now: live DB products win by slug, fallback fills every segment to 20+.
export const mergeCatalog=(live)=>{ const seen=new Set(); const out=[];
  for(const p of [...(live||[]),...FALLBACK_CATALOG]){ const n=normalizeProduct(p); if(n&&!seen.has(n.slug)){seen.add(n.slug); out.push(n);} } return out; };
export const productsOf=(d)=>{const list=Array.isArray(d?.products)?d.products:Array.isArray(d)?d:Array.isArray(d?.items)?d.items:[];
  return mergeCatalog(list);};
export const fallbackProduct=(slug)=>{ const p=FALLBACK_CATALOG.find(x=>x.slug===slug); return p?normalizeProduct(p):null; };
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
