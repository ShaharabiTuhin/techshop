import Lottie from 'lottie-react';
import animationData from '../assets/techshop-loading.json';

export default function LottiePlayer({size}){
  return <Lottie animationData={animationData} loop autoplay aria-hidden="true" style={{width:size,height:size,maxWidth:'100%'}}/>;
}
