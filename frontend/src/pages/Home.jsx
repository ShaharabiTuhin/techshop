import {useEffect,useState} from 'react'; import {Link} from 'react-router-dom'; import {api} from '../services/api'; import ProductCard from '../components/ProductCard';
const tiles=[['💻','Laptop','laptop'],['🖥️','Monitor','monitor'],['📷','CCTV','cctv'],['📡','Router','router'],['🖨️','Printer','printer'],['🎧','Gadget','gadget'],['🧑‍💼','Office','office'],['🎮','Graphics Card','graphics-card']];
export default function Home(){
  const [featured,setFeatured]=useState([]); const [all,setAll]=useState([]); const [err,setErr]=useState('');
  useEffect(()=>{ api('/products?featured=true').then(d=>setFeatured(d.products)).catch(e=>setErr(e.message)); api('/products').then(d=>setAll(d.products)).catch(()=>{}); },[]);
  return <main>
    <section className="hero"><div><span className="pill">Bangladesh's Trusted Tech Shop</span><h1>Right Tech. Right Price.<br/>Delivered to your door.</h1><p>Laptops, custom PCs, CCTV, networking and factory/office IT — with official warranty, EMI and cash on delivery.</p><div className="row"><Link className="btn primary big" to="/shop">Shop Now</Link><Link className="btn dark big" to="/pc-builder">Build Your PC</Link></div><div className="trust"><span>✓ Genuine Products</span><span>✓ Official Warranty</span><span>✓ 64 District Delivery</span></div></div><div className="hero-card"><h3>🔥 Today's Offer</h3><p>Gaming laptops, WiFi 6 routers and CCTV packages — up to 15% off this week.</p><Link to="/shop?sort=popular">See popular products →</Link></div></section>
    {err&&<p className="alert">Backend offline ({err}). Run backend first: <code>cd backend && npm run dev</code></p>}
    <section><h2>Shop by Category</h2><div className="tiles">{tiles.map(([i,l,s])=><Link key={s} className="tile" to={`/shop?category=${s}`}><span>{i}</span>{l}</Link>)}</div></section>
    <section><div className="sec-head"><h2>Featured Products</h2><Link to="/shop">View all →</Link></div><div className="grid">{featured.slice(0,8).map(p=><ProductCard key={p.slug} p={p}/>)}</div></section>
    <section className="banner"><div><h2>Need IT for your office or garments factory?</h2><p>CCTV, biometric attendance, networking, PABX and printer setup — one team, complete solution.</p></div><Link className="btn primary" to="/shop?category=office">Explore Office IT</Link></section>
    <section><div className="sec-head"><h2>Best Selling</h2></div><div className="grid">{[...all].sort((a,b)=>b.sold-a.sold).slice(0,4).map(p=><ProductCard key={p.slug} p={p}/>)}</div></section>
  </main>;
}
