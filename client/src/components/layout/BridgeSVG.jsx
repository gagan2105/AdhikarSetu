import React from 'react';

export const BridgeSVG = () => {
  return (
    <div className="w-full max-w-[480px] mx-auto select-none" aria-hidden="true">
      <svg
        viewBox="0 0 480 280"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-md"
      >
        {/* Deck */}
        <rect x="30" y="185" width="420" height="14" rx="3" fill="#0B5D3B" />
        <rect x="30" y="199" width="420" height="6" fill="#083F28" />

        {/* Towers */}
        <rect x="80" y="70" width="16" height="130" fill="#083F28" />
        <rect x="384" y="70" width="16" height="130" fill="#083F28" />

        {/* Main Cables */}
        <path d="M88 78 Q240 40 392 78" stroke="#F0A202" strokeWidth="5" fill="none" />
        
        {/* Support Cables */}
        <g stroke="#F0A202" strokeWidth="2.5" opacity="0.8">
          <line x1="88" y1="78" x2="140" y2="185" />
          <line x1="88" y1="78" x2="190" y2="185" />
          <line x1="88" y1="78" x2="240" y2="185" />
          <line x1="392" y1="78" x2="340" y2="185" />
          <line x1="392" y1="78" x2="290" y2="185" />
          <line x1="392" y1="78" x2="240" y2="185" />
        </g>

        {/* Left Milestone: Citizen */}
        <g>
          <rect x="14" y="205" width="120" height="60" rx="8" fill="#B5502E" />
          <text x="74" y="232" textAnchor="middle" fill="#F7F3EA" className="font-display text-[22px] font-semibold">
            CITIZEN
          </text>
          <text x="74" y="252" textAnchor="middle" fill="#F7F3EA" className="font-mono text-[9px] tracking-wide">
            SPEAKS SITUATION
          </text>
        </g>

        {/* Right Milestone: Scheme */}
        <g>
          <rect x="346" y="205" width="120" height="60" rx="8" fill="#3E7CB1" />
          <text x="406" y="232" textAnchor="middle" fill="#F7F3EA" className="font-display text-[22px] font-semibold">
            SCHEME
          </text>
          <text x="406" y="252" textAnchor="middle" fill="#F7F3EA" className="font-mono text-[9px] tracking-wide">
            DRAFT + BENEFIT
          </text>
        </g>

        {/* Cable Topping Ornaments */}
        <circle cx="88" cy="70" r="5" fill="#F0A202" />
        <circle cx="392" cy="70" r="5" fill="#F0A202" />
      </svg>
      <div className="text-center font-mono text-[11px] text-ink-soft mt-2 tracking-wide">
        SETU — the bridge your case crosses, start to finish
      </div>
    </div>
  );
};
export default BridgeSVG;
