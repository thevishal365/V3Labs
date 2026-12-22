import { memo } from 'react'

// Fine crossing strands on a shared coordinate system. No motion or canvas loop.
export const Wave = memo(function Wave() {
  return (
    <svg
      aria-hidden="true"
      className="wave"
      viewBox="0 0 1440 680"
      preserveAspectRatio="none"
      fill="none"
    >
      <defs>
        <linearGradient id="strand" x1="0%" x2="100%" y1="0%" y2="0%">
          <stop offset="0" stopColor="#3b82f6" stopOpacity="0" />
          <stop offset=".35" stopColor="#3b82f6" stopOpacity=".38" />
          <stop offset=".72" stopColor="#16b7c5" stopOpacity=".42" />
          <stop offset="1" stopColor="#2776fb" stopOpacity=".54" />
        </linearGradient>
        <pattern id="dot-grid" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#438aff" opacity=".25" />
        </pattern>
        <linearGradient id="fade">
          <stop offset=".26" stopColor="white" stopOpacity="0" />
          <stop offset=".7" stopColor="white" />
        </linearGradient>
        <mask id="veil">
          <rect width="1440" height="680" fill="url(#fade)" />
        </mask>
      </defs>
      <rect width="1440" height="680" fill="url(#dot-grid)" mask="url(#veil)" />
      <g stroke="url(#strand)" strokeWidth="1">
        {Array.from({ length: 31 }, (_, i) => (
          <path
            key={i}
            opacity={0.6 - i * 0.012}
            d={`M 235 ${693 + i * 3} C 550 ${738 - i * 7}, 633 ${442 + i * 11}, 805 ${440 + i * 6} S 1160 ${595 - i * 14}, 1490 ${50 + i * 9}`}
          />
        ))}
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            strokeDasharray="1 5"
            strokeLinecap="round"
            opacity=".75"
            d={`M 350 ${740 - i * 4} C 730 ${760 - i * 22}, 785 ${220 + i * 35}, 1030 ${250 + i * 10} S 1330 ${430 - i * 22}, 1510 ${120 + i * 9}`}
          />
        ))}
      </g>
    </svg>
  )
})
