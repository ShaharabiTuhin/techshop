import {useState} from 'react'; import {useNavigate,Link} from 'react-router-dom'; import {api} from '../services/api'; import {useShop} from '../context/ShopContext';
export default function AdminLogin(){
  const [f,setF]=useState({email:'',password:''}); const [err,setErr]=useState(''); const {setUser,notify}=useShop(); const nav=useNavigate();
  async function submit(e){ e.preventDefault(); setErr('');
    try{ const d=await api('/auth/admin-login',{method:'POST',body:JSON.stringify(f)}); localStorage.setItem('ts_token',d.token); setUser(d.user); notify('Welcome back, Admin'); nav('/admin'); }
    catch(x){ setErr(x.message); } }
  return <main className="auth"><form className="authcard admin" onSubmit={submit}>
    <span className="pill" style={{background:'rgba(255,255,255,.18)',color:'#fff',borderColor:'rgba(255,255,255,.4)'}}>🛡️ Admin Login — Restricted</span>
    <h1>Store Admin Panel</h1><p className="muted">Only for the business owner / staff. Customers cannot use this login — use Customer Login instead.</p>
    <input placeholder="Admin email" type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
    <input placeholder="Admin password" type="password" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
    {err&&<p className="alert">{err}</p>}
    <button className="btn big full" style={{background:'#fff',color:'#0369a1'}}>Login to Dashboard</button>
    <p className="center"><Link to="/login" style={{color:'#fff',fontWeight:600}}>← Back to Customer Login</Link></p>
  </form></main>;
}
