import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AboutSplit } from "@/components/site/AboutSplit";
import { BuyOrSell } from "@/components/site/BuyOrSell";
import { EnquirySection } from "@/components/site/EnquirySection";
import { Hero } from "@/components/site/Hero";
import { HomeLoanSection } from "@/components/site/HomeLoanSection";
import { PropertyExplorer } from "@/components/site/PropertyExplorer";
import { SectionHeading } from "@/components/site/SectionHeading";
import { StatCounter, StatsBand } from "@/components/site/StatCounter";
import { CategoriesGrid, ServicesGrid } from "@/components/site/sections";
import { fetchPublicProperties } from "@/lib/api";
import { properties as fallbackProperties } from "@/lib/properties";
import { usePageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const moreLink =
  "eyebrow inline-flex items-center gap-3 border-b border-gold-deep pb-2 text-foreground transition-colors hover:text-gold-deep";

export function HomePage() {
  usePageMeta("Luxury Real Estate in Bengaluru", site.description);
  const [publicProperties, setPublicProperties] = useState(fallbackProperties);

  useEffect(() => {
    void fetchPublicProperties().then(setPublicProperties);
  }, []);

  return (
    <>
      <Hero />

      <section className="bg-sand py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Featured properties"
              title="A private selection, chosen this season"
              intro="Verified homes and commercial addresses currently available through our advisors."
            />
            <Link to="/properties" className={`${moreLink} shrink-0 self-start lg:self-end`}>
              View all properties <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-12">
            <PropertyExplorer items={publicProperties} previewLimit={3} />
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Property categories"
            title="Find the kind of place you have in mind"
          />
          <div className="mt-14">
            <CategoriesGrid />
          </div>
        </div>
      </section>

      <BuyOrSell />

      <HomeLoanSection />

      <section className="bg-sand py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Services"
            title="Guidance for every property decision"
            intro="Whether you are buying a first home or restructuring a portfolio, one advisor leads the whole process."
          />
          <div className="mt-10">
            <ServicesGrid />
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-32">
        <AboutSplit
          eyebrow={`About ${site.name}`}
          title="Property advice built on trust, not on listings"
        >
          <p>
            For fourteen years we have guided families, founders and investors through
            Bengaluru’s most sought-after neighbourhoods. We take on a limited number of clients
            at a time, so each one works with a senior advisor from the first call to
            registration day.
          </p>
          <p>
            Every property we present has had its title, approvals and ownership checked before
            you see it.
          </p>
          <Link to="/about" className={moreLink}>
            Our story <ArrowRight className="size-4" />
          </Link>
        </AboutSplit>
        <div className="mx-auto mt-24 max-w-7xl px-5 sm:px-8">
          <StatsBand />
        </div>
      </section>

      <EnquirySection sourcePage="/" />
    </>
  );
}

export { StatCounter };
