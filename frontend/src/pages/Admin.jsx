import {useEffect,useMemo,useState} from 'react'; import {api,fmt,productsOf} from '../services/api'; import {useShop} from '../context/ShopContext'; import {Link,useSearchParams} from 'react-router-dom'; import OffersAdmin from '../components/OffersAdmin';
function CountUp({value,money}){ const [n,setN]=useState(0);
  useEffect(()=>{ const target=+value||0; if(matchMedia('(prefers-reduced-motion: reduce)').matches){setN(target); return;}
    let raf; const t0=performance.now(); const tick=t=>{const k=Math.max(0,Math.min(1,(t-t0)/700)); setN(Math.max(0,Math.round(target*(1-Math.pow(1-k,3))))); if(k<1) raf=requestAnimationFrame(tick);};
    raf=requestAnimationFrame(tick); const done=setTimeout(()=>setN(target),800); return ()=>{cancelAnimationFrame(raf); clearTimeout(done);}; },[value]);
  return <>{money?fmt(n):n.toLocaleString()}</>; }
const CATS=['laptop','processor','graphics-card','motherboard','ram','storage','psu','case','monitor','router','cctv','printer','gadget','office'];
export default function Admin(){
  const {user}=useShop(); const demoAdmin=user?.demo===true; // frontend-only sandbox, no backend token
  const [tab,setTab]=useState('overview'); const [stats,setStats]=useState(null); const [orders,setOrders]=useState([]); const [products,setProducts]=useState([]); const [reviews,setReviews]=useState([]); const [feedback,setFeedback]=useState([]); const [msg,setMsg]=useState('');
  const [f,setF]=useState({name:'',category:'laptop',brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''});
  const [imgInfo,setImgInfo]=useState(''); const [adding,setAdding]=useState(false); const [confirmDel,setConfirmDel]=useState(''); const [pq,setPq]=useState(''); const [params]=useSearchParams(); const [editSlug,setEditSlug]=useState(params.get('edit')||''); const [disc,setDisc]=useState({}); const [stockEdit,setStockEdit]=useState({});
  // Direct image upload: file is resized in the browser (max 800x800, WebP)
  // and saved as a small data URL — no separate storage needed.
  async function pickImage(e){
    if(demoAdmin){ setMsg('👀 Demo Admin is read-only — image upload is disabled.'); e.target.value=''; return; }
    const file=e.target.files?.[0]; if(!file) return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)){ setMsg('Please choose a JPG, PNG or WebP image'); e.target.value=''; return; }
    if(file.size>5*1024*1024){ setMsg('Image is larger than 5MB — please choose a smaller image'); e.target.value=''; return; }
    try{
      const bmp=await createImageBitmap(file);
      const scale=Math.min(1,800/Math.max(bmp.width,bmp.height));
      const w=Math.max(1,Math.round(bmp.width*scale)), h=Math.max(1,Math.round(bmp.height*scale));
      const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
      canvas.getContext('2d').drawImage(bmp,0,0,w,h);
      let url=canvas.toDataURL('image/webp',0.82);
      if(!url.startsWith('data:image/webp')) url=canvas.toDataURL('image/jpeg',0.82); // Safari fallback
      const kb=Math.round(url.length*0.75/1024);
      setF(prev=>({...prev,image:url}));
      setImgInfo(`Uploaded: ${file.name} (${Math.round(file.size/1024)}KB) → resized ${w}x${h}, about ${kb}KB saved`);
      setMsg('');
    }catch{ setMsg('Could not read that image — try JPG/PNG/WebP'); }
  }
  function load(){ if(demoAdmin){ // sample data only; never call privileged APIs without a real admin token
      setStats(null);
      setOrders([{_id:'demo-1',email:'sample.customer@example.com',total:42500,status:'Pending',items:[{name:'MSI RTX 4060 Ventus 8GB'}],payment:'Cash on Delivery',phone:'01XXXXXXXXX'},{_id:'demo-2',email:'sample.buyer@example.com',total:14500,status:'Delivered',items:[{name:'Samsung 990 Pro 1TB'}],payment:'Cash on Delivery',phone:'01XXXXXXXXX'}]);
      setReviews([{_id:'demo-r1',rating:5,userName:'Sample Customer',productName:'MSI RTX 4060 Ventus 8GB',comment:'Demo review — real reviews appear after real admin login.',email:'sample.customer@example.com',createdAt:Date.now()}]);
      setFeedback([{_id:'demo-f1',name:'Sample Visitor',topic:'Demo',message:'Demo feedback — real feedback appears after real admin login.',email:'sample.visitor@example.com',createdAt:Date.now()}]);
      api('/products').then(d=>setProducts(productsOf(d))).catch(()=>setProducts(productsOf([]))); return; }
    api('/admin/stats').then(setStats).catch(()=>{}); api('/orders').then(setOrders).catch(()=>{}); api('/products').then(d=>setProducts(productsOf(d))).catch(()=>setProducts(productsOf([]))); api('/admin/reviews').then(setReviews).catch(()=>{}); api('/admin/feedback').then(setFeedback).catch(()=>{}); }
  useEffect(load,[]);
  useEffect(()=>{ if(params.get('add')){ setTab('add'); setEditSlug('');
    const c=params.get('category'); if(c&&CATS.includes(c)) setF(prev=>({...prev,category:c}));
    setMsg('Add a new product — category, info, image, price, stock দিয়ে Save করুন'); } },[]);
  useEffect(()=>{ if(!editSlug||!products.length)return; const p=products.find(x=>x.slug===editSlug); if(p){setTab('add'); setF({name:p.name,category:p.category,brand:p.brand||'',price:p.price,oldPrice:p.discountManual?p.oldPrice||'':'',stock:p.stock,image:p.image||'',shortDescription:p.shortDescription||''}); setMsg(p._source==='db'?`Editing ${p.name} — info/image/price/stock/discount বদলে Save করুন`:`${p.name} catalog product — Save করলে database-এ যোগ হয়ে edit হবে`);} },[editSlug,products]);
  async function add(e){ e.preventDefault();
    if(demoAdmin){ setMsg('👀 Demo Admin is read-only — adding/editing products is disabled. Real Admin Login is needed to change items.'); return; }
    setAdding(true); try{ const cur=editSlug?products.find(x=>x.slug===editSlug):null; const body={...f,price:+f.price,oldPrice:+f.oldPrice||null,stock:+f.stock||0}; if(cur&&cur._source==='db'){ await api('/products/'+(cur._id||cur.id),{method:'PATCH',body:JSON.stringify(body)}); setMsg(`Product updated: ${f.name}`); } else { await api('/products',{method:'POST',body:JSON.stringify(body)}); setMsg(editSlug?`Product saved to database: ${f.name}`:`Product added under "${f.category}"`); } setEditSlug(''); setF({name:'',category:f.category,brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''}); setImgInfo(''); load(); }catch(x){setMsg(x.message)} finally{setAdding(false)} }
  async function del(id){ if(confirmDel!==id){ setConfirmDel(id); setTimeout(()=>setConfirmDel(c=>c===id?'':c),3500); return; }
    setConfirmDel(''); if(demoAdmin){ setMsg('👀 Demo Admin is read-only — removing products is disabled.'); return; }
    try{ await api('/products/'+id,{method:'DELETE'}); setMsg('Product removed'); load(); }catch(x){setMsg(x.message)} }
  async function setStatus(id,status){ if(demoAdmin){ setMsg('👀 Demo Admin is read-only — order status cannot be changed.'); return; } try{ await api('/orders/'+id+'/status',{method:'PATCH',body:JSON.stringify({status})}); load(); }catch(x){setMsg(x.message)} }
  const byCat=useMemo(()=>{ const m={}; const s=pq.trim().toLowerCase();
    products.filter(p=>!s||[p.name,p.brand,p.category,p.slug].some(v=>String(v||'').toLowerCase().includes(s)))
    .forEach(p=>{(m[p.category]=m[p.category]||[]).push(p)}); return m; },[products,pq]);
  const matchCount=Object.values(byCat).reduce((a,l)=>a+l.length,0);
  async function saveDiscount(p){ const pct=Number(disc[p.slug]??'');
    if(!Number.isFinite(pct)||pct<0||pct>90){setMsg('Discount must be 0–90% (0 = no discount)');return;}
    if(demoAdmin){ setMsg('👀 Demo Admin is read-only — discount cannot be changed.'); return; }
    if(p._source!=='db'){setMsg('Catalog (fallback) product — discount can be set after it is added to the database. Use Offers discount for now.');return;}
    try{ await api('/products/'+(p._id||p.id),{method:'PATCH',body:JSON.stringify({discountPct:pct})});
      setMsg(pct?`Manual discount ${pct}% set on ${p.name}`:`Discount removed from ${p.name}`); load(); }
    catch(x){setMsg(x.message)} }
  async function saveStock(p){ const stock=Number(stockEdit[p.slug]??'');
    if(!Number.isInteger(stock)||stock<0||stock>100000){setMsg('Stock must be a whole number 0–100000');return;}
    if(demoAdmin){ setMsg('👀 Demo Admin is read-only — stock cannot be changed.'); return; }
    if(p._source!=='db'){setMsg('Catalog product — Edit করে Save করলে database-এ যাবে, তারপর stock বদলানো যাবে।');return;}
    try{ await api('/products/'+(p._id||p.id),{method:'PATCH',body:JSON.stringify({stock})});
      setMsg(`Stock updated: ${p.name} → ${stock}`); setStockEdit({...stockEdit,[p.slug]:''}); load(); }
    catch(x){setMsg(x.message)} }
  const demoStats=useMemo(()=>{ if(stats||!products.length) return null;
    const byCategory={}; products.forEach(p=>{const c=byCategory[p.category]||={products:0,stock:0,soldUnits:0,inventoryValue:0,revenue:0};
      c.products++;c.stock+=p.stock||0;c.soldUnits+=p.sold||0;c.inventoryValue+=(p.stock||0)*p.price;c.revenue+=(p.sold||0)*p.price;byCategory[p.category]=c;});
    return {revenue:products.reduce((a,p)=>a+(p.sold||0)*p.price,0),orders:demoAdmin?orders.length:0,products:products.length,
      totalStock:products.reduce((a,p)=>a+(p.stock||0),0),inventoryValue:products.reduce((a,p)=>a+(p.stock||0)*p.price,0),
      customers:demoAdmin?new Set(orders.map(o=>o.email)).size:0,reviews:reviews.length,feedback:feedback.length,byCategory,
      topProducts:[...products].sort((a,b)=>(b.sold||0)-(a.sold||0)).slice(0,6).map(p=>({name:p.name,sold:p.sold||0,revenue:(p.sold||0)*p.price})),
      lowStock:products.filter(p=>(p.stock||0)<12).slice(0,10),ordersByStatus:{}}; },[stats,products,reviews,feedback,orders,demoAdmin]);
  const S=stats||demoStats; const isDemo=!stats&&!!demoStats;
  const maxSold=Math.max(1,...(S?.topProducts||[]).map(p=>p.sold));
  const catRevenue=Object.entries(S?.byCategory||{}).map(([c,v])=>[c,v.revenue??v.inventoryValue??0]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const maxCatRev=Math.max(1,...catRevenue.map(([,v])=>v));
  if(!user || user.role!=='admin') return <main><h1>Admin only</h1><p>This area is for the store admin. <Link to="/admin/login">Admin Login →</Link></p></main>;
  return <main className="admin-shell"><div className="admin-main"><div className="row" style={{justifyContent:'space-between'}}><div><span className="pill">{demoAdmin?'👀 Demo Admin — sample data':'🛡️ Business Dashboard'}</span><h1>{demoAdmin?'Demo Admin — Explore the Dashboard':'Admin — Monitor Your Whole Business'}</h1></div><Link className="btn" to="/shop">View Store →</Link></div>
  {msg&&<p className="alert ok">{msg}</p>}
  {demoAdmin&&<p className="notice demo-admin-banner">👀 Demo Admin mode — read-only. You can visit every page and tab, but you cannot add, remove or edit items, offers, stock, discount or order status. Real changes need real Admin Login.</p>}
  {isDemo&&!demoAdmin&&<p className="notice">Demo data — live sales API পাওয়া যাচ্ছে না, catalog-এর sold/stock থেকে হিসাব দেখানো হচ্ছে।</p>}
  </div><aside className="admin-sidebar" aria-label="Admin sections">
    {[['overview','📊 Overview'],['products','📦 Products'],['orders','🧾 Orders & Sales'],['reviews','⭐ Reviews'],['feedback','💬 Feedback Inbox'],['offers','🎯 Offers & Placement'],['add','➕ Add Product']].map(([k,l])=><button key={k} className={'tab admin-nav-item'+(tab===k?' on':'')} onClick={()=>setTab(k)}>{l}{k==='feedback'&&feedback.length?` (${feedback.length})`:''}{k==='orders'&&orders.length?` (${orders.length})`:''}</button>)}
  </aside><div className="admin-content">

  {tab==='overview'&&<><div className="kpis">
    <div className="kpi"><b><CountUp value={S?.revenue||0} money/></b><span>Total Sales Revenue ({S?.orders||0} orders)</span></div>
    <div className="kpi"><b>{S?<CountUp value={S.totalStock}/>: '—'}</b><span>Total Stock Units ({S?.products||0} products)</span></div>
    <div className="kpi"><b><CountUp value={S?.inventoryValue||0} money/></b><span>Inventory Value (stock × price)</span></div>
    <div className="kpi"><b><CountUp value={S?.customers||0}/></b><span>Customers Who Ordered</span></div>
    <div className="kpi"><b><CountUp value={S?.orders||0}/></b><span>Total Orders</span></div>
    <div className="kpi"><b><CountUp value={S?.products||0}/></b><span>Products in Catalog</span></div>
    <div className="kpi"><b><CountUp value={S?.lowStock?.length||0}/></b><span>Low Stock Alerts (below 12)</span></div></div>
    <div className="admin-grid2">
      <div className="panel"><h3>📈 Category Sales</h3><div className="bars">{catRevenue.map(([c,v])=><div key={c} className="bar-row"><span style={{textTransform:'capitalize'}}>{c}</span><div className="bar-track"><div className="bar-fill" style={{width:(v/maxCatRev*100)+'%'}}/></div><span>{fmt(v)}</span></div>)}</div></div>
      <div className="panel"><h3>🧾 Recent Orders</h3>{orders.length?<table className="admin"><thead><tr><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.slice(0,6).map(o=><tr key={o._id}><td>{o.email}</td><td>{fmt(o.total)}</td><td><span className="pill">{o.status}</span></td></tr>)}</tbody></table>:<p className="muted">No orders yet{isDemo?' (demo)':''} — customer order এলে এখানে দেখাবে।</p>}</div>
    </div>
    <div className="panel"><h3>🔥 Top Selling Products</h3><div className="bars">{(S?.topProducts||[]).map(p=><div key={p.name} className="bar-row"><span>{p.name.slice(0,22)}…</span><div className="bar-track"><div className="bar-fill" style={{width:(p.sold/maxSold*100)+'%'}}/></div><span>{p.sold} sold • {fmt(p.revenue)}</span></div>)}</div></div>
    <div className="panel"><h3>📂 Category-wise Business</h3><table className="admin"><thead><tr><th>Category</th><th>Products</th><th>Stock (auto ↓ on order, edit manually)</th><th>Units Sold</th><th>Inventory Value</th></tr></thead><tbody>{Object.entries(S?.byCategory||{}).map(([c,v])=><tr key={c}><td><b>{c}</b></td><td>{v.products}</td><td>{v.stock}</td><td>{v.soldUnits}</td><td>{fmt(v.inventoryValue)}</td></tr>)}</tbody></table></div>
    <div className="panel"><h3>⚠️ Low Stock Alert (below 12)</h3>{S?.lowStock?.length?S.lowStock.map(p=><p key={p.name} className="lowstock">{p.name} — only {p.stock} left ({p.category})</p>):<p>All products are well stocked.</p>}</div>
    <div className="panel"><h3>Order Status</h3><p>{Object.entries(S?.ordersByStatus||{}).map(([k,v])=>`${k}: ${v}`).join(' • ')||'No orders yet in this session'}</p></div></>}

  {tab==='products'&&<div className="panel"><h3>Products by Category</h3>
  <label className="admin-search">Search all products
    <input value={pq} onChange={e=>setPq(e.target.value)} placeholder="Search name, brand or category…" autoComplete="off"/></label>
  <p className="muted">{matchCount} of {products.length} products{pq?` matching “${pq}”`:''}. Discount badge shows only when you set it manually here.</p>
  {!matchCount&&<p>No product matches “{pq}”.</p>}{Object.entries(byCat).map(([cat,list])=><div key={cat}><h4 style={{textTransform:'capitalize',color:'#0a1253'}}>{cat} ({list.length})</h4><table className="admin"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Sold</th><th>Manual discount %</th><th></th></tr></thead><tbody>{list.map(p=><tr key={p.slug}><td>{p.name}</td><td>{fmt(p.price)}</td><td className={p.stock<12?'lowstock':''}><span className="disc-edit"><input type="number" min="0" step="1" aria-label={`Stock for ${p.name}`}
      placeholder={String(p.stock)} disabled={demoAdmin} title={demoAdmin?'Demo Admin is read-only':undefined} value={stockEdit[p.slug]??''} onChange={e=>setStockEdit({...stockEdit,[p.slug]:e.target.value})}/>
      <button className="btn ghost" disabled={demoAdmin} title={demoAdmin?'Demo Admin is read-only':undefined} onClick={()=>saveStock(p)}>Set</button></span></td><td>{p.sold}</td><td><span className="disc-edit"><input type="number" min="0" max="90" aria-label={`Discount percent for ${p.name}`}
      placeholder={p.discountManual&&p.oldPrice>p.price?String(Math.round((1-p.price/p.oldPrice)*100)):'0'}
      disabled={demoAdmin} title={demoAdmin?'Demo Admin is read-only':undefined} value={disc[p.slug]??''} onChange={e=>setDisc({...disc,[p.slug]:e.target.value})}/>
      <button className="btn ghost" disabled={demoAdmin} title={demoAdmin?'Demo Admin is read-only':undefined} onClick={()=>saveDiscount(p)}>Set</button></span>
      {p.discountManual&&p.oldPrice>p.price&&<small className="muted"> was {fmt(p.oldPrice)}</small>}</td><td>{demoAdmin?<><button className="linkbtn" disabled title="Demo Admin is read-only">✏️ Edit</button> <button className="linkbtn" disabled title="Demo Admin is read-only">🗑 Remove</button> <small className="muted">read-only</small></>:<><button className="linkbtn" onClick={()=>setEditSlug(p.slug)}>✏️ Edit</button> <button className="linkbtn" onClick={()=>del(p.slug)}>{confirmDel===p.slug?'Click again to confirm remove':'🗑 Remove'}</button></>}</td></tr>)}</tbody></table></div>)}</div>}

  {tab==='orders'&&<div className="panel"><h3>Orders & Sales ({orders.length}) — Revenue {fmt(S?.revenue||0)}</h3>{orders.length?orders.map(o=><div key={o._id} className="order"><b>{o.email}</b> — {fmt(o.total)} — <b>{o.status}</b><p className="muted">{o.items?.map(i=>i.name).join(', ')} • {o.payment} • {o.phone}</p><div className="row">{['Pending','Confirmed','Delivered','Cancelled'].map(s=><button key={s} className="btn ghost" disabled={demoAdmin} title={demoAdmin?'Demo Admin is read-only':undefined} onClick={()=>setStatus(o._id,s)}>{s}</button>)}</div></div>):<p className="muted">No orders yet. Orders placed by customers will appear here with sales totals.</p>}</div>}

  {tab==='reviews'&&<div className="panel"><h3>Customer Reviews ({reviews.length})</h3>{reviews.length?reviews.map(r=><div key={r._id} className="review"><b>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</b> — <b>{r.userName}</b> on <b>{r.productName}</b><p>{r.comment}</p><small className="muted">{r.email} • {new Date(r.createdAt).toLocaleDateString()}</small></div>):<p>No reviews yet.</p>}</div>}

  {tab==='feedback'&&<div className="panel"><h3>Customer Feedback ({feedback.length})</h3>{feedback.length?feedback.map(x=><div key={x._id} className="review"><b>{x.name}</b> — <span className="pill">{x.topic}</span><p>{x.message}</p><small className="muted">{x.email} • {new Date(x.createdAt).toLocaleDateString()}</small></div>):<p>No feedback yet.</p>}</div>}

  {tab==='offers'&&<OffersAdmin products={products} readOnly={demoAdmin}/>}

  {tab==='add'&&<form className="panel" onSubmit={add}>{demoAdmin&&<p className="notice">👀 Demo Admin is read-only — you can view this form, but adding/editing products is disabled.</p>}<fieldset disabled={demoAdmin} style={{border:0,margin:0,padding:0,minWidth:0}}><h3>{editSlug?'Edit Product — info / image / price / stock / discount':'Add Product — Category-wise'}</h3><div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}><label>Category<select value={f.category} onChange={e=>setF({...f,category:e.target.value})} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(53,64,140,.3)',marginTop:6}}>{CATS.map(c=><option key={c}>{c}</option>)}</select></label>
  {['name','brand','price','oldPrice','stock','shortDescription'].map(k=><label key={k} style={{textTransform:'capitalize'}}>{k}<input required={['name','price'].includes(k)} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(53,64,140,.3)',marginTop:6}}/></label>)}
  <label>Product image (upload, max 5MB — auto-resized)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickImage} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(53,64,140,.3)',marginTop:6}}/></label>
  <label>…or image URL<input value={f.image.startsWith('data:')?'':f.image} placeholder="https://…" onChange={e=>{setF({...f,image:e.target.value});setImgInfo('');}} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(53,64,140,.3)',marginTop:6}}/></label></div>
  {f.image&&<div style={{marginTop:12}}><img src={f.image} alt="Product preview" loading="lazy" decoding="async" style={{width:160,height:120,objectFit:'cover',borderRadius:12,border:'1.5px solid rgba(53,64,140,.3)'}}/>{imgInfo&&<p className="muted">{imgInfo}</p>}</div>}
  <button className="btn primary big" style={{marginTop:14}} disabled={adding||demoAdmin} aria-busy={adding}>{demoAdmin?'👀 Read-only — demo cannot save':adding?<><span className="spinner" aria-hidden="true"/>Adding…</>:editSlug?'Save product changes':`Add Product to ${f.category}`}</button></fieldset></form>}
  </div></main>;
}
