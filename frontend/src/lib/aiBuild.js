// AI PC Build Suggestion — compatibility-aware picker over the shop catalog.
// Works on live API products; FALLBACK_CATALOG (real names/prices from the
// seeded catalog) keeps it working when the backend is offline.

import { FALLBACK_CATALOG } from './fallbackCatalog.js';
export { FALLBACK_CATALOG };

const name = p => String(p?.name || '').toLowerCase();
const mergedPool=(products)=>{const live=(Array.isArray(products)?products:[]).filter(p=>p&&Number(p.price)>0).map(p=>({...p,price:Number(p.price)}));const seen=new Set(live.map(p=>p.slug));return [...live,...FALLBACK_CATALOG.filter(p=>!seen.has(p.slug))];};

// CPU socket + integrated graphics detection from catalog names.
export function cpuInfo(p) {
  const n = name(p);
  if (/ryzen [3579] (7|9)\d{3}|7800x3d/.test(n)) return { socket:'AM5', ddr:'DDR5', igpu:true };
  if (/ryzen|athlon/.test(n)) return { socket:'AM4', ddr:'DDR4', igpu:/\dg\b|athlon/.test(n) };
  if (/celeron g59|pentium gold g64|i3-10|i5-10|i7-10|i9-10/.test(n)) return { socket:'LGA1200', ddr:'DDR4', igpu:true };
  if (/i[3579]-1[234]\d{3}/.test(n)) return { socket:'LGA1700', ddr:'DDR4', igpu:!/f\b|kf/.test(n) };
  return null; // unknown / no matching board in catalog (e.g. Core Ultra)
}
export function boardInfo(p) {
  const n = name(p);
  if (/b650|x670|x870/.test(n)) return { socket:'AM5', ddr:'DDR5' };
  if (/a520|b450|b550|x570/.test(n)) return { socket:'AM4', ddr:'DDR4' };
  if (/h410|h510|b460|b560|z490|z590/.test(n)) return { socket:'LGA1200', ddr:'DDR4' };
  if (/h610|b660|b760|z690|z790/.test(n)) return { socket:'LGA1700', ddr:/ddr5/.test(n) ? 'DDR5' : 'DDR4' };
  return null;
}
const ramGB = p => { const m = name(p).match(/(\d+)\s*gb/); return m ? +m[1] : 0; };
const ramDDR = p => /ddr5/.test(name(p)) ? 'DDR5' : /ddr4/.test(name(p)) ? 'DDR4' : 'DDR3';
const storageGB = p => { const m = name(p).match(/(\d+(?:\.\d+)?)\s*(tb|gb)/); return m ? +m[1] * (m[2]==='tb'?1024:1) : 0; };
const isNVMe = p => /nvme/.test(name(p));

// Original 8 use cases from the first AI advisor (pre-30-Dec version).
export const PURPOSES = [
  ['gaming','🎮 Gaming'],
  ['office','🧑‍💼 Office work'],
  ['student','🎓 Student study'],
  ['graphics','🎨 Graphic design'],
  ['video','🎬 Video editing'],
  ['programming','💻 Programming'],
  ['business','🏢 Business / workstation'],
  ['general','🏠 General everyday use'],
];

// Performance proxy: log-price tiers + keyword boosts, weighted per purpose.
function scorePart(p, slot, purpose) {
  const n = name(p); let s = Math.log10(Math.max(p.price,1)) * 10;
  if (slot==='processor') {
    if (/7800x3d/.test(n)) s += purpose==='gaming' ? 14 : 6;
    if (/ryzen 7|i7/.test(n)) s += 8; if (/ryzen 5|i5/.test(n)) s += 5;
    if (/celeron|pentium|athlon/.test(n)) s -= 10;
    if (/3[24]00g|10105|g5905|g6400/.test(n)) s -= 7; // older generation
  }
  if (slot==='graphics-card') {
    if (/rtx 40/.test(n)) s += 10; if (/rtx 30|rx 7/.test(n)) s += 6;
    if (/gt 710|gt 730/.test(n)) s -= 25;
    if (purpose==='video' && /rx 6400|gtx 1650/.test(n)) s -= 12; // weak encoder for editing
    if (purpose==='video' && /rtx/.test(n)) s += 8; // NVENC
  }
  if (slot==='ram') s += ramGB(p) * (purpose==='video'||purpose==='programming' ? 0.9 : 0.45);
  if (slot==='storage') s += Math.min(storageGB(p),1024)/256 + (isNVMe(p)?4:-6);
  if (slot==='monitor') { if (/165hz|240hz/.test(n)) s += purpose==='gaming'?8:2; if (/qhd|4k|ips/.test(n)) s += 4; }
  return s;
}

const PERIPHERAL_RE={keyboard:/keyboard/,mouse:/mouse/,speaker:/speaker|soundbar/};
export function pickPeripheral(products,type,{budget=Infinity,purpose='general'}={}){
  const opts=mergedPool(products).filter(p=>PERIPHERAL_RE[type]?.test(name(p))&&!/combo/.test(name(p))).sort((a,b)=>a.price-b.price);
  if(!opts.length) return null;
  const fit=opts.filter(p=>p.price<=budget);
  const pool=fit.length?fit:[opts[0]];
  // Budget-aware: gaming prefers mechanical/gaming gear, others mid-range value.
  const scored=pool.map(p=>{let sc=Math.log10(p.price)*10;
    if(purpose==='gaming'&&/mechanical|gaming|g102|deathadder|superlight|redragon|razer/.test(name(p)))sc+=8;
    if(purpose!=='gaming'&&p.price>6000)sc-=8;
    return {p,sc};}).sort((a,b)=>b.sc-a.sc);
  return scored[0].p;
}
export function suggestBuild(products, { budget, purpose='gaming', includeMonitor=false, peripherals={} }) {
  const usingFallback = !(Array.isArray(products) && products.length);
  const pool = mergedPool(products);
  const by = cat => pool.filter(p => p.category === cat).sort((a,b)=>a.price-b.price);
  const cpus = by('processor').filter(p => cpuInfo(p));
  const boards = by('motherboard').filter(p => boardInfo(p));
  const rams = by('ram'), storages = by('storage').filter(p=>isNVMe(p)||storageGB(p)>=480);
  const gpus = by('graphics-card').filter(p=>/rtx|gtx|radeon|\brx\s?\d|arc\s?a\d|geforce/.test(name(p))&&!/controller|gamepad|gt 710|gt 730/.test(name(p))); // real graphics card, never a controller
  const monitors = by('monitor');
  const psus = by('psu'), cases = by('case');
  const psuWatt = p => { const m = name(p).match(/(\d+)\s*w/); return m ? +m[1] : 0; };
  // Case: sensible mid case within budget share; PSU sized to the GPU tier.
  const casePick = cases.length ? (cases.find(c=>c.price>=2400 && c.price<=7000) || cases[0]) : null;
  // PSU sizing: estimated load from CPU+GPU tier, recommended = load x1.35
  // rounded up to 50W; selected PSU wattage is ALWAYS >= recommended.
  const gpuWatt = gpu => { if(!gpu) return 0; const n=name(gpu);
    if(/4090|4080|7900/.test(n)) return 320; if(/4070|7800|7700/.test(n)) return 220;
    if(/4060|3060|7600|6700/.test(n)) return 170; if(/3050|6600/.test(n)) return 130;
    if(/1650|6400|a380/.test(n)) return 80; return 150; };
  const loadWatt = (cpu,gpu) => 90 + (/ryzen 7|ryzen 9|i7|i9/.test(name(cpu||{}))?105:65) + gpuWatt(gpu);
  const recommendedPsu = (cpu,gpu) => Math.max(450, Math.ceil(loadWatt(cpu,gpu)*1.35/50)*50);
  const psuPick = (gpu,cpu) => { if(!psus.length) return null;
    const need = recommendedPsu(cpu,gpu);
    return psus.find(p=>psuWatt(p)>=need) || null; }; // never undersized
  if (!cpus.length || !boards.length || !rams.length || !storages.length) return null;

  const minRam = ['office','student','general'].includes(purpose) ? 8 : 16;
  const wantGPU = ['gaming','video','graphics'].includes(purpose);
  const weights = {
    gaming:      { processor:1.0, 'graphics-card':2.2, ram:0.7, storage:0.7, motherboard:0.4, monitor:0.8 },
    office:      { processor:1.2, 'graphics-card':0,   ram:0.8, storage:1.0, motherboard:0.4, monitor:1.0 },
    video:       { processor:1.8, 'graphics-card':1.4, ram:1.4, storage:1.3, motherboard:0.4, monitor:0.9 },
    programming: { processor:1.6, 'graphics-card':0.2, ram:1.5, storage:1.2, motherboard:0.4, monitor:0.9 },
    student:     { processor:1.1, 'graphics-card':0,   ram:0.8, storage:1.0, motherboard:0.4, monitor:0.9 },
    graphics:    { processor:1.5, 'graphics-card':1.2, ram:1.3, storage:1.1, motherboard:0.4, monitor:1.4 },
    business:    { processor:1.7, 'graphics-card':0.4, ram:1.5, storage:1.3, motherboard:0.5, monitor:0.9 },
    general:     { processor:1.1, 'graphics-card':0.2, ram:0.8, storage:1.0, motherboard:0.4, monitor:0.9 },
  }[purpose] || {};

  const periTypes=Object.keys(PERIPHERAL_RE).filter(t=>peripherals?.[t]);
  const periCap=t=>Math.max(1200,budget*(t==='speaker'?0.09:0.05));
  const periPicks={}; const periReserve=periTypes.reduce((sum,t)=>{const c=pickPeripheral(pool,t,{budget:periCap(t),purpose});periPicks[t]=c;return sum+(c?c.price:0);},0);
  const coreBudget=Math.max(10000,budget-periReserve);
  let best = null;
  for (const cpu of cpus) {
    const ci = cpuInfo(cpu);
    if (!wantGPU && !ci.igpu) continue; // office/student/general/programming: iGPU build, no wasted GPU
    const okBoards = boards.filter(b => { const bi=boardInfo(b); return bi.socket===ci.socket && bi.ddr===ci.ddr; }).slice(0,3);
    const okRams = rams.filter(r => ramDDR(r)===ci.ddr && ramGB(r)>=minRam);
    if (!okBoards.length || !okRams.length) continue;
    const gpuOpts = wantGPU ? gpus : (ci.igpu ? [null] : gpus.slice(0,4)); // gaming/video/graphics: GPU is mandatory
    if (wantGPU && !ci.igpu && !gpus.length) continue;
    for (const board of okBoards)
    for (const ram of okRams)
    for (const storage of storages)
    for (const gpu of gpuOpts)
    for (const monitor of (includeMonitor ? monitors.slice(0,6) : [null])) {
      const psu = psuPick(gpu,cpu);
      const parts = { processor:cpu, motherboard:board, ram, storage,
        ...(gpu?{'graphics-card':gpu}:{}), ...(psu?{psu}:{}), ...(casePick?{case:casePick}:{}),
        ...(monitor?{monitor}:{}) };
      const total = Object.values(parts).reduce((s,p)=>s+p.price,0);
      if (total > coreBudget) continue;
      let score = 0;
      for (const [slot,p] of Object.entries(parts)) score += scorePart(p,slot,purpose) * (weights[slot]||0.5);
      // Prefer using most of the budget, but not by overspending on one part.
      score += (total/coreBudget) * 22;
      if (wantGPU && !gpu) score -= purpose==='gaming' ? 26 : 12;
      if (!wantGPU && gpu && ci.igpu) score -= 30; // office/student/general: don't waste budget on a GPU // APU-only gaming is a compromise
      if (!best || score > best.score) best = { parts, total, score, cpu, ci };
    }
  }
  if (!best) {
    // Budget below the cheapest compatible build: return that cheapest build.
    let cheap = null;
    for (const cpu of cpus) {
      const ci = cpuInfo(cpu);
      const board = boards.find(b=>{const bi=boardInfo(b);return bi.socket===ci.socket&&bi.ddr===ci.ddr;});
      const ram = rams.find(r=>ramDDR(r)===ci.ddr&&ramGB(r)>=8);
      const storage = storages[0];
      const gpu = (wantGPU || !ci.igpu) ? gpus[0] : null;
      if (!board||!ram||(!ci.igpu&&!gpu)) continue;
      const monitor = includeMonitor ? monitors[0] : null;
      const psu = psuPick(gpu,cpu);
      const parts = { processor:cpu, motherboard:board, ram, storage, ...(gpu?{'graphics-card':gpu}:{}),
        ...(psu?{psu}:{}), ...(casePick?{case:casePick}:{}), ...(monitor?{monitor}:{}) };
      const total = Object.values(parts).reduce((s,p)=>s+p.price,0);
      if (!cheap || total < cheap.total) cheap = { parts, total, score:0, cpu, ci, overBudget:true };
    }
    best = cheap;
  }
  if (!best) return null;

  for(const t of periTypes){ const pick=periPicks[t];
    if(pick&&!best.parts[t]){best.parts[t]=pick;best.total+=pick.price;} }
  if(best.total>budget) best.overBudget=true;
  const { parts, total, ci } = best;
  const watt = loadWatt(parts.processor, parts['graphics-card']);
  const psu = recommendedPsu(parts.processor, parts['graphics-card']);
  const why = [];
  why.push(`${parts.processor.name.replace(/ Processor$/,'')} (${ci.socket}) + ${parts.motherboard.name.replace(/ Motherboard$/,'')} — socket মিলিয়ে বাছাই, ${ci.ddr} RAM support করে।`);
  why.push(`${ramGB(parts.ram)}GB ${ci.ddr} RAM — ${purpose==='office'?'office/study-র জন্য যথেষ্ট':purpose==='gaming'?'gaming-এর জন্য smooth':'multitasking/editing-এর জন্য ভালো'}।`);
  why.push(`${storageGB(parts.storage)>=1024?(storageGB(parts.storage)/1024)+'TB':storageGB(parts.storage)+'GB'} ${isNVMe(parts.storage)?'NVMe SSD — fast boot ও loading':'storage'}।`);
  if (parts['graphics-card']) why.push(`${parts['graphics-card'].name} — ${purpose==='gaming'?'budget-এর সবচেয়ে বড় অংশ GPU-তে, FPS-এর জন্য':'editing/render-এ GPU acceleration-এর জন্য'}।`);
  else why.push(`আলাদা graphics card নেই — processor-এর built-in graphics ব্যবহার হবে, খরচ কমবে।`);
  if (parts.monitor) why.push(`Monitor সহ সম্পূর্ণ setup।`);
  for(const t of periTypes) if(parts[t]) why.push(`${t==='keyboard'?'Keyboard':t==='mouse'?'Mouse':'Sound system'}: ${parts[t].name} — budget-এর মধ্যে catalog থেকে বাছাই, total-এ যোগ করা।`);
  if (parts.psu) why.push(`PSU: ${parts.psu.name} — আনুমানিক ${watt}W load-এর জন্য ${psu}W+ recommended, তাই এটা বাছাই করা।`);
  else why.push(`আনুমানিক ${watt}W লাগবে — ${psu}W বা তার বেশি ভালো মানের PSU আলাদা কিনতে হবে।`);
  if (parts.case) why.push(`Casing: ${parts.case.name} — সব part বসবে এমন mid-tower case সহ complete build।`);
  return { ...best, budget, purpose, watt, psu, why,
    remaining: budget - total, fallback: usingFallback };
}

// Original advisor also returned laptop alternatives within the same budget.
export function laptopAlternatives(products, { minBudget=0, maxBudget=Infinity, purpose='general', details='' } = {}) {
  const pool = mergedPool(products)
    .filter(p => p.category==='laptop' && p.price>=minBudget && p.price<=maxBudget && (Number(p.stock??1))>0);
  const d = (details||'').toLowerCase();
  const scored = pool.map(p => {
    const n = name(p) + ' ' + String(p.shortDescription||'').toLowerCase();
    let s = Math.log10(Math.max(Number(p.price)||1,1))*10 + (Number(p.rating)||4.5)*2;
    if (purpose==='gaming' && /rtx|gtx|gaming|victus|nitro|tuf|legion|loq/.test(n)) s+=14;
    if (purpose==='video' && /rtx|i7|ryzen 7|32gb|16gb/.test(n)) s+=10;
    if (purpose==='programming' && /16gb|32gb|i7|ryzen 7/.test(n)) s+=8;
    if (['office','student','general'].includes(purpose) && /i3|i5|ryzen 5|core 3|core 5/.test(n)) s+=6;
    if (/portab|light|thin|travel|carry/.test(d) && /14|slim|light|zenbook|swift/.test(n)) s+=8;
    if (/big screen|17|16 inch|large/.test(d) && /16|17/.test(n)) s+=8;
    if (/14/.test(d) && /14/.test(n)) s+=6;
    if (/15/.test(d) && /15/.test(n)) s+=6;
    const reason = purpose==='gaming' ? 'Gaming-capable laptop in your budget — portable alternative to the desktop build.'
      : purpose==='video' ? 'Strong CPU/RAM for editing on the go, within your budget.'
      : purpose==='programming' ? 'Enough RAM and CPU for coding and multitasking, within your budget.'
      : 'Balanced laptop for your use and budget — portable alternative to the desktop build.';
    return { product:p, reason, score:s };
  }).sort((a,b)=>b.score-a.score);
  // spread: best overall + cheaper + premium-ish, de-duplicated
  const picks=[]; const seen=new Set();
  for (const c of [scored[0], [...scored].sort((a,b)=>a.product.price-b.product.price)[0], scored[1]]) {
    if (c && !seen.has(c.product.slug)) { seen.add(c.product.slug); picks.push({product:c.product, reason:c.reason}); }
  }
  return picks.slice(0,3);
}
