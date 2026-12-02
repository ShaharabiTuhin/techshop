import {Link} from 'react-router-dom'; import {fmt} from '../services/api'; import {useShop} from '../context/ShopContext';
export default function ProductCard({p}){
  const {addCart,toggleWish,toggleCompare,wish}=useShop(); const saved=wish.some(x=>x.slug===p.slug);
  const off=p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
  return <article className="card">
    {off>0&&<span className="badge">-{off}%</span>} {p.stock<10&&<span className="badge stock">Only {p.stock} left</span>}
    <Link to={`/product/${p.slug}`}><img src={p.image} alt={p.name} loading="lazy"/><h3>{p.name}</h3></Link>
    <p className="muted">{p.shortDescription}</p><div className="stars">★ {p.rating} <span>({p.reviews} reviews) • {p.sold} sold</span></div>
    <div className="price">{fmt(p.price)} {p.oldPrice&&<del>{fmt(p.oldPrice)}</del>}</div>
    <div className="row">
      <button className="btn primary grow" onClick={()=>addCart(p)}>Add to Cart</button>
      <button className="btn ghost" title="Wishlist" onClick={()=>toggleWish(p)}>{saved?'♥':'♡'}</button>
      <button className="btn ghost" title="Compare" onClick={()=>toggleCompare(p)}>⇄</button>
    </div>{p.emiAvailable&&<small className="muted">EMI available • {p.warranty}</small>}
  </article>;
}
