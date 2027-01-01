import { ExternalLink, FileCheck2, FileUp, Loader2, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { validateDocumentFile, type LandDocumentAttachment } from "@/lib/land-portal";

type SingleDocProps = {
  title: string;
  subtitle: string;
  value: LandDocumentAttachment | undefined;
  onChange: (next: LandDocumentAttachment | undefined) => void;
};

function isDocUploadResponse(
  value: unknown,
): value is { ok?: boolean; document?: LandDocumentAttachment; error?: string } {
  return Boolean(value && typeof value === "object");
}

function SingleDocumentBox({ title, subtitle, value, onChange }: SingleDocProps) {
  const inputId = useId();
  const helpId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;

    const check = validateDocumentFile(file);
    if (!check.ok) {
      setError(check.error);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/uploads/documents", { method: "POST", body: formData });
      const payload: unknown = await response.json();
      if (!response.ok || !isDocUploadResponse(payload) || !payload.document) {
        const msg =
          isDocUploadResponse(payload) && typeof payload.error === "string"
            ? payload.error
            : "Could not upload document. Please try again.";
        setError(msg);
        return;
      }
      onChange(payload.document);
    } catch {
      setError("Upload failed. Please check your connection and try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="border border-border bg-background p-4">
      <Label htmlFor={inputId} className="eyebrow text-[0.62rem] text-foreground">
        {title}
      </Label>
      <p id={helpId} className="mt-1 text-xs text-muted-foreground">
        {subtitle}
      </p>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="application/pdf,image/jpeg,image/png,image/webp,image/avif"
        aria-describedby={helpId}
        disabled={uploading}
        onChange={(e) => {
          void handleFile(e.target.files);
        }}
        className="sr-only"
      />

      {value ? (
        <div className="mt-3 flex items-center justify-between gap-3 border border-gold-deep/40 bg-card px-3.5 py-2.5 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            <FileCheck2 className="size-4 shrink-0 text-gold-deep" aria-hidden="true" />
            <span className="truncate font-semibold text-foreground">{value.name}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={value.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-gold-deep hover:text-ink"
            >
              View <ExternalLink className="size-3" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onChange(undefined)}
              aria-label={`Remove ${title}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-input bg-card px-4 py-4 text-xs font-medium text-foreground transition-colors hover:border-gold-deep ${
            uploading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="size-4 animate-spin text-gold-deep" aria-hidden="true" />
              <span>Uploading document...</span>
            </>
          ) : (
            <>
              <FileUp className="size-4 text-gold-deep" aria-hidden="true" />
              <span>Click to upload PDF or image (max 5 MB)</span>
            </>
          )}
        </label>
      )}

      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Props = {
  pattaDocument: LandDocumentAttachment | undefined;
  approvalDocument: LandDocumentAttachment | undefined;
  onPattaChange: (next: LandDocumentAttachment | undefined) => void;
  onApprovalChange: (next: LandDocumentAttachment | undefined) => void;
};

export function DocumentUploadField({
  pattaDocument,
  approvalDocument,
  onPattaChange,
  onApprovalChange,
}: Props) {
  return (
    <div className="space-y-3 border border-border bg-sand/35 p-5">
      <div>
        <p className="eyebrow text-[0.65rem] text-gold-deep">
          Verification Documents (Patta &amp; Approval)
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Attach Patta / Revenue Extract and Government / Layout Approval documents for admin verification (kept private, not shown publicly).
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SingleDocumentBox
          title="Patta File Upload"
          subtitle="Patta / Chitta / RTC extract"
          value={pattaDocument}
          onChange={onPattaChange}
        />
        <SingleDocumentBox
          title="Approval Document Upload"
          subtitle="BDA / DTCP / BMRDA / RERA approval"
          value={approvalDocument}
          onChange={onApprovalChange}
        />
      </div>
    </div>
  );
}
