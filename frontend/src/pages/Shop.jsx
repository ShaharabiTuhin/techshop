import {useEffect,useMemo,useState} from 'react'; import {useSearchParams} from 'react-router-dom'; import {api} from '../services/api'; import ProductCard from '../components/ProductCard'; import LoadingAnimation from '../components/LoadingAnimation';
export default function Shop(){
  const [sp]=useSearchParams(); const [items,setItems]=useState([]); const [error,setError]=useState(''); const [loading,setLoading]=useState(true); const [cat,setCat]=useState(sp.get('category')||''); const [brand,setBrand]=useState(''); const [sort,setSort]=useState(sp.get('sort')||''); const [max,setMax]=useState(200000); const q=sp.get('q')||'';
  useEffect(()=>{setCat(sp.get('category')||'')},[sp]);
  useEffect(()=>{
    let active=true;
    setLoading(true); setError('');
    api(`/products?q=${encodeURIComponent(q)}`).then(d=>{if(active)setItems(d.products)}).catch(requestError=>{if(active){setItems([]);setError(requestError.message)}}).finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[q]);
  const brands=[...new Set(items.map(p=>p.brand))]; const shown=useMemo(()=>{ let x=items.filter(p=>(!cat||p.category===cat)&&(!brand||p.brand===brand)&&p.price<=max); if(sort==='price-low')x.sort((a,b)=>a.price-b.price); if(sort==='price-high')x.sort((a,b)=>b.price-a.price); if(sort==='popular')x.sort((a,b)=>b.sold-a.sold); return x; },[items,cat,brand,sort,max]);
  return <main className="layout"><aside className="side"><h3>Filters</h3><label>Category<select value={cat} onChange={e=>setCat(e.target.value)}><option value="">All</option>{['laptop','processor','graphics-card','monitor','router','cctv','printer','gadget','office','motherboard','ram','storage'].map(c=><option key={c} value={c}>{c}</option>)}</select></label><label>Brand<select value={brand} onChange={e=>setBrand(e.target.value)}><option value="">All</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label><label>Max price: ৳{Number(max).toLocaleString()}<input type="range" min="5000" max="200000" step="5000" value={max} onChange={e=>setMax(e.target.value)}/></label><label>Sort<select value={sort} onChange={e=>setSort(e.target.value)}><option value="">Featured</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="popular">Best Selling</option></select></label></aside>
  <section className="grow"><h1>{q?`Results for "${q}"`:'All Products'} <small>({loading?'…':shown.length})</small></h1>{loading?<LoadingAnimation label="Loading products..."/>:error?<p className="alert" role="alert">Could not load products: {error}</p>:<><div className="grid">{shown.map(p=><ProductCard key={p.slug} p={p}/>)}</div>{!shown.length&&<p>No product matched your filters.</p>}</>}</section></main>;
}
