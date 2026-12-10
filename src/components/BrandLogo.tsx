import { useState, useEffect } from 'react';
import { DEFAULT_LOGO_URL } from '../config/formsCatalog';

interface BrandLogoProps {
  src?: string;
  alt?: string;
  className?: string;
}

export function BrandLogo({
  src = DEFAULT_LOGO_URL,
  alt = 'Logo Pesantren Islam Internasional Al-Andalus',
  className = 'h-12 w-12 object-contain',
}: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-md bg-emerald-900 text-white font-semibold shrink-0 select-none ${className}`}
        aria-label={alt}
      >
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <path
            d="M24 4L40 12V24C40 34 33 41 24 44C15 41 8 34 8 24V12L24 4Z"
            stroke="currentColor"
            strokeWidth="2.4"
            fill="rgba(255,255,255,0.08)"
          />
          <path
            d="M24 13L31 28H17L24 13Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
