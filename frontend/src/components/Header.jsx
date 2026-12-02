import {Link,NavLink,useNavigate} from 'react-router-dom'; import {useState} from 'react'; import {useShop} from '../context/ShopContext';
import BrandLogo from './BrandLogo';
const cats=[['laptop','Laptop'],['processor','Processor'],['graphics-card','Graphics Card'],['monitor','Monitor'],['router','Router'],['cctv','CCTV'],['printer','Printer'],['gadget','Gadget'],['office','Office']];
export default function Header(){
  const {cartCount,wish,user,setUser}=useShop(); const [q,setQ]=useState(''); const [mobileOpen,setMobileOpen]=useState(false); const nav=useNavigate();
  return <><div className="topbar">Hotline: 16793 • EMI Available • Cash on Delivery all over Bangladesh</div>
  <header className="header"><Link className="logo" to="/" aria-label="TechShop BD home"><BrandLogo className="header-brand-logo"/></Link>
    <button className="mobile-menu-toggle" type="button" aria-label={mobileOpen?'Close navigation':'Open navigation'} aria-expanded={mobileOpen} aria-controls="primary-navigation" onClick={()=>setMobileOpen(!mobileOpen)}><span/><span/><span/></button>
    <form className="search" onSubmit={e=>{e.preventDefault();setMobileOpen(false);nav(`/shop?q=${encodeURIComponent(q)}`)}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search laptop, CCTV, router, printer..."/><button className="btn primary">Search</button></form>
    <nav id="primary-navigation" className={`hnav${mobileOpen?' open':''}`} onClick={()=>setMobileOpen(false)}><Link to="/pc-builder">PC Builder</Link><Link to="/wishlist">♡ Wish ({wish.length})</Link><Link to="/cart">Cart ({cartCount})</Link>
    {user?<>{!['admin','demo-admin'].includes(user.role)&&<Link to="/profile">My Profile</Link>}<Link to="/orders">My Orders</Link><Link to="/feedback">Feedback</Link>{['admin','demo-admin'].includes(user.role)&&<Link to="/admin">{user.role==='demo-admin'?'Admin preview':'Admin'}</Link>}<button className="linkbtn" onClick={()=>{setUser(null); localStorage.removeItem('ts_token')}}>Logout ({user.name?.split(' ')[0]})</button></>:<><Link to="/feedback">Feedback</Link><Link className="btn primary" to="/login">Login / Sign up</Link></>}</nav>
  </header><nav className="cats">{cats.map(([s,l])=><NavLink key={s} to={`/shop?category=${s}`}>{l}</NavLink>)}<NavLink to="/shop">All Products</NavLink></nav></>;
}
