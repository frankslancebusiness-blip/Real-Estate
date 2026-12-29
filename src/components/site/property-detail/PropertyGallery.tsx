import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Props = {
  title: string;
  images: readonly string[];
  typeBadge: string;
};

export function PropertyGallery({ title, images, typeBadge }: Props) {
  const safeImages = images.filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const clampedIdx = activeIdx < safeImages.length ? activeIdx : 0;
  const activeSrc = safeImages[clampedIdx] ?? "";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (lightboxOpen && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxOpen && dialog.open) {
      dialog.close();
    }
  }, [lightboxOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onBackdropClick = (e: MouseEvent) => {
      if (e.target === dialog) setLightboxOpen(false);
    };
    dialog.addEventListener("click", onBackdropClick);
    return () => dialog.removeEventListener("click", onBackdropClick);
  }, []);

  function step(delta: number) {
    if (safeImages.length <= 1) return;
    setActiveIdx((prev) => (prev + delta + safeImages.length) % safeImages.length);
  }

  return (
    <div>
      <div className="group relative aspect-16/10 overflow-hidden border border-border bg-ink">
        {activeSrc ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Open ${title} preview`}
            className="block size-full cursor-zoom-in border-0 bg-transparent p-0"
          >
            <img
              src={activeSrc}
              alt={`${title} — ${clampedIdx + 1}`}
              fetchPriority="high"
              width={1472}
              height={920}
              className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </button>
        ) : null}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink/55 via-transparent to-transparent" />

        <span className="eyebrow absolute top-4 left-4 bg-ink/90 px-3 py-1.5 text-[0.7rem] text-gold backdrop-blur-xs">
          {typeBadge}
        </span>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full-screen gallery"
          className="eyebrow absolute top-4 right-4 inline-flex cursor-pointer items-center gap-1.5 bg-ink/90 px-3 py-1.5 text-[0.68rem] text-ink-foreground transition-colors hover:text-gold"
        >
          <Expand className="size-3.5" aria-hidden="true" />
          Full screen
        </button>

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous property photo"
              className="absolute top-1/2 left-3 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/80 text-ink-foreground transition-colors hover:bg-ink hover:text-gold"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next property photo"
              className="absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink/80 text-ink-foreground transition-colors hover:bg-ink hover:text-gold"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <span className="font-num absolute right-4 bottom-4 bg-ink/85 px-3 py-1 text-xs text-ink-foreground">
              {clampedIdx + 1} / {safeImages.length}
            </span>
          </>
        ) : null}
      </div>

      {safeImages.length > 1 ? (
        <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`relative h-18 w-24 shrink-0 cursor-pointer overflow-hidden border-2 transition-all ${
                idx === clampedIdx ? "border-gold-deep opacity-100" : "border-border opacity-70 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-label={`${title} gallery`}
        onClose={() => setLightboxOpen(false)}
        className="m-auto max-h-[92vh] max-w-[92vw] border border-gold/30 bg-ink p-0 text-ink-foreground shadow-elegant backdrop:bg-ink/90 backdrop:backdrop-blur-xs"
      >
        <div className="relative flex flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-ink-foreground/15 px-5 py-3.5">
            <p className="font-num text-sm font-semibold text-ink-foreground">
              {title} — {clampedIdx + 1} / {safeImages.length}
            </p>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen preview"
              className="inline-flex size-8 cursor-pointer items-center justify-center text-ink-muted hover:text-gold"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex max-h-[78vh] items-center justify-center bg-ink p-4">
            {activeSrc ? (
              <img
                src={activeSrc}
                alt={`${title} full view ${clampedIdx + 1}`}
                className="max-h-[74vh] max-w-full object-contain"
              />
            ) : null}
            {safeImages.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className="absolute left-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-gold/40 bg-ink/85 text-gold hover:bg-ink-soft"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className="absolute right-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-gold/40 bg-ink/85 text-gold hover:bg-ink-soft"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
