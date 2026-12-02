import {useEffect,useState} from 'react';
import {api,fmt} from '../services/api';
import {useShop} from '../context/ShopContext';
import BrandLogo from '../components/BrandLogo';
import LoadingAnimation from '../components/LoadingAnimation';
import {demoFeedback,demoOrders,demoReviews,demoStats} from '../data/demoPreview';

const categories=['laptop','processor','graphics-card','monitor','router','cctv','printer','gadget','office','motherboard','ram','storage'];

export default function Admin(){
  const {user}=useShop();
  const demoAdmin=user?.role==='demo-admin'||user?.id==='demo-admin'||user?._id==='demo-admin';
  const [tab,setTab]=useState('overview');
  const [stats,setStats]=useState(null);
  const [orders,setOrders]=useState([]);
  const [products,setProducts]=useState([]);
  const [reviews,setReviews]=useState([]);
  const [feedback,setFeedback]=useState([]);
  const [dashboardLoading,setDashboardLoading]=useState(!demoAdmin);
  const [productsLoading,setProductsLoading]=useState(true);
  const [msg,setMsg]=useState('');
  const [f,setF]=useState({name:'',category:'laptop',brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''});

  function load(){
    setProductsLoading(true);
    const productRequest=api('/products').then(d=>setProducts(d.products)).catch(error=>{setProducts([]);setMsg(error.message)}).finally(()=>setProductsLoading(false));
    if(demoAdmin){
      setStats(demoStats);
      setOrders(demoOrders);
      setReviews(demoReviews);
      setFeedback(demoFeedback);
      setDashboardLoading(false);
      return;
    }
    setDashboardLoading(true);
    Promise.all([
      api('/admin/stats').then(setStats).catch(e=>setMsg(e.message)),
      api('/orders').then(setOrders).catch(error=>{setOrders([]);setMsg(error.message)}),
      productRequest,
      api('/reviews').then(setReviews).catch(error=>{setReviews([]);setMsg(error.message)}),
      api('/feedback').then(setFeedback).catch(error=>{setFeedback([]);setMsg(error.message)})
    ]).finally(()=>setDashboardLoading(false));
  }
  useEffect(()=>{load()},[demoAdmin]);

  async function add(e){
    e.preventDefault();
    try{
      await api('/products',{method:'POST',body:JSON.stringify({...f,price:+f.price,oldPrice:+f.oldPrice||null,stock:+f.stock,featured:true,rating:4.5,reviews:0,sold:0})});
      setMsg('Product added successfully');
      setF({name:'',category:'laptop',brand:'',price:'',oldPrice:'',stock:'',image:'',shortDescription:''});
      load();
    }catch(error){setMsg(error.message)}
  }

  async function updateStock(product,value){
    await api(`/products/${product._id||product.id}`,{method:'PATCH',body:JSON.stringify({stock:Number(value)})});
    load();
  }
  async function remove(id){
    if(!window.confirm('Remove this product?'))return;
    await api(`/products/${id}`,{method:'DELETE'});
    load();
  }
  async function setOrderStatus(order,status){
    await api(`/orders/${order._id}/status`,{method:'PATCH',body:JSON.stringify({status})});
    load();
  }
  async function setFeedbackStatus(item,status){
    await api(`/feedback/${item._id}/status`,{method:'PATCH',body:JSON.stringify({status})});
    load();
  }

  if(!['admin','demo-admin'].includes(user?.role)&&!demoAdmin){
    return <main className="admin-denied"><div><span>TS</span><h1>Admin access required</h1><p>Sign in with an admin account to open this dashboard.</p><a className="btn primary" href="/admin/login">Go to admin login</a></div></main>;
  }

  const dashboardStats=demoAdmin?demoStats:stats;
  const dashboardOrders=demoAdmin?demoOrders:orders;
  const dashboardReviews=demoAdmin?demoReviews:reviews;
  const dashboardFeedback=demoAdmin?demoFeedback:feedback;
  const revenue=dashboardStats?.revenue||0;
  const nav=[['overview','Overview'],['products','Products'],['orders','Orders'],['customers','Customers'],['reviews','Reviews'],['feedback','Feedback']];

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand"><BrandLogo variant="icon" alt="" className="admin-brand-icon"/><div><b>TechShop</b><span>Admin workspace</span></div></div>
        <nav>
          {nav.map(([id,label])=><button key={id} className={tab===id?'active':''} onClick={()=>setTab(id)}><span>{id==='overview'?'▦':id==='products'?'▣':id==='orders'?'◫':id==='customers'?'♙':id==='reviews'?'★':'◌'}</span>{label}</button>)}
        </nav>
        <div className="admin-profile"><div className="avatar">A</div><div><b>{user.name}</b><span>{demoAdmin?'Demo admin':'Administrator'}</span></div></div>
      </aside>
      <section className="admin-content">
        <header className="admin-header">
          <div><span>Business overview</span><h1>{tab[0].toUpperCase()+tab.slice(1)}</h1></div>
          {demoAdmin?<span className="demo-readonly-badge">Read-only demo</span>:<button className="btn primary" onClick={()=>setTab('products')}>+ Add product</button>}
        </header>
        {demoAdmin&&<p className="demo-mode-banner">Sample dashboard data. This preview cannot view or change live orders, customers, or inventory.</p>}
        {msg&&<p className="admin-message" onClick={()=>setMsg('')}>{msg}</p>}
        {dashboardLoading&&<LoadingAnimation label="Loading admin dashboard..."/>}

        {!dashboardLoading&&tab==='overview'&&<>
          <div className="metric-grid">
            <article><span className="metric-icon blue">৳</span><div><p>Net sales</p><h2>{fmt(revenue)}</h2><small>{demoAdmin?'Sample dashboard data':'All recorded orders'}</small></div></article>
            <article><span className="metric-icon violet">#</span><div><p>Total orders</p><h2>{dashboardStats?.orders||0}</h2><small>{dashboardOrders.filter(o=>o.status==='Pending').length} pending</small></div></article>
            <article><span className="metric-icon green">▣</span><div><p>Stock units</p><h2>{dashboardStats?.stockUnits||0}</h2><small>{dashboardStats?.lowStockProducts?.length??dashboardStats?.lowStock??0} low-stock items</small></div></article>
            <article><span className="metric-icon orange">★</span><div><p>Customer reviews</p><h2>{dashboardStats?.reviews||0}</h2><small>{dashboardStats?.feedback||0} open feedback</small></div></article>
            <article><span className="metric-icon blue">৳</span><div><p>Inventory value</p><h2>{fmt(dashboardStats?.inventoryValue||0)}</h2><small>{demoAdmin?'Sample inventory data':'Current stock × price'}</small></div></article>
            <article><span className="metric-icon violet">♙</span><div><p>Customers</p><h2>{dashboardStats?.customers||0}</h2><small>{demoAdmin?'Sample customer data':'With recorded orders'}</small></div></article>
          </div>
          <div className="admin-grid">
            <section className="glass-panel sales-panel">
              <div className="panel-head"><div><span>Sales performance</span><h3>Revenue overview</h3></div><b>{fmt(revenue)}</b></div>
              <div className="bar-chart">{[42,58,47,68,61,78,72,88,82,94,89,100].map((v,i)=><div key={i}><span style={{height:`${v}%`}}></span><small>{i+1}</small></div>)}</div>
            </section>
            <section className="glass-panel category-panel">
              <div className="panel-head"><div><span>Inventory</span><h3>Category stock</h3></div></div>
              {(dashboardStats?.categories||[]).slice(0,7).map(c=><div className="category-line" key={c.category}><div><b>{c.category}</b><span>{c.stock} units</span></div><div className="progress"><i style={{width:`${Math.min(100,c.stock)}%`}}></i></div></div>)}
            </section>
          </div>
          <div className="admin-grid">
            <section className="glass-panel">
              <div className="panel-head"><div><span>Sales</span><h3>Top selling products</h3></div></div>
              {(dashboardStats?.topProducts||[]).map(product=><div className="category-line" key={product.name}><div><b>{product.name}</b><span>{product.sold} sold • {fmt(product.revenue)}</span></div></div>)}
              {!dashboardStats?.topProducts?.length&&<p className="empty-state">No product sales recorded yet.</p>}
            </section>
            <section className="glass-panel">
              <div className="panel-head"><div><span>Transactions</span><h3>Orders by status</h3></div></div>
              {Object.entries(dashboardStats?.ordersByStatus||{}).map(([status,count])=><div className="category-line" key={status}><div><b>{status}</b><span>{count} orders</span></div></div>)}
              {!Object.keys(dashboardStats?.ordersByStatus||{}).length&&<p className="empty-state">No orders recorded yet.</p>}
            </section>
          </div>
          <section className="glass-panel"><div className="panel-head"><div><span>Recent activity</span><h3>Latest orders</h3></div></div><OrderTable orders={dashboardOrders.slice(0,5)} onStatus={setOrderStatus} readOnly={demoAdmin}/></section>
        </>}

        {!dashboardLoading&&tab==='products'&&(productsLoading?<LoadingAnimation label="Loading product catalog..."/>:<>
          <div className="admin-grid product-admin">
            {demoAdmin?<section className="glass-panel add-product"><div className="panel-head"><div><span>Catalog preview</span><h3>Editing disabled</h3></div></div><p className="muted">This preview shows the public product catalog. Sign in with an authorized admin account to add or edit products.</p></section>:<form className="glass-panel add-product" onSubmit={add}>
              <div className="panel-head"><div><span>Catalog</span><h3>Add new product</h3></div></div>
              <div className="form-grid">
                <label className="wide">Product name<input required placeholder="e.g. Dell Latitude 5440" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label>
                <label>Category<select value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select></label>
                <label>Brand<input required placeholder="Brand" value={f.brand} onChange={e=>setF({...f,brand:e.target.value})}/></label>
                <label>Price (BDT)<input required type="number" placeholder="0" value={f.price} onChange={e=>setF({...f,price:e.target.value})}/></label>
                <label>Old price<input type="number" placeholder="0" value={f.oldPrice} onChange={e=>setF({...f,oldPrice:e.target.value})}/></label>
                <label>Stock quantity<input required type="number" placeholder="0" value={f.stock} onChange={e=>setF({...f,stock:e.target.value})}/></label>
                <label>Image URL<input placeholder="https://..." value={f.image} onChange={e=>setF({...f,image:e.target.value})}/></label>
                <label className="wide">Description<textarea placeholder="Short product description" value={f.shortDescription} onChange={e=>setF({...f,shortDescription:e.target.value})}/></label>
              </div>
              <button className="btn primary">Add product</button>
            </form>}
            <section className="glass-panel stock-panel">
              <div className="panel-head"><div><span>Inventory</span><h3>Stock monitor</h3></div></div>
              {products.slice(0,8).map(p=><div className="stock-row" key={p.slug}><img src={p.image} alt="" onError={e=>e.currentTarget.style.display='none'}/><div><b>{p.name}</b><span>{p.category}</span></div>{demoAdmin?<span>{p.stock} units</span>:<input type="number" min="0" defaultValue={p.stock} onBlur={e=>updateStock(p,e.target.value)}/>}</div>)}
            </section>
          </div>
          <section className="glass-panel"><div className="panel-head"><div><span>Catalog</span><h3>All products</h3></div></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold</th><th></th></tr></thead><tbody>{products.map(p=><tr key={p.slug}><td><div className="table-product"><span>{p.name?.[0]}</span><b>{p.name}</b></div></td><td>{p.category}</td><td>{fmt(p.price)}</td><td><span className={p.stock<=5?'stock-low':'stock-good'}>{p.stock} units</span></td><td>{p.sold||0}</td><td>{!demoAdmin&&<button className="icon-button" onClick={()=>remove(p._id||p.id)}>Delete</button>}</td></tr>)}</tbody></table></div></section>
        </>)}

        {!dashboardLoading&&tab==='orders'&&<section className="glass-panel"><div className="panel-head"><div><span>Transactions</span><h3>Customer orders</h3></div><b>{dashboardOrders.length} orders</b></div><OrderTable orders={dashboardOrders} onStatus={setOrderStatus} readOnly={demoAdmin}/></section>}

        {!dashboardLoading&&tab==='customers'&&<section className="glass-panel"><div className="panel-head"><div><span>Audience</span><h3>Customer accounts</h3></div></div>{dashboardOrders.length?<div className="customer-grid">{[...new Map(dashboardOrders.map(o=>[o.email,o])).values()].map(o=><article key={o.email}><div className="avatar">{o.email?.[0]?.toUpper?o.email[0].toUpperCase():'C'}</div><div><b>{o.email}</b><span>{o.phone||'No phone'} • {o.items?.length||0} items</span></div></article>)}</div>:<p className="empty-state">No customer orders yet.</p>}</section>}

        {!dashboardLoading&&tab==='reviews'&&<section className="glass-panel"><div className="panel-head"><div><span>Social proof</span><h3>Customer reviews</h3></div><b>{dashboardReviews.length} reviews</b></div>{dashboardReviews.length?<div className="review-grid">{dashboardReviews.map(r=><article key={r._id}><div className="review-top"><div className="avatar">{r.name?.[0]||'C'}</div><div><b>{r.name}</b><span>{r.productName}</span></div><div className="review-stars">{'★'.repeat(r.rating)}<i>{'★'.repeat(5-r.rating)}</i></div></div><p>{r.comment}</p></article>)}</div>:<p className="empty-state">No reviews yet.</p>}</section>}

        {!dashboardLoading&&tab==='feedback'&&<section className="glass-panel"><div className="panel-head"><div><span>Inbox</span><h3>Customer feedback</h3></div><b>{dashboardFeedback.filter(f=>f.status==='New').length} new</b></div>{dashboardFeedback.length?<div className="feedback-list">{dashboardFeedback.map(f=><article key={f._id}><div className="avatar">{f.name?.[0]||'G'}</div><div className="feedback-copy"><div><b>{f.name}</b><span>{f.type}</span></div><p>{f.message}</p><small>{f.email}</small></div>{demoAdmin?<span className={`status status-${String(f.status).toLowerCase().replace(' ','-')}`}>{f.status}</span>:<select value={f.status} onChange={e=>setFeedbackStatus(f,e.target.value)}><option>New</option><option>In Review</option><option>Resolved</option></select>}</article>)}</div>:<p className="empty-state">No feedback received.</p>}</section>}
      </section>
    </main>
  );
}

function OrderTable({orders,onStatus,readOnly=false}){
  if(!orders.length)return <p className="empty-state">No orders yet.</p>;
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>{orders.map(o=><tr key={o._id}><td><b>#{String(o._id).slice(-6)}</b></td><td>{o.email}</td><td>{fmt(o.total)}</td><td>{o.payment}</td><td>{readOnly?<span className={`status status-${String(o.status).toLowerCase()}`}>{o.status}</span>:<select className={`status status-${String(o.status).toLowerCase()}`} value={o.status} onChange={e=>onStatus(o,e.target.value)}>{['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled'].map(s=><option key={s}>{s}</option>)}</select>}</td></tr>)}</tbody></table></div>;
}
