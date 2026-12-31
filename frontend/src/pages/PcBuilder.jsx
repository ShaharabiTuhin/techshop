import {useEffect,useState} from 'react';
import {api,fmt,productsOf} from '../services/api';
import {useShop} from '../context/ShopContext';
import AiPcBuild from '../components/AiPcBuild'; import ErrorBoundary from '../components/ErrorBoundary';

const slots=[['processor','Processor'],['motherboard','Motherboard'],['ram','RAM'],['storage','Storage (SSD)'],['graphics-card','Graphics Card'],['psu','Power Supply (PSU)'],['case','Casing'],['monitor','Monitor']];

export default function PcBuilder(){
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(true);
  const [pick,setPick]=useState({});
  const {addCart,notify}=useShop();

  useEffect(()=>{
    api('/products').then(d=>{
      const list=productsOf(d); setItems(list);
      // Apply an AI suggestion handed over from the Home section, if any.
      try{
        const saved=JSON.parse(localStorage.getItem('ts_ai_build')||'null');
        if(saved){
          const next={};
          for(const [slot,slug] of Object.entries(saved)){
            const found=list.find(p=>p.slug===slug);
            if(found) next[slot]=found;
          }
          if(Object.keys(next).length){ setPick(next); notify('AI suggestion PC Builder-এ বসানো হয়েছে'); }
          localStorage.removeItem('ts_ai_build');
        }
      }catch{}
    }).catch(()=>{}).finally(()=>setLoading(false));
    if(window.location.hash==='#ai-pc-build'){
      setTimeout(()=>document.getElementById('ai-pc-build')?.scrollIntoView({behavior:'smooth'}),350);
    }
  },[]);

  const chosen=slots.map(([s])=>pick[s]).filter(Boolean);
  const total=chosen.reduce((sum,p)=>sum+p.price,0);
  const watt=chosen.length*65+150;

  return <main>
    <h1>PC Builder</h1>
    <p className="muted">নিজে part বেছে build করুন, অথবা নিচে AI suggestion নিন — total price আর estimated wattage live update হবে।</p>
    <ErrorBoundary><AiPcBuild products={items.length?items:null} onUseBuild={(parts)=>setPick({...parts})}/></ErrorBoundary>
    <h2 style={{marginTop:28}}>নিজে বেছে build করুন</h2>
    <div className="builder">
      {slots.map(([cat,label])=>{
        const opts=items.filter(p=>p.category===cat);
        return <div key={cat} className="buildrow">
          <b>{label}</b>
          <select disabled={loading} value={pick[cat]?.slug||''}
            onChange={e=>setPick({...pick,[cat]:opts.find(p=>p.slug===e.target.value)})}>
            <option value="">-- Choose {label} --</option>
            {loading&&<option>Loading components…</option>}
            {opts.map(p=><option key={p.slug} value={p.slug}>{p.name} — {fmt(p.price)}</option>)}
          </select>
          <span>{pick[cat]?fmt(pick[cat].price):'—'}</span>
        </div>;
      })}
      <div className="buildtotal">
        <div><b>Total: {fmt(total)}</b>
          <p className="muted">Estimated wattage: ~{watt}W • Recommended PSU: {Math.ceil(watt*1.4/50)*50}W</p>
        </div>
        <button className="btn primary big" disabled={!chosen.length}
          onClick={()=>{chosen.forEach(addCart); notify('Build added to cart')}}>Add Build to Cart</button>
      </div>
    </div>
  </main>;
}
