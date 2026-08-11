'use client';

import { useState } from 'react';
import { getOptimizedImageUrl } from '@/lib/cloudinary';
import { Image as ImageIcon, Sparkles } from 'lucide-react';

interface OptimizedImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  quality?: 'auto' | 'good' | 'eco';
  priority?: boolean;
  fallbackTitle?: string;
}

export default function OptimizedImage({
  src,
  alt,
  className = '',
  width,
  height,
  aspectRatio = 'aspect-16/9',
  quality = 'auto',
  priority = false,
  fallbackTitle,
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const optimizedSrc = getOptimizedImageUrl(src, {
    width,
    height,
    quality,
    crop: 'fill',
    gravity: 'auto',
  });

  // If source URL is completely missing or failed to load
  if (!src || hasError) {
    return (
      <div
        className={`bg-luxury-dark text-white flex flex-col items-center justify-center p-4 border border-luxury-border text-center relative overflow-hidden ${aspectRatio} ${className}`}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-luxury-dark via-luxury-dark/90 to-luxury-wood/20 opacity-90" />
        <div className="relative z-10 space-y-1.5 p-2">
          <Sparkles className="w-5 h-5 text-luxury-wood mx-auto" />
          <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-luxury-wood font-bold block">
            ATELIER ARCH DESIGN
          </span>
          {fallbackTitle && (
            <p className="font-serif text-xs text-cream-100 line-clamp-2 leading-snug font-medium max-w-xs">
              {fallbackTitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-cream-100 ${aspectRatio} ${className}`}>
      {/* Skeleton Blur Pulse Loading State */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-cream-200 animate-pulse flex items-center justify-center">
          <ImageIcon className="w-6 h-6 text-luxury-muted/40 animate-bounce" />
        </div>
      )}

      <img
        src={optimizedSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover object-center transition-all duration-700 ease-out ${
          isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
        }`}
      />
    </div>
  );
}
