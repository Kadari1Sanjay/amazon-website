import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = 'w-full h-full object-contain' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-light-surface-subtle to-light-surface-tint text-light-on-surface-muted p-3 text-center rounded-xs"
      >
        <span className="material-symbols-outlined text-headline-lg text-slate-navy/50 mb-1" aria-hidden="true">
          inventory_2
        </span>
        <span className="text-body-sm line-clamp-2 font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
