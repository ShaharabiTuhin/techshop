// Tuhin's actual repo logos (Media/TechShop_Dark.png / _light / _white /
// _icon), embedded via brandAssets.js so they render live. Header (light
// bg) = dark, footer (blue bg) = white, placeholder/favicon = icon.
import {brandLogos} from './brandAssets';

export default function BrandLogo({variant='dark',className='',alt='TechShop BD'}){
  return <img className={`brand-logo ${className}`} src={brandLogos[variant]||brandLogos.dark}
    alt={alt} width="900" height="256" decoding="async"/>;
}
