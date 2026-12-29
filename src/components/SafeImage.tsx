import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'eager' | 'lazy';
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  loading = 'lazy',
  fallbackLabel = 'VELMONT',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAE4DA] via-[#F2EEE7] to-[#E2D9CB] text-[#5C574F] ${className}`}
      >
        <span className="font-serif text-lg tracking-[0.22em] text-[#141414]/80">
          {fallbackLabel}
        </span>
        <span className="mt-1 text-xs tracking-wide text-[#5C574F]">
          Atelier Edition
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
}
