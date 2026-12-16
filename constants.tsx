import { SocialPreset } from './types';

export const SOCIAL_PRESETS: SocialPreset[] = [
  { id: 'ig-square', name: 'Instagram Square', width: 1080, height: 1080, icon: 'Instagram' },
  { id: 'ig-story', name: 'Instagram Story', width: 1080, height: 1920, icon: 'Instagram' },
  { id: 'ig-landscape', name: 'Instagram Landscape', width: 1200, height: 628, icon: 'Instagram' },
  { id: 'fb-cover', name: 'Facebook Cover', width: 820, height: 312, icon: 'Facebook' },
  { id: 'tw-header', name: 'X / Twitter Header', width: 1500, height: 500, icon: 'Twitter' },
  { id: 'yt-thumb', name: 'YouTube Thumbnail', width: 1280, height: 720, icon: 'Youtube' },
  { id: 'linkedin-banner', name: 'LinkedIn Banner', width: 1584, height: 396, icon: 'Monitor' },
  { id: 'desktop-hd', name: 'Desktop HD', width: 1920, height: 1080, icon: 'Monitor' },
];

export interface FormatOption {
  mime: string;
  label: string;
  note: string;
}

export const FORMAT_OPTIONS: FormatOption[] = [
  { mime: 'image/jpeg', label: 'JPEG', note: 'Best for photographs' },
  { mime: 'image/webp', label: 'WEBP', note: 'Smallest for most images' },
  { mime: 'image/png', label: 'PNG', note: 'Lossless, keeps transparency' },
  { mime: 'image/avif', label: 'AVIF', note: 'Smallest, slower to encode' },
];

export const FIT_MODES = [
  { id: 'contain', label: 'Fit inside', note: 'Whole image visible, bars added' },
  { id: 'cover', label: 'Fill & crop', note: 'Fills the frame, edges cropped' },
  { id: 'stretch', label: 'Stretch', note: 'Exact size, proportions change' },
] as const;

export const MATTE_COLORS = [
  { id: '#ffffff', label: 'White' },
  { id: '#000000', label: 'Black' },
  { id: '#f5f5f4', label: 'Warm grey' },
  { id: '#e1521f', label: 'Safelight' },
  { id: '#5e7c8a', label: 'Steel' },
];
