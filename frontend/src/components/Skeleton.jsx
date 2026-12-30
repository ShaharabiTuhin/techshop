// Skeleton loaders: reserve the final layout so content swap causes no shift.
export function ProductSkeletons({n=8}){ return <div className="grid" aria-busy="true" aria-label="Loading products">{Array.from({length:n}).map((_,i)=>
  <div key={i} className="card skel-card" aria-hidden="true"><div className="skel skel-img"/><div className="skel skel-line w80"/><div className="skel skel-line w50"/><div className="skel skel-line w35"/><div className="skel skel-btn"/></div>)}</div>; }
export function RowSkeletons({n=3}){ return <div aria-busy="true" aria-label="Loading">{Array.from({length:n}).map((_,i)=>
  <div key={i} className="order skel-card" aria-hidden="true"><div className="skel skel-line w50"/><div className="skel skel-line w80"/></div>)}</div>; }
export function EmptyState({title,text,children}){ return <div className="empty" role="status"><div className="empty-icon" aria-hidden="true">◇</div><h3>{title}</h3>{text&&<p className="muted">{text}</p>}{children}</div>; }
