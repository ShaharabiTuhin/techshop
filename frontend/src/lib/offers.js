// Admin-managed offers with placement. Persisted to backend (/offers,
// admin PUT /admin/offers) when available; localStorage demo fallback with
// a visible note in Admin when the backend is offline.
export const PLACEMENTS=[
  ['hero','Hero slide'],['top-deals','Top deals'],['top-brands','Top Tech Brands'],['daily-offers','Daily offers'],
  ['featured','Featured (Customers Love)'],['category-banner','Category banner'],
];
// Daily Offers holds 15-20 SPECIFIC products; every other placement max 10.
export const capForPlacement=pl=>pl==='daily-offers'?20:10;
// Daily defaults: 18 specific products (real catalog slugs), never category
// cards. Admin can change/remove/add up to 20; picker auto-fills the rest.
const DAILY_PRODUCTS=[
  ['hp-250r-g10-core-3-100u-15-6-inch','HP 250R G10 Core 3 100U 15.6-inch','laptop','HP',94000],
  ['asus-vivobook-15-a1504ma-core-5','ASUS VivoBook 15 A1504MA Core 5','laptop','ASUS',92500],
  ['samsung-odyssey-g7-32-inch-qhd-240hz','Samsung Odyssey G7 32-inch QHD 240Hz','monitor','Samsung',68500],
  ['msi-rtx-4060-ventus-2x-8g-oc','MSI RTX 4060 Ventus 2X 8G OC','graphics-card','MSI',48500],
  ['amd-ryzen-7-7800x3d-processor','AMD Ryzen 7 7800X3D Processor','processor','AMD',48500],
  ['samsung-990-pro-1tb-nvme-ssd','Samsung 990 Pro 1TB NVMe SSD','storage','Samsung',14500],
  ['kingston-fury-beast-64gb-ddr5-kit','Kingston Fury Beast 64GB DDR5 Kit','ram','Kingston',28500],
  ['tp-link-deco-x50-ax3000-mesh-1-pack','TP-Link Deco X50 AX3000 Mesh 1-Pack','router','TP-Link',10190],
  ['sony-wh-1000xm5-wireless-headphones','Sony WH-1000XM5 Wireless Headphones','gadget','Sony',38500],
  ['logitech-g102-lightsync-gaming-mouse','Logitech G102 Lightsync Gaming Mouse','gadget','Logitech',2150],
  ['razer-blackwidow-v4-mechanical-keyboard','Razer BlackWidow V4 Mechanical Keyboard','gadget','Razer',18500],
  ['epson-ecotank-l6490-business-printer','Epson EcoTank L6490 Business Printer','printer','Epson',48500],
  ['canon-lide-400-scanner','Canon LiDE 400 Scanner','office','Canon',9850],
  ['hikvision-4mp-colorvu-ip-camera','Hikvision 4MP ColorVu IP Camera','cctv','Hikvision',7850],
  ['corsair-cv450-450w-80-plus-bronze-psu','Corsair CV450 450W 80 Plus Bronze PSU','psu','Corsair',4200],
  ['deepcool-matrexx-40-mesh-case','DeepCool MATREXX 40 Mesh Case','case','DeepCool',4200],
  ['apple-airpods-pro-2nd-generation','Apple AirPods Pro 2nd Generation','gadget','Apple',26500],
  ['gigabyte-rtx-4070-ti-super-16gb','Gigabyte RTX 4070 Ti Super 16GB','graphics-card','Gigabyte',118000],
];
export const DEFAULT_OFFERS=[
  {id:'d1',placement:'hero',eyebrow:'Laptop & PC fest',title:'WORK. GAME.\nCREATE.',sub:'Gaming and office laptops with official warranty — EMI from 3 to 36 months.',cta:'Shop laptops',to:'/shop?category=laptop',cat:'laptop',image:'',productSlug:''},
  {id:'d2',placement:'hero',eyebrow:'Security packages',title:'CCTV SETUP\nMADE EASY.',sub:'Camera, DVR and installation-ready packages for home, shop and factory.',cta:'See CCTV packages',to:'/shop?category=cctv',cat:'cctv',image:'',productSlug:''},
  {id:'d3',placement:'hero',eyebrow:'Build your own',title:'YOUR PC,\nYOUR BUDGET.',sub:'Tell the AI builder your budget and purpose — get a matched parts list in seconds.',cta:'Try AI PC Build',to:'/pc-builder#ai-pc-build',cat:'graphics-card',image:'',productSlug:''},
  // Top Tech Brands defaults (admin-editable; Home recomputes from units
  // sold by brand unless admin customised these). Old Hikvision/CCTV card
  // replaced by Sony PS5 gaming. discountPct 0 = no % off until admin sets.
  ...[['HP','laptop','Laptops for work & study'],['Sony','gadget','PS5 & gaming'],
      ['Logitech','gadget','Gadgets & accessories'],['Samsung','monitor','Monitors & displays'],
      ['ASUS','laptop','Gaming laptops'],['TP-Link','router','Networking & Wi-Fi']]
    .map(([brand,cat,tag],i)=>({id:'b'+(i+1),placement:'top-brands',eyebrow:tag,
      title:brand==='Sony'?'Sony PS5':brand,sub:'',cta:'Shop now',
      to:`/shop?q=${encodeURIComponent(brand)}`,cat,brand,price:0,discountPct:0,image:'',productSlug:''})),
  ...DAILY_PRODUCTS.map(([slug,name,cat,brand,price],i)=>({id:'o'+(i+1),placement:'daily-offers',
    eyebrow:`${brand} \u2022 Daily offer`,title:name,sub:'',cta:'Shop now',
    to:`/product/${slug}`,cat,brand,price,discountPct:0,image:'',productSlug:slug})),
];
const KEY='ts_offers_v1';
// Offer links/images render on the home page: internal paths and
// http(s)/raster-data images only (mirrors backend), so a stored
// javascript:/external-redirect/SVG value can never reach the DOM.
const safeTo=v=>{ const t=typeof v==='string'?v.trim().slice(0,300):'';
  return /^\/(?!\/)[^\s\\]*$/.test(t)?t:'/shop'; };
const safeImage=v=>{ const t=typeof v==='string'?v.trim().slice(0,200000):''; if(!t) return '';
  if(t.startsWith('data:')) return /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(t)?t:'';
  try{ const u=new URL(t); return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?t:''; }
  catch{ return ''; } };
const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
const clean=o=>{ if(!o||typeof o!=='object') return null;
  return {id:/^[A-Za-z0-9_-]{1,64}$/.test(o.id||'')?o.id:'o'+Date.now(),
  placement:PLACEMENTS.some(([v])=>v===o.placement)?o.placement:'hero',
  eyebrow:str(o.eyebrow,120),title:str(o.title,160),sub:str(o.sub,400),cta:str(o.cta,60)||'Shop now',
  to:safeTo(o.to),cat:str(o.cat,60),brand:str(o.brand,80),
  price:Math.min(10000000,Math.max(0,Number(o.price)||0)),
  discountPct:Math.min(90,Math.max(0,Number(o.discountPct)||0)),
  image:safeImage(o.image),productSlug:str(o.productSlug,160)}; };
const capped=list=>{ const per={}; return list.filter(o=>{ per[o.placement]=(per[o.placement]||0)+1;
  return per[o.placement]<=capForPlacement(o.placement); }); };
const OLD_DAILY_LABELS=['Laptop','Monitor','CCTV','Router','Printer','Gadget','Office IT','Graphics Card'];
// Migrate previously-seeded defaults only (admin-customised cards kept as-is,
// admin override always wins): seeded Hikvision card -> Sony PS5; seeded
// category-only Daily Offers -> specific products.
export function migrateOffers(list){
  let out=(Array.isArray(list)?list:[]).map(clean).filter(Boolean);
  const sony=DEFAULT_OFFERS.find(o=>o.id==='b2');
  out=out.map(o=>(o.id==='b2'&&o.placement==='top-brands'&&/hikvision/i.test(o.brand||o.title))?{...sony}:o);
  // Hero Sony/PS5 slide must not carry graphics-card copy/image/category.
  out=out.map(o=>{ if(o.placement!=='hero') return o;
    const txt=`${o.eyebrow} ${o.title} ${o.brand} ${o.productSlug}`;
    if(/sony|ps5|playstation/i.test(txt)) return {...o,eyebrow:'PS5 & gaming',title:'SONY PS5\nGAMING READY.',sub:'PlayStation 5 console and gaming accessories with official warranty.',cta:'Shop gaming',to:'/shop?q=Sony',cat:'gadget',brand:'Sony',productSlug:'',image:''};
    if(/graphics/i.test(txt)&&!/rtx|geforce|radeon|gpu/i.test(txt)) return {...o,cat:'gadget'};
    return o; });
  const daily=out.filter(o=>o.placement==='daily-offers');
  if(daily.length&&daily.every(o=>!o.productSlug&&OLD_DAILY_LABELS.includes(o.title)))
    out=[...out.filter(o=>o.placement!=='daily-offers'),...DEFAULT_OFFERS.filter(o=>o.placement==='daily-offers')];
  return capped(out);
}
// True while Top Brands are untouched seeded defaults, so Home may recompute
// them from units sold. Any admin edit makes this false (override wins).
export function isSeededBrandDefaults(offers){
  const brands=(offers||[]).filter(o=>o.placement==='top-brands');
  const defs=DEFAULT_OFFERS.filter(o=>o.placement==='top-brands');
  if(!brands.length||brands.length!==defs.length) return false;
  return brands.every(o=>{ const d=defs.find(x=>x.id===o.id);
    return d&&o.brand===d.brand&&o.title===d.title&&o.eyebrow===d.eyebrow&&o.to===d.to
      &&!(Number(o.discountPct)>0)&&!o.image&&!o.productSlug; });
}
export const loadLocalOffers=()=>{ try{ const v=JSON.parse(localStorage.getItem(KEY)||'null');
  return Array.isArray(v)&&v.length?migrateOffers(v):DEFAULT_OFFERS; }catch{ return DEFAULT_OFFERS; } };
export const saveLocalOffers=offers=>{ try{ localStorage.setItem(KEY,JSON.stringify(capped(offers.map(clean).filter(Boolean)))); }catch{} };
export async function fetchOffers(api){
  try{ const d=await api('/offers'); const list=Array.isArray(d?.offers)?d.offers:[];
    if(list.length){ const offers=migrateOffers(list); saveLocalOffers(offers); return {offers,source:'backend'}; } }
  catch{}
  return {offers:loadLocalOffers(),source:'local'};
}
export async function persistOffers(api,offers){
  const cleanOffers=capped(offers.map(clean).filter(Boolean)); saveLocalOffers(cleanOffers);
  try{ await api('/admin/offers',{method:'PUT',body:JSON.stringify({offers:cleanOffers})});
    return {ok:true,source:'backend'}; }
  catch(e){ return {ok:false,source:'local',error:e.message}; }
}
