import {Link} from 'react-router-dom'; import {fmt} from '../services/api'; import {useShop} from '../context/ShopContext';
export default function ProductCard({p}){
  const {addCart,toggleWish,toggleCompare,wish,compare}=useShop(); const saved=wish.some(x=>x.slug===p.slug); const compared=compare.some(x=>x.slug===p.slug);
  const off=p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
  return <article className="card product-card">
    <div className="product-card-media">
      <Link className="product-card-image-link" to={`/product/${p.slug}`} aria-label={`View ${p.name}`}>
        <img src={p.image} alt={p.name} loading="lazy" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/TechShop_icon.png'}}/>
      </Link>
      {(off>0||(p.stock>0&&p.stock<10))&&<div className="product-card-badges">
        {off>0&&<span className="badge">-{off}%</span>}
        {p.stock>0&&p.stock<10&&<span className="badge stock">Only {p.stock} left</span>}
      </div>}
      <div className="product-card-icon-actions">
        <button className="btn ghost" type="button" aria-label={saved?'Remove from wishlist':'Add to wishlist'} aria-pressed={saved} title="Wishlist" onClick={()=>toggleWish(p)}>{saved?'♥':'♡'}</button>
        <button className="btn ghost" type="button" aria-label={compared?'Remove from compare':'Add to compare'} aria-pressed={compared} title="Compare" onClick={()=>toggleCompare(p)}>⇄</button>
      </div>
    </div>
    <div className="product-card-body">
      <Link className="product-card-info" to={`/product/${p.slug}`}>
        <span className="product-card-category">{p.category}</span>
        <h3>{p.name}</h3>
        <p className="product-card-summary">{p.shortDescription}</p>
      </Link>
      <div className="product-card-rating" aria-label={`${p.rating||0} out of 5 stars`}>
        <span>★ {p.rating||'New'}</span><small>{p.reviews||0} reviews</small>
      </div>
      <div className="price">{fmt(p.price)} {p.oldPrice&&<del>{fmt(p.oldPrice)}</del>}</div>
      <div className="product-card-footer">
        <button className="btn primary" type="button" onClick={()=>addCart(p)}>Add to Cart</button>
        <Link className="product-card-details" to={`/product/${p.slug}`}>View details <span aria-hidden="true">→</span></Link>
      </div>
    </div>
  </article>;
}
