import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  formatCrorePrice,
  landSubmissionSchema,
  landTypeOptions,
  landTypeToCategory,
  type LandDocumentAttachment,
  type LandRecord,
} from "@/lib/land-portal";
import { categories, type CategorySlug } from "@/lib/properties";
import {
  areaUnitValues,
  availabilityStatusValues,
  type AreaUnit,
  type AvailabilityStatus,
  type NearbyLandmark,
  type PropertySpecs,
} from "@/lib/property-specs";
import { CategorySpecFields } from "./CategorySpecFields";
import { DocumentUploadField } from "./DocumentUploadField";
import { ImageUploadField } from "./ImageUploadField";

type Props = {
  mode: "customer" | "admin";
  onSubmitLand: (payload: unknown) => Promise<{ ok: true; land: LandRecord } | { ok: false; error: string }>;
  onSuccess?: (land: LandRecord) => void;
};

const fieldClass =
  "mt-2 h-12 rounded-none border-input bg-background px-4 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";
const selectClass =
  "mt-2 h-12 w-full rounded-none border border-input bg-background px-4 text-sm text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden";

export function LandSubmissionForm({ mode, onSubmitLand, onSuccess }: Props) {
  const isAdmin = mode === "admin";
  const formTitleId = useId();
  const titleId = useId();
  const locationId = useId();
  const typeId = useId();
  const categoryId = useId();
  const priceId = useId();
  const areaId = useId();
  const summaryId = useId();
  const descriptionId = useId();
  const amenitiesId = useId();

  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState<string>(landTypeOptions[0]);
  const [category, setCategory] = useState<CategorySlug>(landTypeToCategory["Residential Plot"]);
  const [priceCrores, setPriceCrores] = useState("2.5");
  const [areaSqFt, setAreaSqFt] = useState("2400");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sq.ft");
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
  const [successLand, setSuccessLand] = useState<LandRecord | null>(null);

  const numericCrores = Number(priceCrores);
  const pricePreview =
    Number.isFinite(numericCrores) && numericCrores > 0 ? formatCrorePrice(numericCrores) : "";

  function handleTypeChange(nextType: string) {
    setType(nextType);
    for (const option of landTypeOptions) {
      if (option === nextType) {
        setCategory(landTypeToCategory[option]);
        break;
      }
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessLand(null);

    const cleanedLandmarks = landmarks
      .map((l) => ({
        category: l.category,
        name: l.name.trim(),
        ...(l.distance?.trim() ? { distance: l.distance.trim() } : {}),
      }))
      .filter((l) => l.name.length >= 2);

    const parsed = landSubmissionSchema.safeParse({
      title,
      location,
      type,
      category,
      priceCrores: Number(priceCrores),
      areaSqFt: Number(areaSqFt),
      areaUnit,
      areaLabel: "Plot area",
      negotiable,
      availabilityStatus,
      ...(bedrooms ? { bedrooms: Number(bedrooms) } : {}),
      ...(bathrooms ? { bathrooms: Number(bathrooms) } : {}),
      specs,
      ...(cleanedLandmarks.length > 0 ? { nearbyLandmarks: cleanedLandmarks } : {}),
      images,
      ...(pattaDocument ? { pattaDocument } : {}),
      ...(approvalDocument ? { approvalDocument } : {}),
      ...(isAdmin && summary.trim() ? { summary: summary.trim() } : {}),
      description,
      amenitiesText,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the entered land details.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmitLand(parsed.data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccessLand(result.land);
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
      onSuccess?.(result.land);
    } catch {
      setError("Could not submit land details. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(e);
      }}
      aria-labelledby={formTitleId}
      className="border border-border bg-card p-7 shadow-elegant sm:p-10"
    >
      <h2 id={formTitleId} className="text-3xl sm:text-4xl">
        {isAdmin ? "Post new land or property" : "Post your land details"}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {isAdmin
          ? "Upload land photos and details below to publish directly onto the website."
          : "Add your land photos, price and location. Our team reviews and approves listings before publishing."}
      </p>

      <div className="mt-8 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor={titleId} className="eyebrow text-[0.65rem] text-foreground">
              Land / property title *
            </Label>
            <Input
              id={titleId}
              name="title"
              required
              placeholder="e.g. Corner Villa Plot in Whitefield"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label htmlFor={locationId} className="eyebrow text-[0.65rem] text-foreground">
              Location *
            </Label>
            <Input
              id={locationId}
              name="location"
              required
              placeholder="e.g. Devanahalli, Bengaluru"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>

        <div className={`grid gap-5 ${isAdmin ? "sm:grid-cols-2" : ""}`}>
          <div>
            <Label htmlFor={typeId} className="eyebrow text-[0.65rem] text-foreground">
              Land / property type *
            </Label>
            <select
              id={typeId}
              name="type"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className={selectClass}
            >
              {landTypeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {isAdmin ? (
            <div>
              <Label htmlFor={categoryId} className="eyebrow text-[0.65rem] text-foreground">
                Website category *
              </Label>
              <select
                id={categoryId}
                name="category"
                value={category}
                onChange={(e) => {
                  const found = categories.find((c) => c.slug === e.target.value);
                  if (found) setCategory(found.slug);
                }}
                className={selectClass}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        <div className={`grid gap-5 ${isAdmin ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          <div>
            <Label htmlFor={priceId} className="eyebrow text-[0.65rem] text-foreground">
              Expected amount (₹ Crores) *
            </Label>
            <Input
              id={priceId}
              name="priceCrores"
              type="number"
              min="0.1"
              max="500"
              step="0.05"
              required
              value={priceCrores}
              onChange={(e) => setPriceCrores(e.target.value)}
              className={fieldClass}
            />
            {pricePreview ? (
              <p className="mt-1.5 text-xs text-gold-deep">Listed as {pricePreview}</p>
            ) : null}
          </div>

          <div>
            <Label htmlFor={areaId} className="eyebrow text-[0.65rem] text-foreground">
              Total area (sq ft equivalent) *
            </Label>
            <Input
              id={areaId}
              name="areaSqFt"
              type="number"
              min="100"
              step="10"
              required
              value={areaSqFt}
              onChange={(e) => setAreaSqFt(e.target.value)}
              className={fieldClass}
            />
          </div>

          <div>
            <Label className="eyebrow text-[0.65rem] text-foreground">Display Area Unit</Label>
            <select
              value={areaUnit}
              onChange={(e) => {
                const match = areaUnitValues.find((u) => u === e.target.value);
                if (match) setAreaUnit(match);
              }}
              className={selectClass}
            >
              {areaUnitValues.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label className="eyebrow text-[0.65rem] text-foreground">Price Negotiable?</Label>
            <select
              value={negotiable ? "yes" : "no"}
              onChange={(e) => setNegotiable(e.target.value === "yes")}
              className={selectClass}
            >
              <option value="yes">Negotiable</option>
              <option value="no">Fixed Price</option>
            </select>
          </div>
          <div>
            <Label className="eyebrow text-[0.65rem] text-foreground">Availability Status</Label>
            <select
              value={availabilityStatus}
              onChange={(e) => {
                const match = availabilityStatusValues.find((s) => s === e.target.value);
                if (match) setAvailabilityStatus(match);
              }}
              className={selectClass}
            >
              {availabilityStatusValues.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <CategorySpecFields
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

        <ImageUploadField images={images} onChange={setImages} />

        <DocumentUploadField
          pattaDocument={pattaDocument}
          approvalDocument={approvalDocument}
          onPattaChange={setPattaDocument}
          onApprovalChange={setApprovalDocument}
        />

        {isAdmin ? (
          <div>
            <Label htmlFor={summaryId} className="eyebrow text-[0.65rem] text-foreground">
              Short headline summary
            </Label>
            <Input
              id={summaryId}
              name="summary"
              placeholder="One-sentence summary shown at the top of the listing"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={fieldClass}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor={descriptionId} className="eyebrow text-[0.65rem] text-foreground">
            Land details &amp; description *
          </Label>
          <Textarea
            id={descriptionId}
            name="description"
            rows={4}
            required
            placeholder="Road width, facing direction, khata / approval status, nearby landmarks..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-2 min-h-28 resize-y rounded-none border-input bg-background px-4 py-3 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        <div>
          <Label htmlFor={amenitiesId} className="eyebrow text-[0.65rem] text-foreground">
            Amenities (comma or line separated)
          </Label>
          <Textarea
            id={amenitiesId}
            name="amenitiesText"
            rows={2}
            placeholder="e.g. Clear title, 40 ft wide road, Gated security, Underground power"
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            className="mt-2 min-h-20 resize-y rounded-none border-input bg-background px-4 py-3 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring"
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

        {successLand ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 border border-gold-deep/40 bg-sand px-4 py-3 text-sm text-foreground"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
            <span>
              {isAdmin
                ? `Published "${successLand.title}" (${successLand.price}) to the live website.`
                : `Submitted "${successLand.title}". It is now pending admin approval.`}
            </span>
          </div>
        ) : null}

        <Button type="submit" variant="ink" size="xl" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              {isAdmin ? "Publishing..." : "Submitting..."}
            </>
          ) : isAdmin ? (
            "Publish Land to Website"
          ) : (
            "Submit Land for Approval"
          )}
        </Button>
      </div>
    </form>
  );
}
