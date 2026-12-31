import {Link} from 'react-router-dom'; import {useEffect,useRef,useState} from 'react'; import {api,fmt,imgUrl,imgFallback} from '../services/api'; import {useShop} from '../context/ShopContext'; import {iconData} from './brandAssets';
export default function ProductCard({p,index=0}){
  const {addCart,toggleWish,toggleCompare,wish,compare,user,notify}=useShop(); const isAdmin=user?.role==='admin'; const saved=wish.some(x=>x.slug===p.slug); const comparing=(compare||[]).some(x=>x.slug===p.slug);
  const off=p.discountManual===true&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0; // manual admin discount only
  const [added,setAdded]=useState(false); const [confirmRemove,setConfirmRemove]=useState(false); const [removing,setRemoving]=useState(false); const [removed,setRemoved]=useState(false); const [imgStage,setImgStage]=useState(0); useEffect(()=>setImgStage(0),[p.image]); const imgOk=imgStage<2; const imgSrc=imgStage===1?imgFallback(p.image):imgUrl(p.image,640); const timer=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  async function remove(){ if(!confirmRemove){setConfirmRemove(true); return;}
    if(user?.demo){ notify('👀 Demo Admin is read-only — products cannot be removed'); setConfirmRemove(false); return; }
    setRemoving(true); try{ await api('/products/'+encodeURIComponent(p.slug),{method:'DELETE'});
      setRemoved(true); notify('Product removed: '+p.name); }
    catch(x){ notify(x.message||'Could not remove product'); setConfirmRemove(false); }
    finally{ setRemoving(false); } }
  if(removed) return null;
  function add(){ addCart(p); setAdded(true); clearTimeout(timer.current); timer.current=setTimeout(()=>setAdded(false),1400); }
  return <article className="card pop-in" style={{'--i':Math.min(index,11)}}>
    {off>0?<span className="badge">-{off}%</span>:null} {p.stock<10&&<span className="badge stock">Only {p.stock} left</span>}
    <Link to={`/product/${p.slug}`}><span className="card-img">{imgOk&&p.image?<img src={imgSrc} alt={p.name} width="640" height="420" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setImgStage(v=>v+1)}/>:<span className="card-img-placeholder"><img src={iconData} alt="TechShop BD" width="120" height="120" loading="lazy"/></span>}</span><h3>{p.name}</h3></Link>
    <p className="muted">{p.shortDescription}</p><div className="stars">★ {p.rating} <span>({p.reviews} reviews) • {p.sold} sold</span></div>
    <div className="price">{fmt(p.price)}{off>0?<del>{fmt(p.oldPrice)}</del>:null}</div>
    <small className="card-emi muted">{p.emiAvailable?`EMI available • ${p.warranty||'Official Warranty'}`:'\u00A0'}</small>
    {isAdmin?<div className="admin-card-actions">
      {user?.demo?<><button className="btn primary" disabled title="Demo Admin is read-only">✏️ Edit</button>
      <button className="btn admin-remove" disabled title="Demo Admin is read-only">🗑 Remove</button>
      <small className="muted">👀 Demo read-only</small></>:<><Link className="btn primary" to={`/admin?edit=${encodeURIComponent(p.slug)}`}>✏️ Edit</Link>
      {confirmRemove?<><button className="btn primary" disabled={removing} aria-busy={removing} onClick={remove}>{removing?'Removing…':'Confirm remove'}</button>
      <button className="btn admin-cancel" disabled={removing} onClick={()=>setConfirmRemove(false)}>Cancel</button></>
      :<button className="btn admin-remove" onClick={remove} aria-label={`Remove ${p.name}`}>🗑 Remove</button>}</>}
    </div>:<div className="row">
      <button className={'btn primary grow'+(added?' btn-done':'')} onClick={add} aria-live="polite">{added?'✓ Added':'Add to Cart'}</button>
      <button className={'btn ghost heart'+(saved?' on':'')} key={String(saved)} title="Wishlist" aria-label="Toggle wishlist" aria-pressed={saved} onClick={()=>toggleWish(p)}>{saved?'♥':'♡'}</button>
      <button className={'btn ghost compare-btn'+(comparing?' on':'')} title="Compare this product" aria-label={`Compare ${p.name}`} aria-pressed={comparing} onClick={()=>toggleCompare(p)}>{comparing?'✓ Comparing':'⇄ Compare'}</button>
    </div>}
  </article>;
}
