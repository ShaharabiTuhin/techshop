const BASE=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
export async function api(path,opts={}){
  const token=localStorage.getItem('ts_token');
  const res=await fetch(BASE+path,{...opts,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...(opts.headers||{})}});
  const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.message||'Request failed'); return data;
}
// Serve right-sized WebP from Unsplash (admin-uploaded data URLs pass through).
export const imgUrl=(src,w=640)=>{ if(!src||src.startsWith('data:')||!src.includes('images.unsplash.com')) return src;
  try{ const u=new URL(src); u.searchParams.set('w',String(w)); u.searchParams.set('fm','webp'); u.searchParams.set('q','75'); return u.toString(); }catch{ return src; } };
export const productsOf=(d)=>Array.isArray(d?.products)?d.products:Array.isArray(d)?d:[];
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
