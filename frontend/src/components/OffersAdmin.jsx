import {useEffect,useState} from 'react';
import {api} from '../services/api';
import {PLACEMENTS,DEFAULT_OFFERS,fetchOffers,persistOffers,capForPlacement} from '../lib/offers';
import ProductCombobox from './ProductCombobox';
import {fmt} from '../services/api';

const blank={id:'',placement:'hero',eyebrow:'',title:'',sub:'',cta:'Shop now',to:'/shop',cat:'',brand:'',price:'',discountPct:'',image:'',productSlug:''};
export default function OffersAdmin({products,readOnly=false}){
  const [offers,setOffers]=useState([]);
  const [form,setForm]=useState(blank);
  const [note,setNote]=useState('');
  useEffect(()=>{ fetchOffers(api).then(({offers:o,source})=>{
    // Seed editable curated picks for Hero / Top Tech Brands / Daily
    // Offers if admin has not saved any yet, so those home sections can
    // be fixed here. (Old seeded offer products are migrated out in
    // migrateOffers and replaced with these manually searched picks.)
    const seeded=[...o];
    for(const pl of ['hero','top-brands','daily-offers'])
      if(!seeded.some(x=>x.placement===pl)) seeded.push(...DEFAULT_OFFERS.filter(x=>x.placement===pl));
    setOffers(seeded); setNote(source==='backend'?'Loaded from backend.':'Backend offline — showing local/demo offers (saved in this browser).'); }); },[]);
  const save=async(next,msg)=>{
    if(readOnly){ setNote('👀 Demo Admin is read-only — offers cannot be added, edited or removed.'); return; }
    setOffers(next);
    const r=await persistOffers(api,next);
    setNote(r.ok?`${msg} Saved to backend — home page will show it.`
      :`${msg} Backend save failed (${r.error||'offline'}) — saved locally in this browser as demo.`);
  };
  const pickProduct=slug=>{
    const p=products.find(x=>x.slug===slug);
    if(!p){ setForm(f=>({...f,productSlug:''})); return; }
    // Auto-fill everything from the product record (DB product wins over
    // fallback catalog in mergeCatalog; source labelled in the picker).
    const off=p.discountManual&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):'';
    setForm(f=>({...f,productSlug:slug,title:p.name,
      sub:p.shortDescription||f.sub,eyebrow:[p.brand,p.category].filter(Boolean).join(' • '),
      image:p.image||'',cat:p.category||'',brand:p.brand||'',price:p.price||'',
      discountPct:off,cta:'Shop now',to:`/product/${p.slug}`}));
    setNote(`Auto-filled from ${p._source==='db'?'database':'catalog (fallback)'} product: ${p.name} — ${fmt(p.price)}. Discount stays blank unless you set it manually.`);
  };
  const submit=e=>{ e.preventDefault();
    if(readOnly){ setNote('👀 Demo Admin is read-only — offers cannot be added, edited or removed.'); return; }
    // Caps: Daily Offers 15-20 specific products (max 20), others max 10.
    const cap=capForPlacement(form.placement);
    if(form.placement==='daily-offers'&&!form.productSlug){
      setNote('Daily Offers must be a specific product — pick one from the product search above (it auto-fills name, price, image, brand and link). Category cards are not allowed.');
      return; }
    if(!form.id && offers.filter(o=>o.placement===form.placement).length>=cap){
      setNote(`This placement already has ${cap} offers (max). Remove one first.`);
      return; }
    const item={...form,id:form.id||('o'+Date.now())};
    const next=form.id?offers.map(o=>o.id===form.id?item:o):[...offers,item];
    setForm(blank); save(next,form.id?'Offer updated.':'Offer added.'); };
  const field=(label,key,props={})=><label>{label}
    <input value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} {...props}/></label>;
  return <div className="panel offers-admin">
    <h3>🎯 Offers & Placement</h3>
    {readOnly&&<p className="notice">👀 Demo Admin is read-only — you can view all offers, but adding, editing or removing offers is disabled.</p>}
    <p className="muted">{PLACEMENTS.map(([v,l])=>`${l}: ${offers.filter(o=>o.placement===v).length}/${capForPlacement(v)}`).join(' • ')}</p>
    <p className="muted">Choose where each offer/product appears: hero slide, top deals,
      Top Tech Brands, daily offers, featured, or category banner. Hero slides change
      every 3 seconds; Top Tech Brands and Daily Offers move continuously and
      pause on hover/focus. The current hero/daily/brand picks were added
      manually by searching the database/catalog — remove or replace any of
      them here. Daily Offers = 15-20 specific
      products (pick from product search — auto-fills name/price/image/link);
      every other placement max 10. Top Tech Brands auto-computes from units
      sold by brand (Sony PS5 gaming card included) until you edit those cards —
      your edits then override. Discount % is manual only — blank means no “Up to % off”.</p>
    {note&&<p className="notice" role="status">{note}</p>}
    <div className="offers-list">
      {offers.map(o=><div key={o.id} className="offer-row">
        {o.image&&<img src={o.image} alt="" width="72" height="52" loading="lazy"/>}
        <div className="grow"><b>{o.title||o.eyebrow||'(untitled)'}</b>
          <small className="muted"> {PLACEMENTS.find(([v])=>v===o.placement)?.[1]||o.placement}
            {o.productSlug?` • ${o.productSlug}`:''}</small></div>
        <button className="btn ghost" disabled={readOnly} title={readOnly?'Demo Admin is read-only':undefined} onClick={()=>setForm({...blank,...o})}>Edit</button>
        <button className="btn ghost" disabled={readOnly} title={readOnly?'Demo Admin is read-only':undefined} onClick={()=>save(offers.filter(x=>x.id!==o.id),'Offer removed.')}>Remove</button>
      </div>)}
      {!offers.length&&<p className="muted">No offers yet — home shows default hero slides.</p>}
    </div>
    <form className="offers-form" onSubmit={submit}><fieldset disabled={readOnly} style={{border:0,margin:0,padding:0,minWidth:0,display:'contents'}}>
      <h4>{form.id?'Edit offer':'Add offer'}</h4>
      <label>Placement
        <select value={form.placement} onChange={e=>setForm({...form,placement:e.target.value})}>
          {PLACEMENTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}
        </select></label>
      <ProductCombobox products={products} value={form.productSlug} onPick={pickProduct}/>
      {field('Eyebrow / small label','eyebrow',{placeholder:'e.g. Eid offer'})}
      {field('Title / offer text','title',{required:true,placeholder:'e.g. UP TO 30% OFF'})}
      {field('Subtitle','sub')}
      {field('Button text','cta')}
      {field('Link (to)','to',{placeholder:'/shop?category=laptop'})}
      {field('Brand','brand',{placeholder:'Auto-filled from product'})}
      {field('Category','cat',{placeholder:'Auto-filled from product'})}
      {field('Price (BDT)','price',{type:'number',min:0,placeholder:'Auto-filled from product'})}
      {field('Discount % (manual only)','discountPct',{type:'number',min:0,max:90,placeholder:'Blank = no discount badge'})}
      {field('Image URL','image',{placeholder:'https://… (blank = product image)'})}
      <div className="row">
        <button className="btn primary" type="submit" disabled={readOnly}>{readOnly?'👀 Read-only':form.id?'Save changes':'Add offer'}</button>
        {form.id&&<button className="btn ghost" type="button" onClick={()=>setForm(blank)}>Cancel edit</button>}
        <button className="btn ghost" type="button"
          onClick={()=>{setForm(blank);save(DEFAULT_OFFERS,'Reset to curated picks.');}}>Reset to curated picks</button>
      </div>
    </fieldset></form>
  </div>;
}
