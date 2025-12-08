import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon' | 'horizontal' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function Logo({ variant = 'full', size = 'md', className = '' }: LogoProps) {
  const sizes = {
    sm: { width: 80, height: 32, iconSize: 24 },
    md: { width: 120, height: 48, iconSize: 32 },
    lg: { width: 160, height: 64, iconSize: 40 },
    xl: { width: 200, height: 80, iconSize: 48 }
  };

  const { width, height, iconSize } = sizes[size];

  // Icon-only version (for mobile, favicons, etc.)
  if (variant === 'icon') {
    return (
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background circle with African pattern */}
        <circle
          cx="24"
          cy="24"
          r="22"
          fill="#2d5016"
          stroke="#d2691e"
          strokeWidth="2"
        />
        
        {/* African continent silhouette */}
        <path
          d="M24 8c-2 0-4 1-5 3-1.5 0-3 1-3 3 0 1-1 2-2 3-1 1-1 3 0 4 1 1 3 1 4 2 1 1 1 3 2 4 1 1 3 1 4 0 1-1 2-1 3 0 1 1 2 0 3-1 1-1 2-2 3-1 1 1 2 2 3 1 1-1 1-3 0-4-1-1-1-2 0-3 1-1 2-2 2-4 0-2-1-3-2-4-1-1-2-2-3-3-1-1-2-1-3-2-1-1-2-1-3-1z"
          fill="#d2691e"
        />
        
        {/* Passport lines */}
        <g stroke="#f5f3f0" strokeWidth="1" opacity="0.7">
          <line x1="12" y1="36" x2="20" y2="36" />
          <line x1="28" y1="36" x2="36" y2="36" />
          <line x1="14" y1="39" x2="22" y2="39" />
          <line x1="26" y1="39" x2="34" y2="39" />
        </g>
        
        {/* Central trade symbol */}
        <circle cx="24" cy="24" r="3" fill="#f5f3f0" />
        <circle cx="24" cy="24" r="1.5" fill="#2d5016" />
      </svg>
    );
  }

  // Compact horizontal version
  if (variant === 'compact') {
    return (
      <svg
        width={width * 1.2}
        height={height * 0.7}
        viewBox="0 0 140 40"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Icon */}
        <g>
          <circle cx="20" cy="20" r="18" fill="#2d5016" stroke="#d2691e" strokeWidth="2" />
          <path
            d="M20 8c-1.5 0-3 0.8-4 2.5-1.2 0-2.4 0.8-2.4 2.5 0 0.8-0.8 1.6-1.6 2.5-0.8 0.8-0.8 2.5 0 3.2 0.8 0.8 2.4 0.8 3.2 1.6 0.8 0.8 0.8 2.4 1.6 3.2 0.8 0.8 2.4 0.8 3.2 0 0.8-0.8 1.6-0.8 2.4 0 0.8 0.8 1.6 0 2.4-0.8 0.8-0.8 1.6-1.6 2.4-0.8 0.8 0.8 1.6 1.6 2.4 0.8 0.8-0.8 0.8-2.4 0-3.2-0.8-0.8-0.8-1.6 0-2.4 0.8-0.8 1.6-1.6 1.6-3.2 0-1.6-0.8-2.4-1.6-3.2-0.8-0.8-1.6-1.6-2.4-2.4-0.8-0.8-1.6-0.8-2.4-1.6-0.8-0.8-1.6-0.8-2.4-0.8z"
            fill="#d2691e"
          />
          <circle cx="20" cy="20" r="2" fill="#f5f3f0" />
        </g>
        
        {/* Text */}
        <text
          x="45"
          y="16"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="14"
          fontWeight="700"
          fill="#2d5016"
        >
          TradePassport
        </text>
        <text
          x="45"
          y="28"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="8"
          fontWeight="400"
          fill="#8b4513"
          letterSpacing="1px"
        >
          AFRICAN MARKETPLACE
        </text>
      </svg>
    );
  }

  // Horizontal version
  if (variant === 'horizontal') {
    return (
      <svg
        width={width * 1.5}
        height={height}
        viewBox="0 0 180 48"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Icon with African patterns */}
        <g>
          <circle cx="24" cy="24" r="22" fill="#2d5016" stroke="#d2691e" strokeWidth="2" />
          
          {/* African continent */}
          <path
            d="M24 8c-2 0-4 1-5 3-1.5 0-3 1-3 3 0 1-1 2-2 3-1 1-1 3 0 4 1 1 3 1 4 2 1 1 1 3 2 4 1 1 3 1 4 0 1-1 2-1 3 0 1 1 2 0 3-1 1-1 2-2 3-1 1 1 2 2 3 1 1-1 1-3 0-4-1-1-1-2 0-3 1-1 2-2 2-4 0-2-1-3-2-4-1-1-2-2-3-3-1-1-2-1-3-2-1-1-2-1-3-1z"
            fill="#d2691e"
          />
          
          {/* Traditional patterns */}
          <g stroke="#f5f3f0" strokeWidth="0.8" opacity="0.6">
            <path d="M12 35 L20 35 M28 35 L36 35 M14 38 L22 38 M26 38 L34 38" />
            <circle cx="24" cy="24" r="8" fill="none" strokeDasharray="2,2" />
          </g>
          
          {/* Central symbol */}
          <circle cx="24" cy="24" r="3" fill="#f5f3f0" />
          <path d="M22 24 L24 22 L26 24 L24 26 Z" fill="#2d5016" />
        </g>
        
        {/* Brand text */}
        <g transform="translate(55, 0)">
          <text
            x="0"
            y="20"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="18"
            fontWeight="700"
            fill="#2d5016"
          >
            Trade
          </text>
          <text
            x="50"
            y="20"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="18"
            fontWeight="700"
            fill="#d2691e"
          >
            Passport
          </text>
          <text
            x="0"
            y="34"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="10"
            fontWeight="400"
            fill="#8b4513"
            letterSpacing="2px"
          >
            AFRICAN MARKETPLACE
          </text>
        </g>
      </svg>
    );
  }

  // Full version (default)
  return (
    <svg
      width={width}
      height={height * 1.2}
      viewBox="0 0 120 60"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Main emblem */}
      <g transform="translate(0, 5)">
        {/* Outer ring with African pattern */}
        <circle cx="30" cy="25" r="23" fill="#2d5016" stroke="#d2691e" strokeWidth="2" />
        
        {/* Inner pattern background */}
        <circle cx="30" cy="25" r="20" fill="#1f3810" opacity="0.8" />
        
        {/* African continent silhouette */}
        <path
          d="M30 10c-2.5 0-5 1.2-6.2 3.8-1.8 0-3.8 1.2-3.8 3.8 0 1.2-1.2 2.5-2.5 3.8-1.2 1.2-1.2 3.8 0 5 1.2 1.2 3.8 1.2 5 2.5 1.2 1.2 1.2 3.8 2.5 5 1.2 1.2 3.8 1.2 5 0 1.2-1.2 2.5-1.2 3.8 0 1.2 1.2 2.5 0 3.8-1.2 1.2-1.2 2.5-2.5 3.8-1.2 1.2 1.2 2.5 2.5 3.8 1.2 1.2-1.2 1.2-3.8 0-5-1.2-1.2-1.2-2.5 0-3.8 1.2-1.2 2.5-2.5 2.5-5 0-2.5-1.2-3.8-2.5-5-1.2-1.2-2.5-2.5-3.8-3.8-1.2-1.2-2.5-1.2-3.8-2.5-1.2-1.2-2.5-1.2-3.8-1.2z"
          fill="#d2691e"
        />
        
        {/* Traditional African patterns */}
        <g stroke="#f5f3f0" strokeWidth="1" opacity="0.7">
          <circle cx="30" cy="25" r="15" fill="none" strokeDasharray="3,2" />
          <circle cx="30" cy="25" r="10" fill="none" strokeDasharray="2,3" />
          <path d="M15 42 L25 42 M35 42 L45 42" />
          <path d="M18 45 L27 45 M33 45 L42 45" />
        </g>
        
        {/* Central compass/trade symbol */}
        <circle cx="30" cy="25" r="4" fill="#f5f3f0" />
        <path d="M28 25 L30 23 L32 25 L30 27 Z" fill="#2d5016" />
        <circle cx="30" cy="25" r="1" fill="#d2691e" />
      </g>
      
      {/* Brand text */}
      <g transform="translate(65, 5)">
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
          fontSize="7"
          fontWeight="400"
          fill="#8b4513"
          letterSpacing="1px"
        >
          AFRICAN MARKETPLACE
        </text>
      </g>
    </svg>
  );
}

// Standalone components for specific use cases
export function LogoIcon({ size = 32, className = '' }: { size?: number; className?: string }) {
  return <Logo variant="icon" className={className} />;
}

export function LogoHorizontal({ className = '' }: { className?: string }) {
  return <Logo variant="horizontal" className={className} />;
}

export function LogoCompact({ className = '' }: { className?: string }) {
  return <Logo variant="compact" className={className} />;
}