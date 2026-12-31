import logoData from './logoData';
// Restored loading screen (old version had LoadingAnimation/Lottie): logo + progress, brief, reduced-motion safe via CSS.
export default function LoadingScreen(){
  return <div className="loading-screen" role="status" aria-live="polite" aria-label="TechShop BD loading">
    <img className="loading-logo" src={logoData} alt="TechShop BD" width="260"/>
    <div className="loading-bar" aria-hidden="true"><span/></div>
    <p>Loading TechShop BD…</p>
  </div>;
}
