export function NeoDollarLogo({ className = 'w-9 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="neoBillGrad" x1="0" y1="0" x2="64" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34C759" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="62" height="38" rx="8" fill="url(#neoBillGrad)" />
      <rect
        x="4.5"
        y="4.5"
        width="55"
        height="31"
        rx="5"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <text
        x="9.5"
        y="15"
        fill="#FFFFFF"
        fillOpacity="0.9"
        fontSize="9"
        fontWeight="800"
        fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
      >
        $
      </text>
      <text
        x="49.5"
        y="31"
        fill="#FFFFFF"
        fillOpacity="0.9"
        fontSize="9"
        fontWeight="800"
        fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
      >
        $
      </text>
      <rect x="17" y="10" width="30" height="20" rx="10" fill="#FFFFFF" fillOpacity="0.2" />
      <text
        x="32"
        y="23.8"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11.5"
        fontWeight="900"
        letterSpacing="1"
        fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
      >
        NEO
      </text>
    </svg>
  );
}
