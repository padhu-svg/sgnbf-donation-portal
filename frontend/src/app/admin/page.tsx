"use client";

import { FormEvent, ReactNode, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  Heart,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from "lucide-react";

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? (
  process.env.NODE_ENV === "production"
    ? "https://sgnbf-donation-portal.onrender.com"
    : "http://127.0.0.1:8000"
);
type Section = "overview" | "verification" | "records";

type Dashboard = {
  verified_total: string;
  pending_count: number;
  donor_count: number;
  donation_count: number;
  recent: { id: string; amount: string; status: string; donor: string; created_at: string }[];
};

type Donation = {
  id: string;
  donor: string;
  mobile: string;
  amount: string;
  utr: string | null;
  status: string;
  created_at: string;
  fund: string;
  category: string | null;
};

type DonationPage = {
  items: Donation[];
  total: number;
  limit: number;
  offset: number;
};

type DonationDetail = {
  id: string;
  amount: string;
  status: string;
  utr: string | null;
  bank_account: string | null;
  declaration_accepted: boolean;
  created_at: string;
  updated_at: string;
  fund: string;
  category: string | null;
  donor: {
    full_name: string;
    guardian_name: string | null;
    mobile: string;
    city: string | null;
    pin_code: string | null;
  };
  verifications: {
    action: string;
    utr: string | null;
    verified_amount: string | null;
    notes: string | null;
    created_at: string;
  }[];
  sms_logs: {
    status: string;
    attempts: number;
    created_at: string;
    updated_at: string;
  }[];
  audit_logs: { action: string; created_at: string }[];
};

const PAGE_SIZE = 25;

const navigation: { id: Section; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "verification", label: "Verification queue", icon: BadgeCheck },
  { id: "records", label: "Donation records", icon: FileText },
];

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [donationPage, setDonationPage] = useState<DonationPage>({ items: [], total: 0, limit: PAGE_SIZE, offset: 0 });
  const [search, setSearch] = useState("");
  const [recordStatus, setRecordStatus] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [section, setSection] = useState<Section>("overview");
  const [expandedId, setExpandedId] = useState("");
  const [selectedDonationId, setSelectedDonationId] = useState("");
  const [details, setDetails] = useState<Record<string, DonationDetail>>({});
  const [detailLoading, setDetailLoading] = useState<Record<string, boolean>>({});
  const loadRequest = useRef(0);
  const [loginError, setLoginError] = useState("");
  const [pageError, setPageError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState<Record<string, string>>({});
  const [bankConfirmed, setBankConfirmed] = useState<Record<string, boolean>>({});

  const signOut = useCallback(() => {
    loadRequest.current += 1;
    setToken("");
    setDashboard(null);
    setDonationPage({ items: [], total: 0, limit: PAGE_SIZE, offset: 0 });
    setDetails({});
    setDetailLoading({});
    setSelectedDonationId("");
  }, []);

  const loadData = useCallback(async (accessToken: string, pageNumber = currentPage) => {
    const requestId = ++loadRequest.current;
    setLoading(true);
    setPageError("");
    try {
      const headers = { Authorization: `Bearer ${accessToken}` };
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(pageNumber * PAGE_SIZE) });
      if (search.trim()) params.set("search", search.trim());
      if (section === "verification") {
        params.append("status_filter", "PENDING");
        params.append("status_filter", "UNDER_REVIEW");
      } else if (section === "records" && recordStatus !== "ALL") {
        params.set("status_filter", recordStatus);
      }
      if (section === "records" && dateFrom) params.set("date_from", dateFrom);
      if (section === "records" && dateTo) params.set("date_to", dateTo);
      const [dashboardResponse, donationsResponse] = await Promise.all([
        fetch(`${apiBase}/api/admin/dashboard`, { headers }),
        fetch(`${apiBase}/api/admin/donations?${params}`, { headers }),
      ]);
      if (dashboardResponse.status === 401 || donationsResponse.status === 401) {
        signOut();
        throw new Error("Your session expired. Please sign in again.");
      }
      if (!dashboardResponse.ok || !donationsResponse.ok) {
        const errorData = await donationsResponse.json().catch(() => null);
        throw new Error(typeof errorData?.detail === "string" ? errorData.detail : "Could not load admin records. Please refresh and try again.");
      }
      const [dashboardData, donationData] = await Promise.all([
        dashboardResponse.json() as Promise<Dashboard>,
        donationsResponse.json() as Promise<DonationPage>,
      ]);
      if (requestId === loadRequest.current) {
        setDashboard(dashboardData);
        setDonationPage(donationData);
      }
    } catch (reason) {
      if (requestId === loadRequest.current) {
        setPageError(reason instanceof Error ? reason.message : "Could not load admin records.");
      }
    } finally {
      if (requestId === loadRequest.current) setLoading(false);
    }
  }, [currentPage, dateFrom, dateTo, recordStatus, search, section, signOut]);

  const loadDonationDetail = useCallback(async (donationId: string) => {
    if (details[donationId] || detailLoading[donationId]) return;
    setDetailLoading((current) => ({ ...current, [donationId]: true }));
    try {
      const response = await fetch(`${apiBase}/api/admin/donations/${donationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401) {
        signOut();
        throw new Error("Your session expired. Please sign in again.");
      }
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.detail === "string" ? result.detail : "Could not load donation details.");
      }
      setDetails((current) => ({ ...current, [donationId]: result as DonationDetail }));
    } catch (reason) {
      setPageError(reason instanceof Error ? reason.message : "Could not load donation details.");
    } finally {
      setDetailLoading((current) => ({ ...current, [donationId]: false }));
    }
  }, [details, detailLoading, signOut, token]);

  useEffect(() => {
    if (!token) return;
    const timer = window.setTimeout(() => void loadData(token), search.trim() ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [token, section, currentPage, search, recordStatus, dateFrom, dateTo, loadData]);

  async function downloadTransactions() {
    setExporting(true);
    setPageError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (recordStatus !== "ALL") params.set("status_filter", recordStatus);
      if (dateFrom) params.set("date_from", dateFrom);
      if (dateTo) params.set("date_to", dateTo);
      const response = await fetch(`${apiBase}/api/admin/donations/export?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401) {
        signOut();
        throw new Error("Your session expired. Please sign in again.");
      }
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(typeof result?.detail === "string" ? result.detail : "Could not download transactions.");
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "donations.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (reason) {
      setPageError(reason instanceof Error ? reason.message : "Could not download transactions.");
    } finally {
      setExporting(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      const response = await fetch(`${apiBase}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username: email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.detail === "string" ? result.detail : "Sign-in failed.");
      }
      setPassword("");
      setToken(result.access_token);
    } catch (reason) {
      setLoginError(reason instanceof Error ? reason.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyDonation(donation: Donation, action: "APPROVE" | "REJECT") {
    const notes = verificationNotes[donation.id]?.trim() ?? "";
    if (action === "APPROVE" && !bankConfirmed[donation.id]) {
      setPageError("Confirm that you matched the credit in the bank records before approving.");
      return;
    }
    if (!notes) {
      setPageError("Add a verification note before approving or rejecting.");
      return;
    }
    if (action === "APPROVE" && !donation.utr) {
      setPageError("A submitted UTR is required before this donation can be approved.");
      return;
    }
    if (!window.confirm(action === "APPROVE"
      ? `Confirm bank-credit verification for ${donation.id}, ₹${Number(donation.amount).toLocaleString("en-IN")}?`
      : `Reject donation ${donation.id}?`)) return;

    setBusy(true);
    setPageError("");
    try {
      const response = await fetch(`${apiBase}/api/admin/donations/${donation.id}/verify`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action, utr: donation.utr, verified_amount: donation.amount, notes }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(typeof result.detail === "string" ? result.detail : "Could not update this donation.");
      }
      setExpandedId("");
      setDetails((current) => {
        const next = { ...current };
        delete next[donation.id];
        return next;
      });
      setCurrentPage(0);
      await loadData(token, 0);
    } catch (reason) {
      setPageError(reason instanceof Error ? reason.message : "Could not update this donation.");
    } finally {
      setBusy(false);
    }
  }

  const donations = donationPage.items;

  if (!token) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#32115e] px-5">
        <form onSubmit={login} className="w-full max-w-md rounded-xl bg-white p-8 card-shadow">
          <Image src="/trust-logo.png" alt="Sri Guru Narasimha Billion Foundation Trust logo" width={512} height={512} className="h-12 w-12 object-contain" />
          <h1 className="mt-5 text-2xl font-bold text-[#32115e]">Administrator login</h1>
          <p className="mt-2 text-sm text-[#817688]">Sign in with an administrator account configured on the backend.</p>
          <label className="mt-7 block text-sm font-semibold text-[#554a61]">Email
            <input required value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="username" className="mt-2 h-12 w-full rounded-md border border-[#32115e]/15 px-4" />
          </label>
          <label className="mt-5 block text-sm font-semibold text-[#554a61]">Password
            <input required value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" className="mt-2 h-12 w-full rounded-md border border-[#32115e]/15 px-4" />
          </label>
          {loginError && <p role="alert" className="mt-4 text-sm text-red-700">{loginError}</p>}
          <button disabled={busy} className="mt-6 h-12 w-full rounded-md bg-[#32115e] font-bold text-[#f5c928] disabled:opacity-50">{busy ? "Signing in..." : "Sign in securely"}</button>
        </form>
      </main>
    );
  }

  const cards = [
    { label: "Verified donations", value: `₹${Number(dashboard?.verified_total ?? 0).toLocaleString("en-IN")}`, icon: IndianRupee, color: "bg-[#174b28]" },
    { label: "Awaiting verification", value: String(dashboard?.pending_count ?? 0), icon: Clock3, color: "bg-[#087bc1]" },
    { label: "Registered donors", value: String(dashboard?.donor_count ?? 0), icon: Users, color: "bg-[#32115e]" },
    { label: "Donation records", value: String(dashboard?.donation_count ?? 0), icon: BarChart3, color: "bg-[#075487]" },
  ];

  return (
    <>
    <main className="min-h-screen bg-[#f5f3f8] md:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#32115e] text-white md:flex">
        <div className="border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <Image src="/trust-logo.png" alt="Sri Guru Narasimha Billion Foundation Trust logo" width={512} height={512} className="h-10 w-10 shrink-0 object-contain" />
            <div><p className="text-sm font-bold">SGNBF Trust</p><p className="mt-1 text-[11px] text-white/55">ADMINISTRATION</p></div>
          </div>
        </div>
        <p className="px-6 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">Workspace</p>
        <nav className="space-y-1 px-3">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setSection(id); setCurrentPage(0); }} className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm font-semibold transition-colors ${section === id ? "bg-white/10 text-[#f5c928]" : "text-white/75 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={18} />{label}
              {id === "verification" && dashboard?.pending_count ? <span className="ml-auto rounded-full bg-[#f5c928] px-2 py-0.5 text-[11px] font-bold text-[#32115e]">{dashboard.pending_count}</span> : null}
            </button>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 p-5">
          <p className="flex items-center gap-2 text-xs font-semibold text-white/70"><Heart size={14} className="text-[#f5c928]" /> Donations · Manual verification</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-[#32115e]/10 bg-white">
          <div className="flex items-center justify-between px-5 py-4 lg:px-8">
            <div>
              <p className="text-xs font-medium text-[#817688]">Sri Guru Narasimha Billion Foundation Trust</p>
              <h1 className="mt-1 text-lg font-bold text-[#32115e]">Administration</h1>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => void loadData(token)} disabled={loading} className="flex h-10 items-center gap-2 rounded-md border border-[#32115e]/10 px-3 text-sm font-semibold text-[#554a61] disabled:opacity-40"><RefreshCw size={15} /> <span className="hidden sm:inline">Refresh</span></button>
              <button onClick={signOut} className="flex h-10 items-center gap-2 rounded-md bg-[#32115e] px-3 text-sm font-semibold text-white"><LogOut size={15} /> <span className="hidden sm:inline">Sign out</span></button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-[#32115e]/5 px-4 py-2 md:hidden">
            {navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setSection(id); setCurrentPage(0); }} className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold ${section === id ? "bg-[#32115e] text-white" : "text-[#554a61]"}`}><Icon size={15} />{label}</button>)}
          </nav>
        </header>

        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {pageError && <p role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">{pageError}</p>}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#087bc1]">Trust operations</p>
              <h2 className="mt-2 text-2xl font-bold text-[#32115e]">{sectionTitle(section)}</h2>
              <p className="mt-1 text-sm text-[#817688]">{sectionDescription(section)}</p>
            </div>
            {section !== "overview" && (
              <div className="flex flex-wrap gap-2">
                <div className="flex h-10 items-center gap-2 rounded-md border border-[#32115e]/10 bg-white px-3">
                  <Search size={16} className="text-[#817688]" />
                  <input value={search} onChange={(event) => { setSearch(event.target.value); setCurrentPage(0); }} placeholder="Search name, ID, mobile or UTR" className="w-48 bg-transparent text-sm outline-none sm:w-64" />
                </div>
                {section === "records" && (
                  <>
                    <select value={recordStatus} onChange={(event) => { setRecordStatus(event.target.value); setCurrentPage(0); }} className="h-10 rounded-md border border-[#32115e]/10 bg-white px-3 text-sm text-[#554a61]"><option value="ALL">All statuses</option>{["INITIATED", "PENDING", "UNDER_REVIEW", "SUCCESSFUL", "REJECTED", "FAILED", "REFUNDED"].map((status) => <option key={status}>{status}</option>)}</select>
                    <label className="flex h-10 items-center gap-2 rounded-md border border-[#32115e]/10 bg-white px-3 text-xs text-[#817688]">From<input aria-label="Start date" type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => { setDateFrom(event.target.value); setCurrentPage(0); }} className="bg-transparent text-sm text-[#554a61]" /></label>
                    <label className="flex h-10 items-center gap-2 rounded-md border border-[#32115e]/10 bg-white px-3 text-xs text-[#817688]">To<input aria-label="End date" type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => { setDateTo(event.target.value); setCurrentPage(0); }} className="bg-transparent text-sm text-[#554a61]" /></label>
                    <button disabled={exporting} onClick={() => void downloadTransactions()} className="flex h-10 items-center gap-2 rounded-md bg-[#32115e] px-3 text-sm font-semibold text-white disabled:opacity-50"><Download size={15} />{exporting ? "Preparing..." : "Download CSV"}</button>
                  </>
                )}
              </div>
            )}
          </div>

          {section === "overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(({ label, value, icon: Icon, color }) => (
                  <article key={label} className="rounded-lg border border-[#32115e]/8 bg-white p-5 card-shadow">
                    <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-[#817688]">{label}</p><p className="mt-3 text-2xl font-bold text-[#32115e]">{value}</p></div><div className={`grid h-10 w-10 place-items-center rounded-lg text-white ${color}`}><Icon size={19} /></div></div>
                  </article>
                ))}
              </div>
              <section className="mt-7 overflow-hidden rounded-lg border border-[#32115e]/8 bg-white">
                <div className="flex items-center justify-between border-b border-[#32115e]/8 px-5 py-4">
                  <div><h3 className="font-bold text-[#32115e]">Recent donations</h3><p className="mt-1 text-xs text-[#817688]">Latest recorded activity; pending amounts are not included in verified totals.</p></div>
                  <button onClick={() => { setSection("records"); setCurrentPage(0); }} className="flex items-center gap-1 text-sm font-semibold text-[#087bc1]">All records <ArrowUpRight size={15} /></button>
                </div>
                <DonationTable rows={dashboard?.recent ?? []} loading={loading} />
              </section>
              <section className="mt-5 rounded-lg border border-[#f5c928]/60 bg-[#fffdf2] p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div><p className="font-bold text-[#32115e]">Verification needs attention</p><p className="mt-1 text-sm text-[#716777]">{dashboard?.pending_count ?? 0} donation(s) awaiting bank-credit review.</p></div>
                  <button onClick={() => { setSection("verification"); setCurrentPage(0); }} className="flex h-10 items-center justify-center gap-2 rounded-md bg-[#32115e] px-4 text-sm font-semibold text-white">Open queue <ArrowUpRight size={15} /></button>
                </div>
              </section>
            </>
          )}

          {section !== "overview" && (
            <section className="overflow-hidden rounded-lg border border-[#32115e]/8 bg-white">
              {loading ? <p className="p-10 text-center text-sm text-[#817688]">Loading donation records...</p> : donations.length === 0 ? (
                <div className="grid min-h-64 place-items-center p-8 text-center">
                  <div><CheckCircle2 className="mx-auto text-[#174b28]" size={34} /><p className="mt-3 font-semibold text-[#32115e]">{section === "verification" ? "Queue is clear" : "No matching records"}</p><p className="mt-1 text-sm text-[#817688]">{section === "verification" ? "No donations currently require verification." : "Try another search or status filter."}</p></div>
                </div>
              ) : section === "verification" ? (
                <div className="divide-y divide-[#32115e]/8">
                  {donations.map((donation) => <VerificationCard key={donation.id} donation={donation} expanded={expandedId === donation.id} onToggle={() => { const nextId = expandedId === donation.id ? "" : donation.id; setExpandedId(nextId); if (nextId) void loadDonationDetail(nextId); }} detail={details[donation.id] ?? null} detailLoading={Boolean(detailLoading[donation.id])} notes={verificationNotes[donation.id] ?? ""} onNotesChange={(value) => setVerificationNotes((current) => ({ ...current, [donation.id]: value }))} confirmed={Boolean(bankConfirmed[donation.id])} onConfirmChange={(value) => setBankConfirmed((current) => ({ ...current, [donation.id]: value }))} busy={busy} onAction={(action) => void verifyDonation(donation, action)} />)}
                </div>
              ) : (
                <DonationTable rows={donations} loading={false} showMobile onShowDetails={(id) => { setSelectedDonationId(id); void loadDonationDetail(id); }} />
              )}
            </section>
          )}
          {section !== "overview" && donationPage.total > PAGE_SIZE && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#32115e]/8 bg-white px-4 py-3">
              <p className="text-sm text-[#716777]">Showing {donationPage.offset + 1}–{Math.min(donationPage.offset + donations.length, donationPage.total)} of {donationPage.total}</p>
              <div className="flex items-center gap-2">
                <button disabled={currentPage === 0 || loading} onClick={() => setCurrentPage((page) => Math.max(0, page - 1))} className="h-9 rounded-md border border-[#32115e]/15 px-3 text-sm font-semibold text-[#32115e] disabled:opacity-40">Previous</button>
                <span className="px-2 text-sm text-[#716777]">Page {currentPage + 1} of {Math.ceil(donationPage.total / PAGE_SIZE)}</span>
                <button disabled={donationPage.offset + donations.length >= donationPage.total || loading} onClick={() => setCurrentPage((page) => page + 1)} className="h-9 rounded-md border border-[#32115e]/15 px-3 text-sm font-semibold text-[#32115e] disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
    {selectedDonationId && <DonationDetailModal detail={details[selectedDonationId] ?? null} loading={Boolean(detailLoading[selectedDonationId])} onClose={() => setSelectedDonationId("")} />}
    </>
  );
}

function sectionTitle(section: Section) {
  if (section === "verification") return "Verification queue";
  if (section === "records") return "Donation records";
  return "Overview";
}

function sectionDescription(section: Section) {
  if (section === "verification") return "Review submitted payment references against confirmed bank credits.";
  if (section === "records") return "Search donations by donor, donation ID, mobile, UTR or payment status.";
  return "A clear view of verified collections and donation activity.";
}

function StatusBadge({ status }: { status: string }) {
  const style = status === "SUCCESSFUL" ? "bg-green-50 text-green-800" : status === "REJECTED" || status === "FAILED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${style}`}>{status.replaceAll("_", " ")}</span>;
}

function DonationTable({ rows, loading, showMobile = false, onShowDetails }: { rows: Dashboard["recent"] | Donation[]; loading: boolean; showMobile?: boolean; onShowDetails?: (id: string) => void }) {
  if (loading) return <p className="p-8 text-center text-sm text-[#817688]">Loading records...</p>;
  if (!rows.length) return <p className="p-8 text-center text-sm text-[#817688]">No donation records yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left">
        <thead className="bg-[#faf9fc] text-[11px] uppercase tracking-wide text-[#817688]"><tr><th className="px-5 py-3 font-semibold">Donation / donor</th><th className="px-5 py-3 font-semibold">Amount</th><th className="px-5 py-3 font-semibold">UTR</th>{showMobile && <th className="px-5 py-3 font-semibold">Mobile</th>}<th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Status</th>{onShowDetails && <th className="px-5 py-3 font-semibold">Review</th>}</tr></thead>
        <tbody className="divide-y divide-[#32115e]/6">
          {rows.map((row) => {
            const full = row as Donation;
            const donor = "donor" in row ? row.donor : "";
            return <tr key={row.id} className="text-sm">
              <td className="px-5 py-4"><p className="font-semibold text-[#32115e]">{donor || "—"}</p><p className="mt-1 text-xs text-[#817688]">{row.id}</p></td>
              <td className="px-5 py-4 font-semibold text-[#32115e]">₹{Number(row.amount).toLocaleString("en-IN")}</td>
              <td className="px-5 py-4 text-[#554a61]">{full.utr || "—"}</td>
              {showMobile && <td className="px-5 py-4 text-[#554a61]">{full.mobile}</td>}
              <td className="px-5 py-4 text-xs text-[#716777]">{formatDate(row.created_at)}</td>
              <td className="px-5 py-4"><StatusBadge status={row.status} /></td>
              {onShowDetails && <td className="px-5 py-4"><button onClick={() => onShowDetails(row.id)} className="rounded-md border border-[#32115e]/15 px-3 py-2 text-xs font-semibold text-[#32115e] hover:bg-[#f5f3f8]">Details</button></td>}
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

function VerificationCard({
  donation,
  expanded,
  onToggle,
  notes,
  onNotesChange,
  confirmed,
  onConfirmChange,
  detail,
  detailLoading,
  busy,
  onAction,
}: {
  donation: Donation;
  expanded: boolean;
  onToggle: () => void;
  notes: string;
  onNotesChange: (value: string) => void;
  confirmed: boolean;
  onConfirmChange: (value: boolean) => void;
  detail: DonationDetail | null;
  detailLoading: boolean;
  busy: boolean;
  onAction: (action: "APPROVE" | "REJECT") => void;
}) {
  return (
    <article>
      <div className="grid gap-4 px-5 py-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:items-center">
        <div><p className="font-semibold text-[#32115e]">{donation.donor}</p><p className="mt-1 text-xs text-[#817688]">{donation.id}</p></div>
        <div><p className="text-[11px] text-[#817688]">Amount</p><p className="mt-1 font-bold text-[#32115e]">₹{Number(donation.amount).toLocaleString("en-IN")}</p></div>
        <div><p className="text-[11px] text-[#817688]">Submitted UTR</p><p className="mt-1 break-all text-sm font-semibold text-[#32115e]">{donation.utr || "Not submitted"}</p></div>
        <div><p className="text-[11px] text-[#817688]">Received</p><p className="mt-1 text-sm text-[#554a61]">{formatDate(donation.created_at)}</p></div>
        <button onClick={onToggle} className="h-10 rounded-md border border-[#32115e]/15 px-4 text-sm font-semibold text-[#32115e]">{expanded ? "Close review" : "Review"}</button>
      </div>
      {expanded && <div className="border-t border-[#32115e]/8 bg-[#faf9fc] px-5 py-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Info label="Donor mobile" value={donation.mobile} />
          <Info label="Status" value={donation.status.replaceAll("_", " ")} />
          <Info label="Fund" value={donation.fund} />
          <Info label="Category" value={donation.category ?? "Not specified"} />
          {detail?.donor.guardian_name && <Info label="Guardian" value={detail.donor.guardian_name} />}
          {detail?.donor.city && <Info label="City" value={detail.donor.city} />}
          {detail?.donor.pin_code && <Info label="PIN code" value={detail.donor.pin_code} />}
        </div>
        {detailLoading && <p className="mt-4 text-sm text-[#817688]">Loading verification history...</p>}
        {detail && <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <HistoryPanel title="Verification history">
            {detail.verifications.length ? detail.verifications.map((item, index) => <div key={`${item.created_at}-${index}`} className="border-t border-[#32115e]/8 py-3 first:border-0">
              <div className="flex flex-wrap items-center justify-between gap-2"><StatusBadge status={item.action} /><span className="text-xs text-[#817688]">{formatDate(item.created_at)}</span></div>
              {item.verified_amount && <p className="mt-2 text-sm text-[#554a61]">Bank-matched amount: ₹{Number(item.verified_amount).toLocaleString("en-IN")}</p>}
              {item.notes && <p className="mt-1 text-sm text-[#554a61]">{item.notes}</p>}
            </div>) : <p className="text-sm text-[#817688]">No verification action recorded.</p>}
          </HistoryPanel>
          <HistoryPanel title="SMS delivery">
            {detail.sms_logs.length ? detail.sms_logs.map((item, index) => <div key={`${item.created_at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#32115e]/8 py-3 first:border-0">
              <div><StatusBadge status={item.status} /><p className="mt-1 text-xs text-[#817688]">{item.attempts} attempt(s)</p></div>
              <p className="text-xs text-[#817688]">Updated {formatDate(item.updated_at)}</p>
            </div>) : <p className="text-sm text-[#817688]">No SMS event recorded.</p>}
          </HistoryPanel>
        </div>}
        <label className="mt-4 block text-sm font-semibold text-[#554a61]">Verification note
          <input value={notes} onChange={(event) => onNotesChange(event.target.value)} placeholder="e.g. Matched UTR and amount against KBL statement" className="mt-2 h-11 w-full rounded-md border border-[#32115e]/15 bg-white px-3 font-normal" />
        </label>
        {donation.utr && <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#554a61]">
          <input type="checkbox" checked={confirmed} onChange={(event) => onConfirmChange(event.target.checked)} className="mt-1 h-4 w-4" />
          I independently matched this UTR and the full amount to the bank credit.
        </label>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button disabled={busy} onClick={() => onAction("REJECT")} className="flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 disabled:opacity-40"><XCircle size={16} /> Reject</button>
          <button disabled={busy || !donation.utr || !confirmed} onClick={() => onAction("APPROVE")} className="flex h-10 items-center gap-2 rounded-md bg-[#174b28] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><CheckCircle2 size={16} /> Approve verified donation</button>
        </div>
      </div>}
    </article>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-[#817688]">{label}</p><p className="mt-1 text-sm font-semibold text-[#32115e]">{value}</p></div>;
}

function HistoryPanel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-md border border-[#32115e]/10 bg-white p-4">
    <h3 className="mb-3 text-sm font-bold text-[#32115e]">{title}</h3>
    {children}
  </section>;
}

function DonationDetailModal({ detail, loading, onClose }: { detail: DonationDetail | null; loading: boolean; onClose: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#1d0b38]/60 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="donation-details-title" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
      <header className="sticky top-0 flex items-center justify-between border-b border-[#32115e]/10 bg-white px-5 py-4">
        <div><h2 id="donation-details-title" className="font-bold text-[#32115e]">Donation details</h2>{detail && <p className="mt-1 text-xs text-[#817688]">{detail.id}</p>}</div>
        <button onClick={onClose} aria-label="Close donation details" className="grid h-9 w-9 place-items-center rounded-md text-[#554a61] hover:bg-[#f5f3f8]"><XCircle size={19} /></button>
      </header>
      {loading && <p className="p-8 text-center text-sm text-[#817688]">Loading donation details...</p>}
      {!loading && detail && <div className="space-y-5 p-5">
        <section className="grid gap-4 rounded-md bg-[#faf9fc] p-4 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Donor" value={detail.donor.full_name} />
          <Info label="Guardian" value={detail.donor.guardian_name || "—"} />
          <Info label="Mobile" value={detail.donor.mobile} />
          <Info label="City / PIN" value={[detail.donor.city, detail.donor.pin_code].filter(Boolean).join(" / ") || "—"} />
          <Info label="Amount" value={`₹${Number(detail.amount).toLocaleString("en-IN")}`} />
          <Info label="Payment status" value={detail.status.replaceAll("_", " ")} />
          <Info label="Fund" value={detail.fund} />
          <Info label="Category" value={detail.category || "Not specified"} />
          <Info label="Bank account" value={detail.bank_account || "Not submitted"} />
          <Info label="Submitted UTR" value={detail.utr || "Not submitted"} />
          <Info label="Declaration" value={detail.declaration_accepted ? "Accepted" : "Not accepted"} />
          <Info label="Created" value={formatDate(detail.created_at)} />
        </section>
        <div className="grid gap-4 md:grid-cols-2">
          <HistoryPanel title="Verification history">
            {detail.verifications.length ? detail.verifications.map((item, index) => <div key={`${item.created_at}-${index}`} className="border-t border-[#32115e]/8 py-3 first:border-0">
              <div className="flex items-center justify-between gap-2"><StatusBadge status={item.action} /><span className="text-xs text-[#817688]">{formatDate(item.created_at)}</span></div>
              {item.verified_amount && <p className="mt-2 text-sm text-[#554a61]">Bank-matched amount: ₹{Number(item.verified_amount).toLocaleString("en-IN")}</p>}
              {item.notes && <p className="mt-1 text-sm text-[#554a61]">{item.notes}</p>}
            </div>) : <p className="text-sm text-[#817688]">No verification action recorded.</p>}
          </HistoryPanel>
          <HistoryPanel title="SMS delivery history">
            {detail.sms_logs.length ? detail.sms_logs.map((item, index) => <div key={`${item.created_at}-${index}`} className="flex items-center justify-between gap-2 border-t border-[#32115e]/8 py-3 first:border-0">
              <div><StatusBadge status={item.status} /><p className="mt-1 text-xs text-[#817688]">{item.attempts} attempt(s)</p></div>
              <span className="text-xs text-[#817688]">{formatDate(item.updated_at)}</span>
            </div>) : <p className="text-sm text-[#817688]">No SMS event recorded.</p>}
          </HistoryPanel>
        </div>
        <HistoryPanel title="Admin activity">
          {detail.audit_logs.length ? detail.audit_logs.map((item, index) => <div key={`${item.created_at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#32115e]/8 py-3 first:border-0">
            <span className="text-sm font-semibold text-[#32115e]">{item.action.replaceAll("_", " ")}</span>
            <span className="text-xs text-[#817688]">{formatDate(item.created_at)}</span>
          </div>) : <p className="text-sm text-[#817688]">No admin activity recorded.</p>}
        </HistoryPanel>
      </div>}
      {!loading && !detail && <p className="p-8 text-center text-sm text-[#817688]">Donation details are unavailable.</p>}
    </section>
  </div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
