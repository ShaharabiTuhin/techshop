import {useEffect,useMemo,useState} from 'react'; import {api,fmt} from '../services/api'; import {useShop} from '../context/ShopContext';
const slots=[['processor','Processor'],['motherboard','Motherboard'],['ram','RAM'],['storage','Storage (SSD)'],['graphics-card','Graphics Card'],['monitor','Monitor']];
export default function PcBuilder(){
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [pick,setPick]=useState({}); const {addCart,notify}=useShop();
  useEffect(()=>{api('/products').then(d=>setItems(d.products)).catch(()=>{}).finally(()=>setLoading(false))},[]);
  const chosen=slots.map(([s])=>pick[s]).filter(Boolean); const total=chosen.reduce((sum,p)=>sum+p.price,0); const watt=chosen.length*65+150;
  return <main><h1>PC Builder</h1><p className="muted">Choose components like Star Tech's PC Builder — total price and estimated wattage update live. Add the full build to cart in one click.</p>
  <div className="builder">{slots.map(([cat,label])=>{ const opts=items.filter(p=>p.category===cat); return <div key={cat} className="buildrow"><b>{label}</b><select disabled={loading} value={pick[cat]?.slug||''} onChange={e=>setPick({...pick,[cat]:opts.find(p=>p.slug===e.target.value)})}><option value="">-- Choose {label} --</option>{loading&&<option>Loading components…</option>}{opts.map(p=><option key={p.slug} value={p.slug}>{p.name} — {fmt(p.price)}</option>)}</select><span>{pick[cat]?fmt(pick[cat].price):'—'}</span></div>})}
  <div className="buildtotal"><div><b>Total: {fmt(total)}</b><p className="muted">Estimated wattage: ~{watt}W • Recommended PSU: {Math.ceil(watt*1.4/50)*50}W</p></div><button className="btn primary big" disabled={!chosen.length} onClick={()=>{chosen.forEach(addCart); notify('Build added to cart')}}>Add Build to Cart</button></div></div></main>;
}
