import { Building2, Mail, Phone, Search, Smartphone, Users } from "lucide-react";
import { useId, useState } from "react";
import type { CustomerSummary, LandRecord, PropertyLead } from "../types";

type Props = {
  customers: CustomerSummary[];
  lands: LandRecord[];
  leads: PropertyLead[];
};

function isSyntheticPhoneEmail(email: string): boolean {
  return email.toLowerCase().endsWith("@phone.aurelleestates.com");
}

function formatDate(iso: string): string {
  return iso ? iso.slice(0, 10) : "—";
}

export function CustomersTable({ customers, lands, leads }: Props) {
  const [query, setQuery] = useState("");
  const searchId = useId();

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? customers.filter((c) =>
        [c.fullName, c.phone, isSyntheticPhoneEmail(c.email) ? "" : c.email, c.id]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : customers;

  const landPosters: Array<{
    customer: CustomerSummary;
    owned: LandRecord[];
    approved: number;
    pending: number;
    rejected: number;
  }> = [];

  const websiteVisitors: Array<{
    customer: CustomerSummary;
    visitorLeads: PropertyLead[];
    phoneOnly: boolean;
  }> = [];

  for (const c of filtered) {
    const owned = lands.filter((l) => l.customerId === c.id);
    if (owned.length > 0) {
      landPosters.push({
        customer: c,
        owned,
        approved: owned.filter((l) => l.status === "approved").length,
        pending: owned.filter((l) => l.status === "pending").length,
        rejected: owned.filter((l) => l.status === "rejected").length,
      });
    } else {
      const visitorLeads = leads.filter((l) => l.customerId === c.id);
      websiteVisitors.push({
        customer: c,
        visitorLeads,
        phoneOnly: isSyntheticPhoneEmail(c.email),
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="border border-border bg-card p-5 shadow-elegant">
          <div className="flex items-center justify-between text-gold-deep">
            <span className="eyebrow text-[0.6rem]">All Customers</span>
            <Users className="size-4" aria-hidden="true" />
          </div>
          <p className="font-num mt-2 text-3xl font-bold text-ink">{customers.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Total registered &amp; phone sign-ins</p>
        </div>

        <div className="border border-border bg-ink p-5 text-ink-foreground shadow-elegant">
          <div className="flex items-center justify-between text-gold">
            <span className="eyebrow text-[0.6rem]">Land Posting Customers</span>
            <Building2 className="size-4" aria-hidden="true" />
          </div>
          <p className="font-num mt-2 text-3xl font-bold text-gold">{landPosters.length}</p>
          <p className="mt-1 text-xs text-ink-muted">Customers who posted their own land</p>
        </div>

        <div className="border border-border bg-ink-soft p-5 text-ink-foreground shadow-elegant">
          <div className="flex items-center justify-between text-gold">
            <span className="eyebrow text-[0.6rem]">Website Visitors</span>
            <Smartphone className="size-4" aria-hidden="true" />
          </div>
          <p className="font-num mt-2 text-3xl font-bold text-gold">{websiteVisitors.length}</p>
          <p className="mt-1 text-xs text-ink-muted">Signed in via phone popup or portal</p>
        </div>
      </div>

      <div className="border border-border bg-card p-4 shadow-elegant">
        <label htmlFor={searchId} className="sr-only">
          Search customers or visitors by name, phone, or email
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search land posters and website visitors by name, phone, or email..."
            className="h-10 w-full border border-input bg-background pr-4 pl-10 text-sm text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
          />
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section
          aria-labelledby="land-posters-col-title"
          className="overflow-hidden border border-border bg-card shadow-elegant"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border bg-ink px-5 py-4 text-ink-foreground">
            <div>
              <h3 id="land-posters-col-title" className="font-display text-2xl font-bold">
                Land Posting Customers
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Customers who submitted their own properties or lands
              </p>
            </div>
            <span className="font-num shrink-0 bg-gold px-3 py-1 text-xs font-bold text-ink">
              {landPosters.length}
            </span>
          </div>

          {landPosters.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground">
              {normalizedQuery
                ? "No land-posting customers match this search."
                : "No customers have submitted land listings yet."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-sand">
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Customer</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Contact</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Posted Lands</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {landPosters.map(({ customer, owned, approved, pending, rejected }) => {
                    const phoneOnly = isSyntheticPhoneEmail(customer.email);
                    return (
                      <tr key={customer.id} className="align-top hover:bg-background/60">
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-foreground">{customer.fullName}</p>
                          <span className="eyebrow mt-1 inline-block bg-ink/10 px-2 py-0.5 text-[0.55rem] text-ink">
                            Land Owner
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-1 text-xs">
                            {customer.phone ? (
                              <a
                                href={`tel:${customer.phone}`}
                                className="font-num inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-gold-deep"
                              >
                                <Phone className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                                {customer.phone}
                              </a>
                            ) : null}
                            {!phoneOnly ? (
                              <a
                                href={`mailto:${customer.email}`}
                                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-gold-deep"
                              >
                                <Mail className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                                {customer.email}
                              </a>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-num flex flex-wrap gap-1.5 text-[0.68rem]">
                            <span className="border border-border bg-background px-2 py-0.5 font-bold">
                              Total: {owned.length}
                            </span>
                            {pending > 0 ? (
                              <span className="border border-gold-deep/40 bg-sand px-2 py-0.5 text-gold-deep">
                                Pending: {pending}
                              </span>
                            ) : null}
                            {approved > 0 ? (
                              <span className="bg-ink px-2 py-0.5 text-gold">
                                Approved: {approved}
                              </span>
                            ) : null}
                            {rejected > 0 ? (
                              <span className="border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-destructive">
                                Rejected: {rejected}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                            {owned.map((l) => l.title).join(", ")}
                          </p>
                        </td>
                        <td className="font-num px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(customer.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section
          aria-labelledby="website-visitors-col-title"
          className="overflow-hidden border border-border bg-card shadow-elegant"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border bg-ink-soft px-5 py-4 text-ink-foreground">
            <div>
              <h3 id="website-visitors-col-title" className="font-display text-2xl font-bold">
                Website Visitors
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Visitors who signed in with mobile number or registered to browse
              </p>
            </div>
            <span className="font-num shrink-0 bg-gold px-3 py-1 text-xs font-bold text-ink">
              {websiteVisitors.length}
            </span>
          </div>

          {websiteVisitors.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground">
              {normalizedQuery
                ? "No website visitors match this search."
                : "No website-only visitors recorded yet."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-sand">
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Visitor</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Mobile / Email</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Source &amp; Enquiries</th>
                    <th className="eyebrow px-4 py-3 text-[0.58rem] text-foreground">Signed In</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {websiteVisitors.map(({ customer, visitorLeads, phoneOnly }) => (
                    <tr key={customer.id} className="align-top hover:bg-background/60">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-foreground">
                          {phoneOnly ? "Website Visitor" : customer.fullName}
                        </p>
                        <span className="eyebrow mt-1 inline-block border border-gold-deep/40 bg-sand px-2 py-0.5 text-[0.55rem] text-gold-deep">
                          {phoneOnly ? "Phone Popup Sign-In" : "Registered Browser"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 text-xs">
                          {customer.phone ? (
                            <a
                              href={`tel:${customer.phone}`}
                              className="font-num inline-flex items-center gap-1.5 font-bold text-ink hover:text-gold-deep"
                            >
                              <Phone className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                              {customer.phone}
                            </a>
                          ) : null}
                          {!phoneOnly ? (
                            <a
                              href={`mailto:${customer.email}`}
                              className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-gold-deep"
                            >
                              <Mail className="size-3.5 shrink-0 text-gold-deep" aria-hidden="true" />
                              {customer.email}
                            </a>
                          ) : (
                            <span className="text-muted-foreground">Mobile verified entry</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-num flex flex-wrap gap-1.5 text-[0.68rem]">
                          {visitorLeads.length > 0 ? (
                            <span className="bg-ink px-2 py-0.5 text-gold">
                              {visitorLeads.length}{" "}
                              {visitorLeads.length === 1 ? "Enquiry" : "Enquiries"}
                            </span>
                          ) : (
                            <span className="border border-border bg-background px-2 py-0.5 text-muted-foreground">
                              Browsing Listings
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="font-num px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(customer.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
