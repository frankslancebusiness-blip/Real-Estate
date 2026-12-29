import {
  ExternalLink,
  Globe,
  MapPin,
  Pencil,
  RotateCcw,
  Ruler,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { LandRecord } from "../types";
import { AdminLandEditForm } from "./AdminLandEditForm";

type Props = {
  lands: LandRecord[];
  publicSiteUrl: string;
  onOpenFullList?: () => void;
  onChanged?: () => void;
};

function isApiOutcome(value: unknown): value is { ok?: boolean; error?: string } {
  return Boolean(value && typeof value === "object");
}

function PublishedLandRow({
  land,
  publicSiteUrl,
  onOpenFullList,
  onChanged,
}: {
  land: LandRecord;
  publicSiteUrl: string;
  onOpenFullList?: (() => void) | undefined;
  onChanged?: (() => void) | undefined;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUnpublish() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: land.id,
          decision: "pending",
          adminNote: land.adminNote ?? "",
        }),
      });
      const raw: unknown = await res.json();
      const data = isApiOutcome(raw) ? raw : {};
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to unpublish.");
        return;
      }
      onChanged?.();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/lands/${encodeURIComponent(land.id)}`, {
        method: "DELETE",
      });
      const raw: unknown = await res.json();
      const data = isApiOutcome(raw) ? raw : {};
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to delete.");
        return;
      }
      onChanged?.();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  return (
    <article className="border border-border bg-card p-4 shadow-elegant transition-shadow hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden bg-ink sm:w-40">
            {land.images[0] ? (
              <img src={land.images[0]} alt={land.title} className="size-full object-cover" />
            ) : null}
            <span className="eyebrow absolute top-2 left-2 bg-ink/85 px-2.5 py-1 text-[0.68rem] text-gold">
              {land.submittedBy === "admin" ? "Admin" : "Customer"}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-[0.68rem] text-gold-deep">{land.type}</span>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                {land.images.length} {land.images.length === 1 ? "photo" : "photos"}
              </span>
            </div>

            <h3 className="mt-1 truncate text-2xl leading-tight sm:text-3xl">{land.title}</h3>

            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                {land.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                <span className="font-num font-bold text-foreground">
                  {land.areaSqFt.toLocaleString("en-IN")}
                </span>{" "}
                sq ft ({land.areaLabel})
              </span>
              <strong className="font-num text-xl text-foreground sm:text-2xl">
                {land.price}
              </strong>
            </div>

            {land.summary ? (
              <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground">{land.summary}</p>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border pt-3 md:border-t-0 md:pt-0">
          {onChanged ? (
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={`eyebrow inline-flex h-9 cursor-pointer items-center gap-1.5 border px-3.5 text-[0.6rem] transition-colors ${
                editing
                  ? "border-ink bg-ink text-ink-foreground"
                  : "border-foreground/30 text-foreground hover:border-gold-deep hover:text-gold-deep"
              }`}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              {editing ? "Close Edit" : "Edit"}
            </button>
          ) : null}

          <a
            href={`${publicSiteUrl}/properties/${land.slug}`}
            target="_blank"
            rel="noreferrer"
            className="eyebrow inline-flex h-9 items-center gap-1.5 border border-border px-3.5 text-[0.6rem] text-gold-deep transition-colors hover:border-gold-deep hover:text-foreground"
          >
            <Globe className="size-3.5" aria-hidden="true" />
            View Live
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>

          {onOpenFullList ? (
            <button
              type="button"
              onClick={onOpenFullList}
              className="eyebrow inline-flex h-9 cursor-pointer items-center border border-border px-3.5 text-[0.6rem] text-foreground transition-colors hover:border-gold-deep hover:text-gold-deep"
            >
              Manage
            </button>
          ) : null}

          {onChanged && land.submittedBy === "customer" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                void handleUnpublish();
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-border px-3 text-xs text-muted-foreground transition-colors hover:border-gold-deep hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Unpublish
            </button>
          ) : null}

          {onChanged ? (
            confirmDelete ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleDelete();
                  }}
                  className="h-9 cursor-pointer bg-destructive px-3 text-xs font-semibold text-destructive-foreground disabled:opacity-50"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                  className="h-9 cursor-pointer border border-border px-2.5 text-xs text-muted-foreground"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={busy}
                aria-label={`Delete ${land.title}`}
                onClick={() => setConfirmDelete(true)}
                className="inline-flex size-9 cursor-pointer items-center justify-center border border-destructive/40 text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            )
          ) : null}
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {editing ? (
        <AdminLandEditForm
          land={land}
          onSaved={() => {
            setEditing(false);
            onChanged?.();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
    </article>
  );
}

export function PublishedLandsGrid({ lands, publicSiteUrl, onOpenFullList, onChanged }: Props) {
  if (lands.length === 0) {
    return (
      <div className="border border-border bg-sand p-8 text-sm text-muted-foreground">
        No published lands yet. Approve a customer submission or upload a new land to publish it live.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {lands.map((land) => (
        <PublishedLandRow
          key={land.id}
          land={land}
          publicSiteUrl={publicSiteUrl}
          onOpenFullList={onOpenFullList}
          onChanged={onChanged}
        />
      ))}
    </div>
  );
}
