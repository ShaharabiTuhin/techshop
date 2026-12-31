// Tuhin's own designed logo image (see logoData.js — embedded data URI
// generated from frontend/public/logo.png). Used in header AND footer.
// Do not replace with a recreated SVG/text lockup.
import logoData from './logoData';

export default function Logo({ className = '' }) {
  return (
    <img
      className={`brand-logo ${className}`}
      src={logoData}
      alt="TechShop BD"
      width="800"
      height="185"
      decoding="async"
    />
  );
}
