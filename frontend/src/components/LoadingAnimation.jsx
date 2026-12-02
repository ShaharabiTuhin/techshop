import {lazy,Suspense} from 'react';

const LottiePlayer=lazy(()=>import('./LottiePlayer'));

export default function LoadingAnimation({label='Loading...',size=280}){
  return <div className="loading-animation" role="status" aria-live="polite">
    <Suspense fallback={<span aria-hidden="true" style={{display:'block',width:size,height:size,maxWidth:'100%'}}/>}>
      <LottiePlayer size={size}/>
    </Suspense>
    <span>{label}</span>
  </div>;
}
