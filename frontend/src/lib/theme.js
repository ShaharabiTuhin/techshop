// Website colour theme (2026-12-31): colour-wheel picker in the footer.
// 12 hues x 5 shades = 60 colours + black + white = 62, navy default.
// Any colour keeps Laws of UX / contrast: dark surface -> light text,
// light surface -> dark text, computed from WCAG relative luminance.
export const DEFAULT_THEME={name:'Navy (default)',hex:'#0a1253'};
const KEY='ts-theme';
const HUES=[['Red',0],['Red-Orange',20],['Orange',35],['Yellow-Orange',48],['Yellow',58],['Yellow-Green',85],['Green',135],['Blue-Green',175],['Blue',212],['Blue-Purple',252],['Purple',278],['Red-Purple',322]];
const SHADES=[['Dark',24,72],['Deep',36,80],['Pure',48,85],['Bright',60,90],['Soft',74,85]];
const hsl=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')};
export const THEMES=[...HUES.flatMap(([name,h])=>SHADES.map(([shade,l,s])=>({name:`${name} ${shade}`,hex:hsl(h,s,l)}))),{name:'Black',hex:'#111111'},{name:'White',hex:'#ffffff'}];
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
const lum=hex=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};const[r,g,b]=rgb(hex).map(f);return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
// Darken a colour until it reads on a light surface (ink/muted text).
const readableOnLight=(hex,target=7)=>{let c=hex;for(let i=0;i<24&&contrast(c,'#ffffff')<target;i++)c=mix(c,'#000000',.12);return c};
export function palette(hex){
  const on=contrast(hex,'#ffffff')>=contrast(hex,'#000000')?'#ffffff':'#000000';
  const ink=readableOnLight(hex,8), muted=readableOnLight(hex,5.2);
  return{
    '--theme':hex,'--theme-dark':mix(hex,'#000000',.28),'--theme-on':on,
    '--theme-on-soft':mix(on,hex,.05),'--theme-ink':ink,'--theme-muted':muted,
    '--theme-page':mix(hex,'#ffffff',.93),'--theme-tint':mix(hex,'#ffffff',.88),
    '--theme-tint2':mix(hex,'#ffffff',.80),'--theme-line':mix(hex,'#ffffff',.62),
    '--theme-line2':mix(hex,'#ffffff',.42),
    '--blue':readableOnLight(hex,4.6),'--blue-dark':ink,'--cyan':readableOnLight(mix(hex,'#000000',.18),4.6),
    '--ink':ink,'--muted':muted,'--line':mix(hex,'#ffffff',.78),
  };
}
export function applyTheme(theme,save=true){
  const t=theme&&/^#[0-9a-f]{6}$/i.test(theme.hex)?theme:DEFAULT_THEME;
  const root=document.documentElement,p=palette(t.hex);
  Object.entries(p).forEach(([k,v])=>root.style.setProperty(k,v));
  root.dataset.theme=t.name;
  if(save)try{localStorage.setItem(KEY,JSON.stringify(t))}catch{}
  return t;
}
export function savedTheme(){
  try{const t=JSON.parse(localStorage.getItem(KEY));if(t&&/^#[0-9a-f]{6}$/i.test(t.hex))return t}catch{}
  return DEFAULT_THEME;
}
export function initTheme(){return applyTheme(savedTheme(),false)}
