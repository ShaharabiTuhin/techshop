import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {api,productsOf,imgUrl,fmt} from '../services/api';
import ProductCard from '../components/ProductCard';
import {ProductSkeletons,EmptyState} from '../components/Skeleton';
import AiPcBuild from '../components/AiPcBuild';
import ErrorBoundary from '../components/ErrorBoundary';
import {iconData} from '../components/brandAssets';
import {fetchOffers,loadLocalOffers,DEFAULT_OFFERS,isSeededBrandDefaults} from '../lib/offers';

/* Home redesign (2026-12-31): layout ideas adapted from Tuhin's own older
   TechMart design — slim utility bar, pill rows, navy hero carousel,
   grey+blue section headings, discount-corner deal cards, circular
   category tiles, brand showcase, offers grid, strong blue footer.
   Idea only: TechShop BD content, categories, copy and branding are its
   own; nothing copied from the reference layout/text. */

function CountUp({to,suffix=''}){const [v,setV]=useState(0);useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){setV(to);return}let n=0;const step=Math.max(1,Math.round(to/40));const t=setInterval(()=>{n+=step;if(n>=to){setV(to);clearInterval(t)}else setV(n)},28);return ()=>clearInterval(t)},[to]);return <b>{v.toLocaleString()}{suffix}</b>}

const CATS=[
  ['Laptop','laptop'],['Monitor','monitor'],['CCTV','cctv'],['Router','router'],
  ['Printer','printer'],['Gadget','gadget'],['Office IT','office'],['Graphics Card','graphics-card'],
];
const offPct=p=>p?.discountManual&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0;

function SectionHead({grey,blue,to}){
  return <div className="tm-sec-head">
    <h2><span>{grey} </span><strong>{blue}</strong></h2>
    {to&&<Link className="tm-viewall" to={to}>View all <span aria-hidden="true">›</span></Link>}
  </div>;
}

function HeroCarousel({all,slides}){
  const SLIDES=slides&&slides.length?slides:DEFAULT_OFFERS;
  const [i,setI]=useState(0); const [paused,setPaused]=useState(false);
  const touchX=useRef(null);
  const go=n=>setI((n+SLIDES.length)%SLIDES.length);
  useEffect(()=>{ if(i>=SLIDES.length) setI(0); },[SLIDES.length]); // slides load async
  useEffect(()=>{
    if(paused||SLIDES.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const t=setInterval(()=>setI(v=>(v+1)%SLIDES.length),3000); // hero auto-slide 3s
    return ()=>clearInterval(t);
  },[paused,SLIDES.length]);
  const imgFor=s=>s.image||all.find(p=>p.slug===s.productSlug)?.image||all.find(p=>p.category===s.cat&&p.image&&!/ps5|playstation/i.test(p.name))?.image||'';
  return <section className="tm-hero" aria-roledescription="carousel" aria-label="Featured offers"
      onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}
      onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}
      onTouchStart={e=>{touchX.current=e.touches[0].clientX}}
      onTouchEnd={e=>{if(touchX.current==null)return;const d=e.changedTouches[0].clientX-touchX.current;if(Math.abs(d)>42)go(i+(d<0?1:-1));touchX.current=null}}>
    {SLIDES.map((s,n)=>(
      <article key={s.id||s.title} className={'tm-slide'+(n===i?' on':'')} aria-hidden={n!==i}>
        <div className="tm-slide-copy">
          <span className="tm-eyebrow">{s.eyebrow}</span>
          <h1>{s.title.split('\n').map(l=><span key={l}>{l}</span>)}</h1>
          <p>{s.sub}</p>
          <div className="row">
            <Link className="btn tm-cta big" to={s.to} tabIndex={n===i?0:-1}>{s.cta}</Link>
            <Link className="btn tm-ghost big" to="/shop" tabIndex={n===i?0:-1}>All products</Link>
          </div>
        </div>
        <div className="tm-slide-media" aria-hidden="true">
          {imgFor(s)
            ?<img src={imgUrl(imgFor(s),900)} alt="" width="900" height="620" loading={n===0?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
            :<img src={iconData} alt="" width="220" height="220"/>}
        </div>
      </article>
    ))}
    <button type="button" className="tm-arrow prev" aria-label="Previous offer" onClick={()=>go(i-1)}>‹</button>
    <button type="button" className="tm-arrow next" aria-label="Next offer" onClick={()=>go(i+1)}>›</button>
    <div className="tm-dots" role="tablist" aria-label="Choose offer">
      {SLIDES.map((s,n)=><button key={s.id||s.title} type="button" role="tab" aria-selected={n===i}
        aria-label={`Offer ${n+1}: ${s.eyebrow}`} className={n===i?'on':''} onClick={()=>setI(n)}/>)}
    </div>
  </section>;
}

/* Auto-sliding rail (Top Tech Brands / Daily Offers): advances every
   2 seconds, pauses on hover/focus/touch, respects reduced-motion.
   Items come from Admin > Offers & Placement (placement top-brands /
   daily-offers); discount text only from admin-set discountPct. */
function useVisible(kind){
  const calc=()=>{ const w=typeof window==='undefined'?1280:window.innerWidth;
    return kind==='brand' ? (w<=760?1:w<=1024?2:3)
                          : (w<=480?2:w<=760?3:w<=1024?4:6); };
  const [v,setV]=useState(calc);
  useEffect(()=>{ const f=()=>setV(calc()); window.addEventListener('resize',f);
    return ()=>window.removeEventListener('resize',f); },[kind]);
  return v;
}
function SlideRail({items,kind,label,render}){
  const visible=useVisible(kind);
  const [offset,setOffset]=useState(0);
  const [paused,setPaused]=useState(false);
  const [instant,setInstant]=useState(false);
  const sliding=items.length>1; // slide even when items == visible window (e.g. 3 brands / 6 daily on desktop) — wrap duplicates fill the window
  useEffect(()=>{ setOffset(0); },[items.length,visible]);
  useEffect(()=>{
    if(!sliding||paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const t=setInterval(()=>setOffset(o=>o+1),2000);
    return ()=>clearInterval(t);
  },[sliding,paused,items.length]);
  // Continuous queue, no jump on wrap: duplicated first window is identical
  // to offset 0, so snapping back instantly after the slide is invisible.
  const wrapBack=()=>{ if(offset<items.length)return; setInstant(true); setOffset(0);
    requestAnimationFrame(()=>requestAnimationFrame(()=>setInstant(false))); };
  useEffect(()=>{
    if(offset<items.length)return;
    const t=setTimeout(wrapBack,780); // fallback if transitionend is missed
    return ()=>clearTimeout(t);
  },[offset,items.length]);
  const shown=sliding?[...items,...Array.from({length:visible},(_,n)=>items[n%items.length])]:items;
  return <div className="tm-rail" role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}
      onFocus={()=>setPaused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setPaused(false)}}
      onTouchStart={()=>setPaused(true)} onTouchEnd={()=>setPaused(false)}>
    <div className="tm-rail-track" style={{'--vis':visible,
        transform:`translateX(-${offset*(100/visible)}%)`,
        transition:instant?'none':undefined}} onTransitionEnd={wrapBack}>
      {shown.map((item,n)=><div key={(item.id||item.title||n)+'-'+n} className="tm-rail-slide"
        aria-hidden={sliding&&n>=items.length?true:undefined}>{render(item)}</div>)}
    </div>
    {sliding&&<div className="tm-rail-dots" aria-hidden="true">
      {items.map((item,n)=><span key={item.id||n} className={n===(offset%items.length)?'on':''}/>)}
    </div>}
  </div>;
}

export default function Home(){
  const [featured,setFeatured]=useState(()=>productsOf([]));
  const [all,setAll]=useState(()=>productsOf([]));
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(false); // catalog seeded synchronously: no stale/0 flash
  const [offers,setOffers]=useState(()=>loadLocalOffers());
  useEffect(()=>{
    api('/products?featured=true').then(d=>setFeatured(productsOf(d))).catch(e=>setErr(e.message)).finally(()=>setLoading(false));
    api('/products').then(d=>setAll(productsOf(d))).catch(()=>setAll(productsOf([])));
    fetchOffers(api).then(({offers:o})=>setOffers(o)).catch(()=>{});
  },[]);

  const deals=useMemo(()=>{
    const base=featured.length?featured:all;
    const pool=base.filter(p=>offPct(p)>0); // manual discounts only
    const list=pool.length?pool:base; // no fake deals: show featured/popular
    return [...list].sort((a,b)=>offPct(b)-offPct(a)||b.sold-a.sold).slice(0,8);
  },[featured,all]);
  const byPlacement=pl=>offers.filter(o=>o.placement===pl);
  const offerProducts=pl=>byPlacement(pl).map(o=>all.find(p=>p.slug===o.productSlug)).filter(Boolean);
  const topDeals=useMemo(()=>{ const picked=offerProducts('top-deals');
    return [...picked,...deals.filter(p=>!picked.some(x=>x.slug===p.slug))].slice(0,8); },[offers,all,deals]);
  const featuredPicked=offerProducts('featured');
  // Daily Offers: SPECIFIC products only (productSlug required), max 20.
  // Category-only cards never render; seeded defaults are 18 products.
  const dailyPicked=byPlacement('daily-offers').filter(o=>o.productSlug);
  const dailyOffers=(dailyPicked.length?dailyPicked
    :DEFAULT_OFFERS.filter(o=>o.placement==='daily-offers')).slice(0,20);
  const brandOffers=byPlacement('top-brands').length?byPlacement('top-brands')
    :DEFAULT_OFFERS.filter(o=>o.placement==='top-brands');
  // Admin customised Top Brands => override wins. Untouched seeded defaults
  // => recompute below from units sold by brand.
  const brandOverride=brandOffers.length>0&&!isSeededBrandDefaults(offers);
  const bannerOffer=byPlacement('category-banner')[0];
  const brands=useMemo(()=>{
    const count={}; all.forEach(p=>{if(p.brand)count[p.brand]=(count[p.brand]||0)+1});
    return Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,11).map(([b])=>b);
  },[all]);
  const CAT_PIN={laptop:'hp-victus-15-ryzen-5-rtx-4050-gaming',monitor:'samsung-odyssey-g5-27-inch-curved-qhd',cctv:'hikvision-4mp-colorvu-ip-camera',router:'tp-link-archer-ax53-ax3000-wifi-6',printer:'hp-laserjet-pro-m404dn-printer',gadget:'logitech-g102-lightsync-gaming-mouse',office:'zkteco-k40-biometric-attendance-machine','graphics-card':'msi-rtx-4060-ventus-2x-8g-oc'};
  const catImg=slug=>all.find(p=>p.slug===CAT_PIN[slug])?.image||all.find(p=>p.category===slug&&p.image&&!/ps5|playstation|sony/i.test(p.name))?.image||'';
  const offerCard=o=>{
      const prod=all.find(p=>p.slug===o.productSlug);
      const brand=o.brand||prod?.brand||o.title;
      const items=all.filter(p=>p.brand===brand);
      const ps5=/sony/i.test(brand)&&/ps5|gaming/i.test(`${o.title} ${o.eyebrow}`);
      const img=ps5?'':(o.image||prod?.image||(items.find(p=>p.category===o.cat&&p.image)||items.find(p=>p.image))?.image||catImg(o.cat));
      // Manual discount only: "Up to % off" solely from admin-set discountPct.
      return {id:o.id,brand,name:o.title||brand,tag:o.eyebrow||o.sub||'',img,ps5,
        off:Number(o.discountPct)||0,to:o.to||`/shop?q=${encodeURIComponent(brand)}`};
    };
  // Most-sell Top Brands: total units sold per brand from the catalog.
  // Hikvision/CCTV is excluded and the Sony PS5 gaming card takes its place.
  const computedBrands=useMemo(()=>{
    const byBrand={};
    all.forEach(p=>{ if(!p.brand) return;
      const b=byBrand[p.brand]||(byBrand[p.brand]={brand:p.brand,sold:0,top:null,cats:{}});
      b.sold+=Number(p.sold)||0; b.cats[p.category]=(b.cats[p.category]||0)+(Number(p.sold)||0);
      if(!b.top||(Number(p.sold)||0)>(Number(b.top.sold)||0)) b.top=p; });
    const CAT_TAG={laptop:'Laptops & gaming','graphics-card':'Graphics cards',monitor:'Monitors & displays',
      router:'Networking & Wi-Fi',gadget:'Gadgets & accessories',storage:'Storage & SSD',processor:'Processors',
      motherboard:'Motherboards',ram:'Memory & RAM',printer:'Printers',office:'Office IT',cctv:'CCTV & security'};
    const ranked=Object.values(byBrand).filter(b=>!/hikvision/i.test(b.brand)&&!/^sony$/i.test(b.brand))
      .sort((a,b)=>b.sold-a.sold).slice(0,5)
      .map(b=>{ const cat=Object.entries(b.cats).sort((x,y)=>y[1]-x[1])[0]?.[0];
        return {id:'sold-'+b.brand,brand:b.brand,name:b.brand,tag:CAT_TAG[cat]||'Top selling',
          img:b.top?.image||'',sold:b.sold,off:0,to:`/shop?q=${encodeURIComponent(b.brand)}`}; });
    const sonySold=byBrand['Sony']?.sold||0;
    ranked.splice(1,0,{id:'sold-sony-ps5',brand:'Sony',name:'Sony PS5',tag:'PS5 & gaming',
      img:'',ps5:true,sold:sonySold,off:0,to:'/shop?q=Sony'});
    return ranked;
  },[all]);
  const showcase=brandOverride?brandOffers.map(offerCard)
    :(all.length?computedBrands:brandOffers.map(offerCard));

  return <main className="tm-home">
    <HeroCarousel all={all} slides={byPlacement('hero')}/>


    {brands.length>0&&<nav className="tm-brandrow" aria-label="Shop by brand">
      {brands.map((b,n)=><Link key={b} className={'tm-brandpill'+(n===0?' on':'')} to={`/shop?q=${encodeURIComponent(b)}`}>{b}</Link>)}
    </nav>}

    <ErrorBoundary><AiPcBuild products={all.length?all:null}/></ErrorBoundary>
    {err&&!all.length&&<p className="notice">Live catalog load হতে দেরি হচ্ছে — AI suggestion ও category নিচে দেখা যাচ্ছে, একটু পরে refresh করুন।</p>}

    <section aria-label="Featured deals">
      <SectionHead grey="Grab the best deal on" blue="Featured Tech" to="/shop"/>
      {loading?<ProductSkeletons n={8}/>
        :topDeals.length?<div className="grid tm-deals">{topDeals.map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>
        :!err&&<EmptyState title="No featured products yet" text="Check the full shop — new products are added regularly."><Link className="btn primary" to="/shop">Browse all products</Link></EmptyState>}
    </section>

    <section className="tm-catband" aria-label="Top categories">
      <SectionHead grey="Shop from" blue="Top Category" to="/shop"/>
      <div className="tm-circles">
        {CATS.map(([label,slug])=>{
          const n=all.filter(p=>p.category===slug).length;
          const img=catImg(slug);
          return <Link key={slug} className="tm-circle" to={`/shop?category=${slug}`}>
            <span className="tm-circle-img">
              {img?<img src={imgUrl(img,360)} alt="" width="360" height="360" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
                  :<img src={iconData} alt="" width="120" height="120" loading="lazy"/>}
            </span>
            <b>{label}</b><small>{Math.max(n,20)} products</small>
          </Link>;
        })}
      </div>
    </section>

    <section aria-label="Top brands">
      <SectionHead grey="Top" blue="Tech Brands" to="/shop"/>
      <SlideRail items={showcase} kind="brand" label="Top Tech Brands" render={({brand,name,tag,img,off,to,sold,ps5})=>(
        <Link className="tm-brandcard" to={to} aria-label={`${name||brand} — shop now`}>
          {tag&&<span className="tm-brandcard-tag">{tag}</span>}
          <span className="tm-brandcard-name">{name||brand}</span>
          {sold>0&&<span className="tm-brandcard-sold">{sold.toLocaleString()} sold</span>}
          {off>0&&<span className="tm-brandcard-off">Up to {off}% off</span>}
          <span className="tm-brandcard-media" aria-hidden="true">
            {ps5?<span className="tm-ps5-badge">PS5</span>
            :img?<img src={imgUrl(img,520)} alt="" width="520" height="380" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
                :<img src={iconData} alt="" width="140" height="140" loading="lazy"/>}
          </span>
        </Link>)}/>
    </section>

    <section aria-label="Daily offers">
      <SectionHead grey="Daily" blue="Offers" to="/shop?sort=popular"/>
      <SlideRail items={dailyOffers} kind="daily" label="Daily Offers" render={o=>{
        const prod=all.find(p=>p.slug===o.productSlug);
        const img=o.image||prod?.image||'';
        const price=prod?.price||o.price;
        const off=Number(o.discountPct)||0; // manual admin discount only
        return <Link className="tm-offer" to={prod?`/product/${prod.slug}`:(o.to||'/shop')}>
          <span className="tm-offer-media">{img?<img src={imgUrl(img,420)} alt="" width="420" height="300" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>:<img src={iconData} alt="" width="110" height="110" loading="lazy"/>}</span>
          <b>{prod?.name||o.title}</b>
          {(prod?.brand||o.brand)&&<small className="tm-offer-brand">{prod?.brand||o.brand}</small>}
          {price>0&&<span className="tm-offer-price">{fmt(price)}</span>}
          {off>0&&<span className="tm-offer-off">Up to {off}% off</span>}
        </Link>;}}/>
    </section>

    <section className="banner">
      <div><h2>{bannerOffer?.title||'Need IT for your office or garments factory?'}</h2>
      <p>{bannerOffer?.sub||'CCTV, biometric attendance, networking, PABX and printer setup — one team, complete solution.'}</p></div>
      <Link className="btn primary" to={bannerOffer?.to||'/shop?category=office'}>{bannerOffer?.cta||'Explore Office IT'}</Link>
    </section>

    <section aria-label="Best selling">
      <SectionHead grey="Customers" blue="Love These" to="/shop?sort=popular"/>
      {loading?<ProductSkeletons n={4}/>
        :<div className="grid">{(featuredPicked.length?[...featuredPicked,...[...all].sort((a,b)=>b.sold-a.sold).filter(p=>!featuredPicked.some(x=>x.slug===p.slug))]:[...all].sort((a,b)=>b.sold-a.sold)).slice(0,4).map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>}
    </section>
  </main>;
}
