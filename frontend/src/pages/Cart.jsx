import {Link,useNavigate} from 'react-router-dom';
import {useShop} from '../context/ShopContext';
import {fmt} from '../services/api';

export default function Cart(){
  const {cart,setQty,removeCart,cartTotal}=useShop();
  const navigate=useNavigate();
  const delivery=cartTotal>50000?0:120;

  if(!cart.length){
    return <main className="cart-empty">
      <span className="pill">Your basket</span>
      <h1>Your cart is empty</h1>
      <p className="muted">Find the right tech for you and it will be waiting here.</p>
      <Link className="btn primary" to="/shop">Continue shopping</Link>
    </main>;
  }

  return <main className="cart-page">
    <div className="page-heading">
      <div><span className="pill">Your basket</span><h1>Shopping Cart</h1><p className="muted">Review your items before checkout.</p></div>
      <Link className="btn ghost" to="/shop">Continue shopping</Link>
    </div>
    <div className="layout">
      <section className="grow cart-items" aria-label="Cart items">
        {cart.map(item=><article key={item.slug} className="cartrow">
          <img src={item.image} alt={item.name}/>
          <div className="grow"><Link to={`/product/${item.slug}`}><b>{item.name}</b></Link><p className="muted">{fmt(item.price)} each</p></div>
          <label className="cart-quantity">Qty<input className="qty" type="number" min="1" value={item.qty} onChange={event=>setQty(item.slug,Number(event.target.value))}/></label>
          <b className="cart-line-total">{fmt(item.price*item.qty)}</b>
          <button className="linkbtn" type="button" onClick={()=>removeCart(item.slug)}>Remove</button>
        </article>)}
      </section>
      <aside className="side checkout cart-summary">
        <h2>Order summary</h2>
        <div><span>Subtotal</span><b>{fmt(cartTotal)}</b></div>
        <div><span>Delivery</span><b>{delivery?fmt(delivery):'Free'}</b></div>
        <div className="cart-grand-total"><span>Total</span><b>{fmt(cartTotal+delivery)}</b></div>
        <button className="btn primary big full" type="button" onClick={()=>navigate('/checkout')}>Continue to payment</button>
        <p className="muted">Cash on delivery is available. Online payment options are coming soon.</p>
      </aside>
    </div>
  </main>;
}
