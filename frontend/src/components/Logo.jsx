// Thin wrapper over BrandLogo (his actual Media/TechShop_*.png assets).
// Kept so existing imports keep working; no recreated logo here.
import BrandLogo from './BrandLogo';
export default function Logo({variant='dark',className=''}){
  return <BrandLogo variant={variant} className={className}/>;
}
