import React from 'react';

interface FisaBrandLogoProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export const FisaBrandLogo: React.FC<FisaBrandLogoProps> = ({
  tone = 'light',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-xl' : 'text-2xl';
  const fisaColor = tone === 'light' ? 'text-white' : 'text-charcoal';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#F7B91A" />
        <circle cx="32" cy="32" r="19" fill="none" stroke="#16161D" strokeWidth="5.5" />
        <path
          d="M13 32 H25 M39 32 H51 M32 38 V51"
          stroke="#16161D"
          strokeWidth="5.5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="32" cy="32" r="6.5" fill="#16161D" />
        <rect x="29" y="10.5" width="6" height="6" rx="1.2" fill="#F7B91A" />
      </svg>
      <span className={`font-display font-bold tracking-tight uppercase ${textSize} leading-none`}>
        <span className={fisaColor}>FISA</span>
        <span className="text-amber">DRIVE</span>
      </span>
    </span>
  );
};
