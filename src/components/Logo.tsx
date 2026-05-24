import React from 'react';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  iconOnly = false,
  size = 'md' 
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3.5xl'
  };

  const subtextSizes = {
    sm: 'text-[7px]',
    md: 'text-[9px]',
    lg: 'text-[11px]'
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* AssetHub Sleek Vector SVG Icon */}
      <div className={`relative flex-shrink-0 ${iconSizes[size]}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="asset-logo-clip">
              <rect x="20" y="20" width="60" height="60" rx="15" transform="rotate(45 50 50)" />
            </clipPath>
          </defs>
          {/* Main rotated rounded diamond block in brand Teal #0097A7 */}
          <rect x="20" y="20" width="60" height="60" rx="15" fill="#0097A7" transform="rotate(45 50 50)" />
          
          {/* Inner white pillars clipped safely to retain rotated diamond margins */}
          <g clipPath="url(#asset-logo-clip)">
            {/* Left Pillar */}
            <rect x="27" y="56" width="11" height="35" rx="5.5" fill="#FFFFFF" />
            {/* Center Pillar */}
            <rect x="44.5" y="29.5" width="11" height="62" rx="5.5" fill="#FFFFFF" />
            {/* Right Pillar */}
            <rect x="62" y="46" width="11" height="45" rx="5.5" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Brand Typography */}
      {!iconOnly && (
        <div className="flex flex-col justify-center select-none">
          <div className={`${textSizes[size]} font-extrabold tracking-tight leading-none text-white flex items-center`}>
            <span>ASSET</span>
            <span className="text-[#0097A7]">HUB</span>
          </div>
          <span className={`${subtextSizes[size]} font-semibold tracking-[0.22em] text-[#0097A7] mt-1.5 leading-none uppercase`}>
            STRUCTURAL MANAGEMENT
          </span>
        </div>
      )}
    </div>
  );
};
