const defaultBase=import.meta.env.DEV?'http://localhost:5000/api':'/api';
const BASE=(import.meta.env.VITE_API_URL||defaultBase).replace(/\/+$/,'');
export async function api(path,opts={}){
  const token=localStorage.getItem('ts_token');
  const res=await fetch(BASE+path,{...opts,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...(opts.headers||{})}});
  const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.message||'Request failed'); return data;
}
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
