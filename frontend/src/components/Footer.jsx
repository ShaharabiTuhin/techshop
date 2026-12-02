import {useState} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../services/api';
import BrandLogo from './BrandLogo';
import './Footer.css';

export default function Footer(){
  const [open,setOpen]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState('');
  const [form,setForm]=useState({name:'',email:'',type:'General',message:''});

  async function submit(event){
    event.preventDefault();
    setError('');
    try{
      await api('/feedback',{method:'POST',body:JSON.stringify(form)});
      setSent(true);
      setForm({name:'',email:'',type:'General',message:''});
    }catch(requestError){
      setError(requestError.message);
    }
  }

  return <footer className="site-footer">
    <div className="footer-content">
      <section className="footer-brand">
        <Link className="footer-logo" to="/" aria-label="TechShop BD home"><BrandLogo variant="white" className="footer-logo-image"/></Link>
        <p>Trusted technology for work, study and everyday life. Genuine products and delivery across Bangladesh.</p>
        <div className="footer-promises"><span>✓ Genuine products</span><span>✓ Official warranty</span><span>✓ Nationwide delivery</span></div>
      </section>
      <nav className="footer-links" aria-label="Footer navigation">
        <h2>Explore</h2>
        <Link to="/shop">All products</Link>
        <Link to="/pc-builder">PC Builder</Link>
        <Link to="/orders">Track an order</Link>
        <button type="button" className="footer-feedback" aria-expanded={open} onClick={()=>{setOpen(!open);setSent(false);setError('')}}>Share feedback</button>
      </nav>
      <section className="footer-contact">
        <h2>Need help?</h2>
        <a href="tel:16793"><span>Hotline</span><b>16793</b></a>
        <a href="mailto:support@techshop.bd"><span>Email</span><b>support@techshop.bd</b></a>
        <p>Agrabad, Chattogram, Bangladesh</p>
      </section>
    </div>
    {open&&<form className="footer-form" onSubmit={submit}>
      {sent?<p className="footer-thanks" role="status">Thank you — your feedback was received.</p>:<>
        <div><h2>We'd love your feedback</h2><p>Tell us what would make your shopping experience better.</p></div>
        <input required placeholder="Your name" value={form.name} onChange={event=>setForm({...form,name:event.target.value})}/>
        <input type="email" placeholder="Email (optional)" value={form.email} onChange={event=>setForm({...form,email:event.target.value})}/>
        <select value={form.type} onChange={event=>setForm({...form,type:event.target.value})}><option>General</option><option>Product</option><option>Delivery</option><option>Service</option></select>
        <textarea required placeholder="Your message" value={form.message} onChange={event=>setForm({...form,message:event.target.value})}/>
        {error&&<p className="alert">{error}</p>}
        <button className="btn primary">Send feedback</button>
      </>}
    </form>}
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} TechShop BD. All rights reserved.</span>
      <span>Made for shoppers across Bangladesh</span>
      <span className="footer-developer">Developed by <a href="https://github.com/ShaharabiTuhin" target="_blank" rel="noreferrer">@ShaharabiTuhin</a></span>
    </div>
  </footer>;
}
