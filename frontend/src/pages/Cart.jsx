import {Link,useNavigate} from 'react-router-dom'; import {useState} from 'react'; import {useShop} from '../context/ShopContext'; import {api,fmt,imgUrl} from '../services/api'; import {EmptyState} from '../components/Skeleton';
export default function Cart(){
  const {cart,setQty,removeCart,cartTotal,user,clearCart}=useShop(); const nav=useNavigate(); const [form,setForm]=useState({address:'',phone:'',payment:'Cash on Delivery'}); const delivery=cartTotal>50000?0:120; const [msg,setMsg]=useState(''); const [busy,setBusy]=useState(false); const [shake,setShake]=useState(0); const [done,setDone]=useState(false);
  async function checkout(){ if(!user){nav('/login'); return;} if(!form.address||!form.phone){setMsg('Address and phone required'); setShake(s=>s+1); return;}
    setBusy(true); try{ const o=await api('/orders',{method:'POST',body:JSON.stringify({items:cart,total:cartTotal+delivery,...form})}); clearCart(); setDone(true); setMsg(`Order placed! Order ID: ${o._id||'demo'} — we will call to confirm.`);}catch(e){setMsg(e.message); setShake(s=>s+1);} finally{setBusy(false)} }
  if(!cart.length) return <main><h1>{done?'Order placed ✓':'Your cart is empty'}</h1>{msg&&<p className="alert ok success-pop">{msg}</p>}<EmptyState title={done?'Thank you for ordering':'Nothing here yet'} text={done?'We will call you to confirm delivery.':'Add a laptop, router, CCTV or any gadget to get started.'}><Link className="btn primary" to="/shop">Continue Shopping</Link></EmptyState></main>;
  return <main><h1>Shopping Cart</h1>
  <div className="cart-layout">
    <section className="cart-items">
      {cart.map(x=><div key={x.slug} className="cartrow">
        <img src={imgUrl(x.image,200)} alt={x.name} width="200" height="150" loading="lazy" decoding="async"/>
        <div className="cart-info"><b>{x.name}</b><p>{fmt(x.price)} each</p></div>
        <div className="qty-stepper" aria-label={`Quantity for ${x.name}`}>
          <button type="button" aria-label="Decrease quantity" onClick={()=>setQty(x.slug,Math.max(1,x.qty-1))}>−</button>
          <input className="qty" type="number" value={x.qty} min="1" aria-label="Quantity" onChange={e=>setQty(x.slug,Math.max(1,+e.target.value||1))}/>
          <button type="button" aria-label="Increase quantity" onClick={()=>setQty(x.slug,x.qty+1)}>+</button>
        </div>
        <b className="cart-line-total">{fmt(x.price*x.qty)}</b>
        <button className="linkbtn cart-remove" onClick={()=>removeCart(x.slug)}>Remove</button>
      </div>)}
      <p className="notice">কিছু product catalog preview থেকে আসতে পারে — order confirm করার আগে আমরা stock ও দাম যাচাই করে জানাব।</p>
      <Link className="btn" to="/shop">← Continue Shopping</Link>
    </section>
    <aside key={shake} className={"side checkout cart-summary"+(shake?" shake":"")}>
      <h3>Checkout</h3>
      <p className="cart-sum-row"><span>Subtotal</span><b>{fmt(cartTotal)}</b></p>
      <p className="cart-sum-row"><span>Delivery</span><b>{delivery?fmt(delivery):'Free'}</b></p>
      <h3 className="cart-sum-row total"><span>Total</span><b>{fmt(cartTotal+delivery)}</b></h3>
      <input placeholder="Full address (house, road, area, city)" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/>
      <input placeholder="Phone number" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
      <select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option>Cash on Delivery</option><option>bKash</option><option>Card / EMI</option></select>
      {msg&&<p className="alert">{msg}</p>}
      <button className="btn primary big full" onClick={checkout} disabled={busy} aria-busy={busy}>{busy?<><span className="spinner" aria-hidden="true"/>Placing order…</>:user?'Place Order':'Login to Place Order'}</button>
    </aside>
  </div></main>;
}
