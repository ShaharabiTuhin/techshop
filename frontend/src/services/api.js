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
  if(/metal detector/.test(n)) return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Walk-through_metal_detector.jpg/960px-Walk-through_metal_detector.jpg';
  if(/meetingbar|rally bar|conference camera|video conference/.test(n)) return ''; // no verified correct image -> T placeholder
  if(/face recognition|proface|face attendance|mb20/.test(n)) return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/PERCo_CR11_Time_and_Attendance_terminal.jpg/960px-PERCo_CR11_Time_and_Attendance_terminal.jpg';
  if(/attendance|biometric|fingerprint/.test(n)) return pick2(TYPE_IMG.attendance,'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/PERCo_CR11_Time_and_Attendance_terminal.jpg/960px-PERCo_CR11_Time_and_Attendance_terminal.jpg',n);
  if(category==='storage'&&/nvme|m\.2/.test(n)) return TYPE_IMG.nvme;
  if(category==='storage'&&/sata ssd|ssd/.test(n)&&!/hdd|hard/.test(n)) return TYPE_IMG.sataSsd;
  if(/keyboard|combo/.test(n)) return pickPool(POOLS.keyboard,n);
  if(/airpods|earbuds/.test(n)) return U('1572569511254-d8f925fe2cbb');
  if(/headphone|headset/.test(n)) return pickPool(POOLS.headphones,n);
  if(/speaker/.test(n)) return U('1608043152269-423dbba4e7e1');
  if(/power bank/.test(n)) return pickPool(POOLS.powerbank,n);
  if(/pbx/.test(n)) return ''; // PBX appliance: no verified product image -> T placeholder (not server rack)
  if(/corded phone/.test(n)) return 'https://www.startech.com.bd/image/cache/catalog/ip-phone/panasonic/kx-ts500/ts500-500x500.jpg';
  if(/ip phone|sip-t|gxp/.test(n)) return 'https://digitoolbox.com/wp-content/uploads/2025/05/voip-ip-phone.jpg';
  if(/switch/.test(n)) return pick2('http://csquaredtech.com/wp-content/uploads/2022/06/network-switches.png',U('1520869562399-e772f042f422'),n);
  if(/ups/.test(n)){ if(/apc/.test(n)) return 'https://shop.jdb-info.com/12636-large_default/12636.jpg'; // APC image ONLY on APC
    return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/UPS_2.jpg/960px-UPS_2.jpg'; } // Walton/Microtek/other: generic UPS, never APC-branded
  if(/scanner/.test(n)) return 'https://ae04.alicdn.com/kf/Sdb34fa070cab44f5952b2e4bbbf33bf4f.jpg';
  if(/mesh|deco/.test(n)) return pickPool(POOLS.mesh,n);
  if(category==='router') return pickPool(POOLS.router,n);
  if(/laser/.test(n)) return pickPool(POOLS.laser,n);
  if(category==='printer') return pickPool(POOLS.printer,n);
  if(POOLS[category]) return pickPool(POOLS[category],n);
  return '';
};
// Exact-model product images (Star Tech catalog, model-matched, load+visually verified 2026-12-31).
const MODEL_IMG={
 "imou-ranger-2-wifi-camera": "https://www.startech.com.bd/image/cache/catalog/security-camera/dahua/ip-camera/imou-ranger-2/imou-ranger-2-001-500x500.webp",
 "hikvision-ds-2ce16d0t-2mp-bullet-camera": "https://www.startech.com.bd/image/cache/catalog/cc-camera/hikvision/ds-2ce16d0t-itf/ds-2ce16d0t-itf-500x500.jpg",
 "dahua-hac-hfw1200t-2mp-bullet": "https://www.startech.com.bd/image/cache/catalog/cc-camera/dahua/hac-hfw1200th-i8/hac-hfw1200th-i8-01-500x500.webp",
 "hikvision-ds-2ce76d0t-2mp-dome-camera": "https://www.startech.com.bd/image/cache/catalog/cc-camera/hikvision/ds-2ce76d0t-exlpf-2-8mm/ds-2ce76d0t-exlpf-2-8mm-500x500.webp",
 "dahua-ipc-hfw1230s-2mp-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/dahua/ipc-hfw1230sp-2mp/ipc-hfw1230sp-2mp-500x500.jpg",
 "hikvision-ds-2cd1023g0-2mp-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/hikvision/ds-2cd1023g0-i/ds-2cd1023g0-i-500x500.jpg",
 "hikvision-4mp-colorvu-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/hikvision/ds-2cd1047g2h-liu/ds-2cd1047g2h-liu-500x500.webp",
 "tp-link-vigi-c340-4mp-outdoor-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/tp-link/vigi-c340-w/vigi-c340-w-01-500x500.webp",
 "hikvision-4-channel-dvr-ds-7104hghi": "https://www.startech.com.bd/image/cache/catalog/dvr/hikvision/ds-7104hghi-eco-m1/ds-7104hghi-eco-m1-001-500x500.webp",
 "hikvision-16-channel-nvr-ds-7616ni": "https://www.startech.com.bd/image/cache/catalog/security-camera/nvr/hikvision/ds-7616ni-q1/ds-7616ni-q1-1-500x500.jpg",
 "uniview-4mp-ptz-camera-outdoor": "https://www.startech.com.bd/image/cache/catalog/ptz-camera/uniview/ipc6424sr-x25-vf/ipc6424sr-x25-vf-500x500.webp",
 "a4tech-op-330-wired-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/a4tech/op-330/op-330-01-500x500.jpg",
 "logitech-b170-wireless-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/logitech/b170/b170-500x500.jpg",
 "a4tech-kr-85-keyboard": "https://www.startech.com.bd/image/cache/catalog/accessories/keboard/a4-tech/kr-85-500x500.jpg",
 "logitech-mk235-wireless-combo": "https://www.startech.com.bd/image/cache/catalog/Accessories/Logitech/mk235-wireless-keyboard-1-500x500.png",
 "redragon-k552-mechanical-keyboard": "https://www.startech.com.bd/image/cache/catalog/keyboard/redragon/k552-kumara-rainbow/k552-kumara-rainbow-01-500x500.jpg",
 "logitech-g102-lightsync-gaming-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/logitech/g102-lightsync/g102-black--01-500x500.webp",
 "xiaomi-power-bank-20000mah-22-5w": "https://www.startech.com.bd/image/cache/catalog/power-bank/xiaomi/pb2022zm/pb2022zm-03-500x500.webp",
 "jbl-flip-6-portable-bluetooth-speaker": "https://www.startech.com.bd/image/cache/catalog/portable-speaker/Jbl/jbl-flip-6/jbl-flip-6-grey-500x500.webp",
 "soundcore-life-q30-headphones": "https://www.startech.com.bd/image/cache/catalog/headphone/anker/soundcore-life-q30/soundcore-life-q30-01-500x500.jpg",
 "hyperx-cloud-iii-gaming-headset": "https://www.startech.com.bd/image/cache/catalog/headphone/hyperx/cloud-iii/cloud-iii-01-500x500.webp",
 "razer-blackwidow-v4-mechanical-keyboard": "https://www.startech.com.bd/image/cache/catalog/keyboard/razer/blackwidow-v4/blackwidow-v4-01-500x500.webp",
 "apple-airpods-pro-2nd-generation": "https://www.startech.com.bd/image/cache/catalog/earbuds/apple/airpods-pro-2nd-generation/airpods-pro-2nd-generation-01-500x500.webp",
 "sony-wh-1000xm5-wireless-headphones": "https://www.startech.com.bd/image/cache/catalog/headphone/sony/wh-1000xm5/wh-1000xm5-01-500x500.webp",
 "grandstream-gxp1610-ip-phone": "https://www.startech.com.bd/image/cache/catalog/ip-phone/grandstream/gxp1610/gxp1610-01-500x500.jpg",
 "tp-link-tl-sg1008d-8-port-gigabit-switch": "https://www.startech.com.bd/image/cache/catalog/switch/tp-link/tl-sg1008d/tl-sg1008d-01-500x500.webp",
 "tp-link-tl-sg1024d-24-port-switch": "https://www.startech.com.bd/image/cache/catalog/switch/tp-link/tl-sg1024d/tl-sg1024d-01-500x500.jpg",
 "epson-perfection-v39-ii-scanner": "https://www.startech.com.bd/image/cache/catalog/scanner/epson/perfection-v39/perfection-v39-01-500x500.webp",
 "canon-lide-400-scanner": "https://www.startech.com.bd/image/cache/catalog/scanner/canon/lide-400/lide-400-1-500x500.jpg",
 "grandstream-ucm6301-ip-pbx": "https://www.startech.com.bd/image/cache/catalog/gateways/grandstream/ucm6301/ucm6301-500x500.jpg",
 "logitech-rally-bar-mini-conference-camera": "https://www.startech.com.bd/image/cache/catalog/conference-system/logitech/rally-bar/rally-bar-01-500x500.webp",
 "zkteco-walk-through-metal-detector": "https://www.startech.com.bd/image/cache/catalog/entrance-control/metal-detector/zkteco/zk-d1010l/zk-d1010l-01-500x500.webp",
 "zkteco-k40-biometric-attendance-machine": "https://www.startech.com.bd/image/cache/catalog/attendance-machine/zkteco/zkteco/k40/k40-main-500x500.jpg"
};
export const fixImage=(image,category,name='',slug='')=>{ if(MODEL_IMG[slug]) return MODEL_IMG[slug]; const t=typeImage(name,category); if(t) return t;
  if(category==='office') return ''; // no matched type image -> T placeholder, not generic network photo
  if(typeof image!=='string'||!image) return CAT_IMG[category]?`https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`:'';
  if(WRONG_IMG.some(id=>image.includes(id))&&CAT_IMG[category]) return `https://images.unsplash.com/${CAT_IMG[category]}?auto=format&fit=crop&w=900&q=80`; return image; };
export const normalizeProduct=(p)=>{ if(!p||typeof p!=='object') return null;
  const price=Number(p.price)||0;
  // Discount is MANUAL only: badge/old price show only when admin set it.
  const discountManual=p.discountManual===true;
  return {...p,slug:String(p.slug||p._id||p.id||p.name||'product'),name:String(p.name||'Product'),
    category:String(p.category||''),price,discountManual,oldPrice:discountManual&&Number(p.oldPrice)>price?Number(p.oldPrice):null, // null (not 0) so no trailing 0 renders beside pricestock:Number(p.stock??1),
    rating:Number(p.rating)||0,reviews:Number(p.reviews)||0,sold:Number(p.sold)||0,
    image:fixImage(p.image,String(p.category||''),String(p.name||''),String(p.slug||'')),shortDescription:typeof p.shortDescription==='string'?p.shortDescription:'',
    specs:specText(p.specs),warranty:typeof p.warranty==='string'?p.warranty:''}; };
// Full 240 catalog now: live DB products win by slug, fallback fills every segment to 20+.
export const mergeCatalog=(live)=>{ const seen=new Set(); const out=[];
  for(const p of (live||[])){ const n=normalizeProduct(p); if(n&&!seen.has(n.slug)){seen.add(n.slug); out.push({...n,_source:'db'});} }
  for(const p of FALLBACK_CATALOG){ const n=normalizeProduct(p); if(n&&!seen.has(n.slug)){seen.add(n.slug); out.push({...n,_source:'catalog',_fallback:true});} }
  return out; };
export const productsOf=(d)=>{const list=Array.isArray(d?.products)?d.products:Array.isArray(d)?d:Array.isArray(d?.items)?d.items:[];
  return mergeCatalog(list);};
export const fallbackProduct=(slug)=>{ const p=FALLBACK_CATALOG.find(x=>x.slug===slug); return p?normalizeProduct(p):null; };
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
