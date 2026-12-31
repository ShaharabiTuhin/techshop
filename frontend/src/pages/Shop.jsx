import {useEffect,useMemo,useState} from 'react'; import {useSearchParams,Link} from 'react-router-dom';
import {api,productsOf} from '../services/api'; import ProductCard from '../components/ProductCard';
import {ProductSkeletons,EmptyState} from '../components/Skeleton';

export const CAT_LABEL={laptop:'Laptop',processor:'Processor','graphics-card':'Graphics Card',motherboard:'Motherboard',ram:'RAM',storage:'Storage (SSD/HDD)',psu:'Power Supply (PSU)',case:'Casing',monitor:'Monitor',router:'Router & Networking',cctv:'CCTV & Security',printer:'Printer',gadget:'Gadget',office:'Office IT'};
const MAX_PRICE=400000; // above the priciest laptop (৳340,000) so nothing is hidden by default

export default function Shop(){
  const [sp]=useSearchParams();
  const [items,setItems]=useState([]); const [cat,setCat]=useState(sp.get('category')||'');
  const [brand,setBrand]=useState(''); const [sort,setSort]=useState(sp.get('sort')||'');
  const [max,setMax]=useState(MAX_PRICE); const q=sp.get('q')||''; const [loading,setLoading]=useState(true);
  useEffect(()=>{setCat(sp.get('category')||'')},[sp]);
  useEffect(()=>{ setLoading(true);
    api(`/products?q=${encodeURIComponent(q)}`).then(d=>setItems(productsOf(d)))
      .catch(()=>setItems(productsOf([]))).finally(()=>setLoading(false)); },[q]);
  const brands=useMemo(()=>[...new Set(items.map(p=>p.brand).filter(Boolean))].sort(),[items]);
  const shown=useMemo(()=>{ let x=items.filter(p=>
      (!q||(p.name+' '+p.brand+' '+p.category).toLowerCase().includes(q.toLowerCase()))
      &&(!cat||p.category===cat)&&(!brand||p.brand===brand)&&p.price<=max);
    if(sort==='price-low')x=[...x].sort((a,b)=>a.price-b.price);
    if(sort==='price-high')x=[...x].sort((a,b)=>b.price-a.price);
    if(sort==='popular')x=[...x].sort((a,b)=>b.sold-a.sold);
    return x; },[items,cat,brand,sort,max,q]);
  const heading=q?`Results for "${q}"`:(cat?(CAT_LABEL[cat]||cat):'All Products');
  return <main className="layout shop-layout">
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
      <label>Max price: ৳{Number(max).toLocaleString('en-IN')}
        <input type="range" min="5000" max={MAX_PRICE} step="5000" value={max}
          onChange={e=>setMax(Number(e.target.value))} aria-label="Maximum price"/></label>
      <label>Sort by
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="popular">Best Selling</option>
        </select></label>
      {(cat||brand||sort||max<MAX_PRICE)&&
        <button className="btn ghost" onClick={()=>{setCat('');setBrand('');setSort('');setMax(MAX_PRICE)}}>Clear filters</button>}
    </aside>
    <section className="grow">
      <h1>{heading} <small>(<span key={shown.length} className="count-pop">{shown.length}</span> products)</small></h1>
      {loading?<ProductSkeletons n={8}/>
        :shown.length?<div className="grid">{shown.map((p,i)=><ProductCard key={p.slug} p={p} index={i}/>)}</div>
        :<EmptyState title="No product matched" text="Try a different search word, category, brand or a higher max price.">
          <button className="btn primary" onClick={()=>{setCat('');setBrand('');setSort('');setMax(MAX_PRICE)}}>Clear filters</button>
          {q&&<Link className="btn" to="/shop">See all products</Link>}
        </EmptyState>}
    </section>
  </main>;
}
