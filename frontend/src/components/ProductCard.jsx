import {Link} from 'react-router-dom'; import {useEffect,useRef,useState} from 'react'; import {fmt,imgUrl} from '../services/api'; import {useShop} from '../context/ShopContext'; import {iconData} from './brandAssets';
export default function ProductCard({p,index=0}){
  const {addCart,toggleWish,toggleCompare,wish,compare}=useShop(); const saved=wish.some(x=>x.slug===p.slug); const comparing=(compare||[]).some(x=>x.slug===p.slug);
  const off=p.discountManual===true&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0; // manual admin discount only
  const [added,setAdded]=useState(false); const [imgOk,setImgOk]=useState(true); const timer=useRef(null);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function add(){ addCart(p); setAdded(true); clearTimeout(timer.current); timer.current=setTimeout(()=>setAdded(false),1400); }
  return <article className="card pop-in" style={{'--i':Math.min(index,11)}}>
    {off>0?<span className="badge">-{off}%</span>:null} {p.stock<10&&<span className="badge stock">Only {p.stock} left</span>}
    <Link to={`/product/${p.slug}`}><span className="card-img">{imgOk&&p.image?<img src={imgUrl(p.image,640)} alt={p.name} width="640" height="420" loading="lazy" decoding="async" onError={()=>setImgOk(false)}/>:<span className="card-img-placeholder"><img src={iconData} alt="TechShop BD" width="120" height="120" loading="lazy"/></span>}</span><h3>{p.name}</h3></Link>
    <p className="muted">{p.shortDescription}</p><div className="stars">★ {p.rating} <span>({p.reviews} reviews) • {p.sold} sold</span></div>
    <div className="price">{fmt(p.price)}{off>0?<del>{fmt(p.oldPrice)}</del>:null}</div>
    <small className="card-emi muted">{p.emiAvailable?`EMI available • ${p.warranty||'Official Warranty'}`:'\u00A0'}</small>
    <div className="row">
      <button className={'btn primary grow'+(added?' btn-done':'')} onClick={add} aria-live="polite">{added?'✓ Added':'Add to Cart'}</button>
      <button className={'btn ghost heart'+(saved?' on':'')} key={String(saved)} title="Wishlist" aria-label="Toggle wishlist" aria-pressed={saved} onClick={()=>toggleWish(p)}>{saved?'♥':'♡'}</button>
      <button className={'btn ghost compare-btn'+(comparing?' on':'')} title="Compare this product" aria-label={`Compare ${p.name}`} aria-pressed={comparing} onClick={()=>toggleCompare(p)}>⇄ Compare</button>
    </div>
  </article>;
}
