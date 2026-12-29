import { Mail, Phone } from "lucide-react";
import type { CustomerSummary, LandRecord } from "../types";

type Props = {
  customers: CustomerSummary[];
  lands: LandRecord[];
};

export function CustomersTable({ customers, lands }: Props) {
  if (customers.length === 0) {
    return (
      <div className="border border-border bg-sand p-8 text-sm text-muted-foreground">
        No customer accounts registered yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-border bg-card shadow-elegant">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-sand">
            <th className="eyebrow px-5 py-4 text-[0.6rem] text-foreground">Customer</th>
            <th className="eyebrow px-5 py-4 text-[0.6rem] text-foreground">Contact</th>
            <th className="eyebrow px-5 py-4 text-[0.6rem] text-foreground">Joined</th>
            <th className="eyebrow px-5 py-4 text-[0.6rem] text-foreground">Submissions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {customers.map((c) => {
            const owned = lands.filter((l) => l.customerId === c.id);
            const approved = owned.filter((l) => l.status === "approved").length;
            const pending = owned.filter((l) => l.status === "pending").length;
            const rejected = owned.filter((l) => l.status === "rejected").length;
            const joined = c.createdAt ? c.createdAt.slice(0, 10) : "—";

            return (
              <tr key={c.id} className="hover:bg-background/60">
                <td className="px-5 py-4">
                  <p className="font-semibold text-foreground">{c.fullName}</p>
                  <p className="text-xs text-muted-foreground">{c.id}</p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col gap-1 text-xs">
                    <a
                      href={`mailto:${c.email}`}
                      className="inline-flex items-center gap-1.5 text-foreground hover:text-gold-deep"
                    >
                      <Mail className="size-3.5 text-gold-deep" aria-hidden="true" />
                      {c.email}
                    </a>
                    {c.phone ? (
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-gold-deep"
                      >
                        <Phone className="size-3.5 text-gold-deep" aria-hidden="true" />
                        {c.phone}
                      </a>
                    ) : null}
                  </div>
                </td>
                <td className="px-5 py-4 font-num text-xs text-muted-foreground">{joined}</td>
                <td className="px-5 py-4">
                  <div className="font-num flex flex-wrap gap-1.5 text-[0.7rem]">
                    <span className="border border-border bg-background px-2 py-0.5">
                      Total: {owned.length}
                    </span>
                    {pending > 0 ? (
                      <span className="border border-gold-deep/40 bg-sand px-2 py-0.5 text-gold-deep">
                        Pending: {pending}
                      </span>
                    ) : null}
                    {approved > 0 ? (
                      <span className="bg-ink px-2 py-0.5 text-gold">Approved: {approved}</span>
                    ) : null}
                    {rejected > 0 ? (
                      <span className="border border-destructive/40 bg-destructive/10 px-2 py-0.5 text-destructive">
                        Rejected: {rejected}
                      </span>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
