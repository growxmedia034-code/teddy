import { useState } from 'react';
import { Dumbbell } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF4FF] via-[#F4F6F8] to-[#FAFAF5] text-[#202B3C] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-xs">
          <Dumbbell className="w-6 h-6 text-[#4285E8]" aria-hidden="true" />
        </div>
        <p className="font-display font-semibold text-sm text-[#202B3C]">
          {fallbackTitle || "Teddy's Total Body"}
        </p>
        <p className="text-xs text-[#202B3C]/65 mt-1 max-w-[24ch]">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
