import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { safeHttpUrl } from '../../utils/validation';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackCategory?: string;
  aspectClass?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  fallbackCategory,
  aspectClass = 'aspect-[4/3]',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validatedSrc = safeHttpUrl(src);

  if (!validatedSrc || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#F0FDF4] flex flex-col justify-between p-6 text-[#166534] relative overflow-hidden`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute -right-8 -bottom-8 w-40 h-40 text-[#DCFCE7]"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M60 10L18 27V58C18 84 36 104 60 112C84 104 102 84 102 58V27L60 10Z"
            fill="currentColor"
          />
        </svg>
        <div className="relative z-10 flex items-center justify-between text-xs text-[#166534]/80 font-medium">
          <span>{fallbackCategory || 'SafeZam Guide'}</span>
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
        </div>
        <p
          className="relative z-10 text-base font-semibold leading-snug text-[#14532D] max-w-[26ch]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {fallbackLabel || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#F0FDF4]`}>
      <img
        src={validatedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
      />
    </div>
  );
}
