export type ImageStatus = 'idle' | 'processing' | 'completed' | 'error';

/**
 * How the output canvas relates to the requested dimensions.
 * - stretch: fill W x H exactly (may distort the source)
 * - contain: scale to fit inside W x H, preserving aspect ratio (letterboxed)
 * - cover:   scale to fill W x H, preserving aspect ratio (centre cropped)
 */
export type FitMode = 'stretch' | 'contain' | 'cover';

export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  compressedSize: number | null;
  compressedUrl: string | null;
  /** Kept alongside the URL so exports never have to re-encode. */
  compressedBlob: Blob | null;
  /** The format the processed blob was encoded in, so exports can name it correctly. */
  outputFormat?: string;
  status: ImageStatus;
  width: number;
  height: number;
  /** Dimensions before any resize was applied. */
  originalWidth: number;
  originalHeight: number;
  format: string;
  error?: string;
}

export interface CompressionSettings {
  quality: number;
  format: string;
  resizeType: 'original' | 'pixel' | 'percentage' | 'social';
  width?: number;
  height?: number;
  percentage?: number;
  socialPreset?: string;
  /** How the output relates to the requested dimensions. */
  fit: FitMode;
  /** When resizing by pixels, derive the missing dimension from the aspect ratio. */
  lockAspect: boolean;
  /** Background painted behind transparent areas when the output format cannot store alpha. */
  background: string;
}

export interface SocialPreset {
  id: string;
  name: string;
  width: number;
  height: number;
  icon: string;
}

export interface Feedback {
  id: string;
  topic: string;
  content: string;
  attachmentUrl?: string;
  createdAt: string;
  userName?: string;
}
