import {normalizeProduct} from '../services/api';
import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
const C=createContext(null); export const useShop=()=>useContext(C);
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k))??d;return Array.isArray(d)&&!Array.isArray(v)?d:v}catch{return d}};
export function ShopProvider({children}){
  const norm=(arr,extra={})=>arr.map(p=>{const n=normalizeProduct(p);return n?{...n,...extra,...(p.qty?{qty:p.qty}:{})}:null}).filter(Boolean);
  const [cart,setCart]=useState(()=>norm(load('ts_cart',[]))); const [wish,setWish]=useState(()=>norm(load('ts_wish',[])));
  const [compare,setCompare]=useState(()=>norm(load('ts_compare',[]))); const [user,setUser]=useState(()=>load('ts_user',null)); const [toast,setToast]=useState('');
  useEffect(()=>localStorage.setItem('ts_cart',JSON.stringify(cart)),[cart]); useEffect(()=>localStorage.setItem('ts_wish',JSON.stringify(wish)),[wish]); useEffect(()=>localStorage.setItem('ts_compare',JSON.stringify(compare)),[compare]); useEffect(()=>localStorage.setItem('ts_user',JSON.stringify(user)),[user]);
  const toastTimer=useRef(null); const notify=(m,action)=>{setToast(''); requestAnimationFrame(()=>setToast(action?{message:m,action}:m)); clearTimeout(toastTimer.current); toastTimer.current=setTimeout(()=>setToast(''),action?4500:2600)};
  const value=useMemo(()=>({cart,wish,compare,user,setUser,toast,notify,
    addCart:(p)=>{setCart(c=>{const f=c.find(x=>x.slug===p.slug); return f?c.map(x=>x.slug===p.slug?{...x,qty:Math.min(20,(x.qty||1)+1)}:x):[...c,{...p,qty:1}]}); notify('Added to cart')},
    removeCart:(slug)=>setCart(c=>c.filter(x=>x.slug!==slug)), setQty:(slug,q)=>setCart(c=>c.map(x=>x.slug===slug?{...x,qty:Math.min(20,Math.max(1,Math.floor(q)||1))}:x)), clearCart:()=>setCart([]),
    toggleWish:(p)=>{const has=wish.some(x=>x.slug===p.slug); setWish(w=>has?w.filter(x=>x.slug!==p.slug):[...w,p]); notify(has?'Removed from wishlist':'Saved to wishlist');},
    toggleCompare:(p)=>{const has=compare.some(x=>x.slug===p.slug); if(has){setCompare(c=>c.filter(x=>x.slug!==p.slug)); notify('Removed from compare');} else if(compare.length>=3){notify('Compare is full (max 3) — remove one first',{label:'View compare',to:'/compare'});} else {setCompare(c=>[...c,p]); notify('Item added for comparing',{label:'View compare',to:'/compare'});}},
    clearWish:()=>{setWish([]);notify('Wishlist cleared')}, clearCompare:()=>{setCompare([]);notify('Compare cleared')},
    cartTotal:cart.reduce((s,x)=>s+x.price*x.qty,0), cartCount:cart.reduce((s,x)=>s+x.qty,0)
  }),[cart,wish,compare,user,toast]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
