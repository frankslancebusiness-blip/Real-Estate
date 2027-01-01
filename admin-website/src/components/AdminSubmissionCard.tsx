import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Ruler,
  Trash2,
  XCircle,
} from "lucide-react";
import { useId, useState } from "react";
import type { LandRecord, LandStatus } from "../types";
import { AdminLandEditForm } from "./AdminLandEditForm";

type Props = {
  land: LandRecord;
  publicSiteUrl: string;
  onChanged: () => void;
};

function isApiOutcome(value: unknown): value is { ok?: boolean; error?: string } {
  return Boolean(value && typeof value === "object");
}

function StatusBadge({ status }: { status: LandStatus }) {
  if (status === "approved") {
    return (
      <span className="eyebrow inline-flex items-center gap-1.5 bg-ink px-3 py-1.5 text-[0.68rem] text-gold">
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
        Approved &amp; Live
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="eyebrow inline-flex items-center gap-1.5 border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-[0.68rem] text-destructive">
        <XCircle className="size-3.5" aria-hidden="true" />
        Rejected
      </span>
    );
  }
  return (
    <span className="eyebrow inline-flex items-center gap-1.5 border border-gold-deep/40 bg-sand px-3 py-1.5 text-[0.68rem] text-gold-deep">
      <Clock className="size-3.5" aria-hidden="true" />
      Pending Approval
    </span>
  );
}

export function AdminSubmissionCard({ land, publicSiteUrl, onChanged }: Props) {
  const [note, setNote] = useState(land.adminNote ?? "");
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const noteId = useId();

  const activeImage = land.images[selectedImageIdx] ?? land.images[0];

  async function handleReview(decision: LandStatus) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/review", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: land.id, decision, adminNote: note.trim() }),
      });
      const raw: unknown = await res.json();
      const data = isApiOutcome(raw) ? raw : {};
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to update status.");
        return;
      }
      onChanged();
    } catch {
      setError("Network error while updating.");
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
        setError(data.error ?? "Failed to delete listing.");
        return;
      }
      onChanged();
    } catch {
      setError("Network error while deleting.");
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  return (
    <article className="border border-border bg-card p-6 shadow-elegant transition-shadow hover:shadow-lg">
      <div className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="space-y-2.5">
          {activeImage ? (
            <div className="relative overflow-hidden border border-border bg-ink">
              <img
                src={activeImage}
                alt={land.title}
                className="aspect-4/3 w-full object-cover"
              />
              <span className="eyebrow absolute bottom-2 left-2 bg-ink/85 px-2.5 py-1 text-[0.55rem] text-gold">
                {land.images.length} {land.images.length === 1 ? "photo" : "photos"}
              </span>
            </div>
          ) : null}

          {land.images.length > 1 ? (
            <div className="grid grid-cols-4 gap-1.5">
              {land.images.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${land.title}`}
                  className={`cursor-pointer overflow-hidden border-2 transition-opacity ${
                    selectedImageIdx === idx
                      ? "border-gold-deep opacity-100"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${land.title} thumbnail ${idx + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow text-[0.58rem] text-gold-deep">
                {land.submittedBy === "admin" ? "Admin Listing" : "Customer Submission"} ·{" "}
                {land.type}
              </p>
              <h3 className="mt-1 text-3xl leading-tight">{land.title}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-gold-deep" aria-hidden="true" />
                  {land.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="size-3.5 text-gold-deep" aria-hidden="true" />
                  <span className="font-num font-bold text-foreground">
                    {land.areaSqFt.toLocaleString("en-IN")}
                  </span>{" "}
                  sq ft
                </span>
                <strong className="font-num text-2xl text-foreground">{land.price}</strong>
              </div>
            </div>

            <StatusBadge status={land.status} />
          </div>

          {land.submittedBy === "customer" ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-y border-border bg-background px-3.5 py-2.5 text-xs">
              <span>
                Owner: <strong className="text-foreground">{land.customerName}</strong>
              </span>
              {land.customerPhone ? (
                <a
                  href={`tel:${land.customerPhone}`}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-gold-deep"
                >
                  <Phone className="size-3" aria-hidden="true" />
                  {land.customerPhone}
                </a>
              ) : null}
              {land.customerEmail ? (
                <a
                  href={`mailto:${land.customerEmail}`}
                  className="inline-flex items-center gap-1 text-muted-foreground hover:text-gold-deep"
                >
                  <Mail className="size-3" aria-hidden="true" />
                  {land.customerEmail}
                </a>
              ) : null}
            </div>
          ) : null}

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{land.description}</p>

          <div className="mt-3 flex flex-wrap gap-2 border border-border bg-background px-3.5 py-2.5 text-xs">
            <span className="eyebrow mr-1 self-center text-[0.58rem] text-muted-foreground">
              Documents:
            </span>
            {land.pattaDocument ? (
              <a
                href={land.pattaDocument.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-gold-deep/40 bg-sand px-2.5 py-1 font-semibold text-ink hover:border-ink"
              >
                <FileCheck2 className="size-3.5 text-gold-deep" aria-hidden="true" />
                Patta: {land.pattaDocument.name}
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ) : (
              <span className="border border-border bg-card px-2.5 py-1 text-muted-foreground">
                Patta: Not uploaded
              </span>
            )}
            {land.approvalDocument ? (
              <a
                href={land.approvalDocument.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-gold-deep/40 bg-sand px-2.5 py-1 font-semibold text-ink hover:border-ink"
              >
                <FileCheck2 className="size-3.5 text-gold-deep" aria-hidden="true" />
                Approval: {land.approvalDocument.name}
                <ExternalLink className="size-3" aria-hidden="true" />
              </a>
            ) : (
              <span className="border border-border bg-card px-2.5 py-1 text-muted-foreground">
                Approval Doc: Not uploaded
              </span>
            )}
          </div>

          {land.amenities.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {land.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="border border-border bg-background px-2.5 py-1 text-xs text-foreground"
                >
                  {amenity}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label htmlFor={noteId} className="eyebrow block text-[0.58rem] text-muted-foreground">
                Admin review note (visible to customer)
              </label>
              <input
                id={noteId}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Verification status or reason for customer..."
                className="mt-1 h-10 w-full border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditing((v) => !v)}
                className={`inline-flex h-10 cursor-pointer items-center gap-1.5 border px-3.5 text-xs font-semibold transition-colors ${
                  editing
                    ? "border-ink bg-ink text-ink-foreground"
                    : "border-foreground/30 text-foreground hover:border-gold-deep hover:text-gold-deep"
                }`}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                {editing ? "Close Edit" : "Edit"}
              </button>

              {land.status !== "approved" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleReview("approved");
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-ink px-4 text-xs font-semibold text-ink-foreground transition-colors hover:bg-ink-soft disabled:opacity-50"
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Approve &amp; Publish
                </button>
              ) : null}

              {land.status !== "rejected" && land.submittedBy === "customer" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleReview("rejected");
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-foreground/30 px-4 text-xs font-semibold text-foreground transition-colors hover:bg-ink hover:text-ink-foreground disabled:opacity-50"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Reject
                </button>
              ) : null}

              {land.status !== "pending" && land.submittedBy === "customer" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    void handleReview("pending");
                  }}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-gold-deep hover:text-foreground disabled:opacity-50"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Move to Pending
                </button>
              ) : null}

              {land.status === "approved" ? (
                <a
                  href={`${publicSiteUrl}/properties/${land.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 border border-foreground/30 px-4 text-xs font-semibold text-foreground transition-colors hover:border-gold-deep hover:text-gold-deep"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  View Live
                </a>
              ) : null}

              {confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      void handleDelete();
                    }}
                    className="inline-flex h-10 cursor-pointer items-center gap-1 bg-destructive px-3 text-xs font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-50"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(false)}
                    className="inline-flex h-10 cursor-pointer items-center border border-border px-2.5 text-xs text-muted-foreground hover:text-foreground"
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
                  className="inline-flex h-10 cursor-pointer items-center justify-center border border-destructive/40 px-3 text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      {editing ? (
        <AdminLandEditForm
          land={land}
          onSaved={() => {
            setEditing(false);
            onChanged();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
    </article>
  );
}
