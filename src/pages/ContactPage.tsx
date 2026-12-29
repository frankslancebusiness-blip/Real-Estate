import { EnquirySection } from "@/components/site/EnquirySection";
import { PageHero } from "@/components/site/PageHero";
import { ProtectedPhone } from "@/components/site/ProtectedPhone";
import { Reveal } from "@/components/site/Reveal";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SocialLinks } from "@/components/site/SocialLinks";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { usePageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export function ContactPage() {
  usePageMeta(
    "Contact",
    "Speak to an Aurelle Estates advisor: call, email, WhatsApp or visit our Lavelle Road office in Bengaluru, or send a property enquiry online.",
  );

  const details: Array<{ label: string; value?: string; href?: string; isPhone?: boolean }> = [
    { label: "Phone", isPhone: true },
    { label: "Email", value: site.email, href: `mailto:${site.email}` },
    { label: "Office", value: `${site.addressLines[0]}, ${site.addressLines[1]}` },
    { label: "Hours", value: site.hours },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let’s talk about your next address"
        intro="Send an enquiry, call us, or visit the office. An advisor will take it from there."
      />

      <EnquirySection sourcePage="/contact" />

      <section className="py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow="Visit us" title="Our office on Lavelle Road" />
            <Reveal delay={0.1}>
              <div className="mt-8">
                <WhatsAppButton variant="ink" />
              </div>
              <div className="mt-8">
                <p className="eyebrow mb-4 text-[0.65rem] text-muted-foreground">Follow us</p>
                <SocialLinks tone="light" />
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <dl className="divide-y divide-border border border-border bg-card px-6 py-2 shadow-elegant sm:px-8">
              {details.map((d) => (
                <div key={d.label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-5">
                  <dt className="eyebrow pt-1 text-[0.65rem] text-gold-deep">{d.label}</dt>
                  <dd className="font-num text-sm leading-relaxed">
                    {d.isPhone ? (
                      <ProtectedPhone />
                    ) : d.href ? (
                      <a href={d.href} className="break-words hover:text-gold-deep">
                        {d.value}
                      </a>
                    ) : (
                      d.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>
    </>
  );
}
