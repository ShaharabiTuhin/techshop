import ProductCard from '../components/ProductCard';
import {useShop} from '../context/ShopContext';
import {Link} from 'react-router-dom';
import {EmptyState} from '../components/Skeleton';
export default function Wishlist(){
  const {wish,compare,toggleWish,toggleCompare,clearWish,clearCompare,addCart}=useShop();
  return <main><h1>♡ Wishlist ({wish.length})</h1>
    {wish.length?<>
      <div className="row"><Link className="btn ghost" to="/shop">+ Add / change items</Link>
      <button className="btn ghost" onClick={clearWish}>Clear wishlist</button></div>
      <div className="grid">{wish.map(p=><div key={p.slug}><ProductCard p={p}/>
        <div className="row">
          <button className="btn ghost" onClick={()=>toggleWish(p)}>Remove</button>
          <button className="btn ghost" onClick={()=>toggleCompare(p)}>⇄ Compare</button>
          <button className="btn ghost" onClick={()=>addCart(p)}>Add to Cart</button>
        </div></div>)}</div>
    </>:<EmptyState title="No wishlist item yet" text="Tap the heart on any product to save it here for later."><Link className="btn primary" to="/shop">Browse products</Link></EmptyState>}
    <h2>⇄ Compare ({compare.length})</h2>
    {compare.length?<>
      <div className="row"><Link className="btn primary" to="/compare">View compare table</Link>
      <Link className="btn ghost" to="/shop">+ Add / change items</Link>
      <button className="btn ghost" onClick={clearCompare}>Clear compare</button></div>
      <div className="grid">{compare.map(p=><div key={p.slug}><ProductCard p={p}/>
        <button className="btn ghost" onClick={()=>toggleCompare(p)}>Remove from compare</button></div>)}</div>
    </>:<p className="muted">No compare item yet — tap ⇄ Compare on any product.</p>}
  </main>;
}
