// AI PC Build Suggestion — compatibility-aware picker over the shop catalog.
// Works on live API products; FALLBACK_CATALOG (real names/prices from the
// seeded catalog) keeps it working when the backend is offline.

const F = (name, category, price, specs='') => ({
  name, category, price, specs,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
  image: '', fallback: true,
});

export const FALLBACK_CATALOG = [
  F('AMD Athlon 3000G Processor','processor',5200,'2 Cores • Vega Graphics'),
  F('AMD Ryzen 3 3200G Processor','processor',8500,'4 Cores • Vega 8 Graphics'),
  F('AMD Ryzen 5 3400G Processor','processor',12500,'4 Cores • Vega 11 Graphics'),
  F('AMD Ryzen 5 4500 Processor','processor',11500,'6 Cores • No iGPU'),
  F('AMD Ryzen 5 5600G Processor','processor',15900,'6 Cores • Vega 7 Graphics'),
  F('AMD Ryzen 5 5600 Processor','processor',14500,'6 Cores • No iGPU'),
  F('AMD Ryzen 7 5700G Processor','processor',23500,'8 Cores • Vega 8 Graphics'),
  F('AMD Ryzen 5 7600 Processor','processor',23500,'6 Cores • AM5 • DDR5'),
  F('AMD Ryzen 7 7700 Processor','processor',33500,'8 Cores • AM5 • DDR5'),
  F('AMD Ryzen 7 7800X3D Processor','processor',48500,'8 Cores • 3D V-Cache • AM5'),
  F('Intel Celeron G5905 Processor','processor',4500,'2 Cores • UHD Graphics'),
  F('Intel Pentium Gold G6400','processor',6800,'2 Cores • UHD Graphics'),
  F('Intel Core i3-10105 Processor','processor',10500,'4 Cores • UHD Graphics'),
  F('Intel Core i3-12100F Processor','processor',11800,'4 Cores • No iGPU'),
  F('Intel Core i5-12400F Processor','processor',18500,'6 Cores • No iGPU'),
  F('Intel Core i5-13400F Processor','processor',19500,'10 Cores • No iGPU'),
  F('Intel Core i5-14600KF Processor','processor',38000,'14 Cores • No iGPU'),
  F('Intel Core i7-14700K Processor','processor',50000,'20 Cores • UHD Graphics'),
  F('MSI A520M-A Pro Motherboard','motherboard',8200,'AM4 • DDR4'),
  F('Gigabyte B450M DS3H Motherboard','motherboard',10500,'AM4 • DDR4'),
  F('MSI B550M Pro-VDH WiFi','motherboard',14500,'AM4 • DDR4 • WiFi'),
  F('Gigabyte H410M H V3 Motherboard','motherboard',7500,'LGA1200 • DDR4'),
  F('ASUS Prime H510M-K Motherboard','motherboard',8900,'LGA1200 • DDR4'),
  F('MSI Pro H610M-E DDR4','motherboard',10800,'LGA1700 • DDR4'),
  F('Gigabyte H610M H DDR4','motherboard',11500,'LGA1700 • DDR4'),
  F('ASUS Prime B660M-K D4','motherboard',16500,'LGA1700 • DDR4'),
  F('MSI MAG B760 Tomahawk WiFi DDR4','motherboard',27500,'LGA1700 • DDR4 • WiFi'),
  F('Gigabyte B650M K DDR5','motherboard',17800,'AM5 • DDR5'),
  F('MSI B650M-P Pro Motherboard','motherboard',19500,'AM5 • DDR5'),
  F('ASUS TUF Gaming B650M-E WiFi','motherboard',24500,'AM5 • DDR5 • WiFi'),
  F('Team T-Force Vulcan Z 8GB DDR4 3200','ram',2750,'8GB • DDR4 3200'),
  F('Kingston Fury Beast 8GB DDR4 3200MHz','ram',2850,'8GB • DDR4 3200'),
  F('G.Skill Ripjaws V 16GB DDR4 3200','ram',5200,'16GB • DDR4 3200'),
  F('Kingston Fury Beast 16GB DDR4 3200','ram',5450,'16GB • DDR4 3200'),
  F('ADATA XPG Lancer 16GB DDR5 5200','ram',5900,'16GB • DDR5 5200'),
  F('Kingston Fury Beast 16GB DDR5 5600','ram',6500,'16GB • DDR5 5600'),
  F('Team T-Force Delta RGB 32GB DDR5 Kit','ram',13500,'32GB • DDR5'),
  F('Corsair Vengeance RGB 32GB DDR5 6000','ram',14800,'32GB • DDR5 6000'),
  F('Team MP33 256GB NVMe SSD','storage',3200,'256GB • NVMe'),
  F('Kingston NV2 500GB NVMe SSD','storage',4850,'500GB • NVMe'),
  F('WD Blue SN580 500GB NVMe','storage',5500,'500GB • NVMe'),
  F('Crucial P3 Plus 1TB NVMe SSD','storage',8850,'1TB • NVMe'),
  F('Kingston KC3000 1TB NVMe SSD','storage',10400,'1TB • NVMe Gen4'),
  F('Samsung 990 Pro 1TB NVMe SSD','storage',14500,'1TB • NVMe Gen4'),
  F('Crucial T500 2TB NVMe SSD','storage',18500,'2TB • NVMe Gen4'),
  F('Sapphire Pulse RX 6400 4GB','graphics-card',18900,'4GB GDDR6'),
  F('MSI GeForce GTX 1650 4GB GDDR6','graphics-card',21500,'4GB GDDR6'),
  F('Colorful GTX 1660 Super 6GB','graphics-card',28500,'6GB GDDR6'),
  F('PowerColor RX 6600 8GB Fighter','graphics-card',32500,'8GB GDDR6'),
  F('Sapphire Pulse RX 7600 8GB','graphics-card',38900,'8GB GDDR6'),
  F('Colorful RTX 4060 NB EX 8GB','graphics-card',46500,'8GB GDDR6 • DLSS'),
  F('Gigabyte RTX 4060 Ti Gaming OC 8GB','graphics-card',62500,'8GB GDDR6 • DLSS'),
  F('ASUS Dual RTX 4070 Super 12GB','graphics-card',89500,'12GB GDDR6X • DLSS'),
  F('HP V22v 21.5-inch FHD Monitor','monitor',12500,'21.5" • FHD'),
  F('Samsung S22C310 22-inch IPS Monitor','monitor',14500,'22" • IPS • FHD'),
  F('ASUS VA24EHF 24-inch IPS 100Hz','monitor',16800,'24" • IPS • 100Hz'),
  F('Gigabyte G24F 2 24-inch Gaming Monitor','monitor',23500,'24" • 165Hz'),
  F('Dell P2422H 24-inch IPS Monitor','monitor',21500,'24" • IPS • FHD'),
  F('LG UltraGear 27GP850 27-inch QHD','monitor',48500,'27" • QHD • 165Hz'),
];

const name = p => (p.name || '').toLowerCase();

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

export const PURPOSES = [
  ['gaming','🎮 Gaming'],
  ['office','🧑‍💼 Office / Study'],
  ['video','🎬 Video Editing'],
  ['programming','💻 Programming'],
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

export function suggestBuild(products, { budget, purpose='gaming', includeMonitor=false }) {
  const usingFallback = !(Array.isArray(products) && products.length);
  const pool = (usingFallback ? FALLBACK_CATALOG : products)
    .filter(p => p && p.price > 0);
  const by = cat => pool.filter(p => p.category === cat).sort((a,b)=>a.price-b.price);
  const cpus = by('processor').filter(p => cpuInfo(p));
  const boards = by('motherboard').filter(p => boardInfo(p));
  const rams = by('ram'), storages = by('storage').filter(p=>isNVMe(p)||storageGB(p)>=480);
  const gpus = by('graphics-card').filter(p=>!/gt 710|gt 730/.test(name(p)));
  const monitors = by('monitor');
  if (!cpus.length || !boards.length || !rams.length || !storages.length) return null;

  const minRam = purpose==='office' ? 8 : 16;
  const wantGPU = purpose==='gaming' || purpose==='video';
  const weights = {
    gaming:      { processor:1.0, 'graphics-card':2.2, ram:0.7, storage:0.7, motherboard:0.4, monitor:0.8 },
    office:      { processor:1.2, 'graphics-card':0,   ram:0.8, storage:1.0, motherboard:0.4, monitor:1.0 },
    video:       { processor:1.8, 'graphics-card':1.4, ram:1.4, storage:1.3, motherboard:0.4, monitor:0.9 },
    programming: { processor:1.6, 'graphics-card':0.2, ram:1.5, storage:1.2, motherboard:0.4, monitor:0.9 },
  }[purpose] || {};

  let best = null;
  for (const cpu of cpus) {
    const ci = cpuInfo(cpu);
    const okBoards = boards.filter(b => { const bi=boardInfo(b); return bi.socket===ci.socket && bi.ddr===ci.ddr; }).slice(0,3);
    const okRams = rams.filter(r => ramDDR(r)===ci.ddr && ramGB(r)>=minRam);
    if (!okBoards.length || !okRams.length) continue;
    const gpuOpts = wantGPU ? gpus : (ci.igpu ? [null] : gpus.slice(0,4));
    if (wantGPU && !ci.igpu && !gpus.length) continue;
    for (const board of okBoards)
    for (const ram of okRams)
    for (const storage of storages)
    for (const gpu of (wantGPU ? [...gpus, ...(ci.igpu?[null]:[])] : gpuOpts))
    for (const monitor of (includeMonitor ? monitors.slice(0,6) : [null])) {
      const parts = { processor:cpu, motherboard:board, ram, storage,
        ...(gpu?{'graphics-card':gpu}:{}), ...(monitor?{monitor}:{}) };
      const total = Object.values(parts).reduce((s,p)=>s+p.price,0);
      if (total > budget) continue;
      let score = 0;
      for (const [slot,p] of Object.entries(parts)) score += scorePart(p,slot,purpose) * (weights[slot]||0.5);
      // Prefer using most of the budget, but not by overspending on one part.
      score += (total/budget) * 22;
      if (wantGPU && !gpu) score -= purpose==='gaming' ? 26 : 12; // APU-only gaming is a compromise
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
      const gpu = ci.igpu ? null : gpus[0];
      if (!board||!ram||(!ci.igpu&&!gpu)) continue;
      const monitor = includeMonitor ? monitors[0] : null;
      const parts = { processor:cpu, motherboard:board, ram, storage, ...(gpu?{'graphics-card':gpu}:{}), ...(monitor?{monitor}:{}) };
      const total = Object.values(parts).reduce((s,p)=>s+p.price,0);
      if (!cheap || total < cheap.total) cheap = { parts, total, score:0, cpu, ci, overBudget:true };
    }
    best = cheap;
  }
  if (!best) return null;

  const { parts, total, ci } = best;
  const watt = 150 + Object.keys(parts).length*45 + (parts['graphics-card'] ? 120 : 0);
  const psu = Math.ceil(watt*1.4/50)*50;
  const why = [];
  why.push(`${parts.processor.name.replace(/ Processor$/,'')} (${ci.socket}) + ${parts.motherboard.name.replace(/ Motherboard$/,'')} — socket মিলিয়ে বাছাই, ${ci.ddr} RAM support করে।`);
  why.push(`${ramGB(parts.ram)}GB ${ci.ddr} RAM — ${purpose==='office'?'office/study-র জন্য যথেষ্ট':purpose==='gaming'?'gaming-এর জন্য smooth':'multitasking/editing-এর জন্য ভালো'}।`);
  why.push(`${storageGB(parts.storage)>=1024?(storageGB(parts.storage)/1024)+'TB':storageGB(parts.storage)+'GB'} ${isNVMe(parts.storage)?'NVMe SSD — fast boot ও loading':'storage'}।`);
  if (parts['graphics-card']) why.push(`${parts['graphics-card'].name} — ${purpose==='gaming'?'budget-এর সবচেয়ে বড় অংশ GPU-তে, FPS-এর জন্য':'editing/render-এ GPU acceleration-এর জন্য'}।`);
  else why.push(`আলাদা graphics card নেই — processor-এর built-in graphics ব্যবহার হবে, খরচ কমবে।`);
  if (parts.monitor) why.push(`Monitor সহ সম্পূর্ণ setup।`);
  why.push(`আনুমানিক ${watt}W লাগবে — ${psu}W বা তার বেশি ভালো মানের PSU নিন (case + PSU catalog-এ নেই, আলাদা কিনতে হবে)।`);
  return { ...best, budget, purpose, watt, psu, why,
    remaining: budget - total, fallback: usingFallback };
}
