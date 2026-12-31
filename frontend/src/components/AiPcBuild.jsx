import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, fmt, productsOf } from '../services/api';
import { useShop } from '../context/ShopContext';
import { suggestBuild, PURPOSES } from '../lib/aiBuild';

const SLOT_LABEL = {
  processor: 'Processor', motherboard: 'Motherboard', ram: 'RAM',
  storage: 'Storage (SSD)', 'graphics-card': 'Graphics Card', monitor: 'Monitor',
};

export default function AiPcBuild({ products: given, onUseBuild }) {
  const [budget, setBudget] = useState(80000);
  const [purpose, setPurpose] = useState('gaming');
  const [monitor, setMonitor] = useState(false);
  const [products, setProducts] = useState(given || null);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const { addCart, notify } = useShop();
  const nav = useNavigate();

  useEffect(() => { if (given) setProducts(Array.isArray(given)?given:[]); }, [given]);
  useEffect(() => {
    if (given) return;
    api('/products').then(d => setProducts(productsOf(d))).catch(() => setProducts([]));
  }, [given]);

  const suggest = () => {
    const b = Number(budget);
    if (!b || b < 15000) { setErr('কমপক্ষে ৳15,000 budget দিন।'); setResult(null); return; }
    setErr('');
    setResult(suggestBuild(products, { budget: b, purpose, includeMonitor: monitor }));
  };
  // Show a suggestion immediately so the section is never empty/hidden.
  useEffect(() => { if (products !== null && !result) suggest(); }, [products]);

  const parts = result ? Object.entries(result.parts) : [];
  const addAll = () => {
    parts.forEach(([, p]) => addCart(p));
    notify('AI build-এর সব part cart-এ যোগ হয়েছে');
  };
  const useInBuilder = () => {
    const picks = Object.fromEntries(parts.map(([slot, p]) => [slot, p.slug]));
    try { localStorage.setItem('ts_ai_build', JSON.stringify(picks)); } catch {}
    if (onUseBuild) { onUseBuild(result.parts); notify('AI suggestion PC Builder-এ বসানো হয়েছে'); }
    else nav('/pc-builder#ai-pc-build');
  };

  return (
    <section className="ai-build" id="ai-pc-build" aria-label="AI PC Build Suggestion">
      <div className="ai-build-head">
        <span className="pill">🤖 AI Suggestion</span>
        <h2>AI PC Build Suggestion</h2>
        <p>Budget আর কাজের ধরন বলুন — compatibility মিলিয়ে সম্পূর্ণ PC build সাজিয়ে দিচ্ছি আমাদের catalog থেকেই।</p>
      </div>
      <div className="ai-build-form">
        <label>Budget (BDT)
          <input type="number" min="15000" step="5000" value={budget}
            onChange={e => setBudget(e.target.value)} inputMode="numeric" />
        </label>
        <label>কী কাজে ব্যবহার করবেন?
          <select value={purpose} onChange={e => setPurpose(e.target.value)}>
            {PURPOSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="ai-build-check">
          <input type="checkbox" checked={monitor} onChange={e => setMonitor(e.target.checked)} />
          Monitor সহ
        </label>
        <button className="btn primary big" onClick={suggest}>🤖 Suggest My PC</button>
      </div>
      {err && <p className="alert" role="alert">{err}</p>}
      {result && (
        <div className="ai-build-result">
          <div className="ai-build-parts">
            {parts.map(([slot, p]) => (
              <div className="ai-build-row" key={slot}>
                <span className="ai-build-slot">{SLOT_LABEL[slot] || slot}</span>
                <span className="ai-build-name">{p.name}{p.specs ? <small>{p.specs}</small> : null}</span>
                <b>{fmt(p.price)}</b>
              </div>
            ))}
            <div className="ai-build-total">
              <span>Total {result.overBudget
                ? <em className="ai-build-over">(budget-এর চেয়ে {fmt(result.total - result.budget)} বেশি — এটাই সবচেয়ে কম দামের compatible build)</em>
                : <em>(budget থেকে {fmt(result.remaining)} বাকি)</em>}</span>
              <b>{fmt(result.total)}</b>
            </div>
          </div>
          <div className="ai-build-why">
            <h3>কেন এই build?</h3>
            <ul>{result.why.map((w, i) => <li key={i}>{w}</li>)}</ul>
            {result.fallback && <p className="muted">Backend offline — catalog-এর saved দাম দিয়ে suggestion দেওয়া হয়েছে, order-এর আগে দাম যাচাই করে নিন।</p>}
            <div className="row">
              <button className="btn primary big" onClick={addAll}>🛒 Add All to Cart</button>
              <button className="btn dark big" onClick={useInBuilder}>Use in PC Builder</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
