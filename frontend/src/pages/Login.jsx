import {useState} from 'react'; import {useNavigate,Link} from 'react-router-dom'; import {api} from '../services/api'; import {useShop} from '../context/ShopContext'; import {firebaseReady,auth,signInWithEmailAndPassword,createUserWithEmailAndPassword,signInWithPopup,GoogleAuthProvider} from '../services/firebase';
export default function Login(){
  const [mode,setMode]=useState('login'); const [f,setF]=useState({name:'',email:'',password:''}); const [err,setErr]=useState(''); const [busy,setBusy]=useState(''); const [shake,setShake]=useState(0); const {setUser,notify}=useShop(); const nav=useNavigate();
  function save(d){ localStorage.setItem('ts_token',d.token); setUser(d.user); notify('Welcome, '+d.user.name); nav('/'); }
  async function demo(){ setBusy('demo'); try{ save(await api('/auth/demo-login',{method:'POST',body:JSON.stringify({email:'demo@techshop.bd'})})); }catch(x){setErr(x.message); setShake(s=>s+1);} finally{setBusy('')} }
  async function submit(e){ e.preventDefault(); setErr(''); setBusy('submit');
    try{
      if(firebaseReady){ const fn=mode==='login'?signInWithEmailAndPassword:createUserWithEmailAndPassword; const cred=await fn(auth,f.email,f.password); localStorage.setItem('ts_token',await cred.user.getIdToken()); setUser({id:cred.user.uid,name:cred.user.displayName||f.name||'Customer',email:cred.user.email,role:'customer'}); nav('/'); return; }
      save(await api(mode==='login'?'/auth/login':'/auth/register',{method:'POST',body:JSON.stringify(f)}));
    }catch(x){ setErr(x.message+' — or use Demo Customer Login below.'); setShake(s=>s+1); } finally{ setBusy(''); } }
  async function google(){ setBusy('google'); try{ if(!firebaseReady){setErr('Firebase not configured yet — add VITE_FIREBASE_* in frontend/.env, or use Demo Login.'); return;} const cred=await signInWithPopup(auth,new GoogleAuthProvider()); localStorage.setItem('ts_token',await cred.user.getIdToken()); setUser({id:cred.user.uid,name:cred.user.displayName,email:cred.user.email,role:'customer'}); nav('/'); }catch(x){setErr(x.message); setShake(s=>s+1);} finally{setBusy('')} }
  return <main className="auth"><form key={shake} className={"authcard"+(shake?" shake":"")} onSubmit={submit}>
    <span className="pill">👤 Customer Login</span><h1>{mode==='login'?'Welcome back':'Create customer account'}</h1>
    <p className="muted">Shop, track orders, write reviews. {firebaseReady?'Firebase Authentication is active.':'Firebase not configured — account + demo login work now.'}</p>
    {mode==='register'&&<input placeholder="Full name" required value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>}
    <input placeholder="Email" type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
    <input placeholder="Password" type="password" required minLength={mode==='register'?8:undefined} autoComplete={mode==='register'?'new-password':'current-password'} value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>
    {err&&<p className="alert">{err}</p>}
    <button className="btn primary big full" disabled={!!busy} aria-busy={busy==='submit'}>{busy==='submit'?<><span className="spinner" aria-hidden="true"/>Please wait…</>:mode==='login'?'Login as Customer':'Register as Customer'}</button>
    <button type="button" className="btn full" onClick={google} disabled={!!busy}>{busy==='google'?'Connecting…':'Continue with Google'}</button>
    <button type="button" className="btn ghost full" onClick={demo} disabled={!!busy}>{busy==='demo'?'Signing in…':'Demo Customer Login (1 click)'}</button>
    <p className="muted center">{mode==='login'?<>No account? <a href="#" onClick={e=>{e.preventDefault();setMode('register')}}>Register</a></>:<>Already registered? <a href="#" onClick={e=>{e.preventDefault();setMode('login')}}>Login</a></>}</p>
    <p className="muted center">Are you the store owner? <Link to="/admin/login"><b>Admin Login →</b></Link></p>
  </form></main>;
}
