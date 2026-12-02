import {useState} from 'react';
import {api} from '../services/api';
import BrandLogo from '../components/BrandLogo';

export default function Feedback(){
  const [form,setForm]=useState({name:'',email:'',topic:'General',message:''});
  const [message,setMessage]=useState('');

  async function submit(event){
    event.preventDefault();
    setMessage('');
    try{
      await api('/feedback',{method:'POST',body:JSON.stringify(form)});
      setMessage('Thank you! Your feedback was sent to the store team.');
      setForm({name:'',email:'',topic:'General',message:''});
    }catch(error){
      setMessage(error.message);
    }
  }

  return <main className="auth-page"><div className="auth-shell">
    <section className="auth-visual"><BrandLogo variant="icon" alt="" className="brand-mark-image"/><BrandLogo variant="light" className="auth-brand-logo"/><h1>Your feedback matters</h1><p>Tell us about delivery, product quality, service, or what you would like us to stock.</p></section>
    <form className="auth-card" onSubmit={submit}><span className="portal-badge">Customer feedback</span><h2>Tell us what you think</h2>
      <label>Your name<input required value={form.name} onChange={event=>setForm({...form,name:event.target.value})}/></label>
      <label>Email address (optional)<input type="email" value={form.email} onChange={event=>setForm({...form,email:event.target.value})}/></label>
      <label>Topic<select value={form.topic} onChange={event=>setForm({...form,topic:event.target.value})}>{['General','Delivery','Product Quality','Service','Product Request','Complaint'].map(topic=><option key={topic}>{topic}</option>)}</select></label>
      <label>Message<textarea rows="4" required value={form.message} onChange={event=>setForm({...form,message:event.target.value})}/></label>
      {message&&<p className={message.startsWith('Thank you!')?'alert ok':'alert'}>{message}</p>}
      <button className="btn primary full auth-submit">Send feedback</button>
    </form>
  </div></main>;
}
