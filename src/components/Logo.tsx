import React, { useState } from 'react';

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
  const [imgFailed, setImgFailed] = useState(false);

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

  const imageHeights = {
    sm: 'h-7',
    md: 'h-9',
    lg: 'h-12'
  };

  // If icon is requested only, we can render the native responsive SVG directly since it's cleaner and lightweight
  if (iconOnly) {
    return (
      <div className={`relative flex-shrink-0 ${iconSizes[size]} ${className}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="10" y="10" width="80" height="80" rx="12" fill="#0097A7" />
          <g transform="scale(0.08) translate(130, 130)">
            {/* Outer curved rail */}
            <path d="M 500,105 C 690,105 810,225 810,405 C 810,585 690,705 500,705 H 350 V 625 H 500 C 640,625 730,535 730,405 C 730,275 640,185 500,185 L 150,185 V 105 Z" fill="#FFFFFF" />
            {/* Middle curved rail */}
            <path d="M 500,225 C 600,225 690,295 690,405 C 690,515 600,585 500,585 H 310 V 505 H 500 C 555,505 610,460 610,405 C 610,350 555,305 500,305 L 150,305 V 225 Z" fill="#FFFFFF" />
            {/* Inner curved rail */}
            <path d="M 500,345 C 550,345 570,365 570,405 C 570,445 550,465 500,465 H 270 V 425 H 500 C 510,425 515,415 515,405 C 515,395 510,385 500,385 L 150,385 V 345 Z" fill="#FFFFFF" />
            {/* Vertical lines inside */}
            <rect x="180" y="345" width="40" height="409" fill="#FFFFFF" />
            <rect x="260" y="345" width="40" height="409" fill="#FFFFFF" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex items-center select-none ${className}`}>
      {!imgFailed ? (
        // Renders the loaded brand image with specified height scaling & fallback capability
        <img 
          src="/logo.svg" 
          alt="PLUTUS" 
          onError={() => setImgFailed(true)} 
          className={`${imageHeights[size]} w-auto object-contain block`}
        />
      ) : (
        // Pristine original CSS/SVG fallback markup should image loading fail
        <div className="flex items-center gap-2.5">
          <div className={`relative flex-shrink-0 ${iconSizes[size]}`}>
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="10" width="80" height="80" rx="12" fill="#0097A7" />
              <g transform="scale(0.08) translate(130, 130)">
                <path d="M 500,105 C 690,105 810,225 810,405 C 810,585 690,705 500,705 H 350 V 625 H 500 C 640,625 730,535 730,405 C 730,275 640,185 500,185 L 150,185 V 105 Z" fill="#FFFFFF" />
                <path d="M 500,225 C 600,225 690,295 690,405 C 690,515 600,585 500,585 H 310 V 505 H 500 C 555,505 610,460 610,405 C 610,350 555,305 500,305 L 150,305 V 225 Z" fill="#FFFFFF" />
                <path d="M 500,345 C 550,345 570,365 570,405 C 570,445 550,465 500,465 H 270 V 425 H 500 C 510,425 515,415 515,405 C 515,395 510,385 500,385 L 150,385 V 345 Z" fill="#FFFFFF" />
                <rect x="180" y="345" width="40" height="409" fill="#FFFFFF" />
                <rect x="260" y="345" width="40" height="409" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
          <div className="flex flex-col justify-center">
            <div className={`${textSizes[size]} font-extrabold tracking-tight leading-none text-slate-900 dark:text-white flex items-center`}>
              <span className="text-[#0097A7]">PLUTUS</span>
            </div>
            <span className={`${subtextSizes[size]} font-semibold tracking-[0.22em] text-[#0097A7] mt-1.5 leading-none uppercase`}>
              ENTERPRISE CORE
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
