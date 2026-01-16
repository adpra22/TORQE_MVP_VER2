// Logo Options for TorQE - Preview different concepts

export const LogoOption1 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // T with integrated checkmark
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path
      d="M12 14H36V20H27V36H21V20H12V14Z"
      fill="white"
    />
    <path
      d="M32 26L36 30L44 18"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LogoOption2 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Shield with T and checkmark
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path
      d="M24 6L38 12V22C38 31.33 32.08 39.92 24 42C15.92 39.92 10 31.33 10 22V12L24 6Z"
      fill="white"
      fillOpacity="0.2"
      stroke="white"
      strokeWidth="2"
    />
    <path d="M17 16H31V20H26V32H22V20H17V16Z" fill="white" />
    <circle cx="34" cy="34" r="8" fill="#22c55e" />
    <path d="M30 34L33 37L38 31" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoOption3 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Circular quality seal with T
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <circle cx="24" cy="24" r="16" stroke="white" strokeWidth="2" strokeDasharray="4 2" />
    <circle cx="24" cy="24" r="12" fill="white" fillOpacity="0.2" />
    <path d="M17 16H31V20H26V32H22V20H17V16Z" fill="white" />
    <path d="M20 36L24 40L28 36" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 12L24 8L28 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoOption4 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Modern T with data quality bars
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M10 12H28V17H21V36H17V17H10V12Z" fill="white" />
    <rect x="30" y="24" width="5" height="12" rx="1" fill="white" fillOpacity="0.5" />
    <rect x="36" y="18" width="5" height="18" rx="1" fill="white" fillOpacity="0.7" />
    <rect x="36" y="28" width="5" height="8" rx="1" fill="#22c55e" />
    <circle cx="38.5" cy="14" r="3" fill="#22c55e" />
    <path d="M37 14L38.5 15.5L41 12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoOption5 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Hexagon tech style with TQ
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path
      d="M24 6L40 15V33L24 42L8 33V15L24 6Z"
      fill="white"
      fillOpacity="0.15"
      stroke="white"
      strokeWidth="1.5"
    />
    <path d="M14 16H26V20H22V32H18V20H14V16Z" fill="white" />
    <circle cx="32" cy="28" r="7" stroke="white" strokeWidth="2" />
    <path d="M36 32L40 36" stroke="white" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const LogoOption6 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Minimal T with corner checkmark badge
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M12 12H36V19H27V38H21V19H12V12Z" fill="white" />
    <circle cx="38" cy="10" r="8" fill="#22c55e" />
    <path d="M34 10L37 13L42 7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoOption7 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Stacked layers with T - represents data validation layers
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M8 32L24 40L40 32" stroke="white" strokeOpacity="0.3" strokeWidth="2" />
    <path d="M8 26L24 34L40 26" stroke="white" strokeOpacity="0.5" strokeWidth="2" />
    <path d="M8 20L24 28L40 20L24 12L8 20Z" fill="white" fillOpacity="0.2" stroke="white" strokeWidth="2" />
    <path d="M20 17H28V19H25V25H23V19H20V17Z" fill="white" />
  </svg>
);

export const LogoOption8 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Bold T with integrated quality ring
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M8 10H40V18H28V40H20V18H8V10Z" fill="white" />
    <circle cx="36" cy="36" r="9" fill={color} stroke="white" strokeWidth="3" />
    <path d="M32 36L35 39L41 33" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// SLICED SHIELD VARIATIONS - Based on user preference

export const SlicedShieldV1 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Original sliced shield with T cutout
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.95" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    <path d="M20 10.5H28V12.5H25V17H23V12.5H20V10.5Z" fill={color} />
  </svg>
);

export const SlicedShieldV2 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield with checkmark badge
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 6L38 11V13L24 18L10 13V11L24 6Z" fill="white" fillOpacity="0.95" />
    <path d="M24 18L38 13V19L24 24L10 19V13L24 18Z" fill="white" fillOpacity="0.6" />
    <path d="M24 24L38 19V26C38 30 34 35 24 39C14 35 10 30 10 26V19L24 24Z" fill="white" fillOpacity="0.35" />
    <path d="M20 8.5H28V10.5H25V15H23V10.5H20V8.5Z" fill={color} />
    {/* Check badge */}
    <circle cx="37" cy="37" r="8" fill="#22c55e" />
    <path d="M33 37L36 40L42 34" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SlicedShieldV3 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield - bolder T, no cutout
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 10L36 14V16L24 20L12 16V14L24 10Z" fill="white" fillOpacity="0.3" />
    <path d="M24 20L36 16V21L24 25L12 21V16L24 20Z" fill="white" fillOpacity="0.2" />
    <path d="M24 25L36 21V26C36 29 33 33 24 36C15 33 12 29 12 26V21L24 25Z" fill="white" fillOpacity="0.15" />
    {/* Bold T on top */}
    <path d="M15 13H33V19H27V37H21V19H15V13Z" fill="white" />
  </svg>
);

export const SlicedShieldV4 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield with integrated checkmark in top layer
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.95" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    {/* Checkmark cut into top layer */}
    <path d="M18 11L22 15L30 9" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SlicedShieldV5 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield - 4 layers, more gradient depth
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 6L40 12V14L24 19L8 14V12L24 6Z" fill="white" fillOpacity="1" />
    <path d="M24 19L40 14V18L24 23L8 18V14L24 19Z" fill="white" fillOpacity="0.7" />
    <path d="M24 23L40 18V23L24 28L8 23V18L24 23Z" fill="white" fillOpacity="0.45" />
    <path d="M24 28L40 23V28C40 33 34 39 24 42C14 39 8 33 8 28V23L24 28Z" fill="white" fillOpacity="0.25" />
  </svg>
);

export const SlicedShieldV6 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield with "DQ" (Data Quality) subtle
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.95" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    {/* T + Q combined mark */}
    <path d="M16 9H24V11H21V16H19V11H16V9Z" fill={color} />
    <circle cx="29" cy="12" r="4" stroke={color} strokeWidth="2" fill="none" />
    <path d="M31 14L34 17" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const SlicedShieldV7 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield - glowing/modern with subtle outer glow effect
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Subtle glow behind */}
    <path d="M24 10L36 14V16L24 20L12 16V14L24 10Z" fill="white" fillOpacity="0.15" />
    {/* Main layers */}
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.65" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    {/* Minimal T */}
    <path d="M21 10H27V11.5H25V16H23V11.5H21V10Z" fill={color} />
  </svg>
);

export const SlicedShieldV8 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield with ascending check marks (validation stages)
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.95" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    {/* Three small checks representing validation stages */}
    <path d="M18 11L20 13L24 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 18L20 20L24 16" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 26L22 28L26 24" stroke="white" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SlicedShieldV9 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Ultra clean - just layers, no extras
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    <path d="M24 7L40 13V15L24 21L8 15V13L24 7Z" fill="white" />
    <path d="M24 21L40 15V22L24 28L8 22V15L24 21Z" fill="white" fillOpacity="0.55" />
    <path d="M24 28L40 22V29C40 34 34 40 24 43C14 40 8 34 8 29V22L24 28Z" fill="white" fillOpacity="0.25" />
  </svg>
);

export const SlicedShieldV10 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Sliced shield with outline accent
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Outline shield behind */}
    <path
      d="M24 5L42 12V25C42 34 35 42 24 45C13 42 6 34 6 25V12L24 5Z"
      stroke="white"
      strokeWidth="1"
      strokeOpacity="0.3"
      fill="none"
    />
    {/* Solid layers */}
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.3" />
  </svg>
);

// NEW COMBINED OPTIONS - Shield + Data Layers

export const LogoCombined1 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Shield with layered data lines inside
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Shield outline */}
    <path
      d="M24 6L40 12V24C40 33.33 33.08 41.92 24 44C14.92 41.92 8 33.33 8 24V12L24 6Z"
      fill="white"
      fillOpacity="0.15"
      stroke="white"
      strokeWidth="2"
    />
    {/* Data layers inside shield */}
    <path d="M14 28L24 32L34 28" stroke="white" strokeOpacity="0.4" strokeWidth="1.5" />
    <path d="M14 24L24 28L34 24" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" />
    <path d="M14 20L24 24L34 20L24 16L14 20Z" fill="white" fillOpacity="0.3" stroke="white" strokeWidth="1.5" />
    {/* T on top layer */}
    <path d="M20 17H28V19H25V24H23V19H20V17Z" fill="white" />
    {/* Check badge */}
    <circle cx="36" cy="36" r="7" fill="#22c55e" />
    <path d="M33 36L35 38L40 33" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoCombined2 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Stacked shields with T
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Back shield layer */}
    <path
      d="M24 10L36 14V22C36 28.5 31.5 34.5 24 36C16.5 34.5 12 28.5 12 22V14L24 10Z"
      fill="white"
      fillOpacity="0.2"
    />
    {/* Middle shield layer */}
    <path
      d="M24 8L38 13V23C38 30.5 32.5 37.5 24 40C15.5 37.5 10 30.5 10 23V13L24 8Z"
      fill="white"
      fillOpacity="0.15"
    />
    {/* Front shield */}
    <path
      d="M24 6L40 12V24C40 32.5 33.5 40 24 43C14.5 40 8 32.5 8 24V12L24 6Z"
      stroke="white"
      strokeWidth="2"
      fill="none"
    />
    {/* T */}
    <path d="M16 16H32V21H26V34H22V21H16V16Z" fill="white" />
  </svg>
);

export const LogoCombined3 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Shield with horizontal validation layers
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Shield */}
    <path
      d="M24 6L40 12V24C40 33.33 33.08 41.92 24 44C14.92 41.92 8 33.33 8 24V12L24 6Z"
      fill="white"
      fillOpacity="0.1"
      stroke="white"
      strokeWidth="2"
    />
    {/* Horizontal layers */}
    <rect x="14" y="14" width="20" height="4" rx="1" fill="white" fillOpacity="0.9" />
    <rect x="14" y="20" width="20" height="4" rx="1" fill="white" fillOpacity="0.6" />
    <rect x="16" y="26" width="16" height="4" rx="1" fill="white" fillOpacity="0.4" />
    <rect x="18" y="32" width="12" height="4" rx="1" fill="white" fillOpacity="0.25" />
    {/* Check */}
    <circle cx="36" cy="36" r="7" fill="#22c55e" />
    <path d="M33 36L35 38L40 33" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LogoCombined4 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Abstract layered shield - modern/minimal
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Layered shield slices */}
    <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.9" />
    <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6" />
    <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35" />
    {/* T cutout effect */}
    <path d="M20 11H28V13H25V18H23V13H20V11Z" fill={color} />
  </svg>
);

export const LogoCombined5 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Shield outline with data cube/layers
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Shield outline only */}
    <path
      d="M24 6L40 12V24C40 33.33 33.08 41.92 24 44C14.92 41.92 8 33.33 8 24V12L24 6Z"
      stroke="white"
      strokeWidth="2"
      strokeOpacity="0.5"
      fill="none"
    />
    {/* 3D Data cube/layers in center */}
    <path d="M24 14L34 19V29L24 34L14 29V19L24 14Z" fill="white" fillOpacity="0.2" />
    <path d="M24 14L34 19L24 24L14 19L24 14Z" fill="white" />
    <path d="M24 24V34L14 29V19L24 24Z" fill="white" fillOpacity="0.7" />
    <path d="M24 24V34L34 29V19L24 24Z" fill="white" fillOpacity="0.5" />
    {/* T on top face */}
    <path d="M20 16.5H28V18H25V22H23V18H20V16.5Z" fill={color} />
  </svg>
);

export const LogoCombined6 = ({ size = 48, color = "#ea580c" }: { size?: number; color?: string }) => (
  // Modern shield with ascending bars (quality improving)
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="48" rx="12" fill={color} />
    {/* Shield */}
    <path
      d="M24 6L40 12V24C40 33.33 33.08 41.92 24 44C14.92 41.92 8 33.33 8 24V12L24 6Z"
      fill="white"
      fillOpacity="0.15"
      stroke="white"
      strokeWidth="2"
    />
    {/* T */}
    <path d="M13 13H27V17H22V28H18V17H13V13Z" fill="white" />
    {/* Ascending quality bars */}
    <rect x="29" y="26" width="4" height="8" rx="1" fill="white" fillOpacity="0.5" />
    <rect x="34" y="22" width="4" height="12" rx="1" fill="white" fillOpacity="0.7" />
    <circle cx="36" cy="18" r="3" fill="#22c55e" />
    <path d="M34.5 18L35.5 19L38 16" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Preview component to show all options
export default function LogoOptionsPreview() {
  const slicedVariations = [
    { Component: SlicedShieldV1, name: "V1: T Cutout", desc: "Original with T negative space" },
    { Component: SlicedShieldV2, name: "V2: + Check Badge", desc: "With green validation badge" },
    { Component: SlicedShieldV3, name: "V3: Bold T", desc: "Prominent T, subtle layers" },
    { Component: SlicedShieldV4, name: "V4: Check Cutout", desc: "Checkmark cut into top layer" },
    { Component: SlicedShieldV5, name: "V5: 4 Layers", desc: "More depth, 4 validation tiers" },
    { Component: SlicedShieldV6, name: "V6: T+Q Mark", desc: "T and Q (Quality) symbols" },
    { Component: SlicedShieldV7, name: "V7: Glow", desc: "Subtle glow effect, small T" },
    { Component: SlicedShieldV8, name: "V8: 3 Checks", desc: "Validation stages checkmarks" },
    { Component: SlicedShieldV9, name: "V9: Ultra Clean", desc: "Just layers, nothing else" },
    { Component: SlicedShieldV10, name: "V10: Outlined", desc: "With outer shield outline" },
  ];

  const combinedOptions = [
    { Component: LogoCombined1, name: "Shield + Layers", desc: "Shield with isometric data layers" },
    { Component: LogoCombined2, name: "Stacked Shields", desc: "Multiple shield layers with T" },
    { Component: LogoCombined3, name: "Validation Bars", desc: "Shield with horizontal tiers" },
    { Component: LogoCombined4, name: "Sliced Shield", desc: "Modern layered shield slices" },
    { Component: LogoCombined5, name: "Data Cube", desc: "Shield with 3D data cube" },
    { Component: LogoCombined6, name: "Quality Ascent", desc: "Shield + T + rising quality" },
  ];

  const options = [
    { Component: LogoOption1, name: "T + Checkmark", desc: "Clean T with validation check" },
    { Component: LogoOption2, name: "Shield + T", desc: "Security/quality shield" },
    { Component: LogoOption3, name: "Quality Seal", desc: "Circular certification badge" },
    { Component: LogoOption4, name: "T + Data Bars", desc: "Analytics/quality metrics" },
    { Component: LogoOption5, name: "Hexagon Tech", desc: "Modern tech with T+Q" },
    { Component: LogoOption6, name: "T + Badge", desc: "Minimal with corner badge" },
    { Component: LogoOption7, name: "Data Layers", desc: "Stacked validation layers" },
    { Component: LogoOption8, name: "Bold T + Ring", desc: "Bold T with quality check" },
  ];

  return (
    <div className="p-8 bg-slate-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-2">TorQE Logo Options</h1>
      <p className="text-slate-600 mb-8">SVG logos - fully customizable colors and sizes</p>

      {/* SLICED SHIELD VARIATIONS - Featured */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-2 text-orange-600">Sliced Shield Variations</h2>
        <p className="text-slate-500 mb-6">10 variations based on the layered shield concept</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {slicedVariations.map(({ Component, name, desc }, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border-2 border-orange-200 hover:shadow-lg hover:border-orange-400 transition-all cursor-pointer">
              <div className="flex justify-center mb-3">
                <Component size={64} />
              </div>
              <h3 className="font-semibold text-center text-slate-800 text-sm">{name}</h3>
              <p className="text-[11px] text-center text-slate-500 mt-1">{desc}</p>
              {/* Size variants */}
              <div className="flex justify-center items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                <Component size={24} />
                <Component size={16} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dark background preview - Sliced */}
      <div className="mb-12 bg-slate-900 rounded-xl p-6">
        <h2 className="text-white font-semibold mb-4">Sliced Shield on Dark Background</h2>
        <div className="flex flex-wrap gap-5">
          {slicedVariations.map(({ Component, name }, i) => (
            <div key={i} className="text-center">
              <Component size={48} />
              <p className="text-white/50 text-[10px] mt-2">{name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Color variations for sliced shield */}
      <div className="mb-12 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <h2 className="font-semibold mb-4">Color Variations (Top Picks)</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="text-center">
            <SlicedShieldV4 size={56} color="#ea580c" />
            <p className="text-[10px] text-slate-400 mt-1">Orange</p>
          </div>
          <div className="text-center">
            <SlicedShieldV4 size={56} color="#2563eb" />
            <p className="text-[10px] text-slate-400 mt-1">Blue</p>
          </div>
          <div className="text-center">
            <SlicedShieldV4 size={56} color="#7c3aed" />
            <p className="text-[10px] text-slate-400 mt-1">Purple</p>
          </div>
          <div className="text-center">
            <SlicedShieldV9 size={56} color="#ea580c" />
            <p className="text-[10px] text-slate-400 mt-1">Clean Orange</p>
          </div>
          <div className="text-center">
            <SlicedShieldV9 size={56} color="#059669" />
            <p className="text-[10px] text-slate-400 mt-1">Green</p>
          </div>
          <div className="text-center">
            <SlicedShieldV2 size={56} color="#ea580c" />
            <p className="text-[10px] text-slate-400 mt-1">+ Badge</p>
          </div>
          <div className="text-center">
            <SlicedShieldV5 size={56} color="#ea580c" />
            <p className="text-[10px] text-slate-400 mt-1">4 Layers</p>
          </div>
        </div>
      </div>

      {/* Previous Combined Options */}
      <div className="mb-12">
        <h2 className="text-lg font-semibold mb-4 text-slate-400">Previous Combined Options</h2>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {combinedOptions.map(({ Component, name }, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div className="flex justify-center mb-2">
                <Component size={48} />
              </div>
              <p className="text-xs text-center text-slate-500">{name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Original options - collapsed */}
      <details className="mb-8">
        <summary className="text-lg font-semibold mb-4 text-slate-400 cursor-pointer">Original Options (click to expand)</summary>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {options.map(({ Component, name, desc }, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div className="flex justify-center mb-3">
                <Component size={48} />
              </div>
              <h3 className="font-medium text-center text-slate-700 text-sm">{name}</h3>
              <p className="text-xs text-center text-slate-400 mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
