// TorQE Logo Component - Sliced Shield V1
// Use this component throughout the app for consistent branding

interface TorqeLogoProps {
  size?: number;
  color?: string;
  variant?: 'default' | 'white' | 'icon-only';
  className?: string;
}

export function TorqeLogo({
  size = 48,
  color = "#ea580c",
  variant = 'default',
  className = ""
}: TorqeLogoProps) {
  if (variant === 'white') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <path d="M24 4L44 11V13L24 20L4 13V11L24 4Z" fill="white" fillOpacity="0.95"/>
        <path d="M24 20L44 13V21L24 28L4 21V13L24 20Z" fill="white" fillOpacity="0.6"/>
        <path d="M24 28L44 21V30C44 36 36 44 24 48C12 44 4 36 4 30V21L24 28Z" fill="white" fillOpacity="0.35"/>
        <path d="M18 7H30V10H26V17H22V10H18V7Z" fill="currentColor"/>
      </svg>
    );
  }

  if (variant === 'icon-only') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <path d="M24 4L44 11V13L24 20L4 13V11L24 4Z" fill={color} fillOpacity="0.95"/>
        <path d="M24 20L44 13V21L24 28L4 21V13L24 20Z" fill={color} fillOpacity="0.6"/>
        <path d="M24 28L44 21V30C44 36 36 44 24 48C12 44 4 36 4 30V21L24 28Z" fill={color} fillOpacity="0.35"/>
        <path d="M18 7H30V10H26V17H22V10H18V7Z" fill="white"/>
      </svg>
    );
  }

  // Default - with background
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="48" height="48" rx="12" fill={color}/>
      <path d="M24 8L38 13V15L24 20L10 15V13L24 8Z" fill="white" fillOpacity="0.95"/>
      <path d="M24 20L38 15V21L24 26L10 21V15L24 20Z" fill="white" fillOpacity="0.6"/>
      <path d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z" fill="white" fillOpacity="0.35"/>
      <path d="M20 10.5H28V12.5H25V17H23V12.5H20V10.5Z" fill={color}/>
    </svg>
  );
}

// Animated spinner version
export function TorqeSpinner({
  size = 48,
  color = "#ea580c",
  className = ""
}: Omit<TorqeLogoProps, 'variant'>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="48" height="48" rx="12" fill={color}/>
      <path
        d="M24 8L38 13V15L24 20L10 15V13L24 8Z"
        fill="white"
        className="animate-pulse"
        style={{ animationDelay: '0ms' }}
      />
      <path
        d="M24 20L38 15V21L24 26L10 21V15L24 20Z"
        fill="white"
        fillOpacity="0.6"
        className="animate-pulse"
        style={{ animationDelay: '150ms' }}
      />
      <path
        d="M24 26L38 21V27C38 31 34 36 24 40C14 36 10 31 10 27V21L24 26Z"
        fill="white"
        fillOpacity="0.35"
        className="animate-pulse"
        style={{ animationDelay: '300ms' }}
      />
    </svg>
  );
}

export default TorqeLogo;
