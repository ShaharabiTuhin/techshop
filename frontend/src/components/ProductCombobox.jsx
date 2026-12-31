import {useEffect,useMemo,useRef,useState} from 'react';
import {fmt} from '../services/api';

// Searchable product picker over ALL products: type to search name/brand/category,
// dropdown rows show image + price. Keyboard: arrows + Enter + Esc.
export default function ProductCombobox({products=[],value,onPick,label='Pick product (optional)'}){
  const selected=products.find(p=>p.slug===value)||null;
  const [q,setQ]=useState(''); const [open,setOpen]=useState(false); const [hi,setHi]=useState(0);
  const boxRef=useRef(null);
  useEffect(()=>{ const close=e=>{ if(boxRef.current&&!boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown',close); return ()=>document.removeEventListener('mousedown',close); },[]);
  const results=useMemo(()=>{
    const s=q.trim().toLowerCase();
    const list=!s?products:products.filter(p=>[p.name,p.brand,p.category,p.slug]
      .some(v=>String(v||'').toLowerCase().includes(s)));
    return list.slice(0,30);
  },[products,q]);
  const choose=p=>{ onPick(p?p.slug:''); setQ(''); setOpen(false); };
  const onKey=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();setOpen(true);setHi(h=>Math.min(h+1,results.length-1));}
    else if(e.key==='ArrowUp'){e.preventDefault();setHi(h=>Math.max(h-1,0));}
    else if(e.key==='Enter'&&open&&results[hi]){e.preventDefault();choose(results[hi]);}
    else if(e.key==='Escape') setOpen(false);
  };
  return <label className="combo-label">{label}
    <span className="combo" ref={boxRef}>
      <input role="combobox" aria-expanded={open} aria-controls="product-combo-list" autoComplete="off"
        placeholder={selected?selected.name:`Search ${products.length} products by name, brand or category…`}
        value={open?q:(selected?selected.name:q)}
        onFocus={()=>{setOpen(true);setQ('');setHi(0);}}
        onChange={e=>{setQ(e.target.value);setOpen(true);setHi(0);}} onKeyDown={onKey}/>
      {selected&&!open&&<button type="button" className="combo-clear" aria-label="Clear selected product"
        onClick={()=>choose(null)}>×</button>}
      {open&&<span className="combo-list" id="product-combo-list" role="listbox">
        <button type="button" className="combo-item" onMouseDown={e=>{e.preventDefault();choose(null);}}>
          <span className="combo-thumb combo-none">—</span>
          <span className="grow"><b>No product / custom</b><small>Write the offer manually</small></span>
        </button>
        {results.map((p,i)=><button type="button" key={p.slug} role="option" aria-selected={p.slug===value}
          className={'combo-item'+(i===hi?' hi':'')+(p.slug===value?' sel':'')}
          onMouseEnter={()=>setHi(i)} onMouseDown={e=>{e.preventDefault();choose(p);}}>
          {p.image?<img className="combo-thumb" src={p.image} alt="" loading="lazy"/>
            :<span className="combo-thumb combo-none">T</span>}
          <span className="grow"><b>{p.name}</b>
            <small>{[p.brand,p.category].filter(Boolean).join(' • ')}{p._fallback?' • catalog':''}</small></span>
          <span className="combo-price">{fmt(p.price)}</span>
        </button>)}
        {!results.length&&<span className="combo-empty">No product matches “{q}”</span>}
        {results.length===30&&<span className="combo-empty">Showing first 30 — type more to narrow</span>}
      </span>}
    </span>
    {selected&&<small className="combo-selected">{selected.brand} • {selected.category} • {fmt(selected.price)}
      {selected.discountManual===true&&selected.oldPrice>selected.price?` (was ${fmt(selected.oldPrice)})`:''}</small>}
  </label>;
}
