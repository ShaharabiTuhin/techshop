import LoadingAnimation from './LoadingAnimation';
// His actual Lottie loading animation (frontend/src/assets/
// techshop-loading.json via LottiePlayer), logo-pulse fallback inside
// LoadingAnimation if it fails. Route progress bar lives in App.jsx.
export default function LoadingScreen(){
  return <div className="loading-screen" aria-label="TechShop BD loading">
    <LoadingAnimation label="Loading TechShop BD…" size={280}/>
    <div className="loading-bar" aria-hidden="true"><span/></div>
  </div>;
}
