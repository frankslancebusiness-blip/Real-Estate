import { CheckCircle2, ExternalLink, ImageOff, Loader2, MapPin, Ruler, TriangleAlert } from "lucide-react";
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
  adminLandSchema,
  categories,
  formatCrorePrice,
  landTypeOptions,
  landTypeToCategory,
  parseAmenitiesText,
  type CategorySlug,
  type LandDocumentAttachment,
  type LandRecord,
} from "../types";
import { AdminCategorySpecFields } from "./AdminCategorySpecFields";
import { AdminDetailsPreview } from "./AdminDetailsPreview";
import { AdminDocumentUpload } from "./AdminDocumentUpload";
import { AdminImageUpload } from "./AdminImageUpload";

type Props = {
  publicSiteUrl: string;
  onPublished: (land: LandRecord) => void;
  onViewPublished: () => void;
};

const inputCls =
  "mt-2 h-11 w-full border border-input bg-background px-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

function isPostLandResponse(
  value: unknown,
): value is { ok?: boolean; land?: LandRecord; error?: string } {
  return Boolean(value && typeof value === "object");
}

export function AdminPostForm({ publicSiteUrl, onPublished, onViewPublished }: Props) {
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<string>(landTypeOptions[0]);
  const [category, setCategory] = useState<CategorySlug>("residential-plots");
  const [priceCrores, setPriceCrores] = useState("2.5");
  const [areaSqFt, setAreaSqFt] = useState("2400");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sq.ft");
  const [areaLabel, setAreaLabel] = useState("Plot area");
  const [negotiable, setNegotiable] = useState(true);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>("Available");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [specs, setSpecs] = useState<PropertySpecs>({});
  const [landmarks, setLandmarks] = useState<NearbyLandmark[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [pattaDocument, setPattaDocument] = useState<LandDocumentAttachment | undefined>(undefined);
  const [approvalDocument, setApprovalDocument] = useState<LandDocumentAttachment | undefined>(
    undefined,
  );
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [amenitiesText, setAmenitiesText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<LandRecord | null>(null);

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
  const pricePreview = Number.isFinite(numCrores) && numCrores > 0 ? formatCrorePrice(numCrores) : "₹0 Cr";
  const numArea = Number(areaSqFt);
  const areaPreview = Number.isFinite(numArea) && numArea > 0 ? numArea.toLocaleString("en-IN") : "0";
  const previewAmenities = parseAmenitiesText(amenitiesText).slice(0, 4);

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
    setPublished(null);

    const cleanedLandmarks = landmarks
      .map((l) => ({
        category: l.category,
        name: l.name.trim(),
        ...(l.distance?.trim() ? { distance: l.distance.trim() } : {}),
      }))
      .filter((l) => l.name.length >= 2);

    const parsed = adminLandSchema.safeParse({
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
      setError(parsed.error.issues[0]?.message ?? "Please check the entered land details.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/lands", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const raw: unknown = await response.json();
      const data = isPostLandResponse(raw) ? raw : {};
      if (!response.ok || !data.ok || !data.land) {
        setError(data.error ?? "Failed to publish land.");
        return;
      }
      setPublished(data.land);
      setTitle("");
      setLocation("");
      setImages([]);
      setPattaDocument(undefined);
      setApprovalDocument(undefined);
      setSpecs({});
      setBedrooms("");
      setBathrooms("");
      setLandmarks([]);
      setSummary("");
      setDescription("");
      setAmenitiesText("");
      onPublished(data.land);
    } catch {
      setError("Network error while publishing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[1.35fr_0.85fr]">
      <form
        onSubmit={(e) => {
          void handleSubmit(e);
        }}
        className="border border-border bg-card p-7 shadow-elegant sm:p-9"
      >
        <h2 className="text-3xl sm:text-4xl">Upload &amp; post new land</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Listings posted by Admin are published immediately on the main public website.
        </p>

        <div className="mt-7 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={titleId} className="eyebrow block text-[0.65rem] text-foreground">
                Land / property title *
              </label>
              <input
                id={titleId}
                required
                placeholder="e.g. Corner Villa Plot in Devanahalli"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor={locationId} className="eyebrow block text-[0.65rem] text-foreground">
                Location *
              </label>
              <input
                id={locationId}
                required
                placeholder="e.g. Devanahalli, Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={typeId} className="eyebrow block text-[0.65rem] text-foreground">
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
              </select>
            </div>
            <div>
              <label htmlFor={categoryId} className="eyebrow block text-[0.65rem] text-foreground">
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

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor={priceId} className="eyebrow block text-[0.65rem] text-foreground">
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
            </div>

            <div>
              <label htmlFor={areaId} className="eyebrow block text-[0.65rem] text-foreground">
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
              <label htmlFor={areaLabelId} className="eyebrow block text-[0.65rem] text-foreground">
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

          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block">
              <span className="eyebrow block text-[0.65rem] text-foreground">Area Unit</span>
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
              <span className="eyebrow block text-[0.65rem] text-foreground">Negotiable</span>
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
              <span className="eyebrow block text-[0.65rem] text-foreground">Availability</span>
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
            <label htmlFor={summaryId} className="eyebrow block text-[0.65rem] text-foreground">
              Headline summary
            </label>
            <input
              id={summaryId}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-line highlight shown on the property page"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor={descId} className="eyebrow block text-[0.65rem] text-foreground">
              Land details &amp; description *
            </label>
            <textarea
              id={descId}
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Facing, road width, approvals, layout details..."
              className="mt-2 min-h-28 w-full resize-y border border-input bg-background p-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
          </div>

          <div>
            <label htmlFor={amenitiesId} className="eyebrow block text-[0.65rem] text-foreground">
              Amenities (comma or line separated)
            </label>
            <textarea
              id={amenitiesId}
              rows={2}
              value={amenitiesText}
              onChange={(e) => setAmenitiesText(e.target.value)}
              placeholder="Clear title, 40 ft road, Clubhouse, Underground power"
              className="mt-2 min-h-20 w-full resize-y border border-input bg-background p-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          {published ? (
            <div
              role="status"
              aria-live="polite"
              className="space-y-3 border border-gold-deep/40 bg-sand px-4 py-3 text-sm"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
                <span>
                  Published <strong>{published.title}</strong> ({published.price}) to the main website.
                </span>
              </div>
              <div className="flex flex-wrap gap-3 pl-6">
                <a
                  href={`${publicSiteUrl}/properties/${published.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="eyebrow inline-flex items-center gap-1.5 text-[0.6rem] text-gold-deep hover:text-foreground"
                >
                  View on Public Site
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onViewPublished}
                  className="eyebrow cursor-pointer text-[0.6rem] text-foreground underline hover:text-gold-deep"
                >
                  See All Published Lands
                </button>
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="eyebrow inline-flex h-13 cursor-pointer items-center gap-2 bg-ink px-8 text-[0.72rem] text-ink-foreground transition-colors hover:bg-ink-soft disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Publishing...
              </>
            ) : (
              "Publish Land to Website"
            )}
          </button>
        </div>
      </form>

      <aside aria-label="Live card preview" className="xl:sticky xl:top-8">
        <p className="eyebrow text-[0.62rem] text-gold-deep">Live card preview</p>
        <p className="mt-1 text-xs text-muted-foreground">
          How this listing will appear on the public website.
        </p>

        <div className="mt-4 border border-border bg-card shadow-elegant">
          <div className="relative aspect-4/3 overflow-hidden bg-ink">
            {images[0] ? (
              <img
                src={images[0]}
                alt={title || "Land preview"}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-2 text-ink-muted">
                <ImageOff className="size-7 opacity-60" aria-hidden="true" />
                <span className="text-xs">Upload a photo to preview</span>
              </div>
            )}
            <div className="absolute inset-0 bg-linear-to-t from-ink/75 via-transparent to-transparent" />
            <span className="eyebrow absolute top-4 left-4 bg-ink/85 px-3 py-1.5 text-[0.6rem] text-gold">
              {type}
            </span>
            <p className="font-num absolute bottom-4 left-4 text-3xl text-ink-foreground">
              {pricePreview}
            </p>
          </div>

          <div className="p-6">
            <h3 className="text-3xl leading-tight">
              {title.trim() || "Your Land Listing Title"}
            </h3>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0 text-gold-deep" aria-hidden="true" />
              {location.trim() || "Location, Bengaluru"}
            </p>
            <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-sm">
              <Ruler className="size-4 text-gold-deep" aria-hidden="true" />
              <span className="font-num">{areaPreview} sq ft</span>
              <span className="text-xs text-muted-foreground">({areaLabel || "Plot area"})</span>
            </div>
            {previewAmenities.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {previewAmenities.map((item) => (
                  <li
                    key={item}
                    className="border border-border bg-background px-2 py-0.5 text-[0.7rem]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <AdminDetailsPreview
          type={type}
          categories={[category]}
          price={pricePreview}
          areaSqFt={Number.isFinite(numArea) && numArea > 0 ? numArea : 2400}
          areaUnit={areaUnit}
          {...(bedrooms ? { bedrooms: Number(bedrooms) } : {})}
          {...(bathrooms ? { bathrooms: Number(bathrooms) } : {})}
          negotiable={negotiable}
          summary={summary}
          description={description}
          amenities={previewAmenities}
          specs={specs}
          landmarks={landmarks}
        />
      </aside>
    </div>
  );
}
