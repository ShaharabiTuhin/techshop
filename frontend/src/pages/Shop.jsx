import {useEffect,useMemo,useState} from 'react'; import {useSearchParams,Link} from 'react-router-dom';
import {api,productsOf} from '../services/api'; import ProductCard from '../components/ProductCard'; import {useShop} from '../context/ShopContext';
import {ProductSkeletons,EmptyState} from '../components/Skeleton';

export const CAT_LABEL={laptop:'Laptop',processor:'Processor','graphics-card':'Graphics Card',motherboard:'Motherboard',ram:'RAM',storage:'Storage (SSD/HDD)',psu:'Power Supply (PSU)',case:'Casing',monitor:'Monitor',router:'Router & Networking',cctv:'CCTV & Security',printer:'Printer',gadget:'Gadget',office:'Office IT'};
const MAX_PRICE=400000; // above the priciest laptop (৳340,000) so nothing is hidden by default

export default function Shop(){
  const [sp]=useSearchParams(); const {user}=useShop(); const isAdmin=user?.role==='admin';
  const [items,setItems]=useState(()=>productsOf([])); const [cat,setCat]=useState(sp.get('category')||'');
  const [brand,setBrand]=useState(''); const [sort,setSort]=useState(sp.get('sort')||'');
  const [min,setMin]=useState(0); const [max,setMax]=useState(MAX_PRICE); const q=sp.get('q')||''; const [loading,setLoading]=useState(false); const [minText,setMinText]=useState('0'); const [maxText,setMaxText]=useState(String(MAX_PRICE));
  useEffect(()=>{setCat(sp.get('category')||'')},[sp]);
  useEffect(()=>{
    api(`/products?q=${encodeURIComponent(q)}`).then(d=>setItems(productsOf(d)))
      .catch(()=>setItems(productsOf([]))).finally(()=>setLoading(false)); },[q]);
  useEffect(()=>{setMinText(String(min))},[min]); useEffect(()=>{setMaxText(String(max))},[max]);
  const brands=useMemo(()=>[...new Set(items.map(p=>p.brand).filter(Boolean))].sort(),[items]);
  const shown=useMemo(()=>{ let x=items.filter(p=>
      (!q||(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(q.toLowerCase()))
      &&(!cat||p.category===cat)&&(!brand||p.brand===brand)&&p.price>=min&&p.price<=max);
    if(sort==='price-low')x=[...x].sort((a,b)=>a.price-b.price);
    if(sort==='price-high')x=[...x].sort((a,b)=>b.price-a.price);
    if(sort==='popular')x=[...x].sort((a,b)=>b.sold-a.sold);
    return x; },[items,cat,brand,sort,min,max,q]);
  const heading=q?`Results for "${q}"`:(cat?(CAT_LABEL[cat]||cat):'All Products');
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
      {(cat||brand||sort||min>0||max<MAX_PRICE)&&
        <button className="btn ghost" onClick={()=>{setCat('');setBrand('');setSort('');setMin(0);setMax(MAX_PRICE)}}>Clear filters</button>}
    </aside>
    <section className="grow">
      <div className="shop-heading-row"><h1>{heading} <small>(<span key={shown.length} className="count-pop">{shown.length}</span> products)</small></h1>
      {isAdmin&&(user?.demo?<span className="row"><button className="btn primary" disabled title="Demo Admin is read-only">➕ Add product</button><small className="muted">👀 Demo read-only</small></span>:<Link className="btn primary" to={`/admin?add=1${cat?'&category='+encodeURIComponent(cat):''}`}>➕ Add product</Link>)}</div>
      {loading?<ProductSkeletons n={8}/>
        :shown.length?<div className="grid">{shown.map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>
        :<EmptyState title="No product matched" text="Try a different search word, category, brand or a wider price range.">
          <button className="btn primary" onClick={()=>{setCat('');setBrand('');setSort('');setMin(0);setMax(MAX_PRICE)}}>Clear filters</button>
          {q&&<Link className="btn" to="/shop">See all products</Link>}
        </EmptyState>}
    </section>
  </main>;
}
