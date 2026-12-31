import {useState} from 'react';
import {useNavigate,Link} from 'react-router-dom';
import {api} from '../services/api';
import {useShop} from '../context/ShopContext';

// Demo admin is a FRONTEND-ONLY sandbox: these credentials are public on
// purpose, they are never sent to / accepted by the backend, and no token
// is issued. Demo changes stay in this browser and never touch the live
// store. Real admin login below still requires the env/DB admin account.
export const DEMO_ADMIN={email:'demo.admin@techshop.bd',password:'demo1234'};

export default function AdminLogin(){
  const [f,setF]=useState({email:'',password:''});
  const [err,setErr]=useState('');
  const [busy,setBusy]=useState(false);
  const {setUser,notify}=useShop();
  const nav=useNavigate();
  const isDemo=f.email.trim().toLowerCase()===DEMO_ADMIN.email&&f.password===DEMO_ADMIN.password;

  function fillDemo(){ setF({...DEMO_ADMIN}); setErr(''); }

  async function submit(e){
    e.preventDefault(); setErr('');
    if(isDemo){
      localStorage.removeItem('ts_token'); // demo never carries a real token
      setUser({id:'demo-admin',name:'Demo Admin',email:DEMO_ADMIN.email,role:'admin',demo:true});
      notify('Demo Admin mode — sample data only, changes are not saved to the live store');
      nav('/admin');
      return;
    }
    setBusy(true);
    try{
      const d=await api('/auth/admin-login',{method:'POST',body:JSON.stringify(f)});
      localStorage.setItem('ts_token',d.token);
      setUser(d.user);
      notify('Welcome back, Admin');
      nav('/admin');
    }catch(x){ setErr(x.message); }
    finally{ setBusy(false); }
  }

  return <main className="auth"><form className="authcard admin" onSubmit={submit}>
    <span className="pill" style={{background:'rgba(255,255,255,.18)',color:'#fff',borderColor:'rgba(255,255,255,.4)'}}>🛡️ Admin Login — Restricted</span>
    <h1>Store Admin Panel</h1>
    <p className="muted">Only for the business owner / staff. Customers cannot use this login — use Customer Login instead.</p>
    <input placeholder="Admin email" type="email" required autoComplete="username"
      value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
    <input placeholder="Admin password" type="password" required autoComplete="current-password"
      value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
    {err&&<p className="alert" role="alert">{err}</p>}
    <button className="btn big full" disabled={busy} aria-busy={busy}
      style={{background:'#fff',color:'#0a1253'}}>
      {busy?'Signing in…':isDemo?'Open Demo Admin Dashboard':'Login to Dashboard'}
    </button>
    <div className="demo-admin-box" role="note">
      <b>👀 Demo Admin — try the dashboard</b>
      <span>Email: <code>{DEMO_ADMIN.email}</code></span>
      <span>Password: <code>{DEMO_ADMIN.password}</code></span>
      <span>Demo mode uses sample data in this browser only — nothing is saved to the live store, and it cannot change real products, orders or prices.</span>
      <button type="button" className="btn full demo-fill" onClick={fillDemo}>Fill demo info</button>
    </div>
    <p className="center"><Link to="/login" style={{color:'#fff',fontWeight:600}}>← Back to Customer Login</Link></p>
  </form></main>;
}
