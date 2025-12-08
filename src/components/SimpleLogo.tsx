import React from 'react';

interface SimpleLogoProps {
  variant?: 'full' | 'icon' | 'horizontal' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function SimpleLogo({ variant = 'full', size = 'md', className = '' }: SimpleLogoProps) {
  const sizes = {
    sm: { width: 80, height: 32, iconSize: 24 },
    md: { width: 140, height: 40, iconSize: 32 },
    lg: { width: 180, height: 50, iconSize: 40 },
    xl: { width: 220, height: 60, iconSize: 48 }
  };

  const { width, height, iconSize } = sizes[size];

  // Icon-only version (passport stamp design)
  if (variant === 'icon') {
    return (
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Passport book outline */}
        <rect
          x="4"
          y="6"
          width="24"
          height="20"
          rx="2"
          fill="#2d5016"
          stroke="#d2691e"
          strokeWidth="1.5"
        />
        
        {/* Passport pages */}
        <rect x="6" y="8" width="20" height="1" fill="#f5f3f0" opacity="0.8" />
        <rect x="6" y="11" width="20" height="1" fill="#f5f3f0" opacity="0.6" />
        <rect x="6" y="14" width="20" height="1" fill="#f5f3f0" opacity="0.4" />
        
        {/* Trade arrows (simple exchange symbol) */}
        <g stroke="#d2691e" strokeWidth="2" fill="none">
          <path d="M12 18 L16 21 L16 19 L20 19" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 22 L16 19 L16 21 L12 21" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    );
  }

  // Compact version
  if (variant === 'compact') {
    return (
      <svg
        width={width * 0.8}
        height={height}
        viewBox="0 0 110 40"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Passport icon */}
        <rect
          x="2"
          y="8"
          width="20"
          height="24"
          rx="2"
          fill="#2d5016"
          stroke="#d2691e"
          strokeWidth="1"
        />
        <rect x="4" y="12" width="16" height="1" fill="#f5f3f0" opacity="0.8" />
        <rect x="4" y="16" width="16" height="1" fill="#f5f3f0" opacity="0.6" />
        
        {/* Trade arrows */}
        <g stroke="#d2691e" strokeWidth="1.5" fill="none">
          <path d="M8 22 L12 24 L12 23 L14 23" strokeLinecap="round" />
          <path d="M14 26 L12 24 L12 25 L8 25" strokeLinecap="round" />
        </g>
        
        {/* Text */}
        <text
          x="28"
          y="18"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="12"
          fontWeight="700"
          fill="#2d5016"
        >
          TradePassport
        </text>
        <text
          x="28"
          y="28"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="7"
          fontWeight="400"
          fill="#8b4513"
          letterSpacing="1px"
        >
          GLOBAL MARKETPLACE
        </text>
      </svg>
    );
  }

  // Horizontal version
  if (variant === 'horizontal') {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 180 50"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Passport book */}
        <rect
          x="5"
          y="8"
          width="28"
          height="34"
          rx="3"
          fill="#2d5016"
          stroke="#d2691e"
          strokeWidth="1.5"
        />
        
        {/* Passport details */}
        <rect x="8" y="13" width="22" height="1.5" fill="#f5f3f0" opacity="0.8" />
        <rect x="8" y="17" width="22" height="1.5" fill="#f5f3f0" opacity="0.6" />
        <rect x="8" y="21" width="22" height="1.5" fill="#f5f3f0" opacity="0.4" />
        
        {/* Trade symbol */}
        <g stroke="#d2691e" strokeWidth="2.5" fill="none">
          <path d="M12 28 L18 32 L18 30 L24 30" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 35 L18 32 L18 34 L12 34" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        
        {/* Brand text */}
        <g transform="translate(45, 0)">
          <text
            x="0"
            y="22"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="16"
            fontWeight="700"
            fill="#2d5016"
          >
            Trade
          </text>
          <text
            x="48"
            y="22"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="16"
            fontWeight="700"
            fill="#d2691e"
          >
            Passport
          </text>
          <text
            x="0"
            y="35"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="9"
            fontWeight="400"
            fill="#8b4513"
            letterSpacing="2px"
          >
            GLOBAL MARKETPLACE
          </text>
        </g>
      </svg>
    );
  }

  // Full version (default)
  return (
    <svg
      width={width}
      height={height * 1.4}
      viewBox="0 0 140 56"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Passport book */}
      <g transform="translate(10, 5)">
        <rect
          x="0"
          y="0"
          width="32"
          height="42"
          rx="4"
          fill="#2d5016"
          stroke="#d2691e"
          strokeWidth="2"
        />
        
        {/* Passport spine */}
        <rect x="0" y="0" width="4" height="42" rx="4" fill="#1f3810" />
        
        {/* Passport pages */}
        <rect x="6" y="6" width="22" height="2" fill="#f5f3f0" opacity="0.9" />
        <rect x="6" y="10" width="22" height="2" fill="#f5f3f0" opacity="0.7" />
        <rect x="6" y="14" width="22" height="2" fill="#f5f3f0" opacity="0.5" />
        
        {/* Trade arrows (exchange symbol) */}
        <g stroke="#d2691e" strokeWidth="3" fill="none">
          <path d="M8 24 L16 30 L16 27 L24 27" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 33 L16 30 L16 33 L8 33" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        
        {/* Small globe/connection dots */}
        <circle cx="20" cy="36" r="1.5" fill="#d2691e" />
        <circle cx="16" cy="38" r="1" fill="#d2691e" opacity="0.7" />
        <circle cx="12" cy="36" r="1" fill="#d2691e" opacity="0.5" />
      </g>
      
      {/* Brand text */}
      <g transform="translate(55, 5)">
        <text
          x="0"
          y="18"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="14"
          fontWeight="800"
          fill="#2d5016"
          letterSpacing="-0.5px"
        >
          Trade
        </text>
        <text
          x="0"
          y="32"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="14"
          fontWeight="800"
          fill="#d2691e"
          letterSpacing="-0.5px"
        >
          Passport
        </text>
        <text
          x="0"
          y="44"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="8"
          fontWeight="400"
          fill="#8b4513"
          letterSpacing="1px"
        >
          GLOBAL MARKETPLACE
        </text>
      </g>
    </svg>
  );
}

// Standalone components for specific use cases
export function SimpleLogoIcon({ size = 32, className = '' }: { size?: number; className?: string }) {
  return <SimpleLogo variant="icon" className={className} />;
}

export function SimpleLogoHorizontal({ className = '' }: { className?: string }) {
  return <SimpleLogo variant="horizontal" className={className} />;
}

export function SimpleLogoCompact({ className = '' }: { className?: string }) {
  return <SimpleLogo variant="compact" className={className} />;
}