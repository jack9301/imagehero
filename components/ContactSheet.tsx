import React, { useEffect, useRef, useState } from 'react';
import { formatSize } from '../services/imageService';

interface Exposure {
  label: string;
  format: string;
  url: string;
  bytes: number;
}

/**
 * Draws a sample scene. Deliberately noisy — flat gradients compress to
 * almost nothing and would make the readout look like a lie.
 */
const drawSample = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#24333d');
  sky.addColorStop(0.5, '#8a5541');
  sky.addColorStop(1, '#e1521f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 198, 133, 0.92)';
  ctx.beginPath();
  ctx.arc(w * 0.69, h * 0.4, h * 0.115, 0, Math.PI * 2);
  ctx.fill();

  const ridges = [
    { y: 0.66, color: '#4b3c3b', amp: 0.05, phase: 0.0 },
    { y: 0.78, color: '#2d2628', amp: 0.04, phase: 2.1 },
    { y: 0.9, color: '#191517', amp: 0.03, phase: 4.4 },
  ];

  for (const ridge of ridges) {
    ctx.fillStyle = ridge.color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const base = h * ridge.y;
    ctx.lineTo(0, base);
    for (let x = 0; x <= w; x += w / 32) {
      const t = x / w;
      const y = base - Math.sin(t * Math.PI * 2.3 + ridge.phase) * h * ridge.amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  // Film grain.
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * 26;
    data[i] += n;
    data[i + 1] += n;
    data[i + 2] += n;
  }
  ctx.putImageData(imageData, 0, 0);
};

const encode = (canvas: HTMLCanvasElement, format: string, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error(`Could not encode ${format}`));
    }, format, quality);
  });

/**
 * The hero's live proof.
 *
 * A contact sheet is several exposures of the same subject. This one is
 * generated in the browser and encoded with the same code path the tool
 * uses, so every number on it is measured rather than invented.
 */
const ContactSheet: React.FC = () => {
  const [exposures, setExposures] = useState<Exposure[] | null>(null);
  const [failed, setFailed] = useState(false);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no canvas context');

        drawSample(ctx, canvas.width, canvas.height);

        const sourceBlob = await encode(canvas, 'image/png', 1);
        const variants = await Promise.all([
          { label: 'JPEG 85', format: 'image/jpeg', quality: 0.85 },
          { label: 'JPEG 60', format: 'image/jpeg', quality: 0.6 },
          { label: 'WEBP 75', format: 'image/webp', quality: 0.75 },
        ].map(async (variant) => {
          const blob = await encode(canvas, variant.format, variant.quality);
          return { ...variant, blob };
        }));

        if (cancelled) return;

        const built: Exposure[] = [
          { label: 'SOURCE', format: 'PNG', url: '', bytes: sourceBlob.size },
          ...variants.map((v) => ({
            label: v.label,
            format: v.format.replace('image/', '').toUpperCase(),
            url: '',
            bytes: v.blob.size,
          })),
        ];

        const blobs = [sourceBlob, ...variants.map((v) => v.blob)];
        built.forEach((exposure, i) => {
          const url = URL.createObjectURL(blobs[i]);
          urlsRef.current.push(url);
          exposure.url = url;
        });

        setExposures(built);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    run();

    return () => {
      cancelled = true;
      urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      urlsRef.current = [];
    };
  }, []);

  const sourceBytes = exposures?.[0]?.bytes ?? 0;
  const bestBytes = exposures?.length ? Math.min(...exposures.slice(1).map((e) => e.bytes)) : 0;
  const saving = sourceBytes > 0 && bestBytes > 0 ? Math.round((1 - bestBytes / sourceBytes) * 100) : 0;

  return (
    <div className="film-strip text-ink">
      <div className="px-4 sm:px-5">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <span className="label-mono">Contact sheet</span>
          <span className="label-mono">1280 × 720 · live</span>
        </div>

        {failed ? (
          <p className="py-10 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
            Preview unavailable in this browser
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(exposures ?? [0, 1, 2, 3].map((i) => null)).map((exposure, i) =>
              exposure ? (
                <figure key={exposure.label} className="film-frame">
                  <img
                    src={exposure.url}
                    alt={`The same scene encoded as ${exposure.format}`}
                    className="aspect-video w-full object-cover opacity-0 transition-opacity duration-500"
                    onLoad={(e) => e.currentTarget.classList.remove('opacity-0')}
                  />
                  <figcaption className="flex items-center justify-between gap-1 border-t border-line bg-surface-raised px-1.5 py-1">
                    <span className="edge-code">{exposure.label}</span>
                    <span className="edge-code num text-ink-muted">{formatSize(exposure.bytes)}</span>
                  </figcaption>
                </figure>
              ) : (
                <div key={i} className="film-frame aspect-video animate-pulse" />
              )
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <span className="label-mono">Encoded in this browser</span>
          {saving > 0 && (
            <span className="num font-mono text-xs font-medium text-accent-ink">
              {formatSize(sourceBytes)} → {formatSize(bestBytes)} · −{saving}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactSheet;
