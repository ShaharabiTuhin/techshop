import {useEffect,useState} from 'react'; import {useParams,Link} from 'react-router-dom'; import {api,fmt} from '../services/api'; import {useShop} from '../context/ShopContext';
export default function ProductDetails(){
  const {slug}=useParams(); const [p,setP]=useState(null); const [reviews,setReviews]=useState([]); const {addCart,toggleWish,user}=useShop(); const [qty,setQty]=useState(1);
  const [review,setReview]=useState({rating:5,comment:''}); const [reviewMsg,setReviewMsg]=useState('');
  useEffect(()=>{
    let active=true;
    api(`/products/${slug}`).then(data=>{if(active)setP(data)}).catch(()=>{if(active)setP(null)});
    api(`/products/${slug}/reviews`).then(data=>{if(active)setReviews(data)}).catch(()=>{if(active)setReviews([])});
    return ()=>{active=false};
  },[slug]); if(!p) return <main><p>Loading / product not found…</p></main>;
  const emi=Math.round(p.price/12);
  const highlights=(p.shortDescription||'').split(/\s*[•|]\s*/).filter(Boolean);
  const specs=Object.entries(p.specs||{}).filter(([key])=>key.toLowerCase()!=='warranty');
  async function submitReview(e){
    e.preventDefault();
    try{
      const created=await api('/reviews',{method:'POST',body:JSON.stringify({...review,productSlug:slug,productName:p.name})});
      setReviews(items=>[created,...items]);
      setReviewMsg('Your review was published.');
      setReview({rating:5,comment:''});
    }catch(error){setReviewMsg(error.message)}
  }
  return <main className="details"><img src={p.image} alt={p.name} onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/TechShop_icon.png'}}/><div><span className="pill">{p.brand} • {p.category}</span><h1>{p.name}</h1><p className="stars">★ {p.rating} ({p.reviews} reviews) • {p.sold} sold • Stock: {p.stock}</p><div className="price bigprice">{fmt(p.price)} {p.oldPrice&&<del>{fmt(p.oldPrice)}</del>}</div><p className="muted">EMI from {fmt(emi)}/month × 12 • {p.warranty} • Cash on Delivery available</p>
  <section className="product-highlights"><h2>Product highlights</h2><ul>{highlights.map((item,index)=><li key={`${item}-${index}`}>{item}</li>)}</ul></section>
  <h2>Full specifications</h2><table className="spec"><tbody>{specs.map(([key,value])=><tr key={key}><td>{key}</td><td>{value}</td></tr>)}<tr><td>Warranty</td><td>{p.warranty}</td></tr></tbody></table>
  <div className="row"><input className="qty" type="number" min="1" value={qty} onChange={e=>setQty(+e.target.value)}/><button className="btn primary big" onClick={()=>{for(let i=0;i<qty;i++)addCart(p)}}>Add to Cart</button><button className="btn ghost big" onClick={()=>toggleWish(p)}>♡ Wishlist</button></div>
  <div className="notice">✓ Genuine product with official warranty &nbsp; ✓ Delivery in 24–72 hours &nbsp; ✓ 7-day easy replacement</div>
  <section className="product-reviews"><h2>Customer Reviews ({reviews.length})</h2>{reviews.length?reviews.map(item=><article className="review" key={item._id}><b>{'★'.repeat(item.rating)}{'☆'.repeat(5-item.rating)}</b> — <b>{item.userName||item.name||'Customer'}</b><p>{item.comment}</p></article>):<p className="muted">No reviews yet — be the first to review this product.</p>}
  {user?<form className="review-form" onSubmit={submitReview}><h3>Write a review</h3><select value={review.rating} onChange={e=>setReview({...review,rating:+e.target.value})}><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Very good</option><option value="3">★★★ Good</option><option value="2">★★ Fair</option><option value="1">★ Poor</option></select><textarea required placeholder="Share your experience" value={review.comment} onChange={e=>setReview({...review,comment:e.target.value})}/><button className="btn primary">Submit review</button>{reviewMsg&&<p className="muted">{reviewMsg}</p>}</form>:<p><Link className="btn" to="/login">Login to write a review</Link></p>}</section>
  </div></main>;
}
