import {Link,Navigate} from 'react-router-dom';
import {useShop} from '../context/ShopContext';
import './Profile.css';

export default function Profile(){
  const {user}=useShop();
  if(!user)return <Navigate to="/login" state={{from:'/profile'}} replace/>;
  if(['admin','demo-admin'].includes(user.role)||user.id==='demo-admin'||user._id==='demo-admin')return <Navigate to="/admin" replace/>;

  const demoCustomer=user.demo===true||user.id==='demo-customer'||user._id==='demo-customer';
  const name=typeof user.name==='string'&&user.name.trim()?user.name.trim():'Customer';
  const initial=name.charAt(0).toUpperCase();

  return <main className="customer-profile">
    <header className="customer-profile-heading">
      <div><span className="pill">Customer account</span><h1>My profile</h1><p className="muted">Your account details and shopping shortcuts.</p></div>
      {demoCustomer&&<span className="demo-readonly-badge">Demo account</span>}
    </header>
    {demoCustomer&&<p className="demo-mode-banner">This is a sample customer profile. Demo account details are read-only.</p>}
    <section className="profile-card" aria-label="Customer details">
      <div className="profile-avatar" aria-hidden="true">{initial}</div>
      <div className="profile-details">
        <h2>{name}</h2>
        <dl>
          <div><dt>Email</dt><dd>{user.email||'Not provided'}</dd></div>
          <div><dt>Phone</dt><dd>{user.phone||'Not added'}</dd></div>
          <div><dt>Account type</dt><dd>{demoCustomer?'Demo customer':'Customer'}</dd></div>
        </dl>
      </div>
    </section>
    <section className="profile-shortcuts" aria-label="Shopping account links">
      <Link to="/orders"><b>My orders</b><span>Check order status and delivery details</span></Link>
      <Link to="/wishlist"><b>Wishlist</b><span>Return to products you saved</span></Link>
      <Link to="/shop"><b>Continue shopping</b><span>Browse the TechShop catalog</span></Link>
    </section>
  </main>;
}
