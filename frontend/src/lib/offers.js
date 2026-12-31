// Admin-managed offers with placement. Persisted to backend (/offers,
// admin PUT /admin/offers) when available; localStorage demo fallback with
// a visible note in Admin when the backend is offline.
export const PLACEMENTS=[
  ['hero','Hero slide'],['top-deals','Top deals'],['top-brands','Top Tech Brands'],['daily-offers','Daily offers'],
  ['featured','Featured (Customers Love)'],['category-banner','Category banner'],
];
export const DEFAULT_OFFERS=[
  {id:'d1',placement:'hero',eyebrow:'Laptop & PC fest',title:'WORK. GAME.\nCREATE.',sub:'Gaming and office laptops with official warranty — EMI from 3 to 36 months.',cta:'Shop laptops',to:'/shop?category=laptop',cat:'laptop',image:'',productSlug:''},
  {id:'d2',placement:'hero',eyebrow:'Security packages',title:'CCTV SETUP\nMADE EASY.',sub:'Camera, DVR and installation-ready packages for home, shop and factory.',cta:'See CCTV packages',to:'/shop?category=cctv',cat:'cctv',image:'',productSlug:''},
  {id:'d3',placement:'hero',eyebrow:'Build your own',title:'YOUR PC,\nYOUR BUDGET.',sub:'Tell the AI builder your budget and purpose — get a matched parts list in seconds.',cta:'Try AI PC Build',to:'/pc-builder#ai-pc-build',cat:'graphics-card',image:'',productSlug:''},
  // Top Tech Brands + Daily Offers defaults (admin-editable in Offers &
  // Placement; discountPct stays 0 = no "Up to % off" until admin sets it)
  ...[['HP','laptop','Laptops for work & study'],['Hikvision','cctv','CCTV & security'],
      ['Logitech','gadget','Gadgets & accessories'],['Samsung','monitor','Monitors & displays'],
      ['ASUS','laptop','Gaming laptops'],['TP-Link','router','Networking & Wi-Fi']]
    .map(([brand,cat,tag],i)=>({id:'b'+(i+1),placement:'top-brands',eyebrow:tag,title:brand,sub:'',cta:'Shop now',
      to:`/shop?q=${encodeURIComponent(brand)}`,cat,brand,price:0,discountPct:0,image:'',productSlug:''})),
  ...[['Laptop','laptop'],['Monitor','monitor'],['CCTV','cctv'],['Router','router'],
      ['Printer','printer'],['Gadget','gadget'],['Office IT','office'],['Graphics Card','graphics-card']]
    .map(([label,cat],i)=>({id:'o'+(i+1),placement:'daily-offers',eyebrow:'Daily offer',title:label,sub:'',cta:'Shop now',
      to:`/shop?category=${cat}`,cat,brand:'',price:0,discountPct:0,image:'',productSlug:''})),
];
const KEY='ts_offers_v1';
const clean=o=>({id:String(o.id||Date.now()),placement:PLACEMENTS.some(([v])=>v===o.placement)?o.placement:'hero',
  eyebrow:String(o.eyebrow||''),title:String(o.title||''),sub:String(o.sub||''),cta:String(o.cta||'Shop now'),
  to:String(o.to||'/shop'),cat:String(o.cat||''),brand:String(o.brand||''),price:Number(o.price)||0,discountPct:Math.min(90,Math.max(0,Number(o.discountPct)||0)),image:String(o.image||''),productSlug:String(o.productSlug||'')});
export const loadLocalOffers=()=>{ try{ const v=JSON.parse(localStorage.getItem(KEY)||'null');
  return Array.isArray(v)&&v.length?v.map(clean):DEFAULT_OFFERS; }catch{ return DEFAULT_OFFERS; } };
export const saveLocalOffers=offers=>{ try{ localStorage.setItem(KEY,JSON.stringify(offers.map(clean))); }catch{} };
export async function fetchOffers(api){
  try{ const d=await api('/offers'); const list=Array.isArray(d?.offers)?d.offers:[];
    if(list.length){ const offers=list.map(clean); saveLocalOffers(offers); return {offers,source:'backend'}; } }
  catch{}
  return {offers:loadLocalOffers(),source:'local'};
}
export async function persistOffers(api,offers){
  const cleanOffers=offers.map(clean); saveLocalOffers(cleanOffers);
  try{ await api('/admin/offers',{method:'PUT',body:JSON.stringify({offers:cleanOffers})});
    return {ok:true,source:'backend'}; }
  catch(e){ return {ok:false,source:'local',error:e.message}; }
}
