import { ExternalLink, Mail, Phone, UserCheck } from "lucide-react";
import { useState } from "react";
import { leadStatusValues, type LeadStatus, type PropertyLead } from "../types";

type Props = {
  leads: PropertyLead[];
  publicSiteUrl: string;
  onUpdated: () => void;
};

export function AdminLeadsPanel({ leads, publicSiteUrl, onUpdated }: Props) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(id: string, status: LeadStatus) {
    setError(null);
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        setError("Could not update lead status.");
        return;
      }
      onUpdated();
    } catch {
      setError("Network error while updating lead.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (leads.length === 0) {
    return (
      <div className="border border-border bg-card p-10 text-center">
        <UserCheck className="mx-auto size-8 text-gold-deep" aria-hidden="true" />
        <p className="mt-4 font-display text-2xl">No property leads recorded yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          When signed-in customers unlock a phone number, click WhatsApp, or schedule a site visit on
          any property page, their lead appears here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto border border-border bg-card shadow-elegant">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-sand/60">
              <th className="eyebrow px-4 py-3.5 text-[0.62rem] text-foreground">Customer</th>
              <th className="eyebrow px-4 py-3.5 text-[0.62rem] text-foreground">Property</th>
              <th className="eyebrow px-4 py-3.5 text-[0.62rem] text-foreground">Enquiry Type</th>
              <th className="eyebrow px-4 py-3.5 text-[0.62rem] text-foreground">Date &amp; Time</th>
              <th className="eyebrow px-4 py-3.5 text-[0.62rem] text-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {leads.map((lead) => (
              <tr key={lead.id} className="align-top transition-colors hover:bg-sand/25">
                <td className="px-4 py-4">
                  <p className="font-bold text-ink">{lead.customerName}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Mail className="size-3 text-gold-deep" aria-hidden="true" />
                    {lead.customerEmail}
                  </p>
                  {lead.customerPhone ? (
                    <p className="font-num mt-0.5 flex items-center gap-1.5 text-xs text-foreground">
                      <Phone className="size-3 text-gold-deep" aria-hidden="true" />
                      {lead.customerPhone}
                    </p>
                  ) : null}
                </td>

                <td className="px-4 py-4">
                  <p className="font-bold text-ink">{lead.propertyTitle}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {lead.propertyLocation} ·{" "}
                    <span className="font-num font-bold text-gold-deep">{lead.propertyPrice}</span>
                  </p>
                  <a
                    href={`${publicSiteUrl}/properties/${lead.propertySlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-deep hover:text-ink"
                  >
                    ID: {lead.propertyId} <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </td>

                <td className="px-4 py-4">
                  <span className="eyebrow inline-block border border-gold-deep/40 bg-sand px-2.5 py-1 text-[0.62rem] text-ink">
                    {lead.enquiryType}
                  </span>
                  {lead.notes ? (
                    <p className="mt-2 max-w-xs text-xs text-muted-foreground">{lead.notes}</p>
                  ) : null}
                </td>

                <td className="font-num px-4 py-4 text-xs text-muted-foreground">
                  {new Date(lead.createdAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </td>

                <td className="px-4 py-4">
                  <select
                    aria-label={`Status for ${lead.customerName}`}
                    disabled={updatingId === lead.id}
                    value={lead.status}
                    onChange={(e) => {
                      const matched = leadStatusValues.find((s) => s === e.target.value);
                      if (matched) void handleStatusChange(lead.id, matched);
                    }}
                    className="h-9 border border-input bg-background px-2.5 text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {leadStatusValues.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
