import { Link } from "react-router-dom";
import { ArrowUpRight, Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import type { Property } from "@/lib/properties";

export function PropertyCard({ property }: { property: Property }) {
  return (
    <article className="group flex h-full flex-col border border-ice-deep border-b-4 border-b-ink bg-card shadow-elegant transition-transform duration-700 hover:-translate-y-2 hover:border-ink-soft">
      <div className="relative aspect-4/3 overflow-hidden bg-ink">
        <img
          src={property.image}
          alt={`${property.title}, ${property.location}`}
          loading="lazy"
          width={1472}
          height={1104}
          className="size-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent" />
        <span className="eyebrow absolute top-4 left-4 border border-blue-light/30 bg-ink/90 px-3 py-2 text-[0.7rem] text-blue-light backdrop-blur-sm">
          {property.type}
        </span>
        <p className="font-num absolute bottom-4 left-4 text-3xl text-ink-foreground">
          {property.price}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-3xl leading-tight">{property.title}</h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0 text-gold-deep" />
          {property.location}
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-5 text-sm font-semibold text-foreground">
          {property.bedrooms ? (
            <li className="flex items-center gap-2">
              <BedDouble className="size-4 text-gold-deep" />
              <span className="font-num">{property.bedrooms}</span> Beds
            </li>
          ) : null}
          {property.bathrooms ? (
            <li className="flex items-center gap-2">
              <Bath className="size-4 text-gold-deep" />
              <span className="font-num">{property.bathrooms}</span> Baths
            </li>
          ) : null}
          <li className="flex items-center gap-2">
            <Ruler className="size-4 text-gold-deep" />
            <span className="font-num">{property.areaSqFt.toLocaleString("en-IN")}</span> sq ft
          </li>
        </ul>
        <Link
          to={`/properties/${property.slug}`}
          aria-label={`View property: ${property.title}`}
          className="eyebrow mt-7 inline-flex items-center justify-between border border-ink/25 bg-ice/60 px-5 py-4 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ink-foreground"
        >
          View Property
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
