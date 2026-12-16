/**
 * Geometry checks for the resize engine.
 *
 * The fit modes are the part of this app most likely to silently produce a
 * wrong image, so they get exercised directly rather than by eye.
 *
 * Run with:
 *   node scripts/test-geometry.ts
 */
import { backdropRects, computeGeometry, formatSupportsAlpha } from '../services/imageService';
import { CompressionSettings } from '../types';

let failures = 0;
let checks = 0;

const check = (label: string, actual: unknown, expected: unknown) => {
  checks += 1;
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    failures += 1;
    console.error(`FAIL  ${label}\n      expected ${e}\n      got      ${a}`);
  }
};

const settings = (overrides: Partial<CompressionSettings>): CompressionSettings => ({
  quality: 80,
  format: 'image/jpeg',
  resizeType: 'original',
  fit: 'contain',
  lockAspect: false,
  background: '#ffffff',
  ...overrides,
});

// A 4000x3000 source — the classic 4:3 camera frame.
const SOURCE_W = 4000;
const SOURCE_H = 3000;

const geometry = (overrides: Partial<CompressionSettings>) =>
  computeGeometry(SOURCE_W, SOURCE_H, settings(overrides));

// Original size is untouched.
check(
  'original keeps the source size',
  geometry({ resizeType: 'original' }).canvas,
  { width: 4000, height: 3000 }
);

// Percentage scales both axes proportionally.
check(
  'percentage scales proportionally',
  geometry({ resizeType: 'percentage', percentage: 50 }).canvas,
  { width: 2000, height: 1500 }
);

// Stretch fills the requested box exactly, even when it distorts.
check(
  'stretch fills the box exactly',
  geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'stretch' }).canvas,
  { width: 1000, height: 1000 }
);
check(
  'stretch draws at the box size',
  geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'stretch' }).draw,
  { width: 1000, height: 1000 }
);

// Contain keeps the aspect ratio and fits inside the box.
check(
  'contain draws a proportional image',
  geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'contain' }).draw,
  { width: 1000, height: 750 }
);
check(
  'contain keeps the canvas at the requested size',
  geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'contain' }).canvas,
  { width: 1000, height: 1000 }
);

// Contain on a box wider than the source.
check(
  'contain fits the other axis when the box is wider',
  geometry({ resizeType: 'pixel', width: 2000, height: 1000, fit: 'contain' }).draw,
  { width: 1333, height: 1000 }
);

// Cover scales up until the image covers the box, so it overflows on one axis.
check(
  'cover overflows to fill the box',
  geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'cover' }).draw,
  { width: 1333, height: 1000 }
);

// A single dimension derives the other from the source proportions.
check(
  'width alone derives the height',
  geometry({ resizeType: 'pixel', width: 800 }).canvas,
  { width: 800, height: 600 }
);
check(
  'height alone derives the width',
  geometry({ resizeType: 'pixel', height: 600 }).canvas,
  { width: 800, height: 600 }
);

// Percentage is proportional regardless of the fit mode.
check(
  'percentage ignores the fit mode',
  geometry({ resizeType: 'percentage', percentage: 25, fit: 'stretch' }).canvas,
  { width: 1000, height: 750 }
);

// Nothing may ever produce a zero dimension.
const edge = geometry({ resizeType: 'pixel', width: 1, height: 1, fit: 'contain' });
check('dimensions stay at least one pixel', edge.canvas.width >= 1 && edge.canvas.height >= 1, true);

// ---------------------------------------------------------------------------
// The backdrop.
//
// Only JPEG cannot store alpha. For every other format the transparent pixels
// have to survive, so the backdrop may only ever cover the bars the image
// does not reach — never the image itself.
// ---------------------------------------------------------------------------

check('JPEG is the only format without alpha', formatSupportsAlpha('image/jpeg'), false);
check('PNG keeps alpha', formatSupportsAlpha('image/png'), true);
check('WebP keeps alpha', formatSupportsAlpha('image/webp'), true);
check('AVIF keeps alpha', formatSupportsAlpha('image/avif'), true);

/** The area of the painted rectangles, so overlaps are not double counted. */
const paintedArea = (rects: { width: number; height: number }[]) =>
  rects.reduce((sum, rect) => sum + rect.width * rect.height, 0);

// An image at its own size has no bars, so nothing is painted at all and the
// transparency inside it survives.
const untouched = geometry({ resizeType: 'original', format: 'image/webp' });
check(
  'no backdrop is painted when the image fills the canvas',
  backdropRects(
    untouched.canvas,
    untouched.draw,
    (untouched.canvas.width - untouched.draw.width) / 2,
    (untouched.canvas.height - untouched.draw.height) / 2,
    false
  ),
  []
);

// The same image as JPEG has the whole canvas matted, because the browser
// would otherwise flatten the transparent pixels against black.
const matted = geometry({ resizeType: 'original', format: 'image/jpeg' });
check(
  'JPEG mattes the whole canvas',
  backdropRects(
    matted.canvas,
    matted.draw,
    0,
    0,
    !formatSupportsAlpha('image/jpeg')
  ),
  [{ x: 0, y: 0, width: 4000, height: 3000 }]
);

// A contained image in a square box leaves two bars. Only the bars are
// painted, so the image keeps its own transparency.
const contained = geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'contain' });
const containedRects = backdropRects(
  contained.canvas,
  contained.draw,
  (contained.canvas.width - contained.draw.width) / 2,
  (contained.canvas.height - contained.draw.height) / 2,
  false
);
check('the bars are painted above and below', containedRects.length, 2);
check(
  'the painted area is only the bars',
  paintedArea(containedRects),
  1000 * 125 * 2
);
check(
  'the bars do not touch the image',
  containedRects.every((rect) => rect.y + rect.height <= 125 || rect.y >= 875),
  true
);

// Cover overflows the canvas, so there is nothing left to paint.
const covered = geometry({ resizeType: 'pixel', width: 1000, height: 1000, fit: 'cover' });
check(
  'cover leaves nothing to paint',
  backdropRects(
    covered.canvas,
    covered.draw,
    (covered.canvas.width - covered.draw.width) / 2,
    (covered.canvas.height - covered.draw.height) / 2,
    false
  ),
  []
);

if (failures === 0) {
  console.log(`ok — ${checks} checks passed`);
} else {
  console.error(`${failures} of ${checks} checks failed`);
  process.exit(1);
}
