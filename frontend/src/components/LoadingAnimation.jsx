import {lazy,Suspense,Component} from 'react';
import BrandLogo from './BrandLogo';

const LottiePlayer=lazy(()=>import('./LottiePlayer'));

// If the Lottie chunk/animation fails, fall back to his logo pulse —
// the loading screen must never break or show an error box.
class LottieBoundary extends Component{
  constructor(p){super(p);this.state={failed:false};}
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export default function LoadingAnimation({label='Loading...',size=280}){
  const fallback=<span className="loading-fallback" style={{width:size,maxWidth:'80vw'}}>
    <BrandLogo variant="dark" className="loading-logo"/>
  </span>;
  return <div className="loading-animation" role="status" aria-live="polite">
    <LottieBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LottiePlayer size={size}/>
      </Suspense>
    </LottieBoundary>
    <span>{label}</span>
  </div>;
}
