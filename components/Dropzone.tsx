import React, { useRef, useState } from 'react';
import { FolderOpen, Upload } from 'lucide-react';

interface Props {
  onFilesAdded: (files: File[]) => void;
}

const ACCEPTED = 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp';

const Dropzone: React.FC<Props> = ({ onFilesAdded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Ignore the leave events that fire while moving across child nodes.
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files: File[] = e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length) onFilesAdded(images);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = e.target.files ? Array.from(e.target.files) : [];
    const images = files.filter((f) => f.type.startsWith('image/'));
    if (images.length) onFilesAdded(images);
    // Reset so picking the same file twice still fires a change event.
    e.target.value = '';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-[5px] border border-dashed p-10 transition-colors sm:p-14 ${
        isDragging
          ? 'border-accent bg-accent-soft'
          : 'border-line-strong bg-surface-raised hover:border-accent-line'
      }`}
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-[3px] border transition-colors ${
            isDragging ? 'border-accent text-accent-ink' : 'border-line text-ink-muted'
          }`}
        >
          <Upload className="h-5 w-5" />
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Drop images here
          </h3>
          <p className="mx-auto max-w-md text-ink-muted">
            They are read straight off your disk and processed on this machine. Nothing is uploaded.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-[3px] bg-accent px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#14161a] transition-[filter] hover:brightness-110"
          >
            Browse files
          </button>
          <button
            onClick={() => folderInputRef.current?.click()}
            className="flex items-center gap-2 rounded-[3px] border border-line-strong px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-surface-inset"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Add a folder
          </button>
        </div>

        <p className="label-mono pt-1">JPEG · PNG · WEBP · AVIF · GIF · BMP</p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPTED}
        className="hidden"
        onChange={handleChange}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        className="hidden"
        // Non-standard, but the only way to pick a directory in the browser.
        {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
        onChange={handleChange}
      />
    </div>
  );
};

export default Dropzone;
