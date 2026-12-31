// Inline logo (no external file dependency — /logo.svg was returning the
// SPA fallback HTML on live, so the <img> broke). Name-based lockup,
// shopping cart as the 'h' in Shop.
export default function Logo({ className = '' }) {
  return (
    <svg className={`brand-logo ${className}`} viewBox="0 0 330 76" role="img" aria-label="TechShop BD"
      xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMid meet">
      <text x="0" y="52" fontFamily="Poppins, Arial, sans-serif" fontSize="46" fontWeight="800" fill="#0b5fa5">TechS</text>
      <g transform="translate(128,18)" fill="none" stroke="#0b5fa5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4h7l5 30h34l5-22H12" />
        <circle cx="18" cy="44" r="4.5" fill="#0b5fa5" stroke="none" />
        <circle cx="42" cy="44" r="4.5" fill="#0b5fa5" stroke="none" />
      </g>
      <text x="188" y="52" fontFamily="Poppins, Arial, sans-serif" fontSize="46" fontWeight="800" fill="#123a5f">op</text>
      <text x="248" y="52" fontFamily="Poppins, Arial, sans-serif" fontSize="46" fontWeight="800" fill="#0b5fa5">BD</text>
    </svg>
  );
}
