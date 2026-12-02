import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {api} from '../services/api';
import {useShop} from '../context/ShopContext';
import BrandLogo from '../components/BrandLogo';

export default function AdminLogin(){
  const [form,setForm]=useState({email:'',password:''});
  const [error,setError]=useState('');
  const {setUser,notify}=useShop();
  const navigate=useNavigate();

  function save(data){
    localStorage.setItem('ts_token',data.token);
    setUser(data.user);
    notify(`Welcome, ${data.user.name}`);
    navigate('/admin');
  }

  async function submit(event){
    event.preventDefault();
    setError('');
    try{
      save(await api('/auth/admin-login',{method:'POST',body:JSON.stringify(form)}));
    }catch(err){
      setError(err.message);
    }
  }

  async function demo(){
    setError('');
    try{
      save(await api('/auth/demo-login',{method:'POST',body:JSON.stringify({email:'admin@techshop.bd'})}));
    }catch(err){
      setError(err.message);
    }
  }

  return <main className="auth-page"><div className="auth-shell">
    <section className="auth-visual"><BrandLogo variant="icon" alt="" className="brand-mark-image"/><BrandLogo variant="light" className="auth-brand-logo"/><h1>Business control center</h1><p>Sign in with the store administrator account to manage the business.</p></section>
    <form className="auth-card" onSubmit={submit}><span className="portal-badge">Administrator</span><h2>Admin Login</h2>
      <label>Email address<input type="email" autoComplete="username" required value={form.email} onChange={event=>setForm({...form,email:event.target.value})}/></label>
      <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={event=>setForm({...form,password:event.target.value})}/></label>
      {error&&<p className="alert">{error}</p>}
      <button className="btn primary full auth-submit">Sign in</button>
      <button type="button" className="demo-login" onClick={demo}>Use demo admin account <span>→</span></button>
      <p className="auth-switch"><Link to="/login">Customer login</Link></p>
    </form>
  </div></main>;
}
