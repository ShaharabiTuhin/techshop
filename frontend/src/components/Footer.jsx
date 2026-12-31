import {Link} from 'react-router-dom';
import Logo from './Logo';

export default function Footer(){
  return <footer className="footer tm-footer">
    <div className="tm-foot-brand">
      <span className="footer-logo"><Logo/></span>
      <p>Laptop, PC, CCTV, networking and office tech — genuine products, official warranty, fast delivery in all 64 districts.</p>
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
      <p className="tm-foot-note">EMI • Cash on delivery • Warranty claim support</p>
    </nav>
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
