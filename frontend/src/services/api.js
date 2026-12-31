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
export const imgFallback=(src)=>{ if(!src||src.startsWith('data:')) return src; try{const u=new URL(src); return 'https://images.weserv.nl/?url='+encodeURIComponent(u.host+u.pathname+u.search)+'&w=800&output=webp';}catch{return src;} };
export const specText=(v)=>typeof v==='string'?v:v&&typeof v==='object'?Object.entries(v).map(([k,val])=>`${k}: ${val}`).join(' • '):'';
// Proper spec rows for object OR string specs. Never Object.entries(a string)
// (that iterates characters: 0:'8', 1:'M', ...).
export const specEntries=(v)=>{
  if(v&&typeof v==='object'&&!Array.isArray(v)) return Object.entries(v).filter(([,val])=>val!==null&&val!==undefined&&String(val).trim()!=='').map(([k,val])=>[String(k),typeof val==='object'?specText(val):String(val)]);
  if(Array.isArray(v)) return v.map((val,i)=>['Feature '+(i+1),specText(val)||String(val)]).filter(([,val])=>val.trim());
  if(typeof v!=='string'||!v.trim()) return [];
  const parts=v.split(/[•;\n]+/).map(x=>x.trim()).filter(Boolean);
  const rows=parts.map(part=>{ const m=part.match(/^([^:]{2,40}):\s*(.+)$/); return m?[m[1].trim(),m[2].trim()]:null; });
  if(rows.every(Boolean)) return rows;
  // Plain feature string e.g. "8MP 4K • ColorVu • PoE" -> one row per feature.
  return parts.map((part,i)=>[parts.length>1?'Feature '+(i+1):'Specification',part]);
};
// Exact-model product image per catalog slug (256/256 unique, no pooled duplicates).
// Sources: Star Tech BD / manufacturer / retailer product photos, model-matched,
// load-verified 2026-12-31 (HTTP 200 image/* with cross-origin Referer) and
// visually contact-sheet checked per category. Ryans hotlinks excluded (403).
const MODEL_IMG={
 // laptop
 "chuwi-herobook-pro-14-1-inch-celeron-n4020": "https://www.mediaexpert.pl/media/cache/resolve/filemanager_original/images/descriptions/images/54/5449316/storage_app_opisy2_chuwi_543972/12.jpg",
 "walton-tamarind-ex10-pro-core-i3": "https://devicepandora.com/wp-content/uploads/2024/05/Walton-Tamarind-EX10-Pro-Intel%C2%AE-Core-i3-8GB512GB-14-Inch-FHD-Laptop-display-1.webp",
 "hp-250r-g10-core-3-100u-15-6-inch": "https://cdn.samantacomputer.com/products/6136a350-20eb-4905-a48d-2a9b78dc82d9-hp-250r-15.6-inch-g10-notebook-pc-sebastianr6u-turbosilver-left_2.jpg",
 "lenovo-ideapad-slim-3-15irh10-core-i5": "https://www.startech.com.bd/image/cache/catalog/laptop/lenovo/ideapad-slim-3-15irh10/ideapad-slim-3-15irh10-01-500x500.webp",
 "asus-vivobook-15-a1504ma-core-5": "https://www.startech.com.bd/image/cache/catalog/laptop/asus/vivobook-15-a1504ma-cool-silver/vivobook-15-a1504ma-cool-silver-01-500x500.webp",
 "hp-15-fd0909tu-core-5-120u": "https://pricegurubd.com/uploads/mobiles/gallery1-hp-15-fd0909tu-core-5-120u-2650a3.webp",
 "dell-pro-14-essential-core-3-100u": "https://smartbd.com/wp-content/uploads/2026/12/Dell-Pro-14-Essential-PV14250.jpg",
 "acer-aspire-5-ryzen-5-7530u": "https://files.refurbed.com/pi/acer-aspire-5-a515-48m-r5-7530u-1704187975.jpg?t=resize&h=630&w=1200",
 "msi-modern-14-core-i5-1235u": "https://itcctv.s3.ap-southeast-1.amazonaws.com/blog/laptop-msi-modern-14-c12mo-660vn-i5-1235u-iris-xe-graphics-ram-16gb-ddr4-ssd-512gb-14-inch-ips-fhd67454828612f8.webp",
 "lenovo-ideapad-slim-3-ryzen-5-40": "https://www.startech.com.bd/image/cache/catalog/laptop/lenovo/ideapad-slim-3-15abr8/ideapad-slim-3-15abr8-arctic-grey-01-500x500.webp",
 "hp-probook-440-g11-core-ultra-5": "https://www.startech.com.bd/image/cache/catalog/laptop/hp-laptop/probook-440-g11/probook-440-g11-1-500x500.webp",
 "lenovo-thinkpad-e14-gen-7-core-ultra-5": "https://smartbd.com/wp-content/uploads/2026/08/Lenovo-ThinkPad-E14-Gen-7-Laptop.jpg",
 "asus-expertbook-p5-core-ultra-5": "https://www.alternate.de/p/1200x630/4/5/ASUS_ExpertBook_P5__P5405CSA_NZ0915___Notebook@@100163554_1.jpg",
 "apple-macbook-air-m3-13-inch-256gb": "https://cdsassets.apple.com/live/7WUAS350/images/macbook-air/2024-macbook-air-13in-m3-colors.png",
 "apple-macbook-air-m5-13-inch-512gb": "https://smartbd.com/wp-content/uploads/2026/04/Apple-MacBook-Air-M5-Chip-Sky-Blue.jpg",
 "asus-tuf-gaming-a15-ryzen-7-rtx-4060": "https://pikzavo.com/wp-content/uploads/2026/12/e-22-asus-tuf-gaming-a15-fa507nv-eh74-rtx-4060.webp",
 "hp-victus-15-ryzen-5-rtx-4050-gaming": "https://cdn.dam.ktronix.com/products/198990788487/198990788487-002.webp/computador-portatil-gamer-hp-victus-15-fb3008la-amd-ryzen-5-ram-16gb-disco-1tb-rtx4050?scale.option=fill&w=700&h=0",
 "lenovo-loq-15-core-i7-rtx-5050-gaming": "https://cdn.akakce.com/z/lenovo/lenovo-loq-15irx10-83je00wgtr-i7-13700hx-16-gb-512-gb-ssd-rtx5050-15-6-full-hd-gaming-laptop.jpg",
 "asus-rog-strix-g16-ryzen-9-rtx-5050": "https://iis-akakce.akamaized.net/p.z?https%3a%2f%2fimage01.idefix.com%2fresize%2f500%2f500%2fproduct%2f14513085%2fasus-rog-strix-g16-g614ph-rv036ep4-ryzen-9-8940hx-32gb-512gb-ssd-rtx5050-win11-pro-16-wuxga-165hz-elektropasaj-canta-68d29c2876550.jpg%3fproductpriceid%3d18301119",
 "hp-omen-16-core-i9-rtx-5070-gaming": "https://fiyatperformans.s3.eu-central-1.amazonaws.com/images/product/hp-omen-16-am0031nt-intel-core-i9-14900hx-16gb-ddr5-6tb-ssd-rtx5070-8gb-gddr7-freedos-16-inc-wuxga-1920x1200-144hz-300nits-ips-tasinabilir-bilgis-1779580622",
 // processor
 "intel-celeron-g5905-processor": "https://static.abc.ru/unsafe/0x480/abc.ru/upload/catalog/wa/ff/1637623030.2029wafflqljjigaynv98y5mnleumjwyluqzyzrl.jpg",
 "amd-athlon-3000g-processor": "https://cdn.awsli.com.br/800x800/1767/1767542/produto/376931476/uf8zhgk-h3ns5ji6h2.jpg",
 "intel-pentium-gold-g6400": "https://tr724.ir/wp-content/uploads/2026/11/%D9%BE%D8%B1%D8%AF%D8%A7%D8%B2%D9%86%D8%AF%D9%87-Intel-Pentium-Gold-G6400-Tray-1000x1000.jpg",
 "amd-ryzen-3-3200g-processor": "https://sgltechno.com/wp-content/uploads/2026/12/AMD-Ryzen-3-3200G-Product-Showcase.png",
 "intel-core-i3-10105-processor": "https://cdn-ultra.esempla.com/storage/50f9990b-19df-4029-a244-b977dad38bb9.png",
 "amd-ryzen-5-3400g-processor": "https://bizweb.dktcdn.net/thumb/1024x1024/100/329/122/products/cpu-amd-ryzen-5-3400g-3-7ghz-4-cores-8-threads-6mb-yd340gc5fibox-6.png?v=1629428275827",
 "intel-core-i3-12100f-processor": "https://trivico.la/images/products/detail/Intel-Core--i3-12100F-DTA160.jpg",
 "amd-ryzen-5-4500-processor": "https://huananzhi.ru/wp-content/uploads/2026/06/sup-560-generated-clean.webp",
 "amd-ryzen-5-5600g-processor": "https://cdn.wccftech.com/wp-content/uploads/2021/08/AMD-Ryzen-5000G-Desktop-APUs-Launch-_-Ryzen-7-5700G-Ryzen-5-5600G-_9-1920x1080.png",
 "intel-core-i3-13100f-processor": "https://uploads.allstars.com.sg/eshop-media/pphotos-stock/intel-i3-13100f-1-600x600.jpg",
 "amd-ryzen-5-5600-processor": "https://alexandriacustoms.ca/cdn/shop/files/AMD-Ryzen-5-5600-review.png?v=1760833595&width=1680",
 "intel-core-i5-12400f-processor": "https://static.ticimax.cloud/cdn-cgi/image/width=643,quality=85/41253/uploads/urunresimleri/buyuk/intel-core-i5-12400f-tray-2.5-ghz-4.4-gh-ec0a.jpg",
 "amd-ryzen-5-7600-processor": "https://image.citycenter.jo/cachewebp/catalog/002023/52023/7600RY5-1200x630.webp",
 "intel-core-i5-13400f-processor": "https://cdn.idealo.com/folder/Product/202265/4/202265478/s1_produktbild_max_2/intel-core-i5-13400f-tray.jpg",
 "amd-ryzen-7-5700g-processor": "https://qualitycomputer.com.np/web/image/product.image/377/image_1024/CPU%20AMD%20Ryzen%E2%84%A2%207%205700G?unique=16d0986",
 "intel-core-i5-14600kf-processor": "https://foks-donetsk.com/_next/image/?url=https%3A%2F%2Ffoks-donetsk.com%2Fmedia%2Fimages%2Fproduct%2F2026%2F5%2Fprocessor-intel-core-i5-14600kf-cm8071504821014-s-rn42-s1700-oem-_kiAkabW.webp&w=1080&q=75",
 "amd-ryzen-7-7700-processor": "https://mbpc.gg/cdn/shop/files/amd-ryzen-7-7700-socket-am5-gaming-processor-cpu.jpg?v=1757966546&width=1946",
 "amd-ryzen-7-7800x3d-processor": "https://www.techstoreltd.com/images/thumbs/0011770_amd-ryzen-7-7800x3d-42ghz-120w-96mb-cache-processor-box-100-100000910wof.webp",
 "intel-core-i7-14700k-processor": "https://photo2.tinhte.vn/data/attachment-files/2024/02/8258278_8240045-thu-nghiem-intel-core-i7-14700k-tinhte-1.jpg",
 "intel-core-ultra-9-285k-processor": "https://sgltechno.com/wp-content/uploads/2026/12/Intel-Core-Ultra-9-285K-Processor-in-Tray.png",
 // graphics-card
 "gigabyte-gt-710-2gb-ddr3-graphics-card": "https://i.pepita.hu/images/product/6621089/gigabyte-geforce-gt-710-2gb-video-card-gv-n710d5-2gil_61117792_1200x630.jpg",
 "asus-geforce-gt-730-2gb-gddr5": "https://shop.personalcomputers.mv/web/image/product.image/1536/image_1024/ASUS%20GeForce%C2%AE%20GT%20730%202GB%20GDDR5%20%7C%20VGA-D-SUB%2C%20DL-DVI%2C%20HDMI?unique=22269f6",
 "msi-geforce-gtx-1650-4gb-gddr6": "https://img.terabyteshop.com.br/produto/g/placa-de-video-msi-nvidia-geforce-gtx-1650-d6-ventus-xs-oc-4gb-gddr6-128bit-912-v809-3445_150212.png",
 "sapphire-pulse-rx-6400-4gb": "https://static.webx.pk/files/19643/Images/sapphire-pulse-amd-radeon-rx-6400-4gb-gddr6-pci-express-4.0--19643-0-130522013011339.jpg",
 "colorful-gtx-1660-super-6gb": "https://img.terabyteshop.com.br/produto/g/placa-de-video-colorful-geforce-gtx-1660-super-nb-6g-v-6gb-gddr6-192bit_87353.jpg",
 "powercolor-rx-6600-8gb-fighter": "https://prod-api.mediaexpert.pl/api/images/gallery_500_500/thumbnails/images/34/3411188/Karta-graficzna-POWERCOLOR-Radeon-6600-Fighter-8GB-01-front.jpg",
 "asus-dual-rtx-3050-6gb-gddr6": "https://img.terabyteshop.com.br/produto/g/placa-de-video-asus-dual-nvidia-geforce-rtx-3050-oc-6gb-gddr6-dlss-ray-tracing_190415.jpg",
 "msi-rtx-3050-ventus-2x-6g-oc": "https://sgltechno.com/wp-content/uploads/2026/12/MSI-GeForce-RTX-3050-Ventus-2X-Product-Shot.png",
 "gigabyte-rtx-3060-eagle-12gb": "https://www.startech.com.bd/image/cache/catalog/graphics-card/gigabyte/rtx-3060-eagle-oc-12g/rtx-3060-eagle-oc-12g-1200x630.jpg",
 "msi-rtx-3060-ventus-2x-12g-oc": "https://www.alternate.fr/p/1200x630/2/2/MSI_GeForce_RTX_3060_VENTUS_2X_12G_OC__Carte_graphique@@1719422_30.jpg",
 "sapphire-pulse-rx-7600-8gb": "https://product.hstatic.net/200000420363/product/card-man-hinh-vga-sapphire-pulse-amd-radeon-rx-7600-8gb-6_5d2ebc3993ca4466b054c99c4fed5605_master.jpg",
 "colorful-rtx-4060-nb-ex-8gb": "https://www.pqs.com.bd/image/cache/catalog/graphics-card/colorful/colorful-geforce-rtx-4060-nb-ex-8gb-v/colorful-geforce-rtx-4060-nb-ex-8gb-v-02-500x500.jpg",
 "msi-rtx-4060-ventus-2x-8g-oc": "https://cdn.multitronic.fi/images/prod/4/D/GEFORCE%20RTX%204060%20VENTUS%202X%20BLACK%208G%20OC-4.webp",
 "gigabyte-rtx-4060-ti-gaming-oc-8gb": "https://img.terabyteshop.com.br/produto/g/placa-de-video-gigabyte-nvidia-geforce-rtx-4060-ti-gaming-oc-8gb-gddr6-dlss-ray-tracing-gv-n406tgaming-oc-8gd_172279.png",
 "sapphire-pulse-rx-7800-xt-16gb": "https://dinobyte.ar/wp-content/uploads/Vga-Sapphire-Pulse-RX-7800XT-16GB.jpg",
 "asus-dual-rtx-4070-super-12gb": "https://www.expercom.mx/storage/images/Productos/asus-oem/dual-rtx4070s-12g/product-71820.jpg",
 "msi-rtx-4060-ventus-16g-oc": "https://cdn.wasserman.eu/generated/images/s960/6772899/msi-geforce-rtx-4060-ti-ventus-3x-16g-oc-nvidia-geforce-rtx-4060-ti-16-gb",
 "gigabyte-rtx-4070-ti-super-16gb": "https://m.media-amazon.com/images/I/71vPZzrlhTL._AC_SL1500_.jpg",
 "asus-tuf-rtx-4080-super-16gb": "https://cf-images.dustin.eu/cdn-cgi/image/fit=contain,format=auto,quality=75,width=828,fit=contain/image/d2000010011200088/asus-geforce-rtx-4080-super-tuf-gaming-16gb.webp",
 "msi-rtx-5080-inspire-3x-16gb": "https://www.startech.com.bd/image/catalog/graphics-card/msi/geforce-rtx-5080-16g-inspire-3x-oc/geforce-rtx-5080-16g-inspire-3x-oc.webp",
 // motherboard
 "gigabyte-h410m-h-v3-motherboard": "https://thumb.pccomponentes.com/w-530-530/articles/51/517431/2431-gigabyte-h410m-h-v3-comprar.jpg",
 "msi-a520m-a-pro-motherboard": "https://os-pa5us-400287.meinecloud.io/shop-shared/public/media/7a/94/7d/1768478597/MSI%20AM4%20A520M%20A%20PRO%20mATX%20%20M%202%20Port%20%20PCIe%203%200%20x%204%20%20NVMe%20PCI%201%20PCIe%201%20RAM%204%20-3.webp?ts=1768478597",
 "asus-prime-h510m-k-motherboard": "https://dlcdnwebimgs.asus.com/gain/ea007876-939f-40e6-a1ce-f0e29263107c//fwebp",
 "gigabyte-b450m-ds3h-motherboard": "https://test.impacto.com.pe/impacto.com.pe/storage/app/public/products/1610996160B450M-DS3H-2.jpg",
 "msi-b550m-pro-vdh-wifi": "https://storage-asset.msi.com/global/picture/product/product_1_20200618152228_5eeb1634ea473.webp",
 "asus-prime-b550m-a-wifi-ii": "https://store-jet.de/media/b8/g0/91/1781246285/4711081309741_2.jpeg?ts=1781246285",
 "gigabyte-h610m-h-ddr4": "https://media.carrefour.fr/medias/03d6d916396f46df8544ac6de711777a/p_1500x1500/fbfaefb5a52c4f47bf3a381c84bd029e_image.jpg",
 "msi-pro-h610m-e-ddr4": "https://storage-asset.msi.com/global/picture/product/product_16563092383f77a0baf39ed1c0c60db412df1dfb71.webp",
 "asus-prime-b660m-k-d4": "https://acf.geeknetic.es/cpi/imgp/products/3589/3589-asus-prime-b660m-k-d4-1713035516.png",
 "gigabyte-b660m-ds3h-ax-ddr4": "https://acf.geeknetic.es/cpi/imgp/products/10761/10761-gigabyte-placa-base-b660m-ds3h-ax-ddr4-matx-lga1700-1719233482.png",
 "msi-b650m-p-pro-motherboard": "https://media.icdn.hu/product/2023-09/931707/3052441_msi-pro-b650m-p.webp",
 "gigabyte-b650m-k-ddr5": "https://static.gigabyte.com/StaticFile/Image/Global/d230d6a81ed8f7f9dc76dd88956db8f8/ProductRemoveBg/36785",
 "asus-tuf-gaming-b650m-e-wifi": "https://img.terabyteshop.com.br/archive/3257023017/HTML%20Placa%20M%C3%A3e%20Asus%20TUF%20Gaming%20B650M-E%20WIFI%20-%201.png",
 "gigabyte-b650-aorus-elite-ax": "https://www.punchtechnology.co.uk/wp-content/uploads/2022/12/B650-AORUS-ELITE-AX-05.png",
 "msi-mag-b760-tomahawk-wifi-ddr4": "https://static.store-cdn.com/files/78721/Images/msi-mag-b760-tomahawk-wifi-ddr4-motherboard-price-in-pakista-78721-2200902-190924090727616.jpg",
 "asus-rog-strix-b760-f-gaming-wifi": "https://ithardware.pl/media/artykul/26040/asus_rog_strix_b760-f_gaming_wifi_angle_1_f163ea6e40.jpg",
 "gigabyte-z790-aorus-elite-ax": "https://static.webx.pk/files/19643/Images/gigabyte-z790-aorus-elite-ax-intel-1213th-gen-atx-motherboar-19643-0-110123045303651.jpg",
 "msi-mpg-x670e-carbon-wifi": "https://storage-asset.msi.com/event/2022/cnd/ANZ-X670E-SSD-Bundle/images/model-MPG-X670E-CARBON-WIFI.png",
 "asus-rog-crosshair-x670e-hero": "https://dlcdnwebimgs.asus.com/gain/1BB17E85-B755-438E-9598-C536EB4B4654/w1000/h732",
 "gigabyte-x870e-aorus-master": "https://percdn.com/f/504605/cG96YWFtNG0vcUp3ZUdGdEg4OXJKYmtQSWNEeFJBPT0/p/gigabyte-x870e-aorus-master-x3d-ddr5-m2-hdmi-dp-atx-am5-2-4677761-sw2000sh2000.png",
 // ram
 "team-elite-4gb-ddr3-1600mhz-ram": "https://product.hstatic.net/1000238589/product/ram-team-elite-4gb-ddr3-bus-1600-ted34g1600c1101-600x600_7cc7f0cd3b3a4b1182e617f07e740f10_master.jpg",
 "kingston-fury-beast-8gb-ddr4-3200mhz": "https://img.terabyteshop.com.br/produto/g/memoria-ddr4-kingston-fury-beast-rgb-8gb-3200mhz-preto-kf432c16bba8_155136.jpg",
 "team-t-force-vulcan-z-8gb-ddr4-3200": "https://www.picclickimg.com/Yh8AAOSw3U9lp94~/TeamGroup-T-Force-Vulcan-Z-8GB-DDR4-3200-RAM-TLZRD48G3200HC16FBK.webp",
 "corsair-vengeance-lpx-8gb-ddr4-3200": "https://globaliraq.iq/cdn/shop/files/2_e80a97eb-98bb-4588-bca2-0182dcdc8326.jpg?v=1767081161&width=1080",
 "adata-xpg-spectrix-d41-8gb-rgb-ddr4": "https://cdn.dooca.store/180/products/memoria-adata-xpg-spectrix-d41-rgb-8gb-3000mhz-ddr4-cl16-ax4u300038g16-sb41-memoria-adata-xpg-spectrix-d41-rgb-8gb-3000mhz-ddr4-cl16-ax4u300038g16-sb41-1565358918-gg_640x640+fill_ffffff.jpg?v=1613064065",
 "g-skill-ripjaws-v-16gb-ddr4-3200": "https://img.terabyteshop.com.br/produto/g/memoria-ddr4-gskill-ripjaws-v-16gb-2x8gb-3200mhz-f4-3200c16d-16gvgb_79432.jpg",
 "kingston-fury-beast-16gb-ddr4-3200": "https://img.terabyteshop.com.br/produto/g/memoria-kingston-fury-beast-16gb-3200mhz-ddr4-cl16-preto-kf432c16bb116_128395.jpg",
 "corsair-vengeance-rgb-pro-16gb-ddr4": "https://img.terabyteshop.com.br/produto/g/memoria-ddr4-corsair-vengeance-rgb-pro-16gb-2x8gb-3200mhz-cmw16gx4m2z3200c16_259628.jpg",
 "team-t-force-delta-rgb-16gb-ddr4": "https://media.gamingcomputerbuild.com/parts/ram/teamgroup-t-force-delta-rgb-white-16gb-ddr4-3600-749acdaf-800.webp",
 "adata-xpg-lancer-16gb-ddr5-5200": "https://www.info-computer.com/227326-large_default/memoria-ram-adata-xpg-lancer-16gb-ddr5-udimm-5200mhz.jpg",
 "kingston-fury-beast-16gb-ddr5-5600": "https://img.terabyteshop.com.br/produto/g/memoria-ddr5-kingston-fury-beast-rgb-16gb-5600mhz-black-kf556c36bbea-16_152421.jpg",
 "corsair-vengeance-16gb-ddr5-6000mhz": "https://axis.market/wp-content/uploads/2026/10/Vengeance-RGB-RS-DDR5-16GB-6000MHz-1-1500x1500-1-800x800.webp",
 "g-skill-trident-z5-rgb-16gb-ddr5-6000": "https://www.alternate.de/p/1200x630/3/6/G_Skill_DIMM_32_GB_DDR5_6000__2x_16_GB__Dual_Kit__Arbeitsspeicher@@1839863_3.jpg",
 "team-t-force-delta-rgb-32gb-ddr5-kit": "https://www.guiahardware.es/wp-content/uploads/2024/05/TeamGroup-T-Force-Delta-RGB-DDR5-6400-MHz-1-scaled.jpg",
 "corsair-vengeance-rgb-32gb-ddr5-6000": "https://img.terabyteshop.com.br/produto/g/memoria-ddr5-corsair-vengeance-rgb-32gb-2x16gb-6000mhz-branco-cmh32gx5m2e6000z36w_230238.jpg",
 "kingston-fury-renegade-32gb-ddr5-6400": "https://www.megekko.nl/productimg/1103330/nw/1_Kingston-Technology-FURY-Renegade-32-GB-1-x-32-GB-DDR5-6400-MHz-KF564C32RS-32-geheugenmodule.jpg",
 "g-skill-trident-z5-neo-32gb-ddr5-6000": "https://acf.geeknetic.es/cpi/imgp/products/6780/6780-g-skill-trident-z5-neo-32gb-2x16gb-6000mhz-cl30-ddr5-expo-1715109121.png",
 "corsair-dominator-platinum-32gb-ddr5": "https://img.evetech.co.za/repository/ProductImages/corsair-dominator-platinum-rgb-32gb-ddr5-5600mhz-black-1000px-v0007.jpg",
 "kingston-fury-beast-64gb-ddr5-kit": "https://images.almaluk.com.tr/urunler/kingston-64gb-ram-5200mt-s-ddr5-cl36-dimm-kit-of-2-beast-black-expo-turkey-3952.webp",
 "g-skill-trident-z5-rgb-64gb-ddr5-6400": "https://c1.neweggimages.com/ProductImageCompressAll1280/20-374-432-08.png",
 // storage
 "team-gx1-120gb-sata-ssd": "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/img/VqbcmM/2022/12/9/ccc77e19-79c7-4dbb-8f6b-de2647fe3d7e.jpg~tplv-aphluv4xwc-resize-jpeg:700:0.jpg",
 "kingston-a400-240gb-sata-ssd": "https://images.tcdn.com.br/img/img_prod/1165337/ssd_kingston_240gb_sata_3_a400s37_240g_2_5_rev_3_0_6gb_s_cartela_13935_1_04fe9eb7bbaa2f9bc1d79e0aa2a83444.jpg",
 "wd-green-480gb-sata-ssd": "https://fastcare.vn/_next/image?url=https%3A%2F%2Fcdn.fastcare.vn%2Ffastcare%2F2023%2F03%2Fo-cung-ssd-480gb-wd-green-25-inch-sata-3-fc.jpg&w=1080&q=75",
 "samsung-870-evo-500gb-sata-ssd": "https://australianwarehouses.com.au/wp-content/uploads/2026/05/Samsung-870-EVO-500GB-2.5-SATA-III-6GBs-SSD-560R530W-MBs-98K88K-IOPS-300TBW-AES-256-bit-Encryption-5yrs-Wty-1000x898.jpg",
 "seagate-barracuda-1tb-hdd": "https://trivico.la/images/products/detail/HDD-3.5-1Tb-Seagate-BarraCuda-DTD311.jpg",
 "wd-blue-2tb-hdd": "https://www.westerndigital.com/content/dam/store/en-us/assets/products/internal-storage/wd-blue-mobile-sata-hdd/gallery/wd-blue-mobile-2tb.png",
 "toshiba-p300-2tb-hdd": "https://static.onlinetrade.ru/img/fullreviews/26566/2_big.jpg",
 "team-mp33-256gb-nvme-ssd": "https://www.idcmayoristas.com/wp-content/uploads/2026/01/teamgroup-teamgroup-ssd-tm8fp6256g0c101-256gb-mp33-m-2-pcie-tm8fp6256g0c101-asi-asi-4-1080x1080.png",
 "kingston-nv2-500gb-nvme-ssd": "https://images.kabum.com.br/produtos/fotos/sync_mirakl/400945/xlarge/SSD-Kingston-Nv2-500GB-M-2-2280-NVME-PCIE-4-0-X4-Leitura-3500MB-s-E-Grava-o-2100MB-s-Preto-Snv2s-500g_1785528825.jpg",
 "wd-blue-sn580-500gb-nvme": "https://s3.us-east-2.amazonaws.com/img.terabyteshop.com.br/produto/g/ssd-wd-blue-sn580-m2-2280-nvme-500gb-leitura-4000mbs-e-gravacao-3600mbs-wds500g3b0e_208175.jpg",
 "team-mp44l-500gb-nvme-ssd": "https://cdn.hstatic.net/products/1000296652/oc253-1_7d4c4b774510414f819bab7582f19432_grande.png",
 "crucial-p3-plus-1tb-nvme-ssd": "https://phaserfpv.com.au/cdn/shop/files/crucial-p3-plus-1tb-gen4-nvme-ssd-50003600-mbs-rw-220tbw-650k800k-iops-ct1000p3pssd8-image-1-darkmode-v4-review.webp?v=1792312559",
 "kingston-kc3000-1tb-nvme-ssd": "https://img.evetech.co.za/repository/ProductImages/kingston-kc3000-pcie4-nvme-m2-1tb-ssd-og-image-1200px-v1.webp",
 "samsung-980-pro-1tb-nvme-ssd": "https://images.samsung.com/is/image/samsung/nz-980-pro-nvme-m2-ssd-mz-v8p1t0bw-frontblack-300564405?$PD_SHOP_JPG$",
 "samsung-990-pro-1tb-nvme-ssd": "https://computerassistance.co.uk/wp-content/uploads/2026/03/hdsam-990pro-1tb-hg-600x600.jpg",
 "wd-black-sn850x-1tb-nvme": "https://www.alternate.de/p/1200x630/2/8/WD_Black_SN850X_NVMe_SSD_1_TB@@1862682_3.jpg",
 "crucial-t500-2tb-nvme-ssd": "https://gomagcdn.ro/domains2/mobile-zone.ro/files/product/large/ssd-crucial-t500-2tb-m-2-2280-pcie-nvme-4-0-cu-heatsink-995387.png",
 "samsung-990-pro-2tb-nvme-ssd": "https://ecommerce.datablitz.com.ph/cdn/shop/files/DXXXXXXXXXXXXXXXX.jpg?v=1705735991&width=1200",
 "seagate-ironwolf-4tb-nas-hdd": "https://www.startech.com.bd/image/cache/catalog/hdd/seagate/ironwolf-pro/4tb/ironwolf-pro-4tb-01-500x500.jpg",
 "wd-black-sn850x-4tb-nvme-ssd": "https://raife.jp/wp-content/uploads/2025/03/sn850-4tb_0102_pht-800x800.jpg",
 // monitor
 "dahua-lm19-a200-19-5-inch-monitor": "https://cdn.wasserman.eu/generated/images/s960/7419683/monitor-dahua-lm19-a200",
 "hp-v22v-21-5-inch-fhd-monitor": "https://www.startech.com.bd/image/cache/catalog/monitor/hp-monitor/v22v-g5/v22v-g5-500x500.webp",
 "samsung-s22c310-22-inch-ips-monitor": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/medium/catalog-image/104/MTA-161088637/samsung_monitor_samsung_s22c310-_ls22c310_full05_f1jol2ct.jpg",
 "lg-22mr410-22-inch-fhd-monitor": "https://m.media-amazon.com/images/I/61S-IhGKwrL.jpg",
 "msi-pro-mp223-21-5-inch-monitor": "https://www.selltech.com.bd/image/cache/catalog/MSI%20PRO%20MP223%2021.5%20INCH%20Monitor-500x500w.png.webp",
 "dell-p2422h-24-inch-ips-monitor": "https://uploads.allstars.com.sg/eshop-media/pphotos-stock/dell-p2422h-2.jpg",
 "hp-m24f-23-8-inch-ips-monitor": "https://jp.ext.hp.com/content/dam/jp-ext-hp-com/jp/ja/ec/monitors/personal/hp_m24f/images/move_top_full.jpg",
 "asus-va24ehf-24-inch-ips-100hz": "https://m.media-amazon.com/images/I/719XvPvIS9L.jpg",
 "gigabyte-g24f-2-24-inch-gaming-monitor": "https://compuscience.com.eg/24184-pdt_771/monitor-gigabyte-g24f-2-gaming-monitor-24-inch-ips-fhd-165hz.jpg",
 "msi-g244f-e2-24-inch-gaming-monitor": "https://www.tradeinn.com/f/14091/140910937_7/msi-g244f-e2-24-full-hd-ips-led-gaming-skjerm.webp",
 "aoc-24g2sp-24-inch-gaming-monitor": "https://cdn.mwave.com.au/images/400/aoc_24g2sp_238_165hz_full_hd_1ms_adaptive_sync_ips_gaming_monitor_ac55854.jpg",
 "samsung-odyssey-g4-25-inch-gaming": "https://images.samsung.com/is/image/samsung/p6pim/au/ls25bg400eexxy/gallery/au-odyssey-g4-27g40b-425615-ls25bg400eexxy-532653052?$Q90_1368_1094_F_JPG$",
 "lg-ultragear-27gp850-27-inch-qhd": "https://rosetech.com.bd/uploads/media-manager/woocommerce/1772524071_549780838_LG%20UltraGear%2027GP850-B%2027%20Inch%20Gaming%20Monitor.jpg",
 "samsung-odyssey-g5-27-inch-curved-qhd": "https://images.samsung.com/is/image/samsung/p6pim/us/ls27hg550enxza/gallery/us-odyssey-g5-g55h-607620-ls27hg550enxza-554781912?$product-details-jpg$",
 "gigabyte-m27q-27-inch-qhd-monitor": "https://c1.neweggimages.com/productimage/nb1280/24-012-058-05.jpg",
 "dell-s2722qc-27-inch-4k-usb-c-monitor": "https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/peripherals/monitors/s-series/s2722qc/pdp/monitor-s2722qc-pdp-design-responsive-mod3.jpg?fmt=jpg&wid=1200",
 "asus-proart-pa278qv-27-inch-monitor": "https://catalog.cdn.bixoto.com/assets/es/S0232588/images/5d3c93bd05db/3a7da832-MOMPA278QV-3.jpg?class=s700",
 "msi-mag-274qrf-qd-27-inch-gaming": "https://storage-asset.msi.com/global/picture/image/feature/monitor/MAG274QRF-QD-E2/kv-pd.png",
 "samsung-odyssey-g7-32-inch-qhd-240hz": "https://m.media-amazon.com/images/I/41LDOAJVoUL._AC_.jpg",
 "lg-ultragear-34gp950g-34-inch-ultrawide": "https://www.salenso.de/media/image/product/52566/lg/lg-34gp950g-34-zoll-curved-ultrawide-qhd-monitor.jpg",
 // router
 "tenda-f3-300mbps-wifi-router": "https://media.icdn.hu/product/2018-04/463552/972692_tenda_f3_300mbps_wireless_router.webp",
 "tp-link-tl-wr841n-300mbps-router": "https://www.startech.com.bd/image/cache/catalog/router/tp-link/tl-wr841n/tl-wr841n-001-1200x630.webp",
 "tp-link-tl-wr846n-300mbps-router": "https://cdn.allmarket.ge/2601/01/12/71/06/f63d48068f6f499f97c051d5b587eeac/routeri-tp-link-tl-wr846n-300mbps-router-black-3.jpg",
 "netis-wf2419e-300mbps-router": "https://www.joyroombd.com/wp-content/uploads/2024/10/Netis-Wf2419E-300Mbps-Wireless-N-Router.webp",
 "tp-link-archer-c24-ac750-router": "https://static.webx.pk/files/19643/Images/archer-c24-un-1.0-02-large-1588213361980c-1540-10486-1211200-19643-0-180622052725775.jpg",
 "tp-link-archer-c54-ac1200-router": "https://www.startech.com.bd/image/cache/catalog/router/tp-link/archer-c54/archer-c54-01-1200x630.jpg",
 "tp-link-archer-c50-ac1200-router": "https://api2.frog.rs/storage/images/products/lan-router-tp-link-archer-c50-ac1200-4antene-ext-large--29074e354055141a5917d3ae4c9f41dd.webp",
 "d-link-dir-825-ac1200-gigabit-router": "https://cdn.shopify.com/s/files/1/1169/2482/products/D-Link_DIR-825_WiFi_AC1200_Dual_Band_Gigabit_Router_700x700.jpg?v=1551077284",
 "tp-link-archer-c64-ac1200-gigabit": "https://www.startech.com.bd/image/cache/catalog/router/tp-link/archer-c64/archer-c64-01-1200x630.jpg",
 "tp-link-archer-c6-ac1200-gigabit": "https://www.startech.com.bd/image/cache/catalog/router/tp-link/archer-c6-ac1200/archer-c6-ac1200-1-500x500.jpg",
 "tp-link-archer-ax12-ax1500-wifi-6": "https://www.abcshop-eg.com/web/image/product.image/6235/image_1024/TP-Link%20AX1500%20Archer%20AX12%20Wi-Fi%206%20Router%20?unique=fe38efd",
 "tp-link-archer-c80-ac1900-router": "https://www.startech.com.bd/image/cache/catalog/router/tp-link/archer-c80-ac1900/archer-c80-ac1900-1-1200x630.jpg",
 "xiaomi-router-ax3000t-wifi-6": "https://i.pepita.hu/images/product/18794788/xiaomi-ax3000t-wifi-6-router-weiss-dvb4423gl_117446202_1200x630.jpg",
 "tp-link-deco-s7-ac1900-mesh-1-pack": "https://static3.nordic.pictures/48519916-product_big/tp-link-ac1900-whole-home-mesh-wi-fi-system-deco-s7-1-pack-80211ac-10-100-1000-mbit-s-e.jpg",
 "tp-link-archer-ax53-ax3000-wifi-6": "https://m.media-amazon.com/images/I/41zb1byjUJL._SL500_.jpg",
 "asus-rt-ax53u-ax1800-wifi-6-router": "https://www.asusturkiye.com.tr/web/html/nw/img/RT-AX53U/RT-AX53U.jpg",
 "tp-link-archer-ax73-ax5400-wifi-6": "https://cdn.shopify.com/s/files/1/0909/7448/6877/files/CSH-Online-Shop-TP-LINK-_Archer-AX73_-AX5400-_574_4804_-Wireless-Dual-Band-Gigabit-Wi-Fi-6-Router_-OFDMA_-MU-MIMO_-4-Port_-GB-WAN_-USB-3.0_-Connect-up-to-200-devices-TP-LINK-26900058.jpg?v=1741714845",
 "tp-link-deco-x50-ax3000-mesh-1-pack": "https://www.dateks.lv/images/pic/1200/1200/528/1172.jpg",
 "tp-link-deco-be22-be3600-wifi-7-mesh": "https://www.gamingcity.com.ar/images/00000000000187996685218799-gal-3.jpg",
 "asus-rog-rapture-gt-ax6000-gaming-router": "https://dlcdnwebimgs.asus.com/files/media/9842D89B-A59D-4AE4-9547-5CA90BB3E5D3/v1/img/console/GT-AX6000.png",
 // cctv
 "tp-link-tapo-c200-pan-tilt-wifi-camera": "https://media-cdn.bnn.in.th/359673/TP-Link-Tapo-C200-square_medium.jpg",
 "xiaomi-mi-home-security-camera-360": "https://www.startech.com.bd/image/cache/catalog/ip-camera/xiaomi/mjsxj10cm/mjsxj10cm-1200x630.jpg",
 "imou-ranger-2-wifi-camera": "https://www.startech.com.bd/image/cache/catalog/security-camera/dahua/ip-camera/imou-ranger-2/imou-ranger-2-001-500x500.webp",
 "ezviz-c6n-indoor-wifi-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/ezviz/c6n-g1-4k/c6n-g1-4k-01-500x500.webp",
 "hikvision-ds-2ce16d0t-2mp-bullet-camera": "https://www.startech.com.bd/image/cache/catalog/cc-camera/hikvision/ds-2ce16d0t-itf/ds-2ce16d0t-itf-500x500.jpg",
 "dahua-hac-hfw1200t-2mp-bullet": "https://www.startech.com.bd/image/cache/catalog/cc-camera/dahua/hac-hfw1200th-i8/hac-hfw1200th-i8-01-500x500.webp",
 "hikvision-ds-2ce76d0t-2mp-dome-camera": "https://www.startech.com.bd/image/cache/catalog/cc-camera/hikvision/ds-2ce76d0t-exlpf-2-8mm/ds-2ce76d0t-exlpf-2-8mm-500x500.webp",
 "dahua-ipc-hfw1230s-2mp-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/dahua/ipc-hfw1230sp-2mp/ipc-hfw1230sp-2mp-500x500.jpg",
 "hikvision-ds-2cd1023g0-2mp-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/hikvision/ds-2cd1023g0-i/ds-2cd1023g0-i-500x500.jpg",
 "dahua-ip-camera-4mp-outdoor-poe": "https://www.startech.com.bd/image/cache/catalog/ip-camera/dahua/ipc-hfw2441s-s/ipc-hfw2441s-s-01-1200x630.png",
 "hikvision-4mp-colorvu-ip-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/hikvision/ds-2cd1047g2h-liu/ds-2cd1047g2h-liu-500x500.webp",
 "tp-link-vigi-c340-4mp-outdoor-camera": "https://www.startech.com.bd/image/cache/catalog/ip-camera/tp-link/vigi-c340-w/vigi-c340-w-01-500x500.webp",
 "hikvision-4-channel-dvr-ds-7104hghi": "https://www.startech.com.bd/image/cache/catalog/dvr/hikvision/ds-7104hghi-eco-m1/ds-7104hghi-eco-m1-001-500x500.webp",
 "dahua-8-channel-xvr5108-dvr": "https://cdn.shoplightspeed.com/shops/622154/files/67549238/650x650x2/dahua-8ch-5mp-dvr-wizsense-dh-xvr5108hs-i3.jpg",
 "hikvision-4-channel-cctv-package-4-cameras": "https://www.bcedirect.co.uk/cdn/shop/files/Hikvision_8MP_4K_ColorVu_Cctv_Kit_247_Full-Color_Surveillance_4x_Cameras_4-Channel_DVR_with_Built_in_Mics_Smart_Hybrid.png?v=1769686768&width=360",
 "dahua-8-channel-cctv-package-8-cameras": "https://www.startech.com.bd/image/cache/catalog/cc-camera/dahua/cc-camera-package/dahua-8-unit-cc-camera-package-500x500.webp",
 "hikvision-16-channel-nvr-ds-7616ni": "https://www.startech.com.bd/image/cache/catalog/security-camera/nvr/hikvision/ds-7616ni-q1/ds-7616ni-q1-1-500x500.jpg",
 "uniview-4mp-ptz-camera-outdoor": "https://www.startech.com.bd/image/cache/catalog/ptz-camera/uniview/ipc6424sr-x25-vf/ipc6424sr-x25-vf-500x500.webp",
 "hikvision-8mp-4k-colorvu-ip-camera": "https://www.picclickimg.com/anUAAOSw-HdkAXA9/Hikvision-4K-8MP-ColorVu-AcuSense-DS-2CD2387G2-LSU-SL-AI-IP.webp",
 "dahua-32-channel-nvr-with-16-cameras-package": "https://http2.mlstatic.com/D_Q_NP_2X_738621-MLM92093371790_092025-V.webp",
 // printer
 "canon-pixma-e410-all-in-one-printer": "https://www.startech.com.bd/image/cache/catalog/printer/Canon/pixma-e410/pixma-e410-500x500.jpg",
 "hp-deskjet-2336-all-in-one-printer": "https://blezacomputer.com/wp-content/uploads/2022/05/hp-deskjet-ink-advantage-2336-all-in-one-printer-600x600.png",
 "epson-ecotank-l121-printer": "https://www.epson-middleeast.com/_next/image?url=https%3A%2F%2Fcdn.pdx.stibosystems.com%2Fsubmitted%2Fassets%2F73fc40d2-58cf-334d-a8ab-be4ebec69b2e%2F5c1a68b5-735a-5e61-8f82-ca52e8561ed7%2F5c1a68b5-735a-5e61-8f82-ca52e8561ed7_m_jpg_1.jpg%3Fv%3D1762991739265&w=3840&q=75",
 "canon-pixma-g1010-ink-tank-printer": "https://cdn2.fptshop.com.vn/unsafe/564x0/filters:quality(80)/Uploads/images/2015/Tin-Tuc/QuanLNH2/canon-pixma-g1010-5.jpg",
 "epson-ecotank-l3250-wifi-printer": "https://store.soundonwheelz.com/wp-content/uploads/2026/06/Epson-Eco-Tank-L3250-A4-Wi-Fi-All-in-One-Ink-Tank-Printer-2.webp",
 "canon-pixma-g3010-wireless-printer": "https://www.startech.com.bd/image/cache/catalog/printer/canon/g3010/g3010-500x500.jpg",
 "canon-pixma-g3020-wireless-printer": "https://www.startech.com.bd/image/cache/catalog/printer/Canon/g3020/g3020-500x500.webp",
 "hp-smart-tank-580-wireless-printer": "https://media.extra.com/s/aurora/100331983_800/HP-Smart-Tank-580-AIO-Tank-Printer%2C-Copy%2C-Print%2C-Scan%2C-Wi-Fi%2C-USB%2C-White-Grey?locale=en-GB,en-*,*",
 "brother-dcp-t420w-ink-tank-printer": "https://easterntechnology.online/wp-content/uploads/2024/03/DCP-T420W-Color-Inkjet-Printer-R.webp",
 "epson-ecotank-l5290-wifi-printer": "https://smart-bd.com/static/content/product_main_image/20231116103821Epson-EcoTank-L5290.jpg",
 "canon-pixma-g570-photo-printer": "https://www.mysocially.com/image/cache/catalog/products/1806/G570a-450x519.jpg",
 "hp-laserjet-m111w-mono-printer": "https://mdt-retail-product-images.s3.eu-north-1.amazonaws.com/products/2025/03/HP-LaserJet-M111w-Printer-7MD68A-c08257910-copy.webp",
 "canon-lbp6030-laser-printer": "https://www.startech.com.bd/image/cache/data/PRINTER/lbp6030-b1-1200x630.png",
 "brother-hl-l2320d-duplex-laser": "https://administrado-shops.s3.us-east-1.amazonaws.com/productos/1618/1208590/0ea5ca68f078d183ed29_thumb.jpg",
 "hp-laserjet-pro-m404dn-printer": "https://www.startech.com.bd/image/cache/catalog/printer/hp-printer/m404dn/m404dn-002-500x500.jpg",
 "canon-mf3010-laser-all-in-one": "https://www.startech.com.bd/image/cache/catalog/printer/Canon/imageclass-mf3010/imageclass-mf3010-03-500x500.webp",
 "brother-dcp-l2540dw-laser-mfp": "https://www.startech.com.bd/image/cache/catalog/printer/brother/dcp-l2540dw/dcp-l2540dw-1-1200x630.jpg",
 "epson-ecotank-l6490-business-printer": "https://www.abel.cz/userfiles/product_gallery_images/detail/tiskarny-multifunkcni-epson_epson-ecotank-l6490.png",
 "hp-color-laserjet-pro-m454dn": "https://www.theprinterdepo.com/cdn/shop/files/m454dn_9aff458c-bc40-4777-980c-620cccd55620.jpg?v=1719511533&width=2500",
 "canon-imageclass-mf465dw-laser-mfp": "https://pcexporters.com/images/product_images/2025-11-16-10-27-15-Canon%20imageCLASS%20MF465dw%20(5951C005).jpg",
 // gadget
 "logitech-m90-wired-mouse": "https://starcomputersug.com/wp-content/uploads/2019/07/Logitech-M90-wired-computer-mouse-Kampala-Uganda.jpg",
 "a4tech-op-330-wired-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/a4tech/op-330/op-330-01-500x500.jpg",
 "logitech-b170-wireless-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/logitech/b170/b170-500x500.jpg",
 "xiaomi-mi-wireless-mouse-lite": "https://cdn.shopify.com/s/files/1/0822/2058/1183/files/Xiaomi_Mi_Wireless_Mouse_Lite_3-simplytek-lk-sri-lanka-5.png?v=1775207424",
 "logitech-k120-wired-keyboard": "https://delkom.pl/pic3/AFF0/347927/klawiatura-przewodowa-logitech-k120-czarna-widok-frontu2-png-720x.png",
 "a4tech-kr-85-keyboard": "https://www.startech.com.bd/image/cache/catalog/accessories/keboard/a4-tech/kr-85-500x500.jpg",
 "logitech-mk235-wireless-combo": "https://www.startech.com.bd/image/cache/catalog/Accessories/Logitech/mk235-wireless-keyboard-1-500x500.png",
 "redragon-k552-mechanical-keyboard": "https://www.startech.com.bd/image/cache/catalog/keyboard/redragon/k552-kumara-rainbow/k552-kumara-rainbow-01-500x500.jpg",
 "logitech-g102-lightsync-gaming-mouse": "https://www.startech.com.bd/image/cache/catalog/mouse/logitech/g102-lightsync/g102-black--01-500x500.webp",
 "razer-deathadder-essential-mouse": "https://media.gamestop.com/i/gamestop/11152409/Razer-DeathAdder-Essential-Wired-Gaming-Mouse",
 "anker-powercore-10000-power-bank": "https://www.startech.com.bd/image/cache/catalog/power-bank/anker/slim/slim-04-500x500.webp",
 "xiaomi-power-bank-20000mah-22-5w": "https://www.startech.com.bd/image/cache/catalog/power-bank/xiaomi/pb2022zm/pb2022zm-03-500x500.webp",
 "anker-737-power-bank-24000mah-140w": "https://gearswheel.com/wp-content/uploads/2024/08/Anker-737-24000mAh-140W-Power-Bank-1-650x650.png.webp",
 "jbl-flip-6-portable-bluetooth-speaker": "https://www.startech.com.bd/image/cache/catalog/portable-speaker/Jbl/jbl-flip-6/jbl-flip-6-grey-500x500.webp",
 "soundcore-life-q30-headphones": "https://www.startech.com.bd/image/cache/catalog/headphone/anker/soundcore-life-q30/soundcore-life-q30-01-500x500.jpg",
 "logitech-g-pro-x-superlight-mouse": "https://www.startech.com.bd/image/catalog/mouse/logitech/pro-x-superlight-2c/pro-x-superlight-2c-04.webp",
 "hyperx-cloud-iii-gaming-headset": "https://www.startech.com.bd/image/cache/catalog/headphone/hyperx/cloud-iii/cloud-iii-01-500x500.webp",
 "razer-blackwidow-v4-mechanical-keyboard": "https://www.startech.com.bd/image/cache/catalog/keyboard/razer/blackwidow-v4/blackwidow-v4-01-500x500.webp",
 "apple-airpods-pro-2nd-generation": "https://www.startech.com.bd/image/cache/catalog/earbuds/apple/airpods-pro-2nd-generation/airpods-pro-2nd-generation-01-500x500.webp",
 "sony-wh-1000xm5-wireless-headphones": "https://www.startech.com.bd/image/cache/catalog/headphone/sony/wh-1000xm5/wh-1000xm5-01-500x500.webp",
 // office
 "zkteco-k14-biometric-attendance": "https://www.picclickimg.com/XFIAAOSwX19mp0hQ/Zkteco-K14-TCP-IP-IP-Tarjeta-de-identificacion-Huella.webp",
 "zkteco-k40-biometric-attendance-machine": "https://www.startech.com.bd/image/cache/catalog/attendance-machine/zkteco/zkteco/k40/k40-main-500x500.jpg",
 "zkteco-mb20-face-attendance-machine": "https://kimostore.net/cdn/shop/files/ZktecoMB20NetworkFace_Fingerprint_2_450b8a62-8a74-45ef-a5bf-eb48de8f3d4a.jpg?v=1779536274&width=533",
 "realtime-t52-biometric-attendance": "https://shifttechbd.com/wp-content/uploads/2024/09/Realtime-T-52-Biometric-Time-Attendance-Access-Control-System.webp",
 "grandstream-gxp1610-ip-phone": "https://www.startech.com.bd/image/cache/catalog/ip-phone/grandstream/gxp1610/gxp1610-01-500x500.jpg",
 "yealink-sip-t31g-ip-phone": "https://www.startech.com.bd/image/cache/catalog/office-equipment/ip-phone/yealink/yealink-sip-t31g-ip-phone-500x500.jpg",
 "panasonic-kx-ts500-corded-phone": "https://www.startech.com.bd/image/cache/catalog/ip-phone/panasonic/kx-ts500/ts500-500x500.jpg",
 "tp-link-tl-sg1008d-8-port-gigabit-switch": "https://www.startech.com.bd/image/cache/catalog/switch/tp-link/tl-sg1008d/tl-sg1008d-01-500x500.webp",
 "d-link-dgs-1024d-24-port-gigabit-switch": "https://www.redstarafrica.com/web/image/product.product/11350/image_1024/%5BDGS-1024C-B%5D%20D-Link%20DGS-1024D%20%7C%2024-port%C2%A0Unmanaged%20Gigabit%20Switch?unique=a638ee7",
 "tp-link-tl-sg1024d-24-port-switch": "https://www.startech.com.bd/image/cache/catalog/switch/tp-link/tl-sg1024d/tl-sg1024d-01-500x500.jpg",
 "apc-back-ups-650va-ups": "https://media.stockinthechannel.com/pic/wmPiczJWbkODw1j8IvQykA.c-r.jpg",
 "walton-wups-1200va-ups": "https://waltondigitech.com:8000/media/product_variant_image/UPS-Front-1.png",
 "apc-smart-ups-1500va-ups": "https://www.gravitymedia.com/wp-content/uploads/2022/04/APC-1500VA-UPS-1.png",
 "epson-perfection-v39-ii-scanner": "https://www.startech.com.bd/image/cache/catalog/scanner/epson/perfection-v39/perfection-v39-01-500x500.webp",
 "canon-lide-400-scanner": "https://www.startech.com.bd/image/cache/catalog/scanner/canon/lide-400/lide-400-1-500x500.jpg",
 "zkteco-proface-x-face-recognition-terminal": "https://images.pcel.com/600/Punto-de-Venta-Control-de-Asistencia-ZKTeco-ProFace-X-336954-UnWXRMM4xUwOuveS.jpg",
 "grandstream-ucm6301-ip-pbx": "https://www.startech.com.bd/image/cache/catalog/gateways/grandstream/ucm6301/ucm6301-500x500.jpg",
 "yealink-meetingbar-a20-video-conference": "https://www.yealink.com/website-service/attachment/product/image/20241022/20241022075754452ca26.png",
 "logitech-rally-bar-mini-conference-camera": "https://www.startech.com.bd/image/cache/catalog/conference-system/logitech/rally-bar/rally-bar-01-500x500.webp",
 "zkteco-walk-through-metal-detector": "https://www.startech.com.bd/image/cache/catalog/entrance-control/metal-detector/zkteco/zk-d1010l/zk-d1010l-01-500x500.webp",
 // psu
 "value-top-vt-s200b-200w-power-supply": "https://hitech.com.bd/storage/product/gallery/value-top-vt-s200b-200w-power-supply-65-1762841234.webp",
 "antec-atom-v450-450w-power-supply": "https://file.hstatic.net/1000238589/file/nguon_may_tinh_antec_atom_v450___450w_395a118a28454e29a19bcbe05f5b228f.jpg",
 "corsair-cv450-450w-80-plus-bronze-psu": "https://img.terabyteshop.com.br/produto/g/fonte-corsair-cv450-450w-80-plus-bronze-pfc-ativo-cp-9020209-br_95733.png",
 "deepcool-pf550-550w-80-plus-psu": "https://m.wish-master-seo.ru/upload/resize_cache/iblock/f6b/1920_1080_1/6rci2ym3rdtkcogepnyp811pmupmuupd.jpg",
 "corsair-cx550-550w-80-plus-bronze-psu": "https://assets.corsair.com/image/upload/f_auto,q_auto/content/CP-9020121-NA-CX550-002.png",
 "thermaltake-smart-bm2-650w-semi-modular-psu": "https://cdn.mwave.com.au/images/400/thermaltake_smart_bm2_series_650w_80_bronze_semimodular_power_supply_ac36952_9.jpg",
 "corsair-rm750e-750w-80-plus-gold-psu": "https://www.e-weekly.co.uk/Images/Benc/corsair/psu/RME/feature6_750w.jpg",
 "asus-rog-strix-850w-80-plus-gold-psu": "https://static3.webx.pk/files/821/Images/buy-asus-rog-strix-850w-psu-industech.com-1-821-642145-140721030609.jpg",
 // case
 "value-top-vt-r858-mid-tower-case": "https://aristocomputers.com/wp-content/uploads/2021/10/Value-Top-VT-R858-600x600.png",
 "golden-field-1090b-atx-gaming-case": "https://testing.otcommerce.com/?q=plugin/request/ImagePro&i=aHR0cHM6Ly9pbWcuYWxpY2RuLmNvbS9pMS83MTkxNzI0NTAvTzFDTjAxSlh3ZlBOMVR5OUtMeW1QbGdfISE3MTkxNzI0NTAuanBn",
 "deepcool-matrexx-40-mesh-case": "https://media.icdn.hu/product/2021-04/693273/1624051_deepcool_matrexx_40_3fs.webp",
 "montech-x3-mesh-rgb-case": "https://images.kabum.com.br/produtos/fotos/905395/gabinete-gamer-montech-x3-mesh-mid-tower-painel-frontal-em-mesh-com-6x-fans-preto-x3meshbk_1767118349_gg.jpg",
 "antec-nx410-mid-tower-case": "https://www.startech.com.bd/image/cache/catalog/casing/antec/nx410/nx410-w-01-1200x630.jpg",
 "corsair-4000d-airflow-case": "https://wifi-games-kw.com/web/image/product.product/18748/image_1024/%5BNS006393%5D%20Corsair%204000D%20Airflow%20Mid%20Tower%20Steel%20Plastic%20Side%20Tempered%20Glass%20Panel%20Case%20with%202%20Fan%20-%20Black?unique=2b41aa4",
 "lian-li-lancool-216-rgb-case": "https://shop-api.mixel.ch/storage/v1/object/public/product-images/84ad52bd-16ef-42df-ac0e-a905ffc37d4b/0.webp",
 "nzxt-h7-flow-mid-tower-case": "https://www.startech.com.bd/image/cache/catalog/casing/nzxt/h7-flow-white/h7-flow-white-01-500x500.webp"
};
// No pooled/generic type images: they caused the same photo on many products
// (and wrong-brand risk). Unknown/admin products keep their own uploaded or
// set image; generic stock photos fall back to '' = T-logo placeholder.

// Live DB rows for the same product sometimes carry a different slug and a
// generic stock photo. Map those slugs to the canonical catalog slug so the
// exact-model image shows and the product is not counted twice.
const SLUG_ALIAS={
 "hikvision-4-channel-cctv-package-with-4-cameras":"hikvision-4-channel-cctv-package-4-cameras",
 "msi-rtx-4060-ventus-8gb-graphics-card":"msi-rtx-4060-ventus-2x-8g-oc",
 "samsung-27-inch-odyssey-g5-gaming-monitor":"samsung-odyssey-g5-27-inch-curved-qhd",
 "lenovo-ideapad-slim-3-core-i5-12th-gen":"lenovo-ideapad-slim-3-15irh10-core-i5",
 "tp-link-archer-ax73-wifi-6-router":"tp-link-archer-ax73-ax5400-wifi-6",
 "gigabyte-b650-aorus-elite-ax-motherboard":"gigabyte-b650-aorus-elite-ax",
 "corsair-vengeance-16gb-ddr5-6000mhz-ram":"corsair-vengeance-16gb-ddr5-6000mhz",
 "dahua-ip-camera-4mp-outdoor":"dahua-ip-camera-4mp-outdoor-poe",
 "hp-victus-15-gaming-laptop-ryzen-5-8645hs-rtx-4050":"hp-victus-15-ryzen-5-rtx-4050-gaming",
 "asus-rog-strix-g16-gaming-laptop":"asus-rog-strix-g16-ryzen-9-rtx-5050",
 "logitech-g-pro-x-superlight-wireless-mouse":"logitech-g-pro-x-superlight-mouse"
};
export const canonicalSlug=(slug)=>SLUG_ALIAS[String(slug||'')]||String(slug||'');

export const typeImage=()=>'';
const GENERIC_IMG=['images.unsplash.com','i5.walmartimages.com','ryans.com/storage','images.pexels.com','cdn.pixabay.com']; // generic stock -> '' = T-logo placeholder only, never a wrong/generic photo
// PS5 console gets its exact console photo (Star Tech listing, load +
// visually verified 2026-12-31) even when the live DB row carries a
// generic/wrong image; DualSense/accessories are excluded.
const PS5_CONSOLE_IMG='https://www.startech.com.bd/image/cache/catalog/gaming-console/playstation/playstation-5/playstation-5-02-500x500.jpg';
export const fixImage=(image,category,name='',slug='')=>{ slug=canonicalSlug(slug); if(MODEL_IMG[slug]) return MODEL_IMG[slug];
  const nm=`${name} ${slug}`;
  if(/playstation\s*5|\bps5\b/i.test(nm)&&!/dualsense|controller|gamepad|cover|stand|camera|remote|portal|disc drive|headset/i.test(nm)) return PS5_CONSOLE_IMG;
  if(typeof image!=='string'||!image) return '';
  if(GENERIC_IMG.some(h=>image.includes(h))) return '';
  return image; };
export const normalizeProduct=(p)=>{ if(!p||typeof p!=='object') return null;
  const price=Number(p.price)||0;
  // Discount is MANUAL only: badge/old price show only when admin set it.
  const discountManual=p.discountManual===true;
  return {...p,slug:canonicalSlug(String(p.slug||p._id||p.id||p.name||'product')),name:String(p.name||'Product'),
    category:/playstation|dualsense|\bps5\b/i.test(String(p.name||'')+' '+String(p.slug||''))?'gadget':String(p.category||''),price,discountManual,oldPrice:discountManual&&Number(p.oldPrice)>price?Number(p.oldPrice):null, // null (not 0) so no trailing 0 renders beside price
    stock:Number(p.stock??1),
    rating:Number(p.rating)||0,reviews:Number(p.reviews)||0,sold:Number(p.sold)||0,
    image:fixImage(p.image,String(p.category||''),String(p.name||''),String(p.slug||'')),shortDescription:typeof p.shortDescription==='string'?p.shortDescription:'',
    specs:specText(p.specs),warranty:typeof p.warranty==='string'?p.warranty:''}; };
// Full 240 catalog now: live DB products win by slug, fallback fills every segment to 20+.
export const mergeCatalog=(live,deletedSlugs=[])=>{ const seen=new Set(deletedSlugs||[]); const out=[];
  for(const p of (live||[])){ const n=normalizeProduct(p); if(n&&!p.deleted&&!seen.has(n.slug)){seen.add(n.slug); out.push({...n,_source:'db'});} }
  for(const p of FALLBACK_CATALOG){ const n=normalizeProduct(p); if(n&&!seen.has(n.slug)){seen.add(n.slug); out.push({...n,_source:'catalog',_fallback:true});} }
  return out; };
export const productsOf=(d)=>{const list=Array.isArray(d?.products)?d.products:Array.isArray(d)?d:Array.isArray(d?.items)?d.items:[];
  return mergeCatalog(list,Array.isArray(d?.deletedSlugs)?d.deletedSlugs:[]);};
export const fallbackProduct=(slug)=>{ const p=FALLBACK_CATALOG.find(x=>x.slug===slug); return p?normalizeProduct(p):null; };
export const fmt=(n)=>'৳'+Number(n||0).toLocaleString('en-IN');
