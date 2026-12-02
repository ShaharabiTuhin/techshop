import {useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useShop} from '../context/ShopContext';
import {api,fmt} from '../services/api';
import './Checkout.css';

const paymentMethods=[
  {id:'cod',name:'Cash on Delivery',description:'Pay when your order arrives',available:true},
  {id:'bkash',name:'bKash',description:'Mobile financial service',available:false},
  {id:'nagad',name:'Nagad',description:'Mobile financial service',available:false},
  {id:'rocket',name:'Rocket / Other MFS',description:'Mobile financial service',available:false},
  {id:'card',name:'Card / EMI',description:'Visa, Mastercard and EMI',available:false}
];

export default function Checkout(){
  const {cart,cartTotal,user,clearCart,notify}=useShop();
  const location=useLocation();
  const navigate=useNavigate();
  const [form,setForm]=useState({
    address:location.state?.checkout?.address||'',
    phone:location.state?.checkout?.phone||''
  });
  const [error,setError]=useState('');
  const [placing,setPlacing]=useState(false);
  const [orderId,setOrderId]=useState('');
  const delivery=cartTotal>50000?0:120;

  async function placeOrder(event){
    event.preventDefault();
    setError('');
    if(!user){
      navigate('/login',{state:{from:'/checkout',checkout:form}});
      return;
    }

    setPlacing(true);
    try{
      const order=await api('/orders',{
        method:'POST',
        body:JSON.stringify({...form,items:cart,total:cartTotal+delivery,payment:'Cash on Delivery'})
      });
      clearCart();
      setOrderId(order._id||'demo');
      notify('Order placed successfully');
    }catch(requestError){
      setError(requestError.message);
    }finally{
      setPlacing(false);
    }
  }

  if(orderId){
    return <main className="checkout-success">
      <div className="success-mark" aria-hidden="true">✓</div>
      <span className="pill">Order received</span>
      <h1>Thank you for your order</h1>
      <p className="muted">Order #{String(orderId).slice(-8)} is awaiting confirmation. We will call you to confirm delivery.</p>
      <div className="row"><Link className="btn primary" to="/orders">View my orders</Link><Link className="btn ghost" to="/shop">Continue shopping</Link></div>
    </main>;
  }

  if(!cart.length){
    return <main className="cart-empty"><h1>Your cart is empty</h1><Link className="btn primary" to="/shop">Continue shopping</Link></main>;
  }

  return <main className="checkout-page">
    <div className="page-heading">
      <div><span className="pill">Secure checkout</span><h1>Delivery &amp; payment</h1><p className="muted">Choose how you would like to pay for your order.</p></div>
      <Link className="btn ghost" to="/cart">Back to cart</Link>
    </div>
    <form className="checkout-layout" onSubmit={placeOrder}>
      <div className="checkout-details">
        <section className="checkout-panel">
          <h2>Delivery details</h2>
          <label>Full delivery address<input required autoComplete="street-address" value={form.address} onChange={event=>setForm({...form,address:event.target.value})} placeholder="House, road, area, city"/></label>
          <label>Phone number<input required type="tel" autoComplete="tel" value={form.phone} onChange={event=>setForm({...form,phone:event.target.value})} placeholder="01XXXXXXXXX"/></label>
        </section>
        <section className="checkout-panel">
          <div className="checkout-section-heading"><div><h2>Payment method</h2><p className="muted">Choose a currently available option.</p></div></div>
          <div className="payment-methods">
            {paymentMethods.map(method=><label key={method.id} className={`payment-method${method.available?'':' unavailable'}`}>
              <input type="radio" name="payment" defaultChecked={method.id==='cod'} disabled={!method.available}/>
              <span className="payment-radio" aria-hidden="true"/>
              <span className="payment-copy"><b>{method.name}</b><small>{method.description}</small></span>
              <span className={`payment-badge${method.available?' ready':''}`}>{method.available?'Available':'Coming soon'}</span>
            </label>)}
          </div>
          <p className="notice payment-notice"><b>Online payments are coming soon.</b> bKash, card and other MFS options are previews only; no payment details or money will be collected. Cash on Delivery is the only working method.</p>
        </section>
      </div>
      <aside className="checkout-panel checkout-order-summary">
        <h2>Your order</h2>
        <div className="checkout-order-items">{cart.map(item=><div key={item.slug} className="checkout-order-item">
          <img src={item.image} alt=""/><span>{item.name}<small>Qty {item.qty}</small></span><b>{fmt(item.price*item.qty)}</b>
        </div>)}</div>
        <div className="checkout-total-row"><span>Subtotal</span><b>{fmt(cartTotal)}</b></div>
        <div className="checkout-total-row"><span>Delivery</span><b>{delivery?fmt(delivery):'Free'}</b></div>
        <div className="checkout-grand-total"><span>Total due on delivery</span><b>{fmt(cartTotal+delivery)}</b></div>
        {error&&<p className="alert" role="alert">{error}</p>}
        <button className="btn primary big full" type="submit" disabled={placing}>{placing?'Placing order…':user?'Place COD order':'Sign in to place order'}</button>
        <p className="checkout-terms">By placing this order, you agree to be contacted to confirm delivery.</p>
      </aside>
    </form>
  </main>;
}
