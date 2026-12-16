import React, { useEffect, useState } from 'react';
import { Link2, Link2Off } from 'lucide-react';
import { CompressionSettings, FitMode, SocialPreset } from '../types';
import { FIT_MODES, FORMAT_OPTIONS, MATTE_COLORS, SOCIAL_PRESETS } from '../constants';
import { detectSupportedFormats, qualityAffectsFormat } from '../services/imageService';

interface Props {
  settings: CompressionSettings;
  setSettings: React.Dispatch<React.SetStateAction<CompressionSettings>>;
  mode: 'compress' | 'resize' | 'convert';
  /** Aspect ratio of the source images, used to keep the lock meaningful. */
  sourceAspect?: number | null;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="border-t border-line pt-6 first:border-t-0 first:pt-0">
    <h3 className="label-mono mb-3.5">{title}</h3>
    {children}
  </section>
);

const ImageEditor: React.FC<Props> = ({ settings, setSettings, mode, sourceAspect }) => {
  const [supported, setSupported] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    detectSupportedFormats().then((formats) => {
      if (!cancelled) setSupported(formats);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const availableFormats = FORMAT_OPTIONS.filter(
    (option) => !supported || supported.includes(option.mime)
  );

  const qualityMatters = qualityAffectsFormat(settings.format);
  const showFitModes = settings.resizeType === 'pixel' || settings.resizeType === 'social';
  // The background is only painted when it is actually visible: behind an
  // image the output format cannot hold, or in the bars a contained image
  // leaves behind.
  const needsMatte = settings.format === 'image/jpeg' || (showFitModes && settings.fit === 'contain');

  // If the browser turns out not to support the chosen format, fall back to
  // one it does instead of failing at encode time.
  useEffect(() => {
    if (!supported || !supported.length) return;
    if (supported.includes(settings.format)) return;
    setSettings((prev) => ({ ...prev, format: supported[0] }));
  }, [supported, settings.format, setSettings]);

  const update = (patch: Partial<CompressionSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  /** Keeps the missing dimension tied to the source ratio while the lock is on. */
  const handleDimensionChange = (axis: 'width' | 'height', raw: string) => {
    const value = parseInt(raw, 10);
    if (Number.isNaN(value) || value <= 0) {
      update({ [axis]: undefined } as Partial<CompressionSettings>);
      return;
    }

    if (!settings.lockAspect || !sourceAspect) {
      update({ [axis]: value } as Partial<CompressionSettings>);
      return;
    }

    if (axis === 'width') {
      update({ width: value, height: Math.max(1, Math.round(value / sourceAspect)) });
    } else {
      update({ height: value, width: Math.max(1, Math.round(value * sourceAspect)) });
    }
  };

  const handleSocialPreset = (preset: SocialPreset) => {
    update({
      resizeType: 'social',
      socialPreset: preset.id,
      width: preset.width,
      height: preset.height,
      // Platforms crop to the shape anyway, so filling the frame is the
      // behaviour people expect from a preset.
      fit: 'cover',
    });
  };

  return (
    <div className="space-y-6">
      <Section title="Output format">
        <div className="grid grid-cols-2 gap-2">
          {availableFormats.map((option) => {
            const active = settings.format === option.mime;
            return (
              <button
                key={option.mime}
                onClick={() => update({ format: option.mime })}
                aria-pressed={active}
                className={`rounded-[3px] border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft'
                    : 'border-line hover:border-line-strong hover:bg-surface-inset'
                }`}
              >
                <span
                  className={`block font-mono text-[11px] font-medium uppercase tracking-[0.12em] ${
                    active ? 'text-accent-ink' : 'text-ink'
                  }`}
                >
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-ink-faint">{option.note}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Quality">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-ink-muted">Compression strength</span>
          <span className="num font-mono text-sm font-medium text-accent-ink">{settings.quality}%</span>
        </div>

        <input
          type="range"
          min="10"
          max="100"
          step="1"
          value={settings.quality}
          onChange={(e) => update({ quality: parseInt(e.target.value, 10) })}
          disabled={!qualityMatters}
          aria-label="Compression strength"
          className="mt-3 h-1.5 w-full cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-40"
        />

        <div className="mt-2 flex justify-between">
          <span className="label-mono">Smaller file</span>
          <span className="label-mono">Better quality</span>
        </div>

        {!qualityMatters && (
          <p className="mt-3 rounded-[3px] border border-line bg-surface-inset px-3 py-2.5 text-xs leading-relaxed text-ink-muted">
            PNG is lossless, so this setting does not apply to it. Pick JPEG, WebP or AVIF to reduce
            the file size.
          </p>
        )}
      </Section>

      <Section title="Resize">
        <div className="flex flex-col gap-1.5">
          {(
            [
              { id: 'original', label: 'Original size', note: 'Keep the current dimensions' },
              { id: 'pixel', label: 'Custom dimensions', note: 'Set an exact width and height' },
              { id: 'percentage', label: 'Percentage', note: 'Scale by a proportion' },
              { id: 'social', label: 'Social presets', note: 'Sizes built for each platform' },
            ] as const
          ).map((option) => {
            const active = settings.resizeType === option.id;
            return (
              <button
                key={option.id}
                onClick={() => update({ resizeType: option.id })}
                aria-pressed={active}
                className={`rounded-[3px] border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft'
                    : 'border-line hover:border-line-strong hover:bg-surface-inset'
                }`}
              >
                <span
                  className={`block text-sm font-medium ${active ? 'text-accent-ink' : 'text-ink'}`}
                >
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-ink-faint">{option.note}</span>
              </button>
            );
          })}
        </div>

        {settings.resizeType === 'pixel' && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="resize-width" className="label-mono mb-1.5 block">
                  Width
                </label>
                <input
                  id="resize-width"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={settings.width ?? ''}
                  onChange={(e) => handleDimensionChange('width', e.target.value)}
                  className="num w-full rounded-[3px] border border-line bg-surface-inset px-3 py-2 font-mono text-sm text-ink outline-none transition-colors focus:border-accent"
                />
              </div>
              <div>
                <label htmlFor="resize-height" className="label-mono mb-1.5 block">
                  Height
                </label>
                <input
                  id="resize-height"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={settings.height ?? ''}
                  onChange={(e) => handleDimensionChange('height', e.target.value)}
                  className="num w-full rounded-[3px] border border-line bg-surface-inset px-3 py-2 font-mono text-sm text-ink outline-none transition-colors focus:border-accent"
                />
              </div>
            </div>

            <button
              onClick={() => update({ lockAspect: !settings.lockAspect })}
              aria-pressed={settings.lockAspect}
              disabled={!sourceAspect}
              className={`flex w-full items-center justify-between gap-3 rounded-[3px] border px-3 py-2.5 text-left transition-colors disabled:opacity-50 ${
                settings.lockAspect
                  ? 'border-accent bg-accent-soft'
                  : 'border-line hover:border-line-strong hover:bg-surface-inset'
              }`}
            >
              <span>
                <span
                  className={`block text-sm font-medium ${
                    settings.lockAspect ? 'text-accent-ink' : 'text-ink'
                  }`}
                >
                  Lock aspect ratio
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-ink-faint">
                  {sourceAspect
                    ? 'Changing one dimension updates the other'
                    : 'Add an image to lock against its proportions'}
                </span>
              </span>
              {settings.lockAspect ? (
                <Link2 className="h-4 w-4 shrink-0 text-accent-ink" />
              ) : (
                <Link2Off className="h-4 w-4 shrink-0 text-ink-faint" />
              )}
            </button>
          </div>
        )}

        {settings.resizeType === 'percentage' && (
          <div className="mt-4">
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={settings.percentage ?? 100}
              onChange={(e) => update({ percentage: parseInt(e.target.value, 10) })}
              aria-label="Scale percentage"
              className="h-1.5 w-full cursor-pointer accent-accent"
            />
            <div className="mt-2 flex items-baseline justify-between">
              <span className="label-mono">Scale</span>
              <span className="num font-mono text-sm font-medium text-accent-ink">
                {settings.percentage ?? 100}%
              </span>
            </div>
          </div>
        )}

        {settings.resizeType === 'social' && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {SOCIAL_PRESETS.map((preset) => {
              const active = settings.socialPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSocialPreset(preset)}
                  aria-pressed={active}
                  className={`rounded-[3px] border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft'
                      : 'border-line hover:border-line-strong hover:bg-surface-inset'
                  }`}
                >
                  <span
                    className={`block text-xs font-medium leading-tight ${
                      active ? 'text-accent-ink' : 'text-ink'
                    }`}
                  >
                    {preset.name}
                  </span>
                  <span className="num mt-1 block font-mono text-[10px] text-ink-faint">
                    {preset.width} × {preset.height}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Section>

      {showFitModes && (
        <Section title="How it fills the frame">
          <div className="flex flex-col gap-1.5">
            {FIT_MODES.map((option) => {
              const active = settings.fit === option.id;
              return (
                <button
                  key={option.id}
                  onClick={() => update({ fit: option.id as FitMode })}
                  aria-pressed={active}
                  className={`rounded-[3px] border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-accent bg-accent-soft'
                      : 'border-line hover:border-line-strong hover:bg-surface-inset'
                  }`}
                >
                  <span
                    className={`block text-sm font-medium ${active ? 'text-accent-ink' : 'text-ink'}`}
                  >
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-snug text-ink-faint">
                    {option.note}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {needsMatte && (
        <Section title="Background">
          <div className="flex flex-wrap gap-2">
            {MATTE_COLORS.map((color) => {
              const active = settings.background.toLowerCase() === color.id.toLowerCase();
              return (
                <button
                  key={color.id}
                  onClick={() => update({ background: color.id })}
                  aria-label={color.label}
                  aria-pressed={active}
                  title={color.label}
                  className={`h-7 w-7 rounded-[3px] border transition-transform ${
                    active ? 'border-accent ring-1 ring-accent' : 'border-line-strong hover:scale-110'
                  }`}
                  style={{ backgroundColor: color.id }}
                />
              );
            })}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-faint">
            {settings.format === 'image/jpeg'
              ? 'JPEG cannot store transparency, so transparent areas are filled with this colour.'
              : 'Fills the bars left when the image is scaled to fit inside the frame.'}
          </p>
        </Section>
      )}

      {mode === 'compress' && !qualityMatters && (
        <p className="text-xs leading-relaxed text-ink-faint">
          The compression tool converts to JPEG by default so that the quality setting has something
          to work with.
        </p>
      )}
    </div>
  );
};

export default ImageEditor;
