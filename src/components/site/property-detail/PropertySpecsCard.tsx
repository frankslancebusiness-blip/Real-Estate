import {
  Building,
  Bus,
  CheckCircle2,
  GraduationCap,
  Hospital,
  MapPin,
  Plane,
  Route as HighwayIcon,
  ShoppingBag,
  TrainFront,
} from "lucide-react";
import { useState } from "react";
import type { Property } from "@/lib/properties";
import {
  buildPropertyHighlights,
  extractSpecRows,
  generatePropertyDescription,
  type LandmarkType,
} from "@/lib/property-specs";

function landmarkIcon(category: LandmarkType) {
  switch (category) {
    case "Metro Station":
    case "Railway Station":
      return TrainFront;
    case "School":
      return GraduationCap;
    case "Hospital":
      return Hospital;
    case "Bus Stop":
      return Bus;
    case "Shopping Centre":
      return ShoppingBag;
    case "Airport":
      return Plane;
    case "Highway":
      return HighwayIcon;
    default:
      return Building;
  }
}

export function PropertySpecsCard({ property }: { property: Property }) {
  const [expanded, setExpanded] = useState(false);

  const specRows = extractSpecRows({
    type: property.type,
    categories: property.categories,
    price: property.price,
    areaSqFt: property.areaSqFt,
    areaUnit: property.areaUnit,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    specs: property.specs,
  });

  const highlights = buildPropertyHighlights({
    type: property.type,
    categories: property.categories,
    negotiable: property.negotiable,
    specs: property.specs,
    amenities: property.amenities,
  });

  const customDesc = property.description.trim();
  const fullDescription =
    customDesc.length >= 20
      ? customDesc
      : generatePropertyDescription({
          title: property.title,
          location: property.location,
          type: property.type,
          categories: property.categories,
          areaSqFt: property.areaSqFt,
          areaUnit: property.areaUnit,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          specs: property.specs,
        });

  const isLongDesc = fullDescription.length > 260;
  const displayedDescription =
    isLongDesc && !expanded ? `${fullDescription.slice(0, 255).trimEnd()}…` : fullDescription;

  return (
    <div className="space-y-12">
      {specRows.length > 0 ? (
        <section aria-labelledby="property-specs-heading">
          <div className="flex items-center justify-between gap-4">
            <h2 id="property-specs-heading" className="text-3xl sm:text-4xl">
              Property Specifications
            </h2>
            <span className="eyebrow text-[0.68rem] text-gold-deep">{property.type}</span>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-3">
            {specRows.map((item) => (
              <div key={item.label} className="bg-card px-5 py-4">
                <dt className="eyebrow text-[0.65rem] text-muted-foreground">{item.label}</dt>
                <dd className="font-num mt-1.5 text-base font-bold text-ink sm:text-lg">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section aria-labelledby="about-property-heading" className="border-t border-border pt-10">
        <p className="eyebrow text-gold-deep">About This Property</p>
        <h2 id="about-property-heading" className="mt-3 text-3xl sm:text-4xl">
          {property.summary}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {displayedDescription}
        </p>
        {isLongDesc ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-3 cursor-pointer text-sm font-bold text-gold-deep underline decoration-gold underline-offset-4 hover:text-ink"
          >
            {expanded ? "Read Less" : "Read More"}
          </button>
        ) : null}
      </section>

      {highlights.length > 0 ? (
        <section aria-labelledby="highlights-heading" className="border-t border-border pt-10">
          <h2 id="highlights-heading" className="text-3xl">
            Property Highlights
          </h2>
          <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border border-border bg-card px-4 py-3 text-sm font-semibold text-ink"
              >
                <CheckCircle2 className="size-4.5 shrink-0 text-gold-deep" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {property.amenities.length > 0 ? (
        <section aria-labelledby="amenities-heading" className="border-t border-border pt-10">
          <h2 id="amenities-heading" className="text-3xl">
            Amenities &amp; Facilities
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {property.amenities.map((amenity) => (
              <li key={amenity} className="flex items-start gap-3 border-b border-border pb-3.5 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold-deep" aria-hidden="true" />
                <span>{amenity}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {property.nearbyLandmarks && property.nearbyLandmarks.length > 0 ? (
        <section aria-labelledby="nearby-heading" className="border-t border-border pt-10">
          <h2 id="nearby-heading" className="text-3xl">
            Nearby Landmarks
          </h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {property.nearbyLandmarks.map((landmark) => {
              const Icon = landmarkIcon(landmark.category);
              return (
                <li
                  key={`${landmark.category}-${landmark.name}`}
                  className="inline-flex items-center gap-2.5 border border-border bg-card px-4 py-2.5 text-sm"
                >
                  <Icon className="size-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  <span className="font-semibold text-ink">{landmark.name}</span>
                  {landmark.distance ? (
                    <span className="font-num border-l border-border pl-2.5 text-xs font-bold text-gold-deep">
                      {landmark.distance}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {property.mapQuery ? (
        <section aria-labelledby="map-heading" className="border-t border-border pt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 id="map-heading" className="text-3xl">
              Location Map
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <MapPin className="size-3.5 text-gold-deep" aria-hidden="true" />
              {property.location}
            </span>
          </div>
          <div className="mt-5 h-72 overflow-hidden border border-border bg-sand">
            <iframe
              title={`Map showing ${property.title}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(property.mapQuery)}&output=embed`}
              loading="lazy"
              sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer-when-downgrade"
              className="size-full border-0 grayscale-[25%]"
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}
