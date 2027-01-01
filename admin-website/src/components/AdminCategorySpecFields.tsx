import { Plus, Sparkles, Trash2 } from "lucide-react";
import {
  CATEGORY_SAMPLE_PRESETS,
  CATEGORY_SPEC_FIELDS,
  landmarkTypeValues,
  resolveCategoryKind,
  type NearbyLandmark,
  type PropertySpecs,
} from "../property-specs";

type Props = {
  typeLabel: string;
  categories: readonly string[];
  specs: PropertySpecs;
  bedrooms: string;
  bathrooms: string;
  landmarks: NearbyLandmark[];
  onSpecsChange: (next: PropertySpecs) => void;
  onBedroomsChange: (val: string) => void;
  onBathroomsChange: (val: string) => void;
  onLandmarksChange: (next: NearbyLandmark[]) => void;
};

const inputCls =
  "mt-1.5 h-10 w-full border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export function AdminCategorySpecFields({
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

  function applySamplePreset() {
    const preset = CATEGORY_SAMPLE_PRESETS[kind];
    onSpecsChange(preset.specs);
    if (preset.bedrooms) onBedroomsChange(preset.bedrooms);
    if (preset.bathrooms) onBathroomsChange(preset.bathrooms);
    onLandmarksChange(preset.landmarks);
  }

  return (
    <div className="space-y-5 border border-border bg-sand/45 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-[0.65rem] text-gold-deep">
            Property Specifications ({typeLabel})
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Relevant fields automatically adapt for this property category. Empty fields stay hidden
            on the property page.
          </p>
        </div>
        <button
          type="button"
          onClick={applySamplePreset}
          className="eyebrow inline-flex cursor-pointer items-center gap-1.5 border border-gold-deep/50 bg-card px-3 py-1.5 text-[0.6rem] text-ink transition-colors hover:bg-ink hover:text-ink-foreground"
        >
          <Sparkles className="size-3.5 text-gold-deep" aria-hidden="true" />
          Fill Sample Specs
        </button>
      </div>

      {showRooms ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="eyebrow block text-[0.62rem] text-foreground">Bedrooms</span>
            <input
              type="number"
              min="0"
              max="30"
              placeholder="e.g. 3"
              value={bedrooms}
              onChange={(e) => onBedroomsChange(e.target.value)}
              className={inputCls}
            />
          </label>
          <label className="block">
            <span className="eyebrow block text-[0.62rem] text-foreground">Bathrooms</span>
            <input
              type="number"
              min="0"
              max="30"
              placeholder="e.g. 3"
              value={bathrooms}
              onChange={(e) => onBathroomsChange(e.target.value)}
              className={inputCls}
            />
          </label>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const val = specs[field.key] ?? "";
          return (
            <label key={field.key} className="flex h-full flex-col justify-between">
              <span className="eyebrow block text-[0.62rem] tracking-[0.12em] text-foreground">
                {field.label}
              </span>
              {field.options ? (
                <select
                  value={val}
                  onChange={(e) => updateSpec(field.key, e.target.value)}
                  className={inputCls}
                >
                  <option value="">Select {field.label}</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={val}
                  placeholder={field.placeholder}
                  onChange={(e) => updateSpec(field.key, e.target.value)}
                  className={inputCls}
                />
              )}
            </label>
          );
        })}
      </div>

      <div className="border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-[0.62rem] text-foreground">Nearby Landmarks</p>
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
          <div className="mt-3 space-y-2">
            {landmarks.map((lm, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_0.7fr_auto]">
                <select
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
                <input
                  placeholder="Landmark name"
                  value={lm.name}
                  onChange={(e) => {
                    const next = [...landmarks];
                    next[idx] = { ...lm, name: e.target.value };
                    onLandmarksChange(next);
                  }}
                  className="h-10 border border-input bg-background px-3 text-xs text-foreground"
                />
                <input
                  placeholder="Distance (e.g. 2.5 km)"
                  value={lm.distance ?? ""}
                  onChange={(e) => {
                    const next = [...landmarks];
                    next[idx] = { ...lm, distance: e.target.value };
                    onLandmarksChange(next);
                  }}
                  className="h-10 border border-input bg-background px-3 text-xs text-foreground"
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
