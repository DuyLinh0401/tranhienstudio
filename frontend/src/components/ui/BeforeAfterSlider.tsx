'use client';

import { useState, useRef, MouseEvent, TouchEvent } from 'react';
import { Sparkles, MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

export default function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = 'Bản Vẽ Kỹ Thuật 2D',
  afterLabel = 'Phối Cảnh 3D Hoàn Thiện',
  className = '',
}: BeforeAfterSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPosition(percentage);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      className={`relative overflow-hidden select-none border border-luxury-border rounded-none shadow-2xl bg-luxury-dark cursor-ew-resize group ${className}`}
      style={{ aspectRatio: '16/9' }}
    >
      {/* After Image (3D Render / Completed) */}
      <img
        src={afterImage}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      <span className="absolute top-4 right-4 z-10 px-3 py-1 bg-luxury-dark/90 text-white text-[10px] uppercase font-semibold tracking-widest border border-white/20 backdrop-blur-md flex items-center gap-1.5 shadow-lg">
        <Sparkles className="w-3 h-3 text-luxury-wood" />
        <span>{afterLabel}</span>
      </span>

      {/* Before Image (2D Plan / Raw Construction) clipped by sliderPosition */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-cover max-w-none"
          style={{ width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%' }}
        />
        <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-white/90 text-luxury-dark text-[10px] uppercase font-semibold tracking-widest border border-luxury-border backdrop-blur-md shadow-lg">
          {beforeLabel}
        </span>
      </div>

      {/* Slider Divider Bar & Handle */}
      <div
        className="absolute top-0 bottom-0 z-20 w-0.5 bg-white/90 shadow-[0_0_15px_rgba(255,255,255,0.8)] pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-luxury-dark text-white border-2 border-luxury-wood flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
          <MoveHorizontal className="w-4 h-4 text-luxury-wood" />
        </div>
      </div>
    </div>
  );
}
