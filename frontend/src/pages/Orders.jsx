import {useEffect,useState} from 'react'; import {api,fmt} from '../services/api'; import {useShop} from '../context/ShopContext'; import {demoOrders} from '../data/demoPreview'; import LoadingAnimation from '../components/LoadingAnimation';
export default function Orders(){
  const [o,setO]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const {user}=useShop();
  useEffect(()=>{
    let active=true;
    if(user?.demo){setO(demoOrders.filter(order=>order.user.id===user.id));setError('');setLoading(false);return ()=>{active=false}}
    setLoading(true); setError('');
    api('/orders/my').then(data=>{if(active)setO(data)}).catch(requestError=>{if(active){setO([]);setError(requestError.message)}}).finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[user?.demo,user?.id]);
  return <main><h1>My Orders</h1>{user?.demo&&<p className="demo-mode-banner">Sample order preview only. Demo accounts cannot place live orders.</p>}{loading?<LoadingAnimation label="Loading your orders..."/>:error?<p className="alert" role="alert">Could not load orders: {error}</p>:o.length?o.map(x=><div key={x._id} className="order"><b>Order #{String(x._id).slice(-6)}</b> — {x.status} — {fmt(x.total)}<p className="muted">{x.items?.map(i=>i.name).join(', ')}</p><p className="muted">{x.payment} • {x.phone} • {x.address}</p></div>):<p>No orders yet. Orders you place from the cart will appear here.</p>}</main>;
}
