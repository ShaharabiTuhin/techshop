// Admin-managed offers with placement. Persisted to backend (/offers,
// admin PUT /admin/offers) when available; localStorage demo fallback with
// a visible note in Admin when the backend is offline.
export const PLACEMENTS=[
  ['hero','Hero slide'],['top-deals','Top deals'],['top-brands','Top Tech Brands'],['daily-offers','Daily offers'],
  ['featured','Featured (Customers Love)'],['category-banner','Category banner'],
];
// Daily Offers holds 15-20 SPECIFIC products; every other placement max 10.
export const capForPlacement=pl=>pl==='daily-offers'?20:10;
// Curated offer picks (2026-12-31): the previously seeded offer products
// were ALL removed and these were added manually, one by one, by searching
// the database/catalog (same search the Admin product picker uses) —
// sensible mix of categories and price tiers, every slug/price verified
// against the catalog, all in stock. No product repeats across hero/daily.
// Admin can change/remove/add in Offers & Placement (picker auto-fills);
// discountPct stays 0 until admin sets a manual discount.
const DAILY_PRODUCTS=[
  ['acer-aspire-5-ryzen-5-7530u','Acer Aspire 5 Ryzen 5 7530U','laptop','Acer',78500],
  ['apple-macbook-air-m3-13-inch-256gb','Apple MacBook Air M3 13-inch 256GB','laptop','Apple',138500],
  ['intel-core-i5-13400f-processor','Intel Core i5-13400F Processor','processor','Intel',19500],
  ['colorful-rtx-4060-nb-ex-8gb','Colorful RTX 4060 NB EX 8GB','graphics-card','Colorful',46500],
  ['gigabyte-b650-aorus-elite-ax','Gigabyte B650 Aorus Elite AX','motherboard','Gigabyte',28500],
  ['corsair-vengeance-16gb-ddr5-6000mhz','Corsair Vengeance 16GB DDR5 6000MHz','ram','Corsair',7800],
  ['wd-black-sn850x-1tb-nvme','WD Black SN850X 1TB NVMe','storage','WD',13800],
  ['gigabyte-m27q-27-inch-qhd-monitor','Gigabyte M27Q 27-inch QHD Monitor','monitor','Gigabyte',44500],
  ['tp-link-archer-ax53-ax3000-wifi-6','TP-Link Archer AX53 AX3000 WiFi 6','router','TP-Link',7690],
  ['dahua-8-channel-cctv-package-8-cameras','Dahua 8-Channel CCTV Package 8 Cameras','cctv','Dahua',32500],
  ['epson-ecotank-l3250-wifi-printer','Epson EcoTank L3250 WiFi Printer','printer','Epson',21500],
  ['hyperx-cloud-iii-gaming-headset','HyperX Cloud III Gaming Headset','gadget','HyperX',9850],
  ['logitech-g-pro-x-superlight-mouse','Logitech G Pro X Superlight Mouse','gadget','Logitech',13500],
  ['jbl-flip-6-portable-bluetooth-speaker','JBL Flip 6 Portable Bluetooth Speaker','gadget','JBL',13500],
  ['zkteco-k40-biometric-attendance-machine','ZKTeco K40 Biometric Attendance Machine','office','ZKTeco',9500],
  ['walton-wups-1200va-ups','Walton WUPS 1200VA UPS','office','Walton',7850],
  ['thermaltake-smart-bm2-650w-semi-modular-psu','Thermaltake Smart BM2 650W Semi-Modular PSU','psu','Thermaltake',7200],
  ['corsair-4000d-airflow-case','Corsair 4000D Airflow Case','case','Corsair',11500],
];
export const DEFAULT_OFFERS=[
  {id:'h1',placement:'hero',eyebrow:'Gaming laptops',title:'GAME HARD.\nWORK SMART.',sub:'ASUS TUF Gaming A15 with Ryzen 7 and RTX 4060 — official warranty, EMI available.',cta:'Shop gaming laptops',to:'/product/asus-tuf-gaming-a15-ryzen-7-rtx-4060',cat:'laptop',brand:'ASUS',price:129990,image:'',productSlug:'asus-tuf-gaming-a15-ryzen-7-rtx-4060'},
  {id:'h2',placement:'hero',eyebrow:'PS5 & gaming',title:'SONY PS5\nGAMING READY.',sub:'PlayStation 5 console and gaming accessories with official warranty.',cta:'Shop gaming',to:'/shop?q=Sony',cat:'gadget',brand:'Sony',price:0,image:'',productSlug:''},
  {id:'h3',placement:'hero',eyebrow:'Security packages',title:'4K CCTV,\nDAY & NIGHT.',sub:'Hikvision 8MP 4K ColorVu IP camera — colour footage day and night for home, shop and factory.',cta:'See CCTV packages',to:'/product/hikvision-8mp-4k-colorvu-ip-camera',cat:'cctv',brand:'Hikvision',price:12500,image:'',productSlug:'hikvision-8mp-4k-colorvu-ip-camera'},
  {id:'h4',placement:'hero',eyebrow:'Build your own',title:'YOUR PC,\nYOUR BUDGET.',sub:'Tell the AI builder your budget and purpose — get a matched parts list in seconds.',cta:'Try AI PC Build',to:'/pc-builder#ai-pc-build',cat:'graphics-card',brand:'Sapphire',price:38900,image:'',productSlug:'sapphire-pulse-rx-7600-8gb'},
  // Top Tech Brands curated defaults (admin-editable; Home recomputes from
  // units sold by brand unless admin customised these): most-sell brands
  // from the catalog, Sony PS5 gaming card instead of a CCTV brand card.
  // discountPct 0 = no % off until admin sets it manually.
  ...[['TP-Link','router','Networking & Wi-Fi'],['Sony','gadget','PS5 & gaming'],
      ['ASUS','laptop','Gaming laptops & graphics'],['MSI','graphics-card','Graphics cards'],
      ['Gigabyte','graphics-card','Graphics & motherboards'],['Intel','processor','Processors']]
    .map(([brand,cat,tag],i)=>({id:'tb'+(i+1),placement:'top-brands',eyebrow:tag,
      title:brand==='Sony'?'Sony PS5':brand,sub:'',cta:'Shop now',
      to:`/shop?q=${encodeURIComponent(brand)}`,cat,brand,price:0,discountPct:0,image:'',productSlug:''})),
  ...DAILY_PRODUCTS.map(([slug,name,cat,brand,price],i)=>({id:'daily'+(i+1),placement:'daily-offers',
    eyebrow:`${brand} \u2022 Daily offer`,title:name,sub:'',cta:'Shop now',
    to:`/product/${slug}`,cat,brand,price,discountPct:0,image:'',productSlug:slug})),
];
// Previously seeded offer products (removed 2026-12-31 at the owner's
// request). Stored copies of these seeded defaults — backend or
// localStorage — are dropped by migrateOffers and replaced with the
// curated picks above. Genuine admin-added/customised offers (different
// id, or edited discount/image) are never touched.
const OLD_SEEDED_SLUGS=new Set([
  'hp-victus-15-ryzen-5-rtx-4050-gaming','hikvision-4mp-colorvu-ip-camera','msi-rtx-4060-ventus-2x-8g-oc',
  'hp-250r-g10-core-3-100u-15-6-inch','asus-vivobook-15-a1504ma-core-5','samsung-odyssey-g7-32-inch-qhd-240hz',
  'amd-ryzen-7-7800x3d-processor','samsung-990-pro-1tb-nvme-ssd','kingston-fury-beast-64gb-ddr5-kit',
  'tp-link-deco-x50-ax3000-mesh-1-pack','sony-wh-1000xm5-wireless-headphones','logitech-g102-lightsync-gaming-mouse',
  'razer-blackwidow-v4-mechanical-keyboard','epson-ecotank-l6490-business-printer','canon-lide-400-scanner',
  'corsair-cv450-450w-80-plus-bronze-psu','deepcool-matrexx-40-mesh-case','apple-airpods-pro-2nd-generation',
  'gigabyte-rtx-4070-ti-super-16gb']);
const OLD_SEEDED_IDS=new Set(['d1','d2','d3','b1','b2','b3','b4','b5','b6',
  ...Array.from({length:18},(_,i)=>'o'+(i+1))]);
const isOldSeeded=o=>OLD_SEEDED_IDS.has(o.id)
  &&(OLD_SEEDED_SLUGS.has(o.productSlug)||!o.productSlug)
  &&!(Number(o.discountPct)>0)&&!o.image;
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
// Migrate previously-seeded defaults only (admin-customised offers kept
// as-is, admin override always wins): the old seeded offer products were
// removed at the owner's request and replaced with the curated picks in
// DEFAULT_OFFERS, added manually by searching the database/catalog.
export function migrateOffers(list){
  let out=(Array.isArray(list)?list:[]).map(clean).filter(Boolean);
  const isOldDailyLabel=o=>o.placement==='daily-offers'&&!o.productSlug&&OLD_DAILY_LABELS.includes(o.title);
  const dropped=new Set(out.filter(o=>isOldSeeded(o)||isOldDailyLabel(o)).map(o=>o.placement));
  out=out.filter(o=>!isOldSeeded(o)&&!isOldDailyLabel(o));
  // A placement that lost seeded offers gets the curated picks: fully
  // when nothing admin-made remains, topped up (no duplicates) beside
  // admin-made hero/daily offers. Custom Top Brands stay untouched.
  for(const pl of ['hero','daily-offers','top-brands']){
    if(!dropped.has(pl)) continue;
    const existing=out.filter(o=>o.placement===pl);
    const curated=DEFAULT_OFFERS.filter(o=>o.placement===pl);
    if(!existing.length){ out.push(...curated); continue; }
    if(pl==='top-brands') continue;
    const target=pl==='hero'?4:18;
    for(const c of curated){
      if(out.filter(o=>o.placement===pl).length>=target) break;
      if(existing.some(o=>(c.productSlug&&o.productSlug===c.productSlug)||o.title===c.title)) continue;
      out.push(c);
    }
  }
  // Hero Sony/PS5 slide must not carry graphics-card copy/image/category.
  out=out.map(o=>{ if(o.placement!=='hero') return o;
    const txt=`${o.eyebrow} ${o.title} ${o.brand} ${o.productSlug}`;
    if(/sony|ps5|playstation/i.test(txt)) return {...o,eyebrow:'PS5 & gaming',title:'SONY PS5\nGAMING READY.',sub:'PlayStation 5 console and gaming accessories with official warranty.',cta:'Shop gaming',to:'/shop?q=Sony',cat:'gadget',brand:'Sony',productSlug:'',image:''};
    if(/graphics/i.test(txt)&&!/rtx|geforce|radeon|gpu/i.test(txt)) return {...o,cat:'gadget'};
    return o; });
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

// Hero slide image MUST match the slide's product/category. Never take the
// first product of a broad category: the PS5 slide (cat 'gadget') used to
// show an Anker power bank because it was the first gadget in the catalog.
const HERO_PIN={laptop:'asus-tuf-gaming-a15-ryzen-7-rtx-4060',
  monitor:'samsung-odyssey-g5-27-inch-curved-qhd',cctv:'hikvision-8mp-4k-colorvu-ip-camera',
  router:'tp-link-archer-ax53-ax3000-wifi-6',printer:'hp-laserjet-pro-m404dn-printer',
  gadget:'logitech-g-pro-x-superlight-mouse',office:'zkteco-k40-biometric-attendance-machine',
  'graphics-card':'sapphire-pulse-rx-7600-8gb'};
const PS5_RE=/playstation\s*5|\bps5\b/i;
const PS5_ACCESSORY=/dualsense|controller|gamepad|cover|stand|camera|remote|portal|disc drive|headset/i;
const isPs5Console=p=>PS5_RE.test(`${p?.name||''} ${p?.slug||''}`)&&!PS5_ACCESSORY.test(`${p?.name||''} ${p?.slug||''}`);
export const isPs5Slide=s=>PS5_RE.test(`${s?.eyebrow||''} ${s?.title||''} ${s?.brand||''} ${s?.productSlug||''}`);
export function heroImageFor(slide,all=[]){
  const s=slide||{}; const list=(Array.isArray(all)?all:[]).filter(p=>p&&p.image);
  const txt=`${s.eyebrow||''} ${s.title||''} ${s.brand||''} ${s.productSlug||''}`;
  // PS5 slide: console product only (never a power bank / other gadget).
  // No console in catalog yet => '' so Home shows the PS5 badge, not a
  // wrong product photo.
  if(isPs5Slide(s)){
    const console_=list.find(isPs5Console);
    if(console_) return console_.image;
    if(s.image&&!/power[- ]?bank|anker/i.test(s.image)) return s.image;
    return '';
  }
  if(s.image) return s.image; // admin explicitly set this slide image
  const picked=list.find(p=>p.slug===s.productSlug);
  if(picked) return picked.image;
  const pinned=list.find(p=>p.slug===HERO_PIN[s.cat]);
  if(pinned) return pinned.image;
  // Brand + category match next; then category match, excluding PS5/
  // controller/power-bank items unless the slide is about them.
  const brandOk=p=>!s.brand||String(p.brand||'').toLowerCase()===String(s.brand).toLowerCase();
  const safe=p=>!/playstation|dualsense/i.test(p.name||'')
    &&(/power/i.test(txt)||!/power[- ]?bank/i.test(p.name||''));
  return (list.find(p=>p.category===s.cat&&brandOk(p)&&safe(p))
    ||list.find(p=>p.category===s.cat&&safe(p)))?.image||'';
}
