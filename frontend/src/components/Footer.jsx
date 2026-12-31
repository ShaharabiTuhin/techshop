import {Link} from 'react-router-dom';
import Logo from './Logo';
import {useState} from 'react';
import {THEMES,DEFAULT_THEME,applyTheme,savedTheme,palette} from '../lib/theme';

export default function Footer(){
  const [theme,setTheme]=useState(savedTheme);
  const pick=t=>setTheme(applyTheme(t));
  return <footer className="footer tm-footer">
    <div className="tm-foot-brand">
      <span className="footer-logo"><Logo variant={palette(theme.hex)["--theme-on"]==="#ffffff"?"white":"dark"}/></span>
      <p>Genuine tech, official warranty, delivery in 64 districts.</p>
      <p className="tm-foot-contact">Hotline <b>16793</b> (9AM–8PM)<br/>Agrabad, Chattogram • Dhaka</p>
    </div>
    <nav aria-label="Popular categories">
      <b>Popular Categories</b>
      <ul>
        <li><Link to="/shop?category=laptop">Laptop</Link></li>
        <li><Link to="/pc-builder">PC Builder</Link></li>
        <li><Link to="/shop?category=cctv">CCTV Package</Link></li>
        <li><Link to="/shop?category=router">Router & Networking</Link></li>
        <li><Link to="/shop?category=office">Office & Factory IT</Link></li>
        <li><Link to="/shop?category=gadget">Gadget</Link></li>
      </ul>
    </nav>
    <nav aria-label="Customer services">
      <b>Customer Services</b>
      <ul>
        <li><Link to="/orders">Track your order</Link></li>
        <li><Link to="/cart">Your cart</Link></li>
        <li><Link to="/wishlist">Wishlist</Link></li>
        <li><Link to="/feedback">Feedback</Link></li>
        <li><Link to="/login">Customer login</Link></li>
        <li><Link to="/admin/login">Admin login</Link></li>
      </ul>
      
    </nav>
    <div className="theme-picker">
      <div className="theme-picker-head"><b>Website colour</b><span>{theme.name} — text contrast adjusts automatically</span>
        <button type="button" className="theme-reset" onClick={()=>pick(DEFAULT_THEME)}>Reset navy</button></div>
      <div className="theme-swatches" role="group" aria-label="Website colour theme, 62 colours">
        {THEMES.map(t=><button key={t.name} type="button" title={t.name} aria-label={t.name} aria-pressed={theme.hex===t.hex}
          className={'theme-swatch'+(theme.hex===t.hex?' on':'')} style={{background:t.hex}} onClick={()=>pick(t)}/>)}
      </div>
    </div>
    <div className="dev-info">
      <span>Developed by <b>Gazi Shaharabi Anwar Tuhin</b></span>
      <span className="dev-sep" aria-hidden="true">•</span><span>AI Engineer</span>
      <span className="dev-sep" aria-hidden="true">•</span>
      <span className="dev-links">
        <a href="https://www.stuhin.tech/" target="_blank" rel="noopener noreferrer">Portfolio</a>
        <a href="https://github.com/ShaharabiTuhin" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/shaharabi/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </span>
    </div>
    <p className="tm-copy">© {new Date().getFullYear()} TechShop BD. All rights reserved.</p>
  </footer>;
}
