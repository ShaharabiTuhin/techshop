import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {api,productsOf,imgUrl} from '../services/api';
import ProductCard from '../components/ProductCard';
import {ProductSkeletons,EmptyState} from '../components/Skeleton';
import AiPcBuild from '../components/AiPcBuild';
import ErrorBoundary from '../components/ErrorBoundary';
import {iconData} from '../components/logoData';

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
const SLIDES=[
  {eyebrow:'Laptop & PC fest',title:'WORK. GAME.\nCREATE.',sub:'Gaming and office laptops with official warranty — EMI from 3 to 36 months.',cta:'Shop laptops',to:'/shop?category=laptop',cat:'laptop'},
  {eyebrow:'Security packages',title:'CCTV SETUP\nMADE EASY.',sub:'Camera, DVR and installation-ready packages for home, shop and factory.',cta:'See CCTV packages',to:'/shop?category=cctv',cat:'cctv'},
  {eyebrow:'Build your own',title:'YOUR PC,\nYOUR BUDGET.',sub:'Tell the AI builder your budget and purpose — get a matched parts list in seconds.',cta:'Try AI PC Build',to:'/pc-builder#ai-pc-build',cat:'graphics-card'},
];
const offPct=p=>p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;

function SectionHead({grey,blue,to}){
  return <div className="tm-sec-head">
    <h2><span>{grey} </span><strong>{blue}</strong></h2>
    {to&&<Link className="tm-viewall" to={to}>View all <span aria-hidden="true">›</span></Link>}
  </div>;
}

function HeroCarousel({all}){
  const [i,setI]=useState(0); const [paused,setPaused]=useState(false);
  const touchX=useRef(null);
  const go=n=>setI((n+SLIDES.length)%SLIDES.length);
  useEffect(()=>{
    if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const t=setInterval(()=>setI(v=>(v+1)%SLIDES.length),5200);
    return ()=>clearInterval(t);
  },[paused]);
  const imgFor=cat=>all.find(p=>p.category===cat&&p.image)?.image||'';
  return <section className="tm-hero" aria-roledescription="carousel" aria-label="Featured offers"
      onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}
      onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)}
      onTouchStart={e=>{touchX.current=e.touches[0].clientX}}
      onTouchEnd={e=>{if(touchX.current==null)return;const d=e.changedTouches[0].clientX-touchX.current;if(Math.abs(d)>42)go(i+(d<0?1:-1));touchX.current=null}}>
    {SLIDES.map((s,n)=>(
      <article key={s.title} className={'tm-slide'+(n===i?' on':'')} aria-hidden={n!==i}>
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
          {imgFor(s.cat)
            ?<img src={imgUrl(imgFor(s.cat),900)} alt="" width="900" height="620" loading={n===0?'eager':'lazy'} decoding="async" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
            :<img src={iconData} alt="" width="220" height="220"/>}
        </div>
      </article>
    ))}
    <button type="button" className="tm-arrow prev" aria-label="Previous offer" onClick={()=>go(i-1)}>‹</button>
    <button type="button" className="tm-arrow next" aria-label="Next offer" onClick={()=>go(i+1)}>›</button>
    <div className="tm-dots" role="tablist" aria-label="Choose offer">
      {SLIDES.map((s,n)=><button key={s.title} type="button" role="tab" aria-selected={n===i}
        aria-label={`Offer ${n+1}: ${s.eyebrow}`} className={n===i?'on':''} onClick={()=>setI(n)}/>)}
    </div>
  </section>;
}

export default function Home(){
  const [featured,setFeatured]=useState([]);
  const [all,setAll]=useState([]);
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    api('/products?featured=true').then(d=>setFeatured(productsOf(d))).catch(e=>setErr(e.message)).finally(()=>setLoading(false));
    api('/products').then(d=>setAll(productsOf(d))).catch(()=>setAll(productsOf([])));
  },[]);

  const deals=useMemo(()=>{
    const pool=(featured.length?featured:all).filter(p=>offPct(p)>0);
    return [...pool].sort((a,b)=>offPct(b)-offPct(a)||b.sold-a.sold).slice(0,8);
  },[featured,all]);
  const brands=useMemo(()=>{
    const count={}; all.forEach(p=>{if(p.brand)count[p.brand]=(count[p.brand]||0)+1});
    return Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,11).map(([b])=>b);
  },[all]);
  const catImg=slug=>all.find(p=>p.category===slug&&p.image)?.image||'';
  const catOff=slug=>Math.max(0,...all.filter(p=>p.category===slug).map(offPct));
  const showcase=[['HP','laptop','Laptops for work & study'],['Hikvision','cctv','CCTV & security'],['Logitech','gadget','Gadgets & accessories']]
    .map(([brand,cat,tag])=>{
      const items=all.filter(p=>p.brand===brand);
      const img=(items.find(p=>p.category===cat&&p.image)||items.find(p=>p.image))?.image||catImg(cat);
      return {brand,cat,tag,img,off:Math.max(0,...items.map(offPct))};
    });

  return <main className="tm-home">
    <HeroCarousel all={all}/>

    <div className="tm-trust" aria-label="Why TechShop BD">
      <span>✓ Genuine products</span><span>✓ Official warranty</span>
      <span>✓ EMI available</span><span>✓ Cash on delivery</span>
      <span className="tm-trust-stat"><CountUp to={240} suffix="+"/> products · <CountUp to={64}/> districts</span>
    </div>

    {brands.length>0&&<nav className="tm-brandrow" aria-label="Shop by brand">
      {brands.map((b,n)=><Link key={b} className={'tm-brandpill'+(n===0?' on':'')} to={`/shop?q=${encodeURIComponent(b)}`}>{b}</Link>)}
    </nav>}

    <ErrorBoundary><AiPcBuild products={all.length?all:null}/></ErrorBoundary>
    {err&&!all.length&&<p className="notice">Live catalog load হতে দেরি হচ্ছে — AI suggestion ও category নিচে দেখা যাচ্ছে, একটু পরে refresh করুন।</p>}

    <section aria-label="Featured deals">
      <SectionHead grey="Grab the best deal on" blue="Featured Tech" to="/shop"/>
      {loading?<ProductSkeletons n={8}/>
        :deals.length?<div className="grid tm-deals">{deals.map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>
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
              {img?<img src={imgUrl(img,360)} alt="" width="360" height="360" loading="lazy" decoding="async" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
                  :<img src={iconData} alt="" width="120" height="120" loading="lazy"/>}
            </span>
            <b>{label}</b><small>{Math.max(n,20)} products</small>
          </Link>;
        })}
      </div>
    </section>

    <section aria-label="Top brands">
      <SectionHead grey="Top" blue="Tech Brands" to="/shop"/>
      <div className="tm-showcase">
        {showcase.map(({brand,tag,img,off})=>(
          <Link key={brand} className="tm-brandcard" to={`/shop?q=${encodeURIComponent(brand)}`}>
            <span className="tm-brandcard-tag">{tag}</span>
            <span className="tm-brandcard-name">{brand}</span>
            {off>0&&<span className="tm-brandcard-off">Up to {off}% off</span>}
            <span className="tm-brandcard-media" aria-hidden="true">
              {img?<img src={imgUrl(img,520)} alt="" width="520" height="380" loading="lazy" decoding="async" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
                  :<img src={iconData} alt="" width="140" height="140" loading="lazy"/>}
            </span>
          </Link>
        ))}
      </div>
    </section>

    <section aria-label="Daily offers">
      <SectionHead grey="Daily" blue="Offers" to="/shop?sort=popular"/>
      <div className="tm-offers">
        {CATS.slice(0,6).map(([label,slug])=>{
          const img=catImg(slug); const off=catOff(slug);
          return <Link key={slug} className="tm-offer" to={`/shop?category=${slug}`}>
            <span className="tm-offer-media">
              {img?<img src={imgUrl(img,420)} alt="" width="420" height="300" loading="lazy" decoding="async" onError={e=>{e.currentTarget.classList.add('tm-img-fallback');e.currentTarget.src=iconData}}/>
                  :<img src={iconData} alt="" width="110" height="110" loading="lazy"/>}
            </span>
            <b>{label}</b>
            {off>0&&<span>Up to {off}% off</span>}
          </Link>;
        })}
      </div>
    </section>

    <section className="banner">
      <div><h2>Need IT for your office or garments factory?</h2>
      <p>CCTV, biometric attendance, networking, PABX and printer setup — one team, complete solution.</p></div>
      <Link className="btn primary" to="/shop?category=office">Explore Office IT</Link>
    </section>

    <section aria-label="Best selling">
      <SectionHead grey="Customers" blue="Love These" to="/shop?sort=popular"/>
      {loading?<ProductSkeletons n={4}/>
        :<div className="grid">{[...all].sort((a,b)=>b.sold-a.sold).slice(0,4).map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>}
    </section>
  </main>;
}
