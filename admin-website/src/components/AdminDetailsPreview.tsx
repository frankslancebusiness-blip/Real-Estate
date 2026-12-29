import { CheckCircle2, MapPin } from "lucide-react";
import {
  buildAdminHighlights,
  extractAdminSpecRows,
  type AreaUnit,
  type NearbyLandmark,
  type PropertySpecs,
} from "../property-specs";

type Props = {
  type: string;
  categories: readonly string[];
  price: string;
  areaSqFt: number;
  areaUnit: AreaUnit;
  bedrooms?: number;
  bathrooms?: number;
  negotiable: boolean;
  summary: string;
  description: string;
  amenities: readonly string[];
  specs: PropertySpecs;
  landmarks: readonly NearbyLandmark[];
};

export function AdminDetailsPreview({
  type,
  categories,
  price,
  areaSqFt,
  areaUnit,
  bedrooms,
  bathrooms,
  negotiable,
  summary,
  description,
  amenities,
  specs,
  landmarks,
}: Props) {
  const specRows = extractAdminSpecRows({
    type,
    categories,
    price,
    areaSqFt,
    areaUnit,
    ...(bedrooms !== undefined ? { bedrooms } : {}),
    ...(bathrooms !== undefined ? { bathrooms } : {}),
    specs,
  });

  const highlights = buildAdminHighlights({ negotiable, specs, amenities });
  const cleanLandmarks = landmarks.filter((l) => l.name.trim().length > 0);

  return (
    <div className="mt-6 space-y-6 border border-border bg-card p-5 shadow-elegant">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-[0.62rem] text-gold-deep">Property Specifications</p>
          <span className="eyebrow text-[0.58rem] text-muted-foreground">{type}</span>
        </div>

        {specRows.length > 0 ? (
          <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-3">
            {specRows.map((row) => (
              <div key={row.label} className="bg-background px-3 py-2.5">
                <dt className="eyebrow text-[0.55rem] text-muted-foreground">{row.label}</dt>
                <dd className="font-num mt-1 text-xs font-bold text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {summary.trim() || description.trim() ? (
        <div className="border-t border-border pt-4">
          <p className="eyebrow text-[0.6rem] text-gold-deep">About This Property</p>
          {summary.trim() ? <p className="mt-1.5 font-display text-xl font-bold text-ink">{summary.trim()}</p> : null}
          {description.trim() ? (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description.trim()}</p>
          ) : null}
        </div>
      ) : null}

      {highlights.length > 0 ? (
        <div className="border-t border-border pt-4">
          <p className="eyebrow text-[0.6rem] text-gold-deep">Property Highlights</p>
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs font-semibold text-ink">
                <CheckCircle2 className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {cleanLandmarks.length > 0 ? (
        <div className="border-t border-border pt-4">
          <p className="eyebrow text-[0.6rem] text-gold-deep">Nearby Landmarks</p>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {cleanLandmarks.map((lm, i) => (
              <li
                key={`${lm.category}-${lm.name}-${i}`}
                className="inline-flex items-center gap-1.5 border border-border bg-background px-2.5 py-1 text-xs"
              >
                <MapPin className="size-3 text-gold-deep" aria-hidden="true" />
                <span className="font-semibold text-ink">{lm.name}</span>
                {lm.distance ? (
                  <span className="font-num text-[11px] font-bold text-gold-deep">
                    {lm.distance}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
