import {useEffect,useMemo,useState} from 'react'; import {api,fmt,productsOf} from '../services/api'; import {useShop} from '../context/ShopContext'; import {Link} from 'react-router-dom'; import OffersAdmin from '../components/OffersAdmin';
function CountUp({value,money}){ const [n,setN]=useState(0);
  useEffect(()=>{ const target=+value||0; if(matchMedia('(prefers-reduced-motion: reduce)').matches){setN(target); return;}
    let raf; const t0=performance.now(); const tick=t=>{const k=Math.min(1,(t-t0)/700); setN(Math.round(target*(1-Math.pow(1-k,3)))); if(k<1) raf=requestAnimationFrame(tick);};
    raf=requestAnimationFrame(tick); return ()=>cancelAnimationFrame(raf); },[value]);
  return <>{money?fmt(n):n.toLocaleString()}</>; }
const CATS=['laptop','processor','graphics-card','motherboard','ram','storage','psu','case','monitor','router','cctv','printer','gadget','office'];
export default function Admin(){
  const {user}=useShop(); const [tab,setTab]=useState('overview'); const [stats,setStats]=useState(null); const [orders,setOrders]=useState([]); const [products,setProducts]=useState([]); const [reviews,setReviews]=useState([]); const [feedback,setFeedback]=useState([]); const [msg,setMsg]=useState('');
  const [f,setF]=useState({name:'',category:'laptop',brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''});
  const [imgInfo,setImgInfo]=useState(''); const [adding,setAdding]=useState(false); const [confirmDel,setConfirmDel]=useState('');
  // Direct image upload: file is resized in the browser (max 800x800, WebP)
  // and saved as a small data URL — no separate storage needed.
  async function pickImage(e){
    const file=e.target.files?.[0]; if(!file) return;
    if(!file.type.startsWith('image/')){ setMsg('Please choose an image file'); return; }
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
  function load(){ api('/admin/stats').then(setStats).catch(e=>setMsg(e.message)); api('/orders').then(setOrders).catch(()=>{}); api('/products').then(d=>setProducts(productsOf(d))).catch(()=>{}); api('/admin/reviews').then(setReviews).catch(()=>{}); api('/admin/feedback').then(setFeedback).catch(()=>{}); }
  useEffect(load,[]);
  async function add(e){ e.preventDefault(); setAdding(true); try{ await api('/products',{method:'POST',body:JSON.stringify({...f,price:+f.price,oldPrice:+f.oldPrice||null,stock:+f.stock||0})}); setMsg(`Product added under "${f.category}"`); setF({name:'',category:f.category,brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''}); setImgInfo(''); load(); }catch(x){setMsg(x.message)} finally{setAdding(false)} }
  async function del(id){ if(confirmDel!==id){ setConfirmDel(id); setTimeout(()=>setConfirmDel(c=>c===id?'':c),3500); return; }
    setConfirmDel(''); try{ await api('/products/'+id,{method:'DELETE'}); setMsg('Product deleted'); load(); }catch(x){setMsg(x.message)} }
  async function setStatus(id,status){ try{ await api('/orders/'+id+'/status',{method:'PATCH',body:JSON.stringify({status})}); load(); }catch(x){setMsg(x.message)} }
  const byCat=useMemo(()=>{ const m={}; products.forEach(p=>{(m[p.category]=m[p.category]||[]).push(p)}); return m; },[products]);
  const maxSold=Math.max(1,...(stats?.topProducts||[]).map(p=>p.sold));
  if(!user || user.role!=='admin') return <main><h1>Admin only</h1><p>This area is for the store admin. <Link to="/admin/login">Admin Login →</Link></p></main>;
  return <main><div className="row" style={{justifyContent:'space-between'}}><div><span className="pill">🛡️ Business Dashboard</span><h1>Admin — Monitor Your Whole Business</h1></div><Link className="btn" to="/shop">View Store →</Link></div>
  {msg&&<p className="alert ok">{msg}</p>}
  <div className="tabs">{[['overview','📊 Overview'],['products','📦 Products (Category-wise)'],['orders','🧾 Orders & Sales'],['reviews','⭐ Reviews'],['feedback','💬 Feedback'],['offers','🎯 Offers & Placement'],['add','➕ Add Product']].map(([k,l])=><button key={k} className={'tab'+(tab===k?' on':'')} onClick={()=>setTab(k)}>{l}</button>)}</div>

  {tab==='overview'&&<><div className="kpis">
    <div className="kpi"><b><CountUp value={stats?.revenue||0} money/></b><span>Total Sales Revenue ({stats?.orders||0} orders)</span></div>
    <div className="kpi"><b>{stats?<CountUp value={stats.totalStock}/>: '—'}</b><span>Total Stock Units ({stats?.products||0} products)</span></div>
    <div className="kpi"><b><CountUp value={stats?.inventoryValue||0} money/></b><span>Inventory Value (stock × price)</span></div>
    <div className="kpi"><b><CountUp value={stats?.customers||0}/></b><span>Customers Who Ordered • {stats?.reviews||0} reviews • {stats?.feedback||0} feedback</span></div></div>
    <div className="panel"><h3>🔥 Top Selling Products</h3><div className="bars">{(stats?.topProducts||[]).map(p=><div key={p.name} className="bar-row"><span>{p.name.slice(0,22)}…</span><div className="bar-track"><div className="bar-fill" style={{width:(p.sold/maxSold*100)+'%'}}/></div><span>{p.sold} sold • {fmt(p.revenue)}</span></div>)}</div></div>
    <div className="panel"><h3>📂 Category-wise Business</h3><table className="admin"><thead><tr><th>Category</th><th>Products</th><th>Stock</th><th>Units Sold</th><th>Inventory Value</th></tr></thead><tbody>{Object.entries(stats?.byCategory||{}).map(([c,v])=><tr key={c}><td><b>{c}</b></td><td>{v.products}</td><td>{v.stock}</td><td>{v.soldUnits}</td><td>{fmt(v.inventoryValue)}</td></tr>)}</tbody></table></div>
    <div className="panel"><h3>⚠️ Low Stock Alert (below 12)</h3>{stats?.lowStock?.length?stats.lowStock.map(p=><p key={p.name} className="lowstock">{p.name} — only {p.stock} left ({p.category})</p>):<p>All products are well stocked.</p>}</div>
    <div className="panel"><h3>Order Status</h3><p>{Object.entries(stats?.ordersByStatus||{}).map(([k,v])=>`${k}: ${v}`).join(' • ')||'No orders yet in this session'}</p></div></>}

  {tab==='products'&&<div className="panel"><h3>Products by Category</h3>{Object.entries(byCat).map(([cat,list])=><div key={cat}><h4 style={{textTransform:'capitalize',color:'#0066f5'}}>{cat} ({list.length})</h4><table className="admin"><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Sold</th><th></th></tr></thead><tbody>{list.map(p=><tr key={p.slug}><td>{p.name}</td><td>{fmt(p.price)}</td><td className={p.stock<12?'lowstock':''}>{p.stock}</td><td>{p.sold}</td><td><button className="linkbtn" onClick={()=>del(p._id||p.id)}>{confirmDel===(p._id||p.id)?'Click again to confirm delete':'Delete'}</button></td></tr>)}</tbody></table></div>)}</div>}

  {tab==='orders'&&<div className="panel"><h3>Orders & Sales ({orders.length}) — Revenue {fmt(stats?.revenue||0)}</h3>{orders.length?orders.map(o=><div key={o._id} className="order"><b>{o.email}</b> — {fmt(o.total)} — <b>{o.status}</b><p className="muted">{o.items?.map(i=>i.name).join(', ')} • {o.payment} • {o.phone}</p><div className="row">{['Pending','Confirmed','Delivered','Cancelled'].map(s=><button key={s} className="btn ghost" onClick={()=>setStatus(o._id,s)}>{s}</button>)}</div></div>):<p className="muted">No orders yet. Orders placed by customers will appear here with sales totals.</p>}</div>}

  {tab==='reviews'&&<div className="panel"><h3>Customer Reviews ({reviews.length})</h3>{reviews.length?reviews.map(r=><div key={r._id} className="review"><b>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</b> — <b>{r.userName}</b> on <b>{r.productName}</b><p>{r.comment}</p><small className="muted">{r.email} • {new Date(r.createdAt).toLocaleDateString()}</small></div>):<p>No reviews yet.</p>}</div>}

  {tab==='feedback'&&<div className="panel"><h3>Customer Feedback ({feedback.length})</h3>{feedback.length?feedback.map(x=><div key={x._id} className="review"><b>{x.name}</b> — <span className="pill">{x.topic}</span><p>{x.message}</p><small className="muted">{x.email} • {new Date(x.createdAt).toLocaleDateString()}</small></div>):<p>No feedback yet.</p>}</div>}

  {tab==='offers'&&<OffersAdmin products={products}/>}

  {tab==='add'&&<form className="panel" onSubmit={add}><h3>Add Product — Category-wise</h3><div className="grid" style={{gridTemplateColumns:'1fr 1fr'}}><label>Category<select value={f.category} onChange={e=>setF({...f,category:e.target.value})} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(14,165,233,.3)',marginTop:6}}>{CATS.map(c=><option key={c}>{c}</option>)}</select></label>
  {['name','brand','price','oldPrice','stock','shortDescription'].map(k=><label key={k} style={{textTransform:'capitalize'}}>{k}<input required={['name','price'].includes(k)} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(14,165,233,.3)',marginTop:6}}/></label>)}
  <label>Product image (upload, max 5MB — auto-resized)<input type="file" accept="image/*" onChange={pickImage} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(14,165,233,.3)',marginTop:6}}/></label>
  <label>…or image URL<input value={f.image.startsWith('data:')?'':f.image} placeholder="https://…" onChange={e=>{setF({...f,image:e.target.value});setImgInfo('');}} style={{width:'100%',padding:11,borderRadius:12,border:'1.5px solid rgba(14,165,233,.3)',marginTop:6}}/></label></div>
  {f.image&&<div style={{marginTop:12}}><img src={f.image} alt="Product preview" loading="lazy" decoding="async" style={{width:160,height:120,objectFit:'cover',borderRadius:12,border:'1.5px solid rgba(14,165,233,.3)'}}/>{imgInfo&&<p className="muted">{imgInfo}</p>}</div>}
  <button className="btn primary big" style={{marginTop:14}} disabled={adding} aria-busy={adding}>{adding?<><span className="spinner" aria-hidden="true"/>Adding…</>:`Add Product to ${f.category}`}</button></form>}
  </main>;
}
