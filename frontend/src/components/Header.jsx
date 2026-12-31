import {Link,NavLink,useNavigate} from 'react-router-dom'; import {useEffect,useRef,useState} from 'react'; import {useShop} from '../context/ShopContext'; import Logo from './Logo';
const cats=[['laptop','Laptop'],['processor','Processor'],['graphics-card','Graphics Card'],['monitor','Monitor'],['router','Router'],['cctv','CCTV'],['printer','Printer'],['gadget','Gadget'],['office','Office']];
export default function Header(){
  const {cartCount,wish,user,setUser}=useShop(); const [q,setQ]=useState(''); const nav=useNavigate(); const deb=useRef(null); const typed=useRef(false);
  // Debounced live search: one navigation after typing pauses, not per keystroke.
  useEffect(()=>{ if(!typed.current) return; clearTimeout(deb.current);
    deb.current=setTimeout(()=>{ if(q.trim().length>=2) nav(`/shop?q=${encodeURIComponent(q.trim())}`); },400);
    return ()=>clearTimeout(deb.current); },[q]);
  return <><div className="topbar">Hotline: 16793 • EMI Available • Cash on Delivery all over Bangladesh</div>
  <header className="header"><Link className="logo" to="/" aria-label="TechShop BD home"><Logo/></Link>
    <form className="search" onSubmit={e=>{e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`)}}><input value={q} onChange={e=>{typed.current=true; setQ(e.target.value)}} placeholder="Search laptop, CCTV, router, printer..." aria-label="Search products"/>{q&&<button type="button" className="search-clear" aria-label="Clear search" onClick={()=>setQ('')}>×</button>}<button className="btn primary">Search</button></form>
    <nav className="hnav"><Link to="/pc-builder">PC Builder</Link><Link className="ai-nav" to="/pc-builder#ai-pc-build">🤖 AI PC Build</Link><Link to="/wishlist">♡ Wish ({wish.length})</Link><Link to="/cart">Cart (<span key={cartCount} className="count-pop">{cartCount}</span>)</Link>
    {user?<><Link to="/profile">Profile</Link><Link to="/orders">My Orders</Link><Link to="/feedback">Feedback</Link>{user.role==='admin'&&<Link to="/admin">Admin</Link>}<button className="linkbtn" onClick={()=>{setUser(null); localStorage.removeItem('ts_token')}}>Logout ({user.name?.split(' ')[0]})</button></>:<><Link to="/feedback">Feedback</Link><Link className="btn" to="/admin/login">Admin Login</Link><Link className="btn primary" to="/login">Customer Login</Link></>}</nav>
  </header><nav className="cats">{cats.map(([s,l])=><NavLink key={s} to={`/shop?category=${s}`}>{l}</NavLink>)}<NavLink to="/shop">All Products</NavLink></nav></>;
}
