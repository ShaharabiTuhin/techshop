import {useEffect,useState} from 'react';
import {api,fmt,productsOf} from '../services/api';
import {useShop} from '../context/ShopContext';
import AiPcBuild from '../components/AiPcBuild';
import ProductCombobox from '../components/ProductCombobox'; import ErrorBoundary from '../components/ErrorBoundary';

const slots=[['processor','Processor'],['motherboard','Motherboard'],['ram','RAM'],['storage','Storage (SSD)'],['graphics-card','Graphics Card'],['psu','Power Supply (PSU)'],['case','Casing'],['monitor','Monitor']];

export default function PcBuilder(){
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(true);
  const [pick,setPick]=useState({});
  const [extras,setExtras]=useState([]); // [{id,slug,qty}] extra stock items
  const {addCart,notify,user}=useShop();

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
  const extraRows=extras.map(e=>({...e,product:items.find(p=>p.slug===e.slug)||null}));
  const extraChosen=extraRows.filter(e=>e.product);
  const total=chosen.reduce((sum,p)=>sum+p.price,0)
    +extraChosen.reduce((sum,e)=>sum+e.product.price*e.qty,0);
  const wattOf=p=>({monitor:40,gadget:10,router:10,cctv:15,printer:30,office:20}[p.category]??25);
  const watt=chosen.length*65+150+extraChosen.reduce((sum,e)=>sum+wattOf(e.product)*e.qty,0);
  const addExtra=()=>setExtras(x=>[...x,{id:Date.now()+Math.random(),slug:'',qty:1}]);
  const setExtra=(id,patch)=>setExtras(x=>x.map(e=>e.id===id?{...e,...patch}:e));
  const removeExtra=id=>setExtras(x=>x.filter(e=>e.id!==id));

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
      <div className="extra-head">
        <b>Extra items (stock থেকে)</b>
        <span className="muted">Keyboard, mouse, speaker, cooler — যেকোনো stock product যোগ করুন</span>
        <button type="button" className="btn primary" onClick={addExtra}>+ Add item</button>
      </div>
      {extraRows.map(e=><div key={e.id} className="extra-row">
        <ProductCombobox products={items} value={e.slug} label="Stock product"
          onPick={slug=>setExtra(e.id,{slug})}/>
        <span className="extra-qty">
          <button type="button" aria-label="Decrease quantity" disabled={e.qty<=1}
            onClick={()=>setExtra(e.id,{qty:Math.max(1,e.qty-1)})}>−</button>
          <input type="number" min="1" max="99" value={e.qty} aria-label="Quantity"
            onChange={ev=>setExtra(e.id,{qty:Math.min(99,Math.max(1,+ev.target.value||1))})}/>
          <button type="button" aria-label="Increase quantity"
            onClick={()=>setExtra(e.id,{qty:Math.min(99,e.qty+1)})}>+</button>
        </span>
        <span className="extra-price">{e.product?fmt(e.product.price*e.qty):'—'}</span>
        <button type="button" className="btn ghost extra-remove" onClick={()=>removeExtra(e.id)}>Remove</button>
      </div>)}
      <div className="buildtotal">
        <div><b>Total: {fmt(total)}</b>
          <p className="muted">Estimated wattage: ~{watt}W • Recommended PSU: {Math.ceil(watt*1.4/50)*50}W</p>
        </div>
        <button className="btn primary big" disabled={!chosen.length&&!extraChosen.length}
          onClick={()=>{chosen.forEach(addCart);
            extraChosen.forEach(e=>{for(let i=0;i<e.qty;i++)addCart(e.product);});
            notify('Build + extra items cart-এ যোগ হয়েছে')}}>Add Build to Cart</button>
      </div>
    </div>
  </main>;
}
