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
// Correct product-TYPE images (visually verified): CCTV varies by type,
// mouse is a mouse (not headphones), attendance terminal, SSD type.
const TYPE_IMG={
  dome:'https://xonz-cctv.com/wp-content/uploads/2024/07/30T-3-1.jpg',
  dome2:'https://media.digikey.com/Photos/3608-Homevision/MFG_SEQ7105.jpg',
  bullet:'https://m.media-amazon.com/images/I/71TwR2WZaPS._AC_SL1500_.jpg',
  bullet2:'https://cdn.shopify.com/s/files/1/0458/8827/4598/files/ali-fb81-ua-left2-web.jpg?v=1695246212',
  indoor:'https://ae04.alicdn.com/kf/S7f4fc246e84d4b9cb4e30ef6cc4d0cb9n.jpg',
  indoor2:'https://confozen.fr/cdn/shop/products/ead76c93-569c-4a25-902c-82bc3ffd105f.jpg?v=1678971571',
  dvr:'https://s.alicdn.com/@sc04/kf/H2828f72c3b6f406ba7013670f6758138u.jpg',
  nvr:'https://cdn11.bigcommerce.com/s-36564/images/stencil/1920w/products/897/2909/OEM_Dahua_HCVR7208AL_HD_1080P_Hybrid_DVR__35710.1428945778.jpg?c=2',
  ptz:'https://www.cctv-camera-manufacturers.com/wp-content/uploads/2021/04/ptz-12-1.jpg',
  attendance:'https://www.vashishtasystems.com/images/product/finger3.jpg',
  nvme:'https://www.filaptops.co.zw/wp-content/uploads/2023/11/Samsung-950-Pro-NVMe-M2-512-and-256GB-SSDs-1.jpg',
  sataSsd:'https://ae04.alicdn.com/kf/Scc9d9da60c284ddeb57d8ac721c273a0q.jpg',
  mouse:'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
  mouseWhite:'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80',
  gamingMouse:'https://images.unsplash.com/photo-1613141411244-0e4ac259d217?auto=format&fit=crop&w=900&q=80',
};

// Varied correct-type pools: hash by product name so the same picture is
// not repeated across many products; every pool image visually verified.
const U=id=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const POOLS={
  laptop:[U('1496181133206-80ce9b88a853'),U('1517336714731-489689fd1ca8'),U('1603302576837-37561b2e2302'),U('1588872657578-7efd1f1555ed'),U('1541807084-5c52b6b3adef'),U('1531297484001-80022131f5a1')],
  processor:[U('1555617981-dac3880eac6e'),U('1591799264318-7e6ef8ddb7ea')],
  motherboard:[U('1518770660439-4636190af475'),U('1591799264318-7e6ef8ddb7ea'),U('1555617981-dac3880eac6e')],
  ram:['https://ueeshop.ly200-cdn.com/u_file/UPBE/UPBE271/2502/products/11/15566395c1.png',
       'https://img.terabyteshop.com.br/produto/g/memoria-ddr4-kingston-fury-beast-rgb-16gb-3200mhz-black-kf432c16bb2a16_178483.jpg'],
  monitor:[U('1527443224154-c4a3942d3acf'),U('1585792180666-f7347c490ee2')],
  'graphics-card':[U('1624705002806-5d72df19c3ad'),U('1587202372775-e229f172b9d7')],
  keyboard:[U('1618384887929-16ec33fab9ef'),U('1587829741301-dc798b83add3'),U('1595225476474-87563907a212')],
  headphones:[U('1505740420928-5e560c06d30e'),U('1583394838336-acd977736f90'),U('1546435770-a3e426bf472b')],
  powerbank:['https://www.freedomiseverything.com/wp-content/uploads/2022/07/anker-portable-charger.jpg',
             'https://cordcuttersnews.com/wp-content/uploads/2023/04/Untitled-design-69.jpg'],
  router:[U('1606904825846-647eb07f5be2')],
  mesh:['https://m.media-amazon.com/images/I/51nircEpH6L.SS700.jpg'],
  printer:[U('1612815154858-60aa4c59eaa6')],
  laser:['https://ssl-product-images.www8-hp.com/digmedialib/prodimg/lowres/c06616130.png',
         'https://multimedia.bbycastatic.ca/multimedia/products/500x500/160/16022/16022393.jpg'],
  psu:['https://media.adeo.com/mkp/54d503f97bcc521bc28af788f154eee1/media.jpg?width=650&height=650&format=jpg&quality=80&fit=bounds',
       'https://www.ryans.com/storage/products/main/corsair-rmx-shift-series-rm1000x-1000w-pg5-power-21764248524.webp'],
};
const pickPool=(pool,n)=>pool[[...n].reduce((s,c)=>s+c.charCodeAt(0),0)%pool.length];
const pick2=(a,b,n)=>(([...n].reduce((s,c)=>s+c.charCodeAt(0),0)%2)?a:b);
export const typeImage=(name='',category='')=>{ const n=String(name).toLowerCase();
  if(category==='cctv'){
    if(/ptz/.test(n)) return TYPE_IMG.ptz;
    if(/dome/.test(n)) return pick2(TYPE_IMG.dome,TYPE_IMG.dome2,n);
    if(/nvr/.test(n)) return TYPE_IMG.nvr;
    if(/dvr|xvr|package/.test(n)) return pick2(TYPE_IMG.dvr,TYPE_IMG.nvr,n);
    if(/tapo|ranger|ezviz|mi home|indoor|wifi camera|wi-fi camera/.test(n)) return pick2(TYPE_IMG.indoor,TYPE_IMG.indoor2,n);
    return pick2(TYPE_IMG.bullet,TYPE_IMG.bullet2,n); // bullet/outdoor/IP/ColorVu
  }
  if(/mouse/.test(n)) return /gaming|g102|deathadder|superlight|razer/.test(n)?TYPE_IMG.gamingMouse:pick2(TYPE_IMG.mouse,TYPE_IMG.mouseWhite,n);
  if(/attendance|biometric|face recognition|proface|fingerprint/.test(n)) return TYPE_IMG.attendance;
  if(category==='storage'&&/nvme|m\.2/.test(n)) return TYPE_IMG.nvme;
  if(category==='storage'&&/sata ssd|ssd/.test(n)&&!/hdd|hard/.test(n)) return TYPE_IMG.sataSsd;
  if(/keyboard|combo/.test(n)) return pickPool(POOLS.keyboard,n);
  if(/airpods|earbuds/.test(n)) return U('1572569511254-d8f925fe2cbb');
  if(/headphone|headset/.test(n)) return pickPool(POOLS.headphones,n);
  if(/speaker/.test(n)) return U('1608043152269-423dbba4e7e1');
  if(/power bank/.test(n)) return pickPool(POOLS.powerbank,n);
  if(/ip phone|corded phone|sip-t|gxp/.test(n)) return 'https://digitoolbox.com/wp-content/uploads/2025/05/voip-ip-phone.jpg';
  if(/pbx/.test(n)) return U('1558494949-ef010cbdcc31');
  if(/switch/.test(n)) return pick2('http://csquaredtech.com/wp-content/uploads/2022/06/network-switches.png',U('1520869562399-e772f042f422'),n);
  if(/ups/.test(n)) return 'https://shop.jdb-info.com/12636-large_default/12636.jpg';
  if(/scanner/.test(n)) return 'https://ae04.alicdn.com/kf/Sdb34fa070cab44f5952b2e4bbbf33bf4f.jpg';
  if(/mesh|deco/.test(n)) return pickPool(POOLS.mesh,n);
  if(category==='router') return pickPool(POOLS.router,n);
  if(/laser/.test(n)) return pickPool(POOLS.laser,n);
  if(category==='printer') return pickPool(POOLS.printer,n);
  if(POOLS[category]) return pickPool(POOLS[category],n);
  return '';
};
export const fixImage=(image,category,name='')=>{ const t=typeImage(name,category); if(t) return t;
  if(category==='office') return ''; // no matched type image -> T placeholder, not generic network photo
  if(typeof image!=='string'||!image) return CAT_IMG[category]?`https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`:'';
  if(WRONG_IMG.some(id=>image.includes(id))&&CAT_IMG[category]) return `https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`; return image; };
export const normalizeProduct=(p)=>{ if(!p||typeof p!=='object') return null;
  const price=Number(p.price)||0;
  return {...p,slug:String(p.slug||p._id||p.id||p.name||'product'),name:String(p.name||'Product'),
    category:String(p.category||''),price,oldPrice:Number(p.oldPrice)||0,stock:Number(p.stock??1),
    rating:Number(p.rating)||0,reviews:Number(p.reviews)||0,sold:Number(p.sold)||0,
    image:fixImage(p.image,String(p.category||''),String(p.name||'')),shortDescription:typeof p.shortDescription==='string'?p.shortDescription:'',
    specs:specText(p.specs),warranty:typeof p.warranty==='string'?p.warranty:''}; };
// Full 240 catalog now: live DB products win by slug, fallback fills every segment to 20+.
export const mergeCatalog=(live)=>{ const seen=new Set(); const out=[];
  for(const p of [...(live||[]),...FALLBACK_CATALOG]){ const n=normalizeProduct(p); if(n&&!seen.has(n.slug)){seen.add(n.slug); out.push(n);} } return out; };
export const productsOf=(d)=>{const list=Array.isArray(d?.products)?d.products:Array.isArray(d)?d:Array.isArray(d?.items)?d.items:[];
  return mergeCatalog(list);};
export const fallbackProduct=(slug)=>{ const p=FALLBACK_CATALOG.find(x=>x.slug===slug); return p?normalizeProduct(p):null; };
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
