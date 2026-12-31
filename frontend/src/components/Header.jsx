import {Link,useNavigate,useLocation} from 'react-router-dom';
import {useEffect,useRef,useState} from 'react';
import {useShop} from '../context/ShopContext';
import Logo from './Logo';

const cats=[['laptop','Laptop'],['processor','Processor'],['graphics-card','Graphics Card'],['monitor','Monitor'],['router','Router'],['cctv','CCTV'],['printer','Printer'],['gadget','Gadget'],['office','Office']];

export default function Header(){
  const {cartCount,wish,compare,user,setUser}=useShop();
  const [q,setQ]=useState('');
  const nav=useNavigate(); const loc=useLocation(); const activeCat=loc.pathname==='/shop'?new URLSearchParams(loc.search).get('category'):null; const deb=useRef(null); const typed=useRef(false);
  // Debounced live search: one navigation after typing pauses, not per keystroke.
  useEffect(()=>{ if(!typed.current) return; clearTimeout(deb.current);
    deb.current=setTimeout(()=>{ if(q.trim().length>=2) nav(`/shop?q=${encodeURIComponent(q.trim())}`); },400);
    return ()=>clearTimeout(deb.current); },[q]);

  return <>
    <div className="tm-utility">
      <span className="tm-utility-left">Welcome to <b>TechShop BD</b> — genuine tech, official warranty</span>
      <span className="tm-utility-right">
        <span>Hotline: 16793</span>
        <Link to="/orders">Track your order</Link>
        <Link to="/shop?sort=popular">All offers</Link>
      </span>
    </div>
    <header className="header tm-header">
      <Link className="logo" to="/" aria-label="TechShop BD home"><Logo variant="dark"/></Link>
      <form className="search tm-search" role="search"
        onSubmit={e=>{e.preventDefault(); nav(`/shop?q=${encodeURIComponent(q)}`)}}>
        <svg className="tm-search-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.4"/><path d="m20 20-3.8-3.8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/></svg>
        <input value={q} onChange={e=>{typed.current=true; setQ(e.target.value)}}
          placeholder="Search laptop, CCTV, router, printer..." aria-label="Search products"/>
        {q&&<button type="button" className="search-clear" aria-label="Clear search" onClick={()=>setQ('')}>×</button>}
        <button className="btn primary">Search</button>
      </form>
      <nav className="hnav tm-hnav" aria-label="Account and tools">
        <Link to="/pc-builder">PC Builder</Link>
        <Link className="ai-nav" to="/pc-builder#ai-pc-build">🤖 AI PC Build</Link>
        {user?.role==='admin'?<>
          <Link className="btn primary" to="/admin">{user.demo?'👀 Demo Admin Panel':'Admin Panel'}</Link>
          <button className="linkbtn" onClick={()=>{setUser(null); localStorage.removeItem('ts_token')}}>Logout ({user.name?.split(' ')[0]})</button>
        </>:<>
          <Link to="/wishlist">♡ Wish ({wish.length})</Link>
          <Link to="/compare" title="Compare products">⇄ Compare ({compare?.length||0})</Link>
          <Link to="/cart">Cart (<span key={cartCount} className="count-pop">{cartCount}</span>)</Link>
          {user?<>
            <Link to="/profile">Profile</Link>
            <Link to="/orders">My Orders</Link>
            <Link to="/feedback">Feedback</Link>
            <button className="linkbtn" onClick={()=>{setUser(null); localStorage.removeItem('ts_token')}}>Logout ({user.name?.split(' ')[0]})</button>
          </>:<>
            <Link to="/feedback">Feedback</Link>
            <Link className="btn" to="/admin/login">Admin Login</Link>
            <Link className="btn primary" to="/login">Sign In</Link>
          </>}
        </>}
      </nav>
    </header>
    <nav className="cats tm-cats" aria-label="Product categories">
      {cats.map(([s,l])=><Link key={s} className={activeCat===s?'active':''} to={`/shop?category=${s}`}>{l}</Link>)}
      <Link className={loc.pathname==='/shop'&&!activeCat?'active':''} to="/shop">All Products</Link>
    </nav>
  </>;
}
