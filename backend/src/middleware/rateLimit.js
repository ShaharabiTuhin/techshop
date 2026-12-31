// Minimal in-memory rate limiter (per IP + route). Good enough for a single
// instance; on multi-instance/serverless hosting also enable the platform
// rate limit or a shared store (e.g. Redis/Upstash) — see README.
export function rateLimit({windowMs=15*60*1000,max=10}={}){
  const hits=new Map();
  return (req,res,next)=>{
    const now=Date.now(); const key=`${req.ip||'unknown'}:${req.baseUrl||''}${req.path}`;
    let rec=hits.get(key);
    if(!rec||now>rec.reset){ rec={count:0,reset:now+windowMs}; hits.set(key,rec); }
    rec.count++;
    if(hits.size>10000){ for(const [k,v] of hits) if(now>v.reset) hits.delete(k); }
    if(hits.size>20000){ let n=0; for(const k of hits.keys()){ hits.delete(k); if(++n>=5000) break; } } // hard memory cap
    if(rec.count>max){ res.set('Retry-After',String(Math.ceil((rec.reset-now)/1000))); return res.status(429).json({message:'Too many attempts. Please try again later.'}); }
    next();
  };
}
