import {useEffect,useState} from 'react'; import {Link} from 'react-router-dom'; import {api,fmt} from '../services/api'; import {useShop} from '../context/ShopContext'; import LoadingAnimation from '../components/LoadingAnimation'; import './PcBuilder.css';
const slots=[['processor','Processor'],['motherboard','Motherboard'],['ram','RAM'],['storage','Storage (SSD)'],['graphics-card','Graphics Card'],['monitor','Monitor']];
const useCases=[['gaming','Gaming'],['office','Office work'],['student','Student study'],['graphics','Graphic design'],['video','Video editing'],['programming','Programming'],['business','Business / workstation'],['general','General everyday use']];
export default function PcBuilder(){
  const [items,setItems]=useState([]); const [catalogError,setCatalogError]=useState(''); const [catalogLoading,setCatalogLoading]=useState(true); const [pick,setPick]=useState({}); const [form,setForm]=useState({minBudget:'',maxBudget:'',useCase:'',details:''});
  const [recommendations,setRecommendations]=useState(null); const [recommendationError,setRecommendationError]=useState(''); const [loading,setLoading]=useState(false); const {addCart,notify}=useShop();
  useEffect(()=>{
    let active=true;
    api('/products').then(d=>{if(active){setItems(d.products);setCatalogError('')}}).catch(error=>{if(active){setItems([]);setCatalogError(error.message)}}).finally(()=>{if(active)setCatalogLoading(false)});
    return ()=>{active=false};
  },[]);
  const chosen=slots.map(([s])=>pick[s]).filter(Boolean); const total=chosen.reduce((sum,p)=>sum+p.price,0); const watt=chosen.length*65+150;
  async function getRecommendations(event){
    event.preventDefault(); setLoading(true); setRecommendationError(''); setRecommendations(null);
    try{
      setRecommendations(await api('/recommendations/pc',{method:'POST',body:JSON.stringify(form)}));
    }catch(error){
      setRecommendationError(error.message);
    }finally{
      setLoading(false);
    }
  }
  function addBuild(products){
    products.forEach(addCart);
    notify('Recommended PC build added to cart');
  }
  return <main><h1>PC Builder</h1><p className="muted">Build a PC yourself, or tell our AI advisor your budget and what you need it for to get matching desktop and laptop options from our catalog.</p>
  {catalogError&&<p className="alert" role="alert">Could not load the product catalog: {catalogError}</p>}
  <section className="ai-recommender">
    <div className="ai-heading"><span className="pill">Gemini AI • Shop catalog only</span><h2>Find the right PC for you</h2><p className="muted">Your budget applies separately to the desktop build and each laptop alternative.</p></div>
    <form className="ai-recommendation-form" onSubmit={getRecommendations}>
      <div className="ai-form-grid">
        <label>Minimum budget (BDT)<input type="number" min="0" max="10000000" step="1" required value={form.minBudget} onChange={event=>setForm({...form,minBudget:event.target.value})} placeholder="e.g. 50000"/></label>
        <label>Maximum budget (BDT)<input type="number" min={form.minBudget===''?1:Number(form.minBudget)+1} max="10000000" step="1" required value={form.maxBudget} onChange={event=>setForm({...form,maxBudget:event.target.value})} placeholder="e.g. 150000"/></label>
        <label>What will you use it for?<select required value={form.useCase} onChange={event=>setForm({...form,useCase:event.target.value})}><option value="" disabled>Select your main use</option>{useCases.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <label className="ai-details">Anything else we should consider? (optional)<textarea rows="3" maxLength="500" value={form.details} onChange={event=>setForm({...form,details:event.target.value})} placeholder="Preferred screen size, software, portability, or other needs"/></label>
      </div>
      {recommendationError&&<p className="alert">{recommendationError}</p>}
      <button className="btn primary big" disabled={loading}>{loading?'Finding options…':'Recommend a PC and laptop'}</button>
    </form>
    {recommendations&&<div className="ai-results" aria-live="polite">
      {recommendations.mode==='catalog-preview'&&<p className="ai-preview-note" role="status">Gemini is not configured, so these are catalog-based preview picks. Add GEMINI_API_KEY to the backend environment to enable Gemini-generated recommendations.</p>}
      <div className="ai-results-heading"><h3>Recommendations for {recommendations.useCase}</h3><span>{fmt(recommendations.budget.min)}–{fmt(recommendations.budget.max)}</span></div>
      <div className="ai-result-grid">
        <article className="ai-result-card">
          <div className="ai-result-title"><div><span className="pill">Desktop option</span><h3>Recommended PC build</h3></div><b>{fmt(recommendations.pcBuild.total)}</b></div>
          <p className="muted">{recommendations.pcBuild.reason}</p>
          <div className="ai-products">{recommendations.pcBuild.products.map(product=><div className="ai-product" key={product.slug}>
            <img src={product.image} alt=""/><div><Link to={`/product/${product.slug}`}><b>{product.name}</b></Link><small>{product.category} • {fmt(product.price)}</small></div>
          </div>)}</div>
          <button className="btn primary" onClick={()=>addBuild(recommendations.pcBuild.products)}>Add PC build to cart</button>
        </article>
        <article className="ai-result-card">
          <div className="ai-result-title"><div><span className="pill">Portable option</span><h3>Laptop alternatives</h3></div></div>
          {recommendations.laptops.length?recommendations.laptops.map(({product,reason})=><div className="ai-laptop" key={product.slug}>
            <img src={product.image} alt=""/><div><Link to={`/product/${product.slug}`}><b>{product.name}</b></Link><strong>{fmt(product.price)}</strong><p className="muted">{reason}</p><button className="btn ghost" onClick={()=>addCart(product)}>Add laptop to cart</button></div>
          </div>):<p className="muted">No in-stock laptops fit this budget range. Try adjusting your budget.</p>}
        </article>
      </div>
      <p className="ai-disclaimer">Recommendations use current in-stock products. Check product specifications and component compatibility before checkout.</p>
    </div>}
  </section>
  <section className="manual-builder"><h2>Build it yourself</h2><p className="muted">Choose components and see the total price and estimated wattage update live.</p>{catalogLoading?<LoadingAnimation label="Loading PC components..."/>:
  <div className="builder">{slots.map(([cat,label])=>{ const opts=items.filter(p=>p.category===cat); return <div key={cat} className="buildrow"><b>{label}</b><select value={pick[cat]?.slug||''} onChange={e=>setPick({...pick,[cat]:opts.find(p=>p.slug===e.target.value)})}><option value="">-- Choose {label} --</option>{opts.map(p=><option key={p.slug} value={p.slug}>{p.name} — {fmt(p.price)}</option>)}</select><span>{pick[cat]?fmt(pick[cat].price):'—'}</span></div>})}
  <div className="buildtotal"><div><b>Total: {fmt(total)}</b><p className="muted">Estimated wattage: ~{watt}W • Recommended PSU: {Math.ceil(watt*1.4/50)*50}W</p></div><button className="btn primary big" disabled={!chosen.length} onClick={()=>{chosen.forEach(addCart); notify('Build added to cart')}}>Add Build to Cart</button></div></div>}</section></main>;
}
