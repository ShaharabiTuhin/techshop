import ProductCard from '../components/ProductCard';
import {useShop} from '../context/ShopContext';
import {Link} from 'react-router-dom';
import {EmptyState} from '../components/Skeleton';
import {fmt} from '../services/api';
export default function Compare(){
  const {compare,toggleCompare,clearCompare,toggleWish,addCart}=useShop();
  const rows=[['Price',p=>fmt(p.price)],['Brand',p=>p.brand||'—'],['Category',p=>p.category||'—'],['Rating',p=>`★ ${p.rating} (${p.reviews} reviews)`],['Sold',p=>p.sold],['Stock',p=>p.stock],['Warranty',p=>p.warranty||'—'],['Details',p=>p.shortDescription||p.specs||'—']];
  return <main><h1>⇄ Compare Products ({compare.length})</h1>
    <p className="muted">Add products with the ⇄ Compare button on any product card, then compare them side by side here.</p>
    {compare.length?<>
      <div className="row"><Link className="btn ghost" to="/shop">+ Add / change items</Link><button className="btn ghost" onClick={clearCompare}>Clear compare</button></div>
      <div className="grid">{compare.map(p=><div key={p.slug}><ProductCard p={p}/><div className="row"><button className="btn ghost" onClick={()=>toggleCompare(p)}>Remove</button><button className="btn ghost" onClick={()=>toggleWish(p)}>♡ Wishlist</button><button className="btn ghost" onClick={()=>addCart(p)}>Add to Cart</button></div></div>)}</div>
      <div className="table-wrap"><table className="spec comparetab"><thead><tr><th>Feature</th>{compare.map(p=><th key={p.slug}>{p.name}</th>)}</tr></thead>
      <tbody>{rows.map(([label,get])=><tr key={label}><td><b>{label}</b></td>{compare.map(p=><td key={p.slug}>{get(p)}</td>)}</tr>)}</tbody></table></div>
    </>:<EmptyState title="No product in compare yet" text="Tap ⇄ Compare on any product card to add it here."><Link className="btn primary" to="/shop">Browse products</Link></EmptyState>}
  </main>;
}
