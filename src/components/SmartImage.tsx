import { useState } from 'react';
import { Atom } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SmartImage({ src, alt, className = '', fallbackLabel }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5EFE6] text-[#565A64] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E3DBD0] flex items-center justify-center mb-3">
          <Atom className="w-6 h-6 text-[#D9510D]" strokeWidth={1.75} />
        </div>
        {fallbackLabel && (
          <span className="text-xs font-medium text-center text-[#565A64]">{fallbackLabel}</span>
        )}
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
