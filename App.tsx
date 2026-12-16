import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Eye, ImageOff, Loader2, Trash2, X } from 'lucide-react';
import JSZip from 'jszip';

import Header from './components/Header';
import Hero from './components/Hero';
import Dropzone from './components/Dropzone';
import ImageEditor from './components/ImageEditor';
import Features from './components/Features';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import FeedbackSection from './components/FeedbackSection';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import AboutUs from './components/AboutUs';

import { CompressionSettings, ImageFile } from './types';
import { decodeImage, formatSize, processImage } from './services/imageService';
import { findRoute, NAV_ROUTES, useRouter } from './src/router';
import { applyRouteMeta } from './src/seo';

const DEFAULT_SETTINGS: CompressionSettings = {
  quality: 80,
  format: 'image/jpeg',
  resizeType: 'original',
  fit: 'contain',
  lockAspect: true,
  background: '#ffffff',
};

const readDimensions = async (file: File): Promise<{ width: number; height: number }> => {
  try {
    const decoded = await decodeImage(file);
    const size = { width: decoded.width, height: decoded.height };
    decoded.release();
    return size;
  } catch {
    return { width: 0, height: 0 };
  }
};

/**
 * `crypto.randomUUID` only exists in a secure context. The site is served
 * over HTTPS, but a plain-HTTP deployment would otherwise lose every file
 * the user dropped.
 */
const newId = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** The file extension that matches the format a blob was actually encoded in. */
const extensionFor = (format: string): string => format.replace('image/', '').replace('jpeg', 'jpg');

const App: React.FC = () => {
  const { path, navigate } = useRouter();
  const route = useMemo(() => findRoute(path), [path]);

  const [images, setImages] = useState<ImageFile[]>([]);
  /** Files that have been picked but not read yet. */
  const [pendingFiles, setPendingFiles] = useState(0);
  /**
   * The queue as it stands right now, for the cleanup that runs after a batch
   * finishes. An image removed while it was still being processed has to have
   * the blob it produced released rather than left dangling.
   */
  const imagesRef = useRef<ImageFile[]>([]);
  const [settings, setSettings] = useState<CompressionSettings>(DEFAULT_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  // Theme.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Private browsing modes can refuse writes. The theme still applies.
    }
  }, [theme]);

  // Per-route metadata and sensible starting settings.
  useEffect(() => {
    applyRouteMeta(route);

    if (route.tool === 'compress') {
      setSettings((prev) => ({ ...prev, resizeType: 'original', quality: 60, format: 'image/jpeg' }));
    } else if (route.tool === 'resize') {
      setSettings((prev) => ({ ...prev, resizeType: 'pixel', fit: 'contain' }));
    } else if (route.tool === 'convert') {
      setSettings((prev) => ({ ...prev, resizeType: 'original', format: 'image/webp' }));
    }
  }, [route]);

  // Escape closes the lightbox, and the page behind it stops scrolling.
  useEffect(() => {
    if (!previewUrl) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewUrl(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [previewUrl]);

  const handleFilesAdded = useCallback(
    async (files: File[]) => {
      // The home page has no workspace to show the files in, so move to one
      // straight away rather than leaving the user on a dead end.
      if (route.id === 'home') navigate('/compress');

      setPendingFiles((count) => count + files.length);

      try {
        const newImages: ImageFile[] = await Promise.all(
          files.map(async (file) => {
            const dimensions = await readDimensions(file);
            return {
              id: newId(),
              file,
              previewUrl: URL.createObjectURL(file),
              originalSize: file.size,
              compressedSize: null,
              compressedUrl: null,
              compressedBlob: null,
              status: 'idle' as const,
              width: dimensions.width,
              height: dimensions.height,
              originalWidth: dimensions.width,
              originalHeight: dimensions.height,
              format: file.type,
            };
          })
        );

        setImages((prev) => [...prev, ...newImages]);
      } catch {
        // A file that cannot be read is dropped rather than breaking the batch.
      } finally {
        setPendingFiles((count) => count - files.length);
      }
    },
    [route.id, navigate]
  );

  const removeImage = (id: string) => {
    setImages((prev) => {
      const removed = prev.find((img) => img.id === id);
      if (removed) {
        URL.revokeObjectURL(removed.previewUrl);
        if (removed.compressedUrl) URL.revokeObjectURL(removed.compressedUrl);
      }
      return prev.filter((img) => img.id !== id);
    });
    imagesRef.current = imagesRef.current.filter((img) => img.id !== id);
  };

  const clearAll = () => {
    images.forEach((img) => {
      URL.revokeObjectURL(img.previewUrl);
      if (img.compressedUrl) URL.revokeObjectURL(img.compressedUrl);
    });
    setImages([]);
    imagesRef.current = [];
  };

  // Keep the ref in step with the rendered queue.
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const processAll = async () => {
    if (!images.length || isProcessing) return;

    setIsProcessing(true);
    setShowMobileSettings(false);

    // The blobs this run is about to replace.
    const superseded = new Map<string, string>();
    images.forEach((img) => {
      if (img.compressedUrl) superseded.set(img.id, img.compressedUrl);
    });

    setImages((prev) => prev.map((img) => ({ ...img, status: 'processing', error: undefined })));

    // Every blob this run produces, so the ones that end up unused can be
    // released again.
    const produced: { id: string; url: string }[] = [];

    await Promise.all(
      images.map(async (img) => {
        try {
          const result = await processImage(img.file, settings);
          produced.push({ id: img.id, url: result.url });
          setImages((prev) =>
            prev.map((item) =>
              item.id === img.id
                ? {
                    ...item,
                    compressedUrl: result.url,
                    compressedBlob: result.blob,
                    compressedSize: result.blob.size,
                    width: result.width,
                    height: result.height,
                    outputFormat: result.format,
                    status: 'completed' as const,
                    error: undefined,
                  }
                : item
            )
          );
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Could not process this file.';
          setImages((prev) =>
            prev.map((item) =>
              item.id === img.id ? { ...item, status: 'error' as const, error: message } : item
            )
          );
        }
      })
    );

    // Release the blobs this run replaced, and any it produced for an image
    // the user removed while the batch was still running.
    const live = new Set(imagesRef.current.map((img) => img.id));
    produced.forEach(({ id, url }) => {
      if (!live.has(id)) {
        URL.revokeObjectURL(url);
        return;
      }
      const older = superseded.get(id);
      if (older) URL.revokeObjectURL(older);
    });

    setIsProcessing(false);
  };

  /**
   * Zips the blobs that were already produced. Re-running the encoder here
   * would double the work and could ship something different from what the
   * preview showed.
   */
  const downloadZip = async () => {
    const ready = images.filter((img) => img.status === 'completed' && img.compressedBlob);
    if (!ready.length) return;

    const zip = new JSZip();
    const used = new Map<string, number>();

    for (const img of ready) {
      const base = img.file.name.replace(/\.[^.]+$/, '');
      const extension = extensionFor(img.outputFormat ?? settings.format);

      // Two sources can share a base name — `photo.jpg` and `photo.png` from
      // different folders, say — and the zip would keep only the last one.
      const seen = used.get(base) ?? 0;
      used.set(base, seen + 1);
      const suffix = seen === 0 ? '' : `_${seen + 1}`;

      zip.file(`${base}_imagehero${suffix}.${extension}`, img.compressedBlob as Blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `imagehero_${route.id}_images.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Firefox reads the blob asynchronously, so the URL has to outlive the
    // click by a tick.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const sourceAspect = useMemo(() => {
    const withSize = images.find((img) => img.originalWidth > 0 && img.originalHeight > 0);
    if (!withSize) return null;
    return withSize.originalWidth / withSize.originalHeight;
  }, [images]);

  const completedCount = images.filter((img) => img.status === 'completed').length;
  const totalOriginal = images.reduce((sum, img) => sum + img.originalSize, 0);
  const totalCompressed = images.reduce((sum, img) => sum + (img.compressedSize ?? 0), 0);

  const renderTool = () => (
    <div className="mx-auto max-w-[1440px] px-5 pb-24 sm:px-8">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">{route.h1}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-muted">{route.lede}</p>
      </div>

      {images.length === 0 ? (
        <div className="mt-12">
          {pendingFiles > 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-[5px] border border-dashed border-line-strong bg-surface-raised px-6 py-16 text-center">
              <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                Reading {pendingFiles} file{pendingFiles === 1 ? '' : 's'}…
              </p>
            </div>
          ) : (
            <Dropzone onFilesAdded={handleFilesAdded} />
          )}
        </div>
      ) : (
        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-12">
          {/* Settings rail */}
          <aside className="hidden lg:block">
            {/*
              The panel is bounded by the viewport so it can never be taller
              than the space it sticks into — otherwise its lower half sits
              below the fold with no way to reach it.

              The actions sit at the top of the panel, above the options that
              scroll inside it. That keeps the one button people came for
              reachable from the moment the page loads, without the panel
              having to be short enough to fit in whatever is left below the
              page heading.
            */}
            <div className="sticky top-28 flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-[5px] border border-line bg-surface-raised">
              <div className="shrink-0 border-b border-line px-6 py-4">
                <h2 className="label-mono">Settings</h2>
              </div>

              <div className="shrink-0 space-y-2.5 border-b border-line px-6 pb-5 pt-5">
                <button
                  onClick={processAll}
                  disabled={isProcessing}
                  className="w-full rounded-[3px] bg-accent px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#14161a] transition-[filter] hover:brightness-110 disabled:opacity-50"
                >
                  {isProcessing ? 'Processing…' : `Apply to ${images.length} image${images.length === 1 ? '' : 's'}`}
                </button>
                {completedCount > 0 && (
                  <button
                    onClick={downloadZip}
                    className="w-full rounded-[3px] border border-line-strong px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface-inset"
                  >
                    Download all
                  </button>
                )}
                <button
                  onClick={clearAll}
                  className="w-full rounded-[3px] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint transition-colors hover:text-accent-ink"
                >
                  Clear workspace
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
                <ImageEditor
                  settings={settings}
                  setSettings={setSettings}
                  mode={route.tool ?? 'compress'}
                  sourceAspect={sourceAspect}
                />
              </div>
            </div>
          </aside>

          {/* Queue */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <span className="label-mono">
                Queue · {images.length} image{images.length === 1 ? '' : 's'}
              </span>
              {completedCount > 0 && (
                <span className="num font-mono text-xs text-ink-muted">
                  {formatSize(totalOriginal)} → {formatSize(totalCompressed)}
                </span>
              )}
            </div>

            {images.map((img) => (
              <ImageCard
                key={img.id}
                img={img}
                settings={settings}
                onRemove={() => removeImage(img.id)}
                onPreview={(url) => setPreviewUrl(url)}
              />
            ))}

            <button
              onClick={() => document.getElementById('file-input')?.click()}
              className="flex w-full items-center justify-center gap-3 rounded-[5px] border border-dashed border-line-strong py-8 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint transition-colors hover:border-accent-line hover:text-ink"
            >
              Add more images
            </button>
            <input
              id="file-input"
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const files: File[] = e.target.files ? Array.from(e.target.files) : [];
                const images = files.filter((f) => f.type.startsWith('image/'));
                if (images.length) handleFilesAdded(images);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      )}

      {/* Mobile actions */}
      {images.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-2.5 px-4 py-3">
            <button
              onClick={() => setShowMobileSettings(true)}
              className="rounded-[3px] border border-line-strong px-4 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink"
            >
              Settings
            </button>
            <button
              onClick={processAll}
              disabled={isProcessing}
              className="flex-1 rounded-[3px] bg-accent px-4 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#14161a] disabled:opacity-50"
            >
              {isProcessing ? 'Processing…' : 'Apply to all'}
            </button>
          </div>
        </div>
      )}

      {/* Mobile settings sheet */}
      <AnimatePresence>
        {showMobileSettings && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileSettings(false)}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 240 }}
              role="dialog"
              aria-modal="true"
              aria-label="Settings"
              className="fixed inset-x-0 bottom-0 z-50 max-h-[88vh] overflow-y-auto rounded-t-[10px] border-t border-line bg-surface-raised px-5 pb-8 pt-5 lg:hidden"
            >
              <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Settings</h2>
                <button
                  onClick={() => setShowMobileSettings(false)}
                  aria-label="Close settings"
                  className="rounded-[3px] border border-line p-2 text-ink-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ImageEditor
                settings={settings}
                setSettings={setSettings}
                mode={route.tool ?? 'compress'}
                sourceAspect={sourceAspect}
              />
              <button
                onClick={() => setShowMobileSettings(false)}
                className="mt-6 w-full rounded-[3px] border border-line-strong px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink"
              >
                Close
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  const renderContent = () => {
    switch (route.id) {
      case 'privacy':
        return <PrivacyPolicy onNavigate={navigate} />;
      case 'terms':
        return <TermsOfService onNavigate={navigate} />;
      case 'about':
        return <AboutUs onNavigate={navigate} />;
      case 'compress':
      case 'resize':
      case 'convert':
        return renderTool();
      default:
        return (
          <>
            <Hero
              onStart={() => navigate('/compress')}
              onLearn={() =>
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
              }
            />
            <div className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8">
              <Dropzone onFilesAdded={handleFilesAdded} />
            </div>
            <Features />
            <FAQ />
            <FeedbackSection navigate={navigate} />
          </>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activePath={route.path}
        navigate={navigate}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        links={NAV_ROUTES.map((r) => ({ path: r.path, nav: r.nav }))}
      />

      <main className="flex-1">{renderContent()}</main>

      <Footer navigate={navigate} />

      <AnimatePresence>
        {previewUrl && <ImageLightbox url={previewUrl} onClose={() => setPreviewUrl(null)} />}
      </AnimatePresence>
    </div>
  );
};

const ImageLightbox: React.FC<{ url: string; onClose: () => void }> = ({ url, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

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
        className="relative max-h-full max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-2 top-2 z-10 rounded-[3px] border border-white/20 bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
        >
          <X className="h-5 w-5" />
        </button>
        <img
          src={url}
          alt="Processed image preview"
          className="block max-h-[82vh] max-w-full rounded-[3px] border border-white/10 object-contain"
        />
      </motion.div>
    </motion.div>
  );
};

const ImageCard: React.FC<{
  img: ImageFile;
  settings: CompressionSettings;
  onRemove: () => void;
  onPreview: (url: string) => void;
}> = ({ img, settings, onRemove, onPreview }) => {
  const reduction = img.compressedSize
    ? Math.round(((img.originalSize - img.compressedSize) / img.originalSize) * 100)
    : 0;

  const statusLabel = {
    idle: 'In queue',
    processing: 'Processing',
    completed: 'Ready',
    error: 'Failed',
  }[img.status];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="rounded-[5px] border border-line bg-surface-raised p-4 sm:p-5"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="film-frame h-24 w-full shrink-0 sm:h-28 sm:w-36">
          <img
            src={img.compressedUrl || img.previewUrl}
            alt={`Preview of ${img.file.name}`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <h3 className="truncate font-display text-base font-medium tracking-tight">
              {img.file.name}
            </h3>
            <button
              onClick={onRemove}
              aria-label={`Remove ${img.file.name}`}
              className="shrink-0 rounded-[3px] p-1.5 text-ink-faint transition-colors hover:bg-accent-soft hover:text-accent-ink"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-4 border-t border-line pt-3">
            <div>
              <p className="label-mono">Original</p>
              <p className="num mt-1 font-mono text-sm text-ink">{formatSize(img.originalSize)}</p>
              <p className="num mt-0.5 font-mono text-[10px] text-ink-faint">
                {img.originalWidth || '—'} × {img.originalHeight || '—'}
              </p>
            </div>
            <div>
              <p className="label-mono">Processed</p>
              <p className="num mt-1 font-mono text-sm text-accent-ink">
                {img.compressedSize ? formatSize(img.compressedSize) : '—'}
              </p>
              <p className="num mt-0.5 font-mono text-[10px] text-ink-faint">
                {img.status === 'completed' ? `${img.width} × ${img.height}` : '—'}
              </p>
            </div>
          </div>

          {img.error && (
            <p className="mt-3 flex items-start gap-2 rounded-[3px] border border-accent-line bg-accent-soft px-3 py-2 text-xs leading-relaxed text-accent-ink">
              <ImageOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {img.error}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span
              className={`num rounded-[3px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] ${
                img.status === 'completed'
                  ? reduction > 0
                    ? 'bg-accent-soft text-accent-ink'
                    : 'bg-surface-inset text-ink-faint'
                  : img.status === 'error'
                    ? 'bg-accent-soft text-accent-ink'
                    : 'bg-surface-inset text-ink-faint'
              }`}
            >
              {img.status === 'completed'
                ? reduction > 0
                  ? `−${reduction}%`
                  : 'No change'
                : statusLabel}
            </span>

            {img.status === 'completed' && img.compressedUrl && (
              <div className="flex gap-2">
                <button
                  onClick={() => onPreview(img.compressedUrl as string)}
                  className="inline-flex items-center gap-1.5 rounded-[3px] border border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
                <a
                  href={img.compressedUrl}
                  download={`${img.file.name.replace(/\.[^.]+$/, '')}_imagehero.${extensionFor(
                    img.outputFormat ?? settings.format
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-[3px] bg-accent px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#14161a] transition-[filter] hover:brightness-110"
                >
                  <Download className="h-3 w-3" />
                  Download
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default App;
