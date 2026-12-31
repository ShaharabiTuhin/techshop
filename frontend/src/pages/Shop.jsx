import {useEffect,useMemo,useState} from 'react'; import {useSearchParams,Link} from 'react-router-dom';
import {api,productsOf} from '../services/api'; import ProductCard from '../components/ProductCard'; import {useShop} from '../context/ShopContext';
import {ProductSkeletons,EmptyState} from '../components/Skeleton';
import {fetchOffers,loadLocalOffers,DEFAULT_OFFERS,isSeededBrandDefaults} from '../lib/offers';

export const CAT_LABEL={laptop:'Laptop',processor:'Processor','graphics-card':'Graphics Card',motherboard:'Motherboard',ram:'RAM',storage:'Storage (SSD/HDD)',psu:'Power Supply (PSU)',case:'Casing',monitor:'Monitor',router:'Router & Networking',cctv:'CCTV & Security',printer:'Printer',gadget:'Gadget',office:'Office IT'};
const MAX_PRICE=400000;
const TOP_CATS=['laptop','monitor','cctv','router','printer','gadget','office','graphics-card'];
export const SECTION_LABEL={featured:'Featured Tech','top-categories':'Top Categories','top-brands':'Top Tech Brands','daily-offers':'Daily Offers','best-selling':'Customers Love These'}; // above the priciest laptop (৳340,000) so nothing is hidden by default

export default function Shop(){
  const [sp,setSp]=useSearchParams(); const {user}=useShop(); const isAdmin=user?.role==='admin';
  const [items,setItems]=useState(()=>productsOf([])); const [cat,setCat]=useState(sp.get('category')||'');
  const [brand,setBrand]=useState(''); const [sort,setSort]=useState(sp.get('sort')||'');
  const [min,setMin]=useState(0); const [max,setMax]=useState(MAX_PRICE); const q=sp.get('q')||''; const section=SECTION_LABEL[sp.get('section')] ? sp.get('section') : ''; const [offers,setOffers]=useState(()=>loadLocalOffers()); const [loading,setLoading]=useState(false); const [minText,setMinText]=useState('0'); const [maxText,setMaxText]=useState(String(MAX_PRICE));
  useEffect(()=>{setCat(sp.get('category')||''); setSort(sp.get('sort')||'')},[sp]);
  useEffect(()=>{fetchOffers(api).then(({offers:o})=>setOffers(o)).catch(()=>{})},[]);
  useEffect(()=>{
    api(`/products?q=${encodeURIComponent(q)}`).then(d=>setItems(productsOf(d)))
      .catch(()=>setItems(productsOf([]))).finally(()=>setLoading(false)); },[q]);
  useEffect(()=>{setMinText(String(min))},[min]); useEffect(()=>{setMaxText(String(max))},[max]);
  const brands=useMemo(()=>[...new Set(items.map(p=>p.brand).filter(Boolean))].sort(),[items]);
  // Home "View all" = that section's products only (not All Products):
  // the section pool mirrors how the home section itself is built.
  const shown=useMemo(()=>{
    let pool=items;
    const byPlacement=pl=>offers.filter(o=>o.placement===pl);
    if(section==='daily-offers'){
      let picked=byPlacement('daily-offers').filter(o=>o.productSlug);
      if(!picked.length)picked=DEFAULT_OFFERS.filter(o=>o.placement==='daily-offers');
      const order=new Map(picked.map((o,i)=>[o.productSlug,i]));
      pool=items.filter(p=>order.has(p.slug)).sort((a,b)=>order.get(a.slug)-order.get(b.slug));
    }else if(section==='featured'){
      const picked=new Set(byPlacement('top-deals').map(o=>o.productSlug).filter(Boolean));
      pool=items.filter(p=>picked.has(p.slug)||p.featured===true||(p.discountManual&&p.oldPrice>p.price));
      if(!pool.length)pool=[...items].sort((a,b)=>b.sold-a.sold).slice(0,20); // home fallback pool
      const off=p=>p.discountManual&&p.oldPrice>p.price?1-p.price/p.oldPrice:0;
      pool=[...pool].sort((a,b)=>off(b)-off(a)||b.sold-a.sold);
    }else if(section==='top-categories'){
      pool=items.filter(p=>TOP_CATS.includes(p.category));
    }else if(section==='top-brands'){
      let brands;
      if(byPlacement('top-brands').length&&!isSeededBrandDefaults(offers))
        brands=new Set(byPlacement('top-brands').map(o=>o.brand||o.title).filter(Boolean));
      else{ const sold={}; items.forEach(p=>{if(p.brand)sold[p.brand]=(sold[p.brand]||0)+(Number(p.sold)||0)});
        brands=new Set([...Object.entries(sold).filter(([b])=>!/hikvision/i.test(b)&&!/^sony$/i.test(b))
          .sort((a,b)=>b[1]-a[1]).slice(0,5).map(([b])=>b),'Sony']); }
      pool=items.filter(p=>brands.has(p.brand)).sort((a,b)=>b.sold-a.sold);
    }else if(section==='best-selling'){
      const picked=byPlacement('featured').map(o=>o.productSlug).filter(Boolean);
      const top=[...items].sort((a,b)=>b.sold-a.sold).slice(0,24);
      const seen=new Set(); pool=[];
      [...picked.map(slug=>items.find(p=>p.slug===slug)).filter(Boolean),...top]
        .forEach(p=>{if(!seen.has(p.slug)){seen.add(p.slug);pool.push(p)}});
    }
    let x=pool.filter(p=>
      (!q||(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(q.toLowerCase()))
      &&(!cat||p.category===cat)&&(!brand||p.brand===brand)&&p.price>=min&&p.price<=max);
    if(sort==='price-low')x=[...x].sort((a,b)=>a.price-b.price);
    if(sort==='price-high')x=[...x].sort((a,b)=>b.price-a.price);
    if(sort==='popular')x=[...x].sort((a,b)=>b.sold-a.sold);
    return x; },[items,cat,brand,sort,min,max,q,section,offers]);
  const heading=section?(SECTION_LABEL[section]+(cat?` · ${CAT_LABEL[cat]||cat}`:''))
    :(q?`Results for "${q}"`:(cat?(CAT_LABEL[cat]||cat):'All Products'));
  const clearFilters=()=>{setCat('');setBrand('');setSort('');setMin(0);setMax(MAX_PRICE);setSp({});};
  return <main className="shop-layout">
    <aside className="side shop-filters"><h3>Filters</h3>
      <label>Category
        <select value={cat} onChange={e=>setCat(e.target.value)}>
          <option value="">All Categories</option>
          {Object.entries(CAT_LABEL).map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select></label>
      <label>Brand
        <select value={brand} onChange={e=>setBrand(e.target.value)}>
          <option value="">All Brands</option>
          {brands.map(b=><option key={b} value={b}>{b}</option>)}
        </select></label>
      <fieldset className="price-filter"><legend>Price range (৳)</legend>
        <label>Min price
          <input type="number" min="0" step="500" value={minText} inputMode="numeric"
            onChange={e=>setMinText(e.target.value)} onBlur={()=>setMin(Math.max(0,Math.min(Number(minText)||0,max)))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}} aria-label="Minimum price"/></label>
        <input type="range" min="0" max={MAX_PRICE} step="5000" value={min}
          onChange={e=>setMin(Math.min(Number(e.target.value),max))} aria-label="Minimum price slider"/>
        <label>Max price
          <input type="number" min="0" step="500" value={maxText} inputMode="numeric"
            onChange={e=>setMaxText(e.target.value)} onBlur={()=>setMax(Math.min(MAX_PRICE,Math.max(Number(maxText)||MAX_PRICE,min)))} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}} aria-label="Maximum price"/></label>
        <input type="range" min="0" max={MAX_PRICE} step="5000" value={max}
          onChange={e=>setMax(Math.max(Number(e.target.value),min))} aria-label="Maximum price slider"/>
        <small>৳{Number(min).toLocaleString('en-IN')} – ৳{Number(max).toLocaleString('en-IN')}</small>
      </fieldset>
      <label>Sort by
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="popular">Best Selling</option>
        </select></label>
      {(section||cat||brand||sort||min>0||max<MAX_PRICE)&&
        <button className="btn ghost" onClick={clearFilters}>Clear filters</button>}
    </aside>
    <section className="grow">
      <div className="shop-heading-row"><h1>{heading} <small>(<span key={shown.length} className="count-pop">{shown.length}</span> products)</small></h1>
      {isAdmin&&(user?.demo?<span className="row"><button className="btn primary" disabled title="Demo Admin is read-only">➕ Add product</button><small className="muted">👀 Demo read-only</small></span>:<Link className="btn primary" to={`/admin?add=1${cat?'&category='+encodeURIComponent(cat):''}`}>➕ Add product</Link>)}</div>
      {loading?<ProductSkeletons n={8}/>
        :shown.length?<div className="grid">{shown.map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>
        :<EmptyState title="No product matched" text="Try a different search word, category, brand or a wider price range.">
          <button className="btn primary" onClick={clearFilters}>Clear filters</button>
          {q&&<Link className="btn" to="/shop">See all products</Link>}
        </EmptyState>}
    </section>
  </main>;
}
