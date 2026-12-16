import { CompressionSettings, FitMode } from '../types';

export interface ProcessResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
  /** The format the blob was actually encoded in, which is not always the one that was asked for. */
  format: string;
}

export interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

/**
 * Chrome refuses to encode canvases beyond this, and older iOS Safari is
 * far lower. Encoding silently returns null past the limit, so we check first
 * and report the problem instead of failing with "Blob generation failed".
 */
const MAX_CANVAS_SIDE = 16384;
const MAX_CANVAS_AREA = 268435456; // 16384^2

/**
 * Decodes a file with its EXIF orientation applied. Phone photos are stored
 * landscape with a rotation tag; without this they come out sideways.
 */
export const decodeImage = async (file: File): Promise<DecodedImage> => {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall through to the <img> path below.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('This file could not be decoded as an image.'));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
};

interface Dimensions {
  width: number;
  height: number;
}

/**
 * Works out the output size for the requested resize strategy.
 *
 * `contain` and `cover` both preserve the source aspect ratio; `stretch`
 * is the only mode that distorts, and it says so in the UI.
 */
export interface Geometry {
  /** Size of the output canvas. */
  canvas: Dimensions;
  /** Size the source is drawn at, before centring. May exceed the canvas for `cover`. */
  draw: Dimensions;
}

/**
 * Resolves the output geometry for the requested resize strategy.
 *
 * Percentage and "original" are proportional by definition, so the fit mode
 * does not apply. Pixel and social presets define a *box*; the fit mode
 * decides how the source sits inside it.
 */
export const computeGeometry = (
  sourceWidth: number,
  sourceHeight: number,
  settings: CompressionSettings
): Geometry => {
  const { resizeType, fit } = settings;

  if (resizeType === 'percentage') {
    const scale = (settings.percentage ?? 100) / 100;
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    return { canvas: { width, height }, draw: { width, height } };
  }

  if (resizeType === 'original') {
    return {
      canvas: { width: sourceWidth, height: sourceHeight },
      draw: { width: sourceWidth, height: sourceHeight },
    };
  }

  const boxWidth = settings.width;
  const boxHeight = settings.height;

  // One dimension on its own still has to mean something, so the other is
  // derived from the source proportions.
  const resolvedWidth = boxWidth
    ? Math.max(1, Math.round(boxWidth))
    : Math.max(1, Math.round((boxHeight || sourceHeight) * (sourceWidth / sourceHeight)));
  const resolvedHeight = boxHeight
    ? Math.max(1, Math.round(boxHeight))
    : Math.max(1, Math.round((boxWidth || sourceWidth) * (sourceHeight / sourceWidth)));

  return {
    canvas: { width: resolvedWidth, height: resolvedHeight },
    draw: fitWithin(resolvedWidth, resolvedHeight, sourceWidth, sourceHeight, fit),
  };
};

/**
 * Applies a fit mode inside a requested box.
 *  - stretch: use the box exactly
 *  - contain: scale down until the image fits inside the box
 *  - cover:   scale up until the image covers the box (the crop happens at draw time)
 */
const fitWithin = (
  boxWidth: number,
  boxHeight: number,
  sourceWidth: number,
  sourceHeight: number,
  fit: FitMode
): Dimensions => {
  if (fit === 'stretch') {
    return { width: Math.round(boxWidth), height: Math.round(boxHeight) };
  }

  const sourceRatio = sourceWidth / sourceHeight;
  const boxRatio = boxWidth / boxHeight;

  if (fit === 'cover') {
    // Scale until the image covers the box on both axes, then let the canvas
    // crop the overflow. A source wider than the box overflows horizontally.
    if (sourceRatio > boxRatio) {
      const scale = boxHeight / sourceHeight;
      return { width: Math.round(sourceWidth * scale), height: Math.round(boxHeight) };
    }
    const scale = boxWidth / sourceWidth;
    return { width: Math.round(boxWidth), height: Math.round(sourceHeight * scale) };
  }

  // contain: scale so the image fits inside the box on both axes.
  if (sourceRatio > boxRatio) {
    const scale = boxWidth / sourceWidth;
    return { width: Math.round(boxWidth), height: Math.round(sourceHeight * scale) };
  }
  const scale = boxHeight / sourceHeight;
  return { width: Math.round(sourceWidth * scale), height: Math.round(boxHeight) };
};

/** JPEG has no alpha channel, so transparent pixels would otherwise turn black. */
export const formatSupportsAlpha = (format: string): boolean => format !== 'image/jpeg';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The rectangles that need a colour painted behind the image.
 *
 * Two different situations need it:
 *
 * - A format that cannot store alpha needs the whole canvas matted, or the
 *   browser flattens the transparent pixels against black instead of the
 *   colour the user chose.
 * - Letterbox bars need a colour when the image is scaled to fit inside a
 *   box, but only the bars. Painting the whole canvas would flatten the
 *   transparency *inside* the image as well, which is exactly what the
 *   alpha-capable formats are supposed to preserve.
 */
export const backdropRects = (
  canvas: Dimensions,
  draw: Dimensions,
  offsetX: number,
  offsetY: number,
  matEverything: boolean
): Rect[] => {
  if (matEverything) {
    return [{ x: 0, y: 0, width: canvas.width, height: canvas.height }];
  }

  // The part of the canvas the image covers, clipped to the canvas itself.
  const left = Math.max(0, Math.min(offsetX, canvas.width));
  const top = Math.max(0, Math.min(offsetY, canvas.height));
  const right = Math.max(left, Math.min(offsetX + draw.width, canvas.width));
  const bottom = Math.max(top, Math.min(offsetY + draw.height, canvas.height));

  const rects: Rect[] = [];

  if (top > 0) rects.push({ x: 0, y: 0, width: canvas.width, height: top });
  if (bottom < canvas.height) {
    rects.push({ x: 0, y: bottom, width: canvas.width, height: canvas.height - bottom });
  }
  if (left > 0) rects.push({ x: 0, y: top, width: left, height: bottom - top });
  if (right < canvas.width) {
    rects.push({ x: right, y: top, width: canvas.width - right, height: bottom - top });
  }

  return rects;
};

const paintBackdrop = (
  ctx: CanvasRenderingContext2D,
  canvas: Dimensions,
  draw: Dimensions,
  offsetX: number,
  offsetY: number,
  color: string,
  matEverything: boolean
) => {
  ctx.fillStyle = color;

  backdropRects(canvas, draw, offsetX, offsetY, matEverything).forEach((rect) => {
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  });
};

export const processImage = async (
  file: File,
  settings: CompressionSettings
): Promise<ProcessResult> => {
  const decoded = await decodeImage(file);

  try {
    const { width: sourceWidth, height: sourceHeight } = decoded;
    const { canvas: canvasSize, draw } = computeGeometry(sourceWidth, sourceHeight, settings);

    const finalWidth = canvasSize.width;
    const finalHeight = canvasSize.height;

    if (finalWidth > MAX_CANVAS_SIDE || finalHeight > MAX_CANVAS_SIDE) {
      throw new Error(
        `That image is too large to process at ${finalWidth}×${finalHeight}. Try a smaller output size.`
      );
    }
    if (finalWidth * finalHeight > MAX_CANVAS_AREA) {
      throw new Error('That output size exceeds the maximum canvas area. Try a smaller output size.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = finalWidth;
    canvas.height = finalHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    // Centre the drawn image. For `cover` it overflows and is cropped by the
    // canvas edge; for `contain` it is inset and the remainder is backdrop.
    const offsetX = (finalWidth - draw.width) / 2;
    const offsetY = (finalHeight - draw.height) / 2;

    // The whole canvas is matted only when the output format cannot store
    // alpha. Otherwise just the letterbox bars are coloured, so transparency
    // inside the image survives.
    paintBackdrop(
      ctx,
      { width: finalWidth, height: finalHeight },
      draw,
      offsetX,
      offsetY,
      settings.background,
      !formatSupportsAlpha(settings.format)
    );

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, offsetX, offsetY, draw.width, draw.height);

    const finalQuality = settings.quality / 100;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, settings.format, finalQuality);
    });

    const label = settings.format.replace('image/', '').toUpperCase();

    if (!blob) {
      throw new Error(`This browser could not encode ${label}. Try another format.`);
    }

    // Browsers that cannot encode the requested type fall back to PNG rather
    // than failing, so the blob has to be checked instead of trusted — a PNG
    // saved under an .avif name is worse than an error message.
    if (blob.type && blob.type !== settings.format) {
      throw new Error(`This browser could not encode ${label}. Try another format.`);
    }

    return {
      blob,
      url: URL.createObjectURL(blob),
      width: finalWidth,
      height: finalHeight,
      format: blob.type || settings.format,
    };
  } finally {
    decoded.release();
  }
};

/**
 * PNG is lossless, so the quality argument is ignored by the encoder.
 * This lets the UI say so rather than quietly pretending to compress.
 */
export const qualityAffectsFormat = (format: string): boolean => format !== 'image/png';

/** Detects formats this browser can actually encode. */
export const detectSupportedFormats = async (): Promise<string[]> => {
  const candidates = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;

  const supported = await Promise.all(
    candidates.map(
      (format) =>
        new Promise<boolean>((resolve) => {
          canvas.toBlob((blob) => resolve(blob !== null && blob.type === format), format, 0.8);
        })
    )
  );

  return candidates.filter((_, i) => supported[i]);
};

export const formatSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};
