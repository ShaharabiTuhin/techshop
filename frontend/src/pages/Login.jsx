import {useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {api} from '../services/api';
import {useShop} from '../context/ShopContext';
import {firebaseReady,auth,signInWithEmailAndPassword,createUserWithEmailAndPassword,signInWithPopup,GoogleAuthProvider} from '../services/firebase';
import BrandLogo from '../components/BrandLogo';

function authErrorMessage(error){
  if(error.code==='auth/unauthorized-domain'){
    return `Firebase does not authorize ${window.location.hostname}. Add this hostname in Firebase Console → Authentication → Settings → Authorized domains, or open the site using localhost.`;
  }
  return error.message.replace('Firebase: ','');
}

async function firebaseSession(credential,name=''){
  const idToken=await credential.user.getIdToken();
  return api('/auth/firebase-login',{method:'POST',body:JSON.stringify({idToken,name})});
}

export default function Login(){
  const [portal,setPortal]=useState('customer');
  const [mode,setMode]=useState('login');
  const [f,setF]=useState({name:'',email:'',password:''});
  const [err,setErr]=useState('');
  const {setUser,notify}=useShop();
  const location=useLocation();
  const nav=useNavigate();

  function save(data){
    localStorage.setItem('ts_token',data.token);
    setUser(data.user);
    notify(`Welcome, ${data.user.name}`);
    const returnTo=data.user.role==='customer'?location.state?.from:null;
    const safeReturnTo=typeof returnTo==='string'&&returnTo.startsWith('/')&&!returnTo.startsWith('//')?returnTo:null;
    const state=location.state?.checkout?{checkout:location.state.checkout}:undefined;
    const isAdmin=['admin','demo-admin'].includes(data.user.role);
    nav(safeReturnTo||(isAdmin?'/admin':'/'),{state});
  }

  async function demo(admin=false){
    try{
      const data=await api('/auth/demo-login',{method:'POST',body:JSON.stringify({email:admin?'admin@techshop.bd':'demo@techshop.bd'})});
      save(data);
    }catch(error){setErr(error.message)}
  }

  async function submit(e){
    e.preventDefault();
    setErr('');
    try{
      if(firebaseReady&&portal==='customer'){
        const fn=mode==='login'?signInWithEmailAndPassword:createUserWithEmailAndPassword;
        const cred=await fn(auth,f.email,f.password);
        save(await firebaseSession(cred,mode==='register'?f.name:''));
        return;
      }
      const path=portal==='admin'?'/auth/admin-login':mode==='login'?'/auth/login':'/auth/register';
      save(await api(path,{method:'POST',body:JSON.stringify(f)}));
    }catch(error){
      setErr(authErrorMessage(error));
    }
  }

  async function google(){
    if(!firebaseReady){setErr('Firebase is not configured. Use a demo login to continue.');return;}
    try{
      const cred=await signInWithPopup(auth,new GoogleAuthProvider());
      if(portal==='admin'){
        const idToken=await cred.user.getIdToken();
        save(await api('/auth/admin-google',{method:'POST',body:JSON.stringify({idToken})}));
        return;
      }
      save(await firebaseSession(cred,cred.user.displayName||''));
    }catch(error){setErr(authErrorMessage(error))}
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-visual">
          <BrandLogo variant="icon" alt="" className="brand-mark-image"/>
          <BrandLogo variant="light" className="auth-brand-logo"/>
          <h1>{portal==='admin'?'Business control center':'Your smarter tech store'}</h1>
          <p>{portal==='admin'?'Monitor sales, inventory, orders and customer feedback from one premium workspace.':'Discover trusted technology, genuine products and seamless delivery across Bangladesh.'}</p>
          <div className="auth-benefits">
            <span><b>✓</b> Secure account</span>
            <span><b>✓</b> Fast checkout</span>
            <span><b>✓</b> Exclusive offers</span>
          </div>
        </section>
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-tabs">
            <button type="button" className={portal==='customer'?'active':''} onClick={()=>setPortal('customer')}>Customer</button>
            <button type="button" className={portal==='admin'?'active':''} onClick={()=>setPortal('admin')}>Admin</button>
          </div>
          <div className="auth-heading">
            <span className="portal-badge">{portal==='admin'?'Administrator':'Customer portal'}</span>
            <h2>{mode==='login'?'Welcome back':'Create your account'}</h2>
            <p>{mode==='login'?`Sign in to ${portal==='admin'?'manage the business':'your shopping account'}`:'Join TechShop BD for a better shopping experience'}</p>
          </div>
          {portal==='customer'&&<p className={`auth-status${firebaseReady?' active':''}`} role="status">{firebaseReady?'Firebase Authentication is active':'Firebase Authentication is not configured'}</p>}
          {mode==='register'&&<label>Full name<input placeholder="Enter your name" required value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label>}
          <label>Email address<input placeholder="name@example.com" type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></label>
          <label>Password<input placeholder="Enter your password" type="password" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/></label>
          {err&&<p className="alert">{err}</p>}
          <button className="btn primary full auth-submit">{mode==='login'?'Sign in':'Create account'}</button>
          <button type="button" className="google-btn" onClick={google}><span>G</span> Continue with Google{portal==='admin'?' as admin':''}</button>
          <button type="button" className="demo-login" onClick={()=>demo(portal==='admin')}>
            Use demo {portal==='admin'?'admin':'customer'} account <span>→</span>
          </button>
          {portal==='customer'&&<p className="auth-switch">{mode==='login'?<>New to TechShop BD? <button type="button" onClick={()=>setMode('register')}>Create account</button></>:<>Already registered? <button type="button" onClick={()=>setMode('login')}>Sign in</button></>}</p>}
        </form>
      </div>
    </main>
  );
}
