import {useEffect,useState} from 'react';
import {api} from '../services/api';
import {PLACEMENTS,DEFAULT_OFFERS,fetchOffers,persistOffers} from '../lib/offers';

const blank={id:'',placement:'hero',eyebrow:'',title:'',sub:'',cta:'Shop now',to:'/shop',cat:'',image:'',productSlug:''};
export default function OffersAdmin({products}){
  const [offers,setOffers]=useState([]);
  const [form,setForm]=useState(blank);
  const [note,setNote]=useState('');
  useEffect(()=>{ fetchOffers(api).then(({offers:o,source})=>{
    setOffers(o); setNote(source==='backend'?'Loaded from backend.':'Backend offline — showing local/demo offers (saved in this browser).'); }); },[]);
  const save=async(next,msg)=>{
    setOffers(next);
    const r=await persistOffers(api,next);
    setNote(r.ok?`${msg} Saved to backend — home page will show it.`
      :`${msg} Backend save failed (${r.error||'offline'}) — saved locally in this browser as demo.`);
  };
  const pickProduct=slug=>{
    const p=products.find(x=>x.slug===slug);
    setForm(f=>({...f,productSlug:slug,
      title:f.title||(p?p.name:''),image:p?.image||f.image,cat:p?.category||f.cat,
      to:p?`/product/${p.slug}`:f.to}));
  };
  const submit=e=>{ e.preventDefault();
    const item={...form,id:form.id||('o'+Date.now())};
    const next=form.id?offers.map(o=>o.id===form.id?item:o):[...offers,item];
    setForm(blank); save(next,form.id?'Offer updated.':'Offer added.'); };
  const field=(label,key,props={})=><label>{label}
    <input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} {...props}/></label>;
  return <div className="panel offers-admin">
    <h3>🎯 Offers & Placement</h3>
    <p className="muted">Choose where each offer/product appears: hero slide, top deals,
      daily offers, featured, or category banner. Hero slides auto-change every 3 seconds.</p>
    {note&&<p className="notice" role="status">{note}</p>}
    <div className="offers-list">
      {offers.map(o=><div key={o.id} className="offer-row">
        {o.image&&<img src={o.image} alt="" width="72" height="52" loading="lazy"/>}
        <div className="grow"><b>{o.title||o.eyebrow||'(untitled)'}</b>
          <small className="muted"> {PLACEMENTS.find(([v])=>v===o.placement)?.[1]||o.placement}
            {o.productSlug?` • ${o.productSlug}`:''}</small></div>
        <button className="btn ghost" onClick={()=>setForm({...blank,...o})}>Edit</button>
        <button className="btn ghost" onClick={()=>save(offers.filter(x=>x.id!==o.id),'Offer removed.')}>Remove</button>
      </div>)}
      {!offers.length&&<p className="muted">No offers yet — home shows default hero slides.</p>}
    </div>
    <form className="offers-form" onSubmit={submit}>
      <h4>{form.id?'Edit offer':'Add offer'}</h4>
      <label>Placement
        <select value={form.placement} onChange={e=>setForm({...form,placement:e.target.value})}>
          {PLACEMENTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select></label>
      <label>Pick product (optional)
        <select value={form.productSlug} onChange={e=>pickProduct(e.target.value)}>
          <option value="">— No product / custom —</option>
          {products.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select></label>
      {field('Eyebrow / small label','eyebrow',{placeholder:'e.g. Eid offer'})}
      {field('Title / offer text','title',{required:true,placeholder:'e.g. UP TO 30% OFF'})}
      {field('Subtitle','sub')}
      {field('Button text','cta')}
      {field('Link (to)','to',{placeholder:'/shop?category=laptop'})}
      {field('Image URL','image',{placeholder:'https://… (blank = product image)'})}
      <div className="row">
        <button className="btn primary" type="submit">{form.id?'Save changes':'Add offer'}</button>
        {form.id&&<button className="btn ghost" type="button" onClick={()=>setForm(blank)}>Cancel edit</button>}
        <button className="btn ghost" type="button"
          onClick={()=>{setForm(blank);save(DEFAULT_OFFERS,'Reset to defaults.');}}>Reset defaults</button>
      </div>
    </form>
  </div>;
}
