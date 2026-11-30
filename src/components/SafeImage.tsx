import React, { useEffect, useRef, useState } from 'react';
import { PackageCheck } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  maxDisplayWidth?: number;
  maxDisplayHeight?: number;
  visualScale?: number;
  visualOffset?: { x: number; y: number };
  objectPosition?: string;
  className?: string;
  containerClassName?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  highPriority?: boolean;
  fallbackLabel?: string;
  darkSkeleton?: boolean;
  hideSkeleton?: boolean;
  ariaHidden?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  width,
  height,
  maxDisplayWidth,
  maxDisplayHeight,
  visualScale,
  visualOffset,
  objectPosition,
  className = '',
  containerClassName = '',
  loading = 'lazy',
  decoding = 'async',
  highPriority = false,
  fallbackLabel = 'CORE',
  darkSkeleton = false,
  hideSkeleton = false,
  ariaHidden = false,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    setLoaded(Boolean(el && el.complete && el.naturalWidth > 0));
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    if (highPriority) {
      el.setAttribute('fetchpriority', 'high');
    } else {
      el.removeAttribute('fetchpriority');
    }
  }, [highPriority, src]);

  const imgStyle: React.CSSProperties = {};
  if (typeof width === 'number' && typeof height === 'number' && width > 0 && height > 0) {
    imgStyle.aspectRatio = `${width} / ${height}`;
  }
  if (typeof maxDisplayWidth === 'number') {
    imgStyle.maxWidth = `min(100%, ${maxDisplayWidth}px)`;
  }
  if (typeof maxDisplayHeight === 'number') {
    imgStyle.maxHeight = `min(100%, ${maxDisplayHeight}px)`;
  }
  if (objectPosition) {
    imgStyle.objectPosition = objectPosition;
  }
  const hasScale = typeof visualScale === 'number' && visualScale !== 1;
  const hasOffset = Boolean(visualOffset && (visualOffset.x !== 0 || visualOffset.y !== 0));
  if (hasScale || hasOffset) {
    const x = visualOffset?.x ?? 0;
    const y = visualOffset?.y ?? 0;
    const s = visualScale ?? 1;
    imgStyle.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
  }

  if (failed) {
    return (
      <div
        role={ariaHidden ? undefined : 'img'}
        aria-label={ariaHidden ? undefined : alt || fallbackLabel}
        aria-hidden={ariaHidden || undefined}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border ${
          darkSkeleton
            ? 'bg-white/5 border-white/10 text-white/75'
            : 'bg-[#0B132B]/5 border-black/10 text-[#0B132B]/70'
        } ${containerClassName || 'h-full w-full p-4'}`}
      >
        <PackageCheck className="h-8 w-8 opacity-75" aria-hidden="true" />
        <span className="text-xs font-semibold text-center px-2">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden min-h-0 min-w-0 ${containerClassName || 'h-full w-full flex items-center justify-center'}`}>
      {!loaded && !hideSkeleton && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-2xl animate-pulse motion-reduce:animate-none ${
            darkSkeleton ? 'bg-white/10' : 'bg-[#0B132B]/10'
          }`}
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={ariaHidden ? '' : alt}
        aria-hidden={ariaHidden || undefined}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        style={Object.keys(imgStyle).length > 0 ? imgStyle : undefined}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 motion-reduce:transition-none ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
