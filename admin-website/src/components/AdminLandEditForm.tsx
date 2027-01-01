import { Loader2, Save, TriangleAlert, X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  areaUnitValues,
  availabilityStatusValues,
  type AreaUnit,
  type AvailabilityStatus,
  type NearbyLandmark,
  type PropertySpecs,
} from "../property-specs";
import {
  adminUpdateLandSchema,
  categories,
  formatCrorePrice,
  landTypeOptions,
  landTypeToCategory,
  type CategorySlug,
  type LandDocumentAttachment,
  type LandRecord,
} from "../types";
import { AdminCategorySpecFields } from "./AdminCategorySpecFields";
import { AdminDocumentUpload } from "./AdminDocumentUpload";
import { AdminImageUpload } from "./AdminImageUpload";

type Props = {
  land: LandRecord;
  onSaved: () => void;
  onCancel: () => void;
};

const inputCls =
  "mt-1.5 h-10 w-full border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

function isUpdateResponse(
  value: unknown,
): value is { ok?: boolean; land?: LandRecord; error?: string } {
  return Boolean(value && typeof value === "object");
}

export function AdminLandEditForm({ land, onSaved, onCancel }: Props) {
  const [title, setTitle] = useState(land.title);
  const [location, setLocation] = useState(land.location);
  const [type, setType] = useState(land.type);
  const [category, setCategory] = useState<CategorySlug>(land.categories[0] ?? "residential-plots");
  const [priceCrores, setPriceCrores] = useState(String(land.priceCrores));
  const [areaSqFt, setAreaSqFt] = useState(String(land.areaSqFt));
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(land.areaUnit ?? "sq.ft");
  const [areaLabel, setAreaLabel] = useState(land.areaLabel);
  const [negotiable, setNegotiable] = useState(land.negotiable ?? true);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(
    land.availabilityStatus ?? "Available",
  );
  const [bedrooms, setBedrooms] = useState(land.bedrooms !== undefined ? String(land.bedrooms) : "");
  const [bathrooms, setBathrooms] = useState(
    land.bathrooms !== undefined ? String(land.bathrooms) : "",
  );
  const [specs, setSpecs] = useState<PropertySpecs>(land.specs ?? {});
  const [landmarks, setLandmarks] = useState<NearbyLandmark[]>(land.nearbyLandmarks ?? []);
  const [images, setImages] = useState<string[]>(land.images);
  const [pattaDocument, setPattaDocument] = useState<LandDocumentAttachment | undefined>(
    land.pattaDocument,
  );
  const [approvalDocument, setApprovalDocument] = useState<LandDocumentAttachment | undefined>(
    land.approvalDocument,
  );
  const [summary, setSummary] = useState(land.summary);
  const [description, setDescription] = useState(land.description);
  const [amenitiesText, setAmenitiesText] = useState(land.amenities.join(", "));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titleId = useId();
  const locationId = useId();
  const typeId = useId();
  const categoryId = useId();
  const priceId = useId();
  const areaId = useId();
  const areaLabelId = useId();
  const summaryId = useId();
  const descId = useId();
  const amenitiesId = useId();

  const numCrores = Number(priceCrores);
  const pricePreview = Number.isFinite(numCrores) && numCrores > 0 ? formatCrorePrice(numCrores) : "";

  function handleTypeChange(next: string) {
    setType(next);
    for (const option of landTypeOptions) {
      if (option === next) {
        setCategory(landTypeToCategory[option]);
        break;
      }
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanedLandmarks = landmarks
      .map((l) => ({
        category: l.category,
        name: l.name.trim(),
        ...(l.distance?.trim() ? { distance: l.distance.trim() } : {}),
      }))
      .filter((l) => l.name.length >= 2);

    const parsed = adminUpdateLandSchema.safeParse({
      id: land.id,
      title,
      location,
      type,
      category,
      priceCrores: Number(priceCrores),
      areaSqFt: Number(areaSqFt),
      areaUnit,
      areaLabel,
      negotiable,
      availabilityStatus,
      ...(bedrooms ? { bedrooms: Number(bedrooms) } : {}),
      ...(bathrooms ? { bathrooms: Number(bathrooms) } : {}),
      specs,
      ...(cleanedLandmarks.length > 0 ? { nearbyLandmarks: cleanedLandmarks } : {}),
      images,
      ...(pattaDocument ? { pattaDocument } : {}),
      ...(approvalDocument ? { approvalDocument } : {}),
      ...(summary.trim() ? { summary: summary.trim() } : {}),
      description,
      amenitiesText,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the entered fields.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/lands/${encodeURIComponent(land.id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const raw: unknown = await res.json();
      const data = isUpdateResponse(raw) ? raw : {};
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Could not save changes.");
        return;
      }
      onSaved();
    } catch {
      setError("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      className="mt-5 border-t border-border bg-background p-5"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
        <div>
          <p className="eyebrow text-[0.58rem] text-gold-deep">Editing Listing</p>
          <h4 className="font-display text-2xl">{land.title}</h4>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close editor"
          className="inline-flex size-8 cursor-pointer items-center justify-center border border-border text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={titleId} className="eyebrow block text-[0.58rem] text-foreground">
              Land / property title *
            </label>
            <input
              id={titleId}
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor={locationId} className="eyebrow block text-[0.58rem] text-foreground">
              Location *
            </label>
            <input
              id={locationId}
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={typeId} className="eyebrow block text-[0.58rem] text-foreground">
              Land / property type *
            </label>
            <select
              id={typeId}
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className={inputCls}
            >
              {landTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              {!landTypeOptions.some((opt) => opt === type) ? (
                <option value={type}>{type}</option>
              ) : null}
            </select>
          </div>
          <div>
            <label htmlFor={categoryId} className="eyebrow block text-[0.58rem] text-foreground">
              Website category *
            </label>
            <select
              id={categoryId}
              value={category}
              onChange={(e) => {
                const found = categories.find((c) => c.slug === e.target.value);
                if (found) setCategory(found.slug);
              }}
              className={inputCls}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor={priceId} className="eyebrow block text-[0.58rem] text-foreground">
              Amount (₹ Crores) *
            </label>
            <input
              id={priceId}
              type="number"
              min="0.1"
              max="500"
              step="0.05"
              required
              value={priceCrores}
              onChange={(e) => setPriceCrores(e.target.value)}
              className={inputCls}
            />
            {pricePreview ? <p className="mt-1 text-xs text-gold-deep">{pricePreview}</p> : null}
          </div>
          <div>
            <label htmlFor={areaId} className="eyebrow block text-[0.58rem] text-foreground">
              Area (sq ft) *
            </label>
            <input
              id={areaId}
              type="number"
              min="100"
              step="10"
              required
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor={areaLabelId} className="eyebrow block text-[0.58rem] text-foreground">
              Area label
            </label>
            <input
              id={areaLabelId}
              value={areaLabel}
              onChange={(e) => setAreaLabel(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="eyebrow block text-[0.58rem] text-foreground">Area Unit</span>
            <select
              value={areaUnit}
              onChange={(e) => {
                const found = areaUnitValues.find((u) => u === e.target.value);
                if (found) setAreaUnit(found);
              }}
              className={inputCls}
            >
              {areaUnitValues.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow block text-[0.58rem] text-foreground">Negotiable</span>
            <select
              value={negotiable ? "yes" : "no"}
              onChange={(e) => setNegotiable(e.target.value === "yes")}
              className={inputCls}
            >
              <option value="yes">Negotiable</option>
              <option value="no">Fixed Price</option>
            </select>
          </label>
          <label className="block">
            <span className="eyebrow block text-[0.58rem] text-foreground">Availability</span>
            <select
              value={availabilityStatus}
              onChange={(e) => {
                const found = availabilityStatusValues.find((s) => s === e.target.value);
                if (found) setAvailabilityStatus(found);
              }}
              className={inputCls}
            >
              {availabilityStatusValues.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <AdminCategorySpecFields
          typeLabel={type}
          categories={[category]}
          specs={specs}
          bedrooms={bedrooms}
          bathrooms={bathrooms}
          landmarks={landmarks}
          onSpecsChange={setSpecs}
          onBedroomsChange={setBedrooms}
          onBathroomsChange={setBathrooms}
          onLandmarksChange={setLandmarks}
        />

        <AdminImageUpload images={images} onChange={setImages} />

        <AdminDocumentUpload
          pattaDocument={pattaDocument}
          approvalDocument={approvalDocument}
          onPattaChange={setPattaDocument}
          onApprovalChange={setApprovalDocument}
        />

        <div>
          <label htmlFor={summaryId} className="eyebrow block text-[0.58rem] text-foreground">
            Headline summary
          </label>
          <input
            id={summaryId}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor={descId} className="eyebrow block text-[0.58rem] text-foreground">
            Description *
          </label>
          <textarea
            id={descId}
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full resize-y border border-input bg-background p-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>

        <div>
          <label htmlFor={amenitiesId} className="eyebrow block text-[0.58rem] text-foreground">
            Amenities (comma or line separated)
          </label>
          <textarea
            id={amenitiesId}
            rows={2}
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            className="mt-1.5 w-full resize-y border border-input bg-background p-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="eyebrow inline-flex h-10 cursor-pointer items-center gap-1.5 bg-ink px-5 text-[0.62rem] text-ink-foreground transition-colors hover:bg-ink-soft disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              <>
                <Save className="size-3.5" aria-hidden="true" />
                Save Changes
              </>
            )}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="eyebrow inline-flex h-10 cursor-pointer items-center border border-border px-4 text-[0.62rem] text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
