import {
  CheckCircle2,
  Clock,
  Globe,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  RefreshCw,
  Search,
  Settings,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useId, useState } from "react";
import { AdminLeadsPanel } from "./components/AdminLeadsPanel";
import { AdminLoginScreen } from "./components/AdminLoginScreen";
import { AdminPostForm } from "./components/AdminPostForm";
import { AdminSettingsPanel } from "./components/AdminSettingsPanel";
import { AdminSubmissionCard } from "./components/AdminSubmissionCard";
import { CustomersTable } from "./components/CustomersTable";
import { PublishedLandsGrid } from "./components/PublishedLandsGrid";
import {
  formatCrorePrice,
  type BusinessSettings,
  type CustomerSummary,
  type LandRecord,
  type LandStatus,
  type PropertyLead,
} from "./types";

type DashboardState = {
  admin: { email: string } | null;
  usingDefaultCredentials: boolean;
  lands: LandRecord[];
  customers: CustomerSummary[];
  customerCount: number;
  leads?: PropertyLead[];
  settings?: BusinessSettings | null;
};

type AdminView =
  | "overview"
  | "published"
  | "approvals"
  | "post"
  | "listings"
  | "leads"
  | "customers"
  | "settings";

const PUBLIC_SITE_URL =
  import.meta.env["VITE_PUBLIC_SITE_URL"] || "http://localhost:8080";

function isDashboardState(value: unknown): value is DashboardState {
  if (!value || typeof value !== "object") return false;
  return "lands" in value && Array.isArray(value.lands) && "customerCount" in value;
}

export function App() {
  const [state, setState] = useState<DashboardState | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<AdminView>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [statusFilter, setStatusFilter] = useState<"all" | LandStatus>("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "customer" | "admin">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const searchId = useId();

  const loadState = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/state");
      const raw: unknown = await res.json();
      if (isDashboardState(raw)) {
        setState(raw);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    await loadState();
  }

  const lands = state?.lands ?? [];
  const customers = state?.customers ?? [];
  const leads = state?.leads ?? [];
  const newLeadsCount = leads.filter((l) => l.status === "New").length;
  const businessSettings: BusinessSettings = state?.settings ?? {
    businessName: "Aurelle Estates",
    primaryPhone: "+91 80 4567 8900",
    whatsappNumber: "918045678900",
    email: "hello@aurelleestates.com",
    contactPersonName: "Senior Advisory Desk",
    updatedAt: "2026-12-30T00:00:00.000Z",
  };
  const customerSubmissions = lands.filter((l) => l.submittedBy === "customer");
  const pendingLands = customerSubmissions.filter((l) => l.status === "pending");
  const approvedLands = lands.filter((l) => l.status === "approved");
  const rejectedLands = customerSubmissions.filter((l) => l.status === "rejected");
  const totalApprovedCrores = approvedLands.reduce((sum, l) => sum + l.priceCrores, 0);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch = (land: LandRecord) => {
    if (!normalizedQuery) return true;
    return [land.title, land.location, land.type, land.customerName ?? "", land.customerEmail ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
  };

  const filteredPublished = approvedLands
    .filter((l) => (sourceFilter === "all" ? true : l.submittedBy === sourceFilter))
    .filter(matchesSearch);

  const filteredApprovals = customerSubmissions
    .filter((l) => (statusFilter === "all" ? true : l.status === statusFilter))
    .filter(matchesSearch);

  const filteredAllListings = lands
    .filter((l) => (sourceFilter === "all" ? true : l.submittedBy === sourceFilter))
    .filter((l) => (statusFilter === "all" ? true : l.status === statusFilter))
    .filter(matchesSearch);

  const navItems: Array<{
    id: AdminView;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    { id: "published", label: "Published Lands", Icon: Globe, badge: approvedLands.length },
    { id: "approvals", label: "Approvals Queue", Icon: Clock, badge: pendingLands.length },
    { id: "post", label: "Upload & Post Land", Icon: PlusCircle },
    { id: "listings", label: "All Listings", Icon: Layers, badge: lands.length },
    { id: "leads", label: "Property Leads", Icon: MessageSquareText, badge: newLeadsCount },
    { id: "customers", label: "Customers", Icon: Users, badge: state?.customerCount ?? 0 },
    { id: "settings", label: "Settings", Icon: Settings },
  ];

  function selectView(next: AdminView) {
    setView(next);
    setMobileNavOpen(false);
    void loadState();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading admin workspace...
      </div>
    );
  }

  if (!state?.admin) {
    return (
      <AdminLoginScreen
        usingDefaultCredentials={state?.usingDefaultCredentials ?? false}
        onSuccess={() => {
          void loadState();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <aside className="hidden flex-col justify-between border-r border-ink-foreground/10 bg-ink p-6 text-ink-foreground lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          <div className="flex items-center gap-3 border-b border-ink-foreground/10 pb-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded bg-ink-soft font-display text-2xl text-gold">
              A
            </span>
            <div>
              <p className="font-display text-xl tracking-[0.16em] uppercase">Aurelle</p>
              <p className="eyebrow text-[0.55rem] text-gold">Admin Console</p>
            </div>
          </div>

          <nav aria-label="Admin sidebar" className="mt-6 space-y-1.5">
            {navItems.map(({ id, label, Icon, badge }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectView(id)}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left text-xs font-medium transition-colors ${
                    active
                      ? "bg-ink-soft text-gold"
                      : "text-ink-muted hover:bg-ink-soft/60 hover:text-ink-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </span>
                  {badge !== undefined ? (
                    <span
                      className={`px-2 py-0.5 text-[0.65rem] font-semibold ${
                        id === "approvals" && badge > 0
                          ? "bg-gold text-ink"
                          : "bg-ink-foreground/10 text-ink-foreground"
                      }`}
                    >
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-ink-foreground/10 pt-5">
          <p className="truncate text-xs text-ink-muted">{state.admin.email}</p>
          <button
            type="button"
            onClick={() => {
              void handleLogout();
            }}
            className="eyebrow flex w-full cursor-pointer items-center justify-center gap-2 bg-gold px-3.5 py-2.5 text-[0.6rem] text-ink transition-colors hover:bg-ink-foreground"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-ink-foreground/10 bg-ink px-5 py-3.5 text-ink-foreground lg:hidden">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded bg-ink-soft font-display text-lg text-gold">
              A
            </span>
            <span className="eyebrow text-[0.65rem] text-gold">Admin Console</span>
          </div>
          <button
            type="button"
            aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center border border-ink-foreground/25"
          >
            {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </header>

        {mobileNavOpen ? (
          <nav aria-label="Mobile admin" className="border-b border-border bg-ink p-4 text-ink-foreground lg:hidden">
            <div className="space-y-1">
              {navItems.map(({ id, label, Icon, badge }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => selectView(id)}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-xs ${
                    view === id ? "bg-ink-soft text-gold" : "text-ink-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </span>
                  {badge !== undefined ? <span>{badge}</span> : null}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2 border-t border-ink-foreground/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  void handleLogout();
                }}
                className="eyebrow flex-1 bg-gold py-2.5 text-[0.6rem] text-ink"
              >
                Sign Out
              </button>
            </div>
          </nav>
        ) : null}

        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
            <div>
              <p className="eyebrow text-[0.6rem] text-gold-deep">Aurelle Estates Administration</p>
              <h1 className="mt-1 text-3xl sm:text-4xl">
                {navItems.find((item) => item.id === view)?.label ?? "Overview"}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  void loadState();
                }}
                className="eyebrow inline-flex cursor-pointer items-center gap-2 border border-border bg-card px-4 py-2.5 text-[0.6rem] text-foreground transition-colors hover:border-gold-deep"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Refresh
              </button>
              {view !== "post" ? (
                <button
                  type="button"
                  onClick={() => selectView("post")}
                  className="eyebrow inline-flex cursor-pointer items-center gap-2 bg-ink px-4 py-2.5 text-[0.6rem] text-ink-foreground transition-colors hover:bg-ink-soft"
                >
                  <PlusCircle className="size-3.5" aria-hidden="true" />
                  Post New Land
                </button>
              ) : null}
            </div>
          </div>

          {view === "overview" ? (
            <div className="mt-8 space-y-12">
              <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <div className="border border-border bg-card p-5 shadow-elegant">
                  <dt className="eyebrow flex items-center gap-2 text-[0.58rem] text-muted-foreground">
                    <Clock className="size-3.5 text-gold-deep" aria-hidden="true" />
                    Pending Review
                  </dt>
                  <dd className="font-num mt-3 text-4xl text-gold-deep">
                    {pendingLands.length}
                  </dd>
                </div>
                <div className="border border-border bg-card p-5 shadow-elegant">
                  <dt className="eyebrow flex items-center gap-2 text-[0.58rem] text-muted-foreground">
                    <CheckCircle2 className="size-3.5 text-gold-deep" aria-hidden="true" />
                    Published &amp; Live
                  </dt>
                  <dd className="font-num mt-3 text-4xl">{approvedLands.length}</dd>
                </div>
                <div className="border border-border bg-card p-5 shadow-elegant">
                  <dt className="eyebrow flex items-center gap-2 text-[0.58rem] text-muted-foreground">
                    <XCircle className="size-3.5 text-destructive" aria-hidden="true" />
                    Rejected
                  </dt>
                  <dd className="font-num mt-3 text-4xl">{rejectedLands.length}</dd>
                </div>
                <div className="border border-border bg-card p-5 shadow-elegant">
                  <dt className="eyebrow flex items-center gap-2 text-[0.58rem] text-muted-foreground">
                    <Users className="size-3.5 text-gold-deep" aria-hidden="true" />
                    Customers
                  </dt>
                  <dd className="font-num mt-3 text-4xl">{state.customerCount}</dd>
                </div>
                <div className="border border-border bg-ink p-5 text-ink-foreground shadow-elegant">
                  <dt className="eyebrow text-[0.58rem] text-gold">Live Inventory Value</dt>
                  <dd className="font-num mt-3 text-3xl text-ink-foreground">
                    {totalApprovedCrores > 0 ? formatCrorePrice(totalApprovedCrores) : "₹0 Cr"}
                  </dd>
                </div>
              </dl>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-3xl">Published lands on website</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Lands currently live on the public site (admin posts and approved customer lands).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectView("published")}
                    className="eyebrow cursor-pointer border-b border-gold-deep pb-1 text-[0.62rem] text-foreground hover:text-gold-deep"
                  >
                    Manage published ({approvedLands.length})
                  </button>
                </div>
                <div className="mt-6">
                  <PublishedLandsGrid
                    lands={approvedLands}
                    publicSiteUrl={PUBLIC_SITE_URL}
                    onOpenFullList={() => selectView("published")}
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-3xl">Pending customer approvals</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Review newly submitted customer lands and approve or reject them.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectView("approvals")}
                    className="eyebrow cursor-pointer border-b border-gold-deep pb-1 text-[0.62rem] text-foreground hover:text-gold-deep"
                  >
                    Open full queue
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  {pendingLands.length > 0 ? (
                    pendingLands.map((land) => (
                      <AdminSubmissionCard
                        key={land.id}
                        land={land}
                        publicSiteUrl={PUBLIC_SITE_URL}
                        onChanged={() => {
                          void loadState();
                        }}
                      />
                    ))
                  ) : (
                    <div className="border border-border bg-sand p-8 text-sm text-muted-foreground">
                      All customer submissions have been reviewed.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {view === "published" || view === "approvals" || view === "listings" ? (
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-4">
                <div className="relative min-w-60 flex-1">
                  <label htmlFor={searchId} className="sr-only">
                    Search listings
                  </label>
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id={searchId}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, location, type, or owner..."
                    className="h-10 w-full border border-input bg-background pr-3.5 pl-10 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                  />
                </div>

                {view !== "published" ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "pending", "approved", "rejected"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`eyebrow cursor-pointer border px-3.5 py-2 text-[0.58rem] transition-colors ${
                          statusFilter === status
                            ? "border-ink bg-ink text-ink-foreground"
                            : "border-border bg-background text-foreground hover:border-gold-deep"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                ) : null}

                {view === "published" || view === "listings" ? (
                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "customer", "admin"] as const).map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setSourceFilter(src)}
                        className={`eyebrow cursor-pointer border px-3.5 py-2 text-[0.58rem] transition-colors ${
                          sourceFilter === src
                            ? "border-gold-deep bg-gold text-ink"
                            : "border-border bg-background text-foreground hover:border-gold-deep"
                        }`}
                      >
                        {src === "all" ? "All sources" : src === "customer" ? "Customer" : "Admin"}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              {view === "published" ? (
                <div className="mt-6">
                  <PublishedLandsGrid
                    lands={filteredPublished}
                    publicSiteUrl={PUBLIC_SITE_URL}
                    onChanged={() => {
                      void loadState();
                    }}
                  />
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {(view === "approvals" ? filteredApprovals : filteredAllListings).length > 0 ? (
                    (view === "approvals" ? filteredApprovals : filteredAllListings).map((land) => (
                      <AdminSubmissionCard
                        key={land.id}
                        land={land}
                        publicSiteUrl={PUBLIC_SITE_URL}
                        onChanged={() => {
                          void loadState();
                        }}
                      />
                    ))
                  ) : (
                    <div className="border border-border bg-sand p-8 text-sm text-muted-foreground">
                      No matching listings found for this filter.
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}

          {view === "post" ? (
            <div className="mt-8">
              <AdminPostForm
                publicSiteUrl={PUBLIC_SITE_URL}
                onPublished={() => {
                  void loadState();
                }}
                onViewPublished={() => selectView("published")}
              />
            </div>
          ) : null}

          {view === "leads" ? (
            <div className="mt-8">
              <AdminLeadsPanel
                leads={leads}
                publicSiteUrl={PUBLIC_SITE_URL}
                onUpdated={() => {
                  void loadState();
                }}
              />
            </div>
          ) : null}

          {view === "customers" ? (
            <div className="mt-8">
              <CustomersTable customers={customers} lands={lands} leads={leads} />
            </div>
          ) : null}

          {view === "settings" ? (
            <div className="mt-8">
              <AdminSettingsPanel
                settings={businessSettings}
                onSaved={() => {
                  void loadState();
                }}
              />
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
