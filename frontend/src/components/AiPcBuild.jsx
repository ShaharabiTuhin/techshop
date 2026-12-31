import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, fmt, productsOf, normalizeProduct, specText } from '../services/api';
import { useShop } from '../context/ShopContext';
import { suggestBuild, laptopAlternatives, PURPOSES } from '../lib/aiBuild';

const SLOT_LABEL = {
  processor: 'Processor', motherboard: 'Motherboard', ram: 'RAM',
  storage: 'Storage (SSD)', 'graphics-card': 'Graphics Card', psu: 'Power Supply (PSU)', case: 'Casing', monitor: 'Monitor', keyboard: 'Keyboard', mouse: 'Mouse', speaker: 'Sound System / Speaker',
};

// AI PC Build Suggestion — original advisor restored: min/max budget, 8 use
// cases, free-text details, desktop build + laptop alternatives. Tries the
// backend Gemini advisor (/recommendations/pc) first; local compatibility
// picker + fallback catalog keep it working offline. Monitor toggle, Add All
// and Use in PC Builder are the newer additions, kept.
function PillToggle({checked,onChange,label}){
  return <button type="button" role="switch" aria-checked={checked} aria-label={label}
    className={'ai-build-check pill-toggle'+(checked?' on':'')} onClick={()=>onChange(!checked)}>
    <span className="pill-track" aria-hidden="true"><span className="pill-knob"/></span>{label}</button>;
}
export default function AiPcBuild({ products: given, onUseBuild }) {
  const [minBudget, setMinBudget] = useState(50000);
  const [maxBudget, setMaxBudget] = useState(80000);
  const [purpose, setPurpose] = useState('gaming');
  const [details, setDetails] = useState('');
  const [monitor, setMonitor] = useState(false);
  const [peripherals, setPeripherals] = useState({keyboard:false,mouse:false,speaker:false});
  const [products, setProducts] = useState(given || null);
  const [result, setResult] = useState(null);
  const [laptops, setLaptops] = useState([]);
  const [mode, setMode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const { addCart, notify, user } = useShop();
  const nav = useNavigate();

  useEffect(() => { if (given) setProducts(Array.isArray(given) ? given : []); }, [given]);
  useEffect(() => {
    if (given) return;
    api('/products').then(d => setProducts(productsOf(d))).catch(() => setProducts([]));
  }, [given]);

  const localSuggest = (min, max) => {
    const r = suggestBuild(products, { budget: max, purpose, includeMonitor: monitor, peripherals });
    setResult(r);
    setLaptops(laptopAlternatives(products, { minBudget: min, maxBudget: max, purpose, details }));
    setMode(r?.fallback ? 'catalog-preview' : 'local');
  };

  const suggest = async () => {
    const min = Number(minBudget), max = Number(maxBudget);
    if (!min || !max || max <= min) { setErr('Minimum budget-এর চেয়ে বেশি Maximum budget দিন।'); return; }
    if (max < 15000) { setErr('কমপক্ষে ৳15,000 maximum budget দিন।'); return; }
    const cacheKey = JSON.stringify({min,max,purpose,details,monitor,peripherals});
    const cached = cacheRef.current.get(cacheKey);
    if (cached) { setResult(cached.result); setLaptops(cached.laptops); setMode(cached.mode); return; }
    if (Date.now() - lastPressRef.current < 800) return; // debounce double-press
    lastPressRef.current = Date.now();
    setErr(''); setBusy(true);
    try {
      const rec = await api('/recommendations/pc', {
        method: 'POST',
        body: JSON.stringify({ minBudget: min, maxBudget: max, useCase: purpose, details }),
      });
      const parts = {};
      const recProducts = Array.isArray(rec?.pcBuild?.products) ? rec.pcBuild.products : [];
      for (const raw of recProducts) { const p = normalizeProduct(raw); if (p && p.category) parts[p.category] = p; }
      const recTotal = Number(rec?.pcBuild?.total) || Object.values(parts).reduce((sum,p)=>sum+p.price,0);
      if (Object.keys(parts).length && recTotal > 0) {
        // Backend advisor may omit GPU/PSU/case — fill missing slots from
        // the local compatibility picker so the build is always complete.
        const local = suggestBuild(products, { budget: max, purpose, includeMonitor: monitor, peripherals });
        let total = recTotal; const why = [typeof rec.pcBuild.reason==='string'?rec.pcBuild.reason:''].filter(Boolean);
        // Backend advisor guards: GPU slot must be a real graphics card
        // (never a controller); PSU selected must be >= recommended.
        const gpuName=(parts['graphics-card']?.name||'').toLowerCase();
        if (parts['graphics-card'] && !/rtx|gtx|radeon|\brx\s?\d|arc\s?a\d|geforce/.test(gpuName)) {
          total-=parts['graphics-card'].price; delete parts['graphics-card']; }
        const psuWatt=p=>{const m=(p?.name||'').match(/(\d+)\s*w/i);return m?+m[1]:0;};
        if (parts.psu && local?.psu && psuWatt(parts.psu)<local.psu) {
          total-=parts.psu.price; delete parts.psu; }
        for (const slot of ['graphics-card','psu','case','keyboard','mouse','speaker']) {
          if (!parts[slot] && local?.parts?.[slot]) { parts[slot]=local.parts[slot]; total+=parts[slot].price;
            why.push(`${SLOT_LABEL[slot]}: ${parts[slot].name} — complete build-এর জন্য যোগ করা হয়েছে।`); }
        }
        setResult({ parts, total, budget: max, remaining: max - total, why, fallback: false, watt: local?.watt, psu: local?.psu });
        const recLaptops = Array.isArray(rec?.laptops) ? rec.laptops : [];
        setLaptops(recLaptops.map(l=>{ const p=normalizeProduct(l?.product||l); return p?{product:p,reason:typeof l?.reason==='string'?l.reason:''}:null; }).filter(Boolean));
        setMode(typeof rec.mode==='string' ? rec.mode : 'gemini');
      } else localSuggest(min, max);
    } catch {
      localSuggest(min, max);
    } finally { setBusy(false); }
  };
  // No auto result / no API-Gemini request on page load or refresh —
  // recommendation area stays blank until Recommend is pressed (token quota).
  const cacheRef = useRef(new Map()); const lastPressRef = useRef(0);

  useEffect(() => { if (!result) return;
    const key = JSON.stringify({min:Number(minBudget),max:Number(maxBudget),purpose,details,monitor,peripherals});
    cacheRef.current.set(key, {result, laptops, mode});
  }, [result]);
  const parts = result?.parts && typeof result.parts==='object' ? Object.entries(result.parts).filter(([,p])=>p&&typeof p==='object') : [];
  const addAll = () => { parts.forEach(([, p]) => addCart(p)); notify('AI build-এর সব part cart-এ যোগ হয়েছে'); };
  const useInBuilder = () => {
    const picks = Object.fromEntries(parts.map(([slot, p]) => [slot, p.slug]));
    try { localStorage.setItem('ts_ai_build', JSON.stringify(picks)); } catch {}
    if (onUseBuild) { onUseBuild(result.parts); notify('AI suggestion PC Builder-এ বসানো হয়েছে'); }
    else nav('/pc-builder#ai-pc-build');
  };

  return (
    <section className="ai-build" id="ai-pc-build" aria-label="AI PC Build Suggestion">
      <div className="ai-build-head">
        <span className="pill">🤖 AI Suggestion • Shop catalog only</span>
        <h2>AI PC Build Suggestion</h2>
        <p>Budget range আর কাজের ধরন বলুন — compatibility মিলিয়ে desktop build আর laptop alternative সাজিয়ে দিচ্ছি আমাদের catalog থেকেই। Budget desktop ও প্রতিটি laptop-এর জন্য আলাদাভাবে প্রযোজ্য।</p>
      </div>
      <div className="ai-build-form">
        <label>Minimum budget (BDT)
          <input type="number" min="0" step="5000" value={minBudget} inputMode="numeric"
            onChange={e => setMinBudget(e.target.value)} placeholder="e.g. 50000" />
        </label>
        <label>Maximum budget (BDT)
          <input type="number" min="15000" step="5000" value={maxBudget} inputMode="numeric"
            onChange={e => setMaxBudget(e.target.value)} placeholder="e.g. 150000" />
        </label>
        <label>কী কাজে ব্যবহার করবেন?
          <select value={purpose} onChange={e => setPurpose(e.target.value)}>
            {PURPOSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <div className="ai-build-toggles">
          <PillToggle checked={monitor} onChange={setMonitor} label="Monitor সহ"/>
          {[['keyboard','Keyboard সহ'],['mouse','Mouse সহ'],['speaker','Sound system / Speaker সহ']].map(([k,l])=>(
            <PillToggle key={k} checked={peripherals[k]} label={l}
              onChange={v=>setPeripherals(p=>({...p,[k]:v}))}/>))}
        </div>
        <label className="ai-build-details">আর কিছু বিবেচনা করতে হবে? (optional)
          <textarea rows="2" maxLength="500" value={details} onChange={e => setDetails(e.target.value)}
            placeholder="Preferred screen size, software, portability, or other needs" />
        </label>
        <button className="btn primary big" onClick={suggest} disabled={busy} aria-busy={busy}>
          {busy ? <><span className="spinner" aria-hidden="true" />Finding options…</> : '🤖 Recommend a PC and laptop'}
        </button>
      </div>
      {err && <p className="alert" role="alert">{err}</p>}
      {mode === 'catalog-preview' && result && (
        <p className="notice" role="status">Gemini configured নয় / backend offline — catalog-based preview picks দেখানো হচ্ছে saved দামে, order-এর আগে দাম যাচাই করে নিন।</p>
      )}
      {result && (
        <div className="ai-build-result">
          <div className="ai-build-parts">
            <h3 className="ai-build-subtitle">🖥️ Recommended PC build</h3>
            {parts.map(([slot, p]) => (
              <div className="ai-build-row" key={slot}>
                <span className="ai-build-slot">{SLOT_LABEL[slot] || slot}</span>
                <span className="ai-build-name">
                  <Link to={`/product/${p.slug}`}>{p.name}</Link>
                  {(specText(p.specs) || p.shortDescription) ? <small>{specText(p.specs) || p.shortDescription}</small> : null}
                </span>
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
            <ul>{(result.why || []).map((w, i) => <li key={i}>{w}</li>)}</ul>
            <div className="row">
              {user?.role!=='admin'&&<button className="btn primary big" onClick={addAll}>🛒 Add All to Cart</button>}
              <button className="btn dark big" onClick={useInBuilder}>Use in PC Builder</button>
            </div>
          </div>
        </div>
      )}
      {Array.isArray(laptops) && laptops.length > 0 && (
        <div className="ai-laptops">
          <h3>💻 Laptop alternatives</h3>
          <div className="ai-laptop-grid">
            {laptops.map(({ product: p, reason }) => (
              <article className="ai-laptop-card" key={p.slug}>
                {p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.style.display="none"}} /> : null}
                <div>
                  <Link to={`/product/${p.slug}`}><b>{p.name}</b></Link>
                  <strong>{fmt(p.price)}</strong>
                  <p className="muted">{reason}</p>
                  <button className="btn ghost" onClick={() => addCart(p)}>Add laptop to cart</button>
                </div>
              </article>
            ))}
          </div>
          <p className="muted">Recommendations use current in-stock products. Check product specifications and component compatibility before checkout.</p>
        </div>
      )}
    </section>
  );
}
