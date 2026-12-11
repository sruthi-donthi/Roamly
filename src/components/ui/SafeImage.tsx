import { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#DCE9DF] text-[#164E41] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Compass className="h-8 w-8 mb-2 opacity-70" />
        <span className="text-xs font-medium opacity-80">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECEFE9] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-[#E5EBE6]" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
