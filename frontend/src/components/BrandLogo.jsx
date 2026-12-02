const logos={
  dark:'/TechShop_Dark.png',
  icon:'/TechShop_icon.png',
  light:'/TechShop_light.png',
  white:'/TechShop_white.png'
};

export default function BrandLogo({variant='dark',className='',alt='TechShop BD'}){
  return <img className={className} src={logos[variant]} alt={alt}/>;
}
