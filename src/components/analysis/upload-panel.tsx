import { useRef, useState } from "react";
import { ImageUp, RotateCcw, ScanSearch, Trash2 } from "lucide-react";

interface UploadPanelProps {
  file: File | null;
  previewUrl: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
  onClassify: () => void;
  isPending: boolean;
  backendOnline: boolean;
  supportedClasses: string[] | undefined;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadPanel({
  file,
  previewUrl,
  onSelect,
  onClear,
  onClassify,
  isPending,
  backendOnline,
  supportedClasses,
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleFiles = (files: FileList | null) => {
    const selected = files?.[0];
    if (selected && selected.type.startsWith("image/")) {
      onSelect(selected);
    }
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-foreground">Analysis workspace</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a dermoscopic image, then run the TriHybrid model on it.
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {!file ? (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={`mt-6 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
            isDragging
              ? "border-primary bg-secondary"
              : "border-input bg-secondary/40 hover:border-primary/60 hover:bg-secondary"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-card text-teal-deep shadow-card">
            <ImageUp className="h-7 w-7" aria-hidden />
          </span>
          <span className="mt-4 text-base font-semibold text-foreground">
            Drag &amp; drop an image here
          </span>
          <span className="mt-1 text-sm text-muted-foreground">
            or click to browse · JPG, PNG, WebP
          </span>
        </button>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-secondary/40">
          <div className="relative mx-auto max-w-sm">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected skin lesion image"
                className="h-auto w-full object-contain"
              />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(file.size)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openPicker}
                className="inline-flex items-center gap-1.5 rounded-full border border-input bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                Replace
              </button>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 rounded-full border border-input bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onClassify}
        disabled={!backendOnline || !file || isPending}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-glow transition-all enabled:hover:bg-teal-deep enabled:hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isPending ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" aria-hidden />
            Classifying…
          </>
        ) : (
          <>
            <ScanSearch className="h-5 w-5" aria-hidden />
            {file ? "Classify Image" : "Select an image to classify"}
          </>
        )}
      </button>

      {!backendOnline ? (
        <p className="mt-3 rounded-xl bg-accent px-4 py-2.5 text-center text-xs font-medium text-accent-foreground">
          The analysis backend isn't reachable — classification is paused until it's back online.
        </p>
      ) : null}

      {supportedClasses && supportedClasses.length > 0 ? (
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Live classes from the backend:</span>{" "}
          {supportedClasses.join(" · ")}
        </p>
      ) : null}
    </section>
  );
}
