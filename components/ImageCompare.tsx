import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

import { ImageFile } from '../types';
import { formatSize } from '../services/imageService';

interface Props {
  image: ImageFile;
  onClose: () => void;
}

/**
 * Before-and-after view.
 *
 * The original sits underneath and the processed image is revealed from the
 * right by a vertical line the user drags. Both are drawn into the same
 * frame, so a resized result stays comparable to the source rather than
 * being scaled to fit its own dimensions.
 */
const ImageCompare: React.FC<Props> = ({ image, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const draggingRef = useRef(false);

  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const moveTo = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return;
    const percent = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, percent)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setDragging(true);
    moveTo(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    moveTo(e.clientX);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    let next = position;

    if (e.key === 'ArrowLeft') next = position - step;
    else if (e.key === 'ArrowRight') next = position + step;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;
    else return;

    e.preventDefault();
    setPosition(Math.min(100, Math.max(0, next)));
  };

  const reduction = image.originalSize
    ? Math.round(((image.originalSize - (image.compressedSize ?? 0)) / image.originalSize) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-10"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.97, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.97, opacity: 0 }}
        className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={`relative max-h-[72vh] max-w-full touch-none overflow-hidden rounded-[3px] border border-white/10 ${
            dragging ? 'cursor-grabbing' : 'cursor-ew-resize'
          }`}
        >
          {/* The original fills the frame and decides how large it is. */}
          <img
            src={image.previewUrl}
            alt={`Original ${image.file.name}`}
            draggable={false}
            className="block max-h-[72vh] max-w-full object-contain"
          />

          {/* The processed image is revealed to the right of the line. */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 0 0 ${position}%)` }}
          >
            <img
              src={image.compressedUrl as string}
              alt={`Processed ${image.file.name}`}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>

          <span className="pointer-events-none absolute left-3 top-3 rounded-[3px] bg-black/55 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
            Original
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-[3px] bg-black/55 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
            Processed
          </span>

          <div
            className="pointer-events-none absolute inset-y-0 w-px bg-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
            style={{ left: `${position}%` }}
          />

          <button
            type="button"
            role="slider"
            aria-label="Reveal the processed image"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-valuetext={`${Math.round(position)}% processed`}
            onKeyDown={handleKeyDown}
            className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 rounded-full border border-white/25 bg-black/70 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            style={{ left: `${position}%` }}
          >
            <ChevronLeft className="h-4 w-4" />
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/60">
          <span className="text-white/85">{image.file.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {formatSize(image.originalSize)}
            {image.originalWidth ? ` · ${image.originalWidth}×${image.originalHeight}` : ''}
          </span>
          <span aria-hidden="true">→</span>
          <span className="text-accent">
            {image.compressedSize ? formatSize(image.compressedSize) : '—'}
            {image.width ? ` · ${image.width}×${image.height}` : ''}
          </span>
          {reduction > 0 && (
            <span className="rounded-[3px] bg-accent/20 px-2 py-0.5 text-accent">−{reduction}%</span>
          )}
        </div>
      </motion.div>

      <button
        ref={closeRef}
        onClick={onClose}
        aria-label="Close comparison"
        className="absolute right-4 top-4 rounded-[3px] border border-white/20 bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
      >
        <X className="h-5 w-5" />
      </button>
    </motion.div>
  );
};

export default ImageCompare;
