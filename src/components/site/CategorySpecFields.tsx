import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CategorySlug } from "@/lib/properties";
import {
  CATEGORY_SPEC_FIELDS,
  landmarkTypeValues,
  resolveCategoryKind,
  type NearbyLandmark,
  type PropertySpecs,
} from "@/lib/property-specs";

type Props = {
  typeLabel: string;
  categories: readonly CategorySlug[];
  specs: PropertySpecs;
  bedrooms: string;
  bathrooms: string;
  landmarks: NearbyLandmark[];
  onSpecsChange: (next: PropertySpecs) => void;
  onBedroomsChange: (val: string) => void;
  onBathroomsChange: (val: string) => void;
  onLandmarksChange: (next: NearbyLandmark[]) => void;
};

const fieldClass =
  "mt-1.5 h-10 rounded-none border-input bg-background px-3 text-sm shadow-none focus-visible:ring-1 focus-visible:ring-ring";
const selectClass =
  "mt-1.5 h-10 w-full rounded-none border border-input bg-background px-3 text-sm text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden";

export function CategorySpecFields({
  typeLabel,
  categories,
  specs,
  bedrooms,
  bathrooms,
  landmarks,
  onSpecsChange,
  onBedroomsChange,
  onBathroomsChange,
  onLandmarksChange,
}: Props) {
  const kind = resolveCategoryKind(typeLabel, categories);
  const fields = CATEGORY_SPEC_FIELDS[kind];
  const showRooms =
    kind === "apartment" || kind === "luxury-villa" || kind === "independent-house";

  function updateSpec(key: keyof PropertySpecs, value: string) {
    onSpecsChange({ ...specs, [key]: value });
  }

  function addLandmark() {
    if (landmarks.length >= 8) return;
    onLandmarksChange([...landmarks, { category: "Metro Station", name: "", distance: "" }]);
  }

  return (
    <div className="space-y-6 border border-border bg-sand/45 p-5">
      <div>
        <p className="eyebrow text-[0.65rem] text-gold-deep">
          Category Specifications ({typeLabel})
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Fill in the relevant details below. Empty fields are automatically hidden on the property
          page.
        </p>
      </div>

      {showRooms ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="eyebrow text-[0.62rem] text-foreground">Bedrooms</Label>
            <Input
              type="number"
              min="0"
              max="30"
              placeholder="e.g. 3"
              value={bedrooms}
              onChange={(e) => onBedroomsChange(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <Label className="eyebrow text-[0.62rem] text-foreground">Bathrooms</Label>
            <Input
              type="number"
              min="0"
              max="30"
              placeholder="e.g. 3"
              value={bathrooms}
              onChange={(e) => onBathroomsChange(e.target.value)}
              className={fieldClass}
            />
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const currentVal = specs[field.key] ?? "";
          return (
            <div key={field.key} className="flex h-full flex-col justify-between">
              <Label className="eyebrow text-[0.62rem] tracking-[0.12em] text-foreground">
                {field.label}
              </Label>
              {field.options ? (
                <select
                  value={currentVal}
                  onChange={(e) => updateSpec(field.key, e.target.value)}
                  className={selectClass}
                >
                  <option value="">Select {field.label}</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  value={currentVal}
                  placeholder={field.placeholder}
                  onChange={(e) => updateSpec(field.key, e.target.value)}
                  className={fieldClass}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-[0.62rem] text-foreground">Nearby Landmarks (optional)</p>
          <button
            type="button"
            onClick={addLandmark}
            className="eyebrow inline-flex cursor-pointer items-center gap-1 border border-border bg-card px-3 py-1.5 text-[0.62rem] text-ink hover:border-gold-deep"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Add Landmark
          </button>
        </div>

        {landmarks.length > 0 ? (
          <div className="mt-3 space-y-2.5">
            {landmarks.map((lm, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_0.7fr_auto]">
                <select
                  aria-label="Landmark type"
                  value={lm.category}
                  onChange={(e) => {
                    const matched = landmarkTypeValues.find((v) => v === e.target.value);
                    if (!matched) return;
                    const next = [...landmarks];
                    next[idx] = { ...lm, category: matched };
                    onLandmarksChange(next);
                  }}
                  className="h-10 border border-input bg-background px-2.5 text-xs text-foreground"
                >
                  {landmarkTypeValues.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <Input
                  aria-label="Landmark name"
                  placeholder="e.g. Indiranagar Metro"
                  value={lm.name}
                  onChange={(e) => {
                    const next = [...landmarks];
                    next[idx] = { ...lm, name: e.target.value };
                    onLandmarksChange(next);
                  }}
                  className="h-10 rounded-none border-input bg-background px-3 text-xs"
                />
                <Input
                  aria-label="Distance"
                  placeholder="e.g. 1.5 km"
                  value={lm.distance ?? ""}
                  onChange={(e) => {
                    const next = [...landmarks];
                    next[idx] = { ...lm, distance: e.target.value };
                    onLandmarksChange(next);
                  }}
                  className="h-10 rounded-none border-input bg-background px-3 text-xs"
                />
                <button
                  type="button"
                  aria-label="Remove landmark"
                  onClick={() => onLandmarksChange(landmarks.filter((_, i) => i !== idx))}
                  className="inline-flex size-10 cursor-pointer items-center justify-center border border-border text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
