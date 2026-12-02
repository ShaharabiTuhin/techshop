import {useState} from 'react';
import {api} from '../services/api';

export default function Footer(){
  const [open,setOpen]=useState(false);
  const [sent,setSent]=useState(false);
  const [form,setForm]=useState({name:'',email:'',type:'General',message:''});
  async function submit(e){
    e.preventDefault();
    await api('/feedback',{method:'POST',body:JSON.stringify(form)});
    setSent(true);
    setForm({name:'',email:'',type:'General',message:''});
  }
  return <footer className="footer">
    <div><h3>TechShop BD</h3><p>Premium laptops, custom PCs, CCTV, networking and office technology — genuine products and fast delivery across Bangladesh.</p></div>
    <div><h3>Support</h3><a href="/shop">All products</a><a href="/pc-builder">PC Builder</a><a href="/orders">Track order</a><button className="footer-feedback" onClick={()=>setOpen(!open)}>Share feedback</button></div>
    <div><h3>Contact</h3><p>Hotline: 16793<br/>Agrabad, Chattogram<br/>support@techshop.bd</p></div>
    {open&&<form className="footer-form" onSubmit={submit}>
      {sent?<p className="footer-thanks">Thank you — your feedback was received.</p>:<>
        <h3>We'd love your feedback</h3>
        <input required placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
        <input type="email" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>General</option><option>Product</option><option>Delivery</option><option>Service</option></select>
        <textarea required placeholder="Tell us how we can improve" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>
        <button className="btn primary">Send feedback</button>
      </>}
    </form>}
  </footer>
}
