import { Check, ChevronRight, MapPin, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LoanCalculator } from "@/components/site/LoanCalculator";
import { PropertyCard } from "@/components/site/PropertyCard";
import { PropertyGallery } from "@/components/site/property-detail/PropertyGallery";
import { PropertySpecsCard } from "@/components/site/property-detail/PropertySpecsCard";
import { StickyContactCard } from "@/components/site/property-detail/StickyContactCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { fetchPublicProperties, fetchPublicPropertyBySlug } from "@/lib/api";
import { categoryName, properties as fallbackProperties, type Property } from "@/lib/properties";
import { usePageMeta } from "@/lib/seo";
import { NotFoundPage } from "./NotFoundPage";

export function PropertyDetailPage() {
  const { slug = "" } = useParams();
  const initial = fallbackProperties.find((p) => p.slug === slug);
  const [property, setProperty] = useState<Property | undefined>(initial);
  const [allProperties, setAllProperties] = useState<Property[]>(fallbackProperties);
  const [loading, setLoading] = useState(!initial);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(!fallbackProperties.some((p) => p.slug === slug));
    void Promise.all([fetchPublicPropertyBySlug(slug), fetchPublicProperties()]).then(
      ([found, all]) => {
        if (!active) return;
        setProperty(found);
        setAllProperties(all);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [slug]);

  usePageMeta(
    property ? `${property.title}, ${property.location}` : "Property Details",
    property ? `${property.summary} ${property.price}.` : "Verified property details on Aurelle Estates.",
  );

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-background pt-28 text-sm text-muted-foreground">
        Loading property details...
      </div>
    );
  }

  if (!property) {
    return <NotFoundPage />;
  }

  const sameCategory = allProperties.filter(
    (p) => p.slug !== property.slug && p.categories.some((c) => property.categories.includes(c)),
  );
  const others = (
    sameCategory.length >= 3
      ? sameCategory
      : [
          ...sameCategory,
          ...allProperties.filter(
            (p) => p.slug !== property.slug && !sameCategory.some((s) => s.slug === p.slug),
          ),
        ]
  ).slice(0, 3);

  const primaryCategory = property.categories[0];
  const categoryLabel = categoryName(primaryCategory) ?? property.type;
  const galleryImages =
    property.images && property.images.length > 0 ? property.images : [property.image];

  async function handleShare() {
    if (typeof window === "undefined") return;
    const shareUrl = window.location.href;
    if (navigator.share && property) {
      try {
        await navigator.share({
          title: property.title,
          text: `${property.title} in ${property.location} — ${property.price}`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy.
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // Ignore if clipboard unavailable.
    }
  }

  return (
    <div className="pb-20 lg:pb-0">
      <div className="bg-ink pt-28 pb-10 text-ink-foreground sm:pt-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Link to="/" className="transition-colors hover:text-gold">
              Home
            </Link>
            <ChevronRight className="size-3.5 text-ink-muted/60" aria-hidden="true" />
            <Link to="/properties" className="transition-colors hover:text-gold">
              Properties
            </Link>
            {primaryCategory ? (
              <>
                <ChevronRight className="size-3.5 text-ink-muted/60" aria-hidden="true" />
                <Link
                  to={`/properties?category=${encodeURIComponent(primaryCategory)}`}
                  className="transition-colors hover:text-gold"
                >
                  {categoryLabel}
                </Link>
              </>
            ) : null}
            <ChevronRight className="size-3.5 text-ink-muted/60" aria-hidden="true" />
            <span className="truncate font-semibold text-gold">{property.title}</span>
          </nav>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="eyebrow text-gold">{property.type}</p>
              <h1 className="mt-2 text-4xl leading-tight text-balance sm:text-5xl lg:text-6xl">
                {property.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
                <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{property.location}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                void handleShare();
              }}
              className="eyebrow inline-flex shrink-0 cursor-pointer items-center gap-2 self-start border border-ink-foreground/25 px-4 py-2.5 text-[0.68rem] text-ink-foreground transition-colors hover:border-gold hover:text-gold sm:self-end"
            >
              {shared ? (
                <>
                  <Check className="size-3.5 text-gold" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="size-3.5" aria-hidden="true" />
                  Share
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <section className="py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-12">
          <div className="min-w-0 space-y-12">
            <PropertyGallery
              title={property.title}
              images={galleryImages}
              typeBadge={property.type}
            />

            <PropertySpecsCard property={property} />

            <div className="border-t border-border pt-10">
              <LoanCalculator
                price={property.price}
                propertyName={property.title}
                propertyLocation={property.location}
              />
            </div>
          </div>

          <div className="min-w-0">
            <StickyContactCard property={property} />
          </div>
        </div>
      </section>

      <section className="bg-ink-soft py-20 text-ink-foreground sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading tone="dark" eyebrow="More to explore" title="Similar Properties" />
          <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <li key={p.slug} className="text-card-foreground">
                <PropertyCard property={p} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
