import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { MAX_IMAGES_PER_LISTING, validateImageFile } from "@/lib/land-portal";

type Props = {
  images: string[];
  onChange: (nextImages: string[]) => void;
  label?: string;
  helperText?: string;
};

function isUploadResponse(value: unknown): value is { urls?: string[]; error?: string } {
  return Boolean(value && typeof value === "object");
}

export function ImageUploadField({
  images,
  onChange,
  label = "Land images *",
  helperText = "Upload JPG, PNG, WebP, or AVIF photos (up to 8 images, max 5 MB each).",
}: Props) {
  const inputId = useId();
  const helpId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (images.length + files.length > MAX_IMAGES_PER_LISTING) {
      setError(`You can attach at most ${MAX_IMAGES_PER_LISTING} images per listing.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const fileList = Array.from(files);
    for (const file of fileList) {
      const check = validateImageFile(file);
      if (!check.ok) {
        setError(check.error);
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
    }

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of fileList) {
        formData.append("files", file);
      }

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const payload: unknown = await response.json();
      if (!response.ok || !isUploadResponse(payload) || !Array.isArray(payload.urls)) {
        const message =
          isUploadResponse(payload) && typeof payload.error === "string"
            ? payload.error
            : "Could not upload image(s). Please try again.";
        setError(message);
        return;
      }

      onChange([...images, ...payload.urls]);
    } catch {
      setError("Upload failed. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function removeImage(urlToRemove: string) {
    onChange(images.filter((url) => url !== urlToRemove));
  }

  return (
    <div>
      <Label htmlFor={inputId} className="eyebrow text-[0.65rem] text-foreground">
        {label}
      </Label>
      <p id={helpId} className="mt-1.5 text-xs text-muted-foreground">
        {helperText}
      </p>

      <div className="mt-3">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          aria-describedby={helpId}
          disabled={uploading || images.length >= 8}
          onChange={(e) => {
            void handleFiles(e.target.files);
          }}
          className="sr-only"
        />
        <label
          htmlFor={inputId}
          className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-input bg-background px-6 py-5 text-center transition-colors hover:border-gold-deep ${
            uploading || images.length >= 8 ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="size-5 animate-spin text-gold-deep" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">Uploading images...</span>
            </>
          ) : (
            <>
              <ImagePlus className="size-5 text-gold-deep" aria-hidden="true" />
              <span className="text-sm font-medium text-foreground">
                Click to select land photos
              </span>
              <span className="text-xs text-muted-foreground">
                {images.length}/8 uploaded
              </span>
            </>
          )}
        </label>
      </div>

      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      {images.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, idx) => (
            <li key={url} className="group relative border border-border bg-background">
              <img
                src={url}
                alt={`Uploaded land preview ${idx + 1}`}
                className="aspect-4/3 w-full object-cover"
              />
              <button
                type="button"
                aria-label={`Remove image ${idx + 1}`}
                onClick={() => removeImage(url)}
                className="absolute top-1.5 right-1.5 inline-flex size-8 cursor-pointer items-center justify-center bg-ink/85 text-ink-foreground transition-colors hover:bg-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
