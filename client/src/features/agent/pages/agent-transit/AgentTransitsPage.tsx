
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, CalendarDays, Container, FileText, Loader2, PackageCheck,
  Plus, Printer, RefreshCw, Search, Truck,
} from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { useAgentTransits } from "../../hooks/agent-transit/useAgentTransits";
import { useAuthStore } from "../../../../store/auth.store";
import type { AgentTransitListItem, AgentTransitQuery } from "../../types/agent-transit";
import AgentTransitLanguageSwitcher from "../../components/language/AgentTransitLanguageSwitcher";
import { AgentTransitI18nProvider } from "../../components/i18n/agentTransitI18n";

const PAGE_SIZE = 10;

function dateLabel(value: string, language: string) {
  const date = new Date(value);
  const locale = language.startsWith("fr") ? "fr-FR" : "en-GB";
  return Number.isNaN(date.getTime()) ? (language.startsWith("fr") ? "Date indisponible" : "Date unavailable") : new Intl.DateTimeFormat(locale, { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function paymentBadge(status: string) {
  const styles: Record<string, string> = {
    UNPAID: "border-rose-200 bg-rose-50 text-rose-700",
    ADVANCE: "border-amber-200 bg-amber-50 text-amber-800",
    PARTIALLY_PAID: "border-blue-200 bg-blue-50 text-blue-700",
    PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };
  return styles[status] ?? "border-slate-200 bg-slate-50 text-slate-600";
}

function TransitCard({ record, onOpen }: { record: AgentTransitListItem; onOpen: () => void }) {
  const { t, i18n } = useTranslation("agentTransit");
  const items = record._count?.items ?? record.items.length;
  const documents = record._count?.documents ?? 0;
  const goodsNames = [...new Set(record.items.map((item) => item.goodsName).filter(Boolean))];
  return (
    <article className="rounded-2xl border border-emerald-100/80 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-base font-extrabold text-emerald-900">{record.ownerName}</p>
          <p className="mt-1 text-xs text-slate-500">{dateLabel(record.transitDate, i18n.language)}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800"><PackageCheck size={13} />{items} {t(items === 1 ? "{{count}} item" : "{{count}} items", { count: items })}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
        <div className="min-w-0"><p className="text-xs text-slate-400">{t("Goods")}</p><p className="mt-1 break-words font-semibold text-slate-800">{goodsNames.join(", ") || "—"}</p></div>
        <div className="min-w-0"><p className="text-xs text-slate-400">{t("Agent")}</p><p className="mt-1 break-words font-medium text-slate-700">{record.agent?.name ?? "—"}</p></div>
        <div className="min-w-0"><p className="text-xs text-slate-400">{t("Documents")}</p><p className="mt-1 font-medium text-slate-700">{documents}</p></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {record.items.slice(0, 4).map((item) => <span key={item.id} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${paymentBadge(item.paymentStatus)}`}>{item.itemType === "TRUCK" ? <Truck size={11} /> : <Container size={11} />}{item.transitNumber}</span>)}
        {record.items.length > 4 && <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">{t("{{count}} more", { count: record.items.length - 4 })}</span>}
      </div>
      <Button type="button" variant="outline" onClick={onOpen} className="mt-4 min-h-11 w-full border-emerald-100 font-semibold text-emerald-800 hover:bg-emerald-50">{t("View transit details")} <ArrowRight className="ml-2 h-4 w-4" /></Button>
    </article>
  );
}

function AgentTransitsPageContent() {
  const { t, i18n } = useTranslation("agentTransit");
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState<AgentTransitQuery["sortBy"]>("createdAt");
  const [sortOrder, setSortOrder] = useState<AgentTransitQuery["sortOrder"]>("desc");
  const user = useAuthStore((state) => (state as any).user as { role?: string; permissions?: string[] } | undefined);
  const canCreate = user?.role === "AGENT" || user?.role === "ADMIN" || Boolean(user?.permissions?.includes("CREATE_AGENT_TRANSIT"));

  useEffect(() => {
    const timer = window.setTimeout(() => { setDebouncedSearch(search.trim()); setPage(1); }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const query = useMemo<AgentTransitQuery>(() => ({ page, limit: PAGE_SIZE, search: debouncedSearch || undefined, sortBy, sortOrder }), [page, debouncedSearch, sortBy, sortOrder]);
  const { data, isLoading, isFetching, isError, refetch } = useAgentTransits(query);
  const records = data?.data ?? [];
  const pagination = data?.pagination;
  const total = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const currentPageItemCount = records.reduce((sum, record) => sum + (record._count?.items ?? record.items.length), 0);
  const currentPageDocumentCount = records.reduce((sum, record) => sum + (record._count?.documents ?? 0), 0);

  return (
    <main className="agent-transit-page min-h-full w-full min-w-0 overflow-x-clip bg-[#F2F8F4] px-3 py-4 text-slate-900 sm:px-5 sm:py-6 lg:px-8">
      <style>{`@media print { .no-print { display: none !important; } .agent-transit-page { background: white !important; padding: 0 !important; } .agent-transit-page table { display: table !important; } }`}</style>
      <div className="mx-auto w-full max-w-[1500px] space-y-5 sm:space-y-6">
        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#052E24] via-[#065F46] to-[#047857] p-5 text-white shadow-[0_16px_42px_rgba(6,78,59,0.12)] sm:p-7 lg:p-8">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" /><div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0 max-w-3xl"><div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-100"><PackageCheck size={14} /> {t("Agent workspace")}</div><h1 className="mt-4 break-words text-3xl font-extrabold tracking-tight sm:text-4xl">{t("Agent Transit")}<span className="text-lime-300">.</span></h1><p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/85 sm:text-base">{t("Create and monitor transit records for trucks and containers, review item values, follow payment progress and keep supporting documents together.")}</p></div>
            <div className="no-print flex flex-wrap items-center gap-2"><AgentTransitLanguageSwitcher compact /><Button type="button" variant="outline" onClick={() => window.print()} className="min-h-11 border-white/20 bg-white/10 text-white hover:bg-white/20"><Printer className="mr-2 h-4 w-4" />{t("Print / Save PDF")}</Button>{canCreate && <Button type="button" onClick={() => navigate("/agent-transits/new")} className="min-h-11 bg-lime-300 font-extrabold text-emerald-950 hover:bg-lime-200"><Plus className="mr-2 h-4 w-4" />{t("New transit")}</Button>}</div>
          </div>
          <div className="relative mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-4"><p className="text-xs font-medium text-emerald-100/75">{t("Matching records")}</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{total.toLocaleString(i18n.language.startsWith("fr") ? "fr-FR" : "en-GB")}</p></div>
            <div className="rounded-2xl border border-white/15 bg-white/[0.08] p-4"><p className="text-xs font-medium text-emerald-100/75">{t("Items on this page")}</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{currentPageItemCount.toLocaleString(i18n.language.startsWith("fr") ? "fr-FR" : "en-GB")}</p></div>
            <div className="col-span-2 rounded-2xl border border-white/15 bg-white/[0.08] p-4 sm:col-span-1"><p className="text-xs font-medium text-emerald-100/75">{t("Record documents on this page")}</p><p className="mt-2 text-2xl font-extrabold tabular-nums">{currentPageDocumentCount.toLocaleString(i18n.language.startsWith("fr") ? "fr-FR" : "en-GB")}</p></div>
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-100/80 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search goods, owner, transit number, plate or container...")} className="h-11 rounded-xl border-slate-300 pl-9" /></div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as AgentTransitQuery["sortBy"]); setPage(1); }} className="h-11 min-w-0 rounded-xl border border-slate-300 bg-white px-3 text-sm"><option value="createdAt">{t("Date created")}</option><option value="transitDate">{t("Transit date")}</option></select>
              <select value={sortOrder} onChange={(event) => { setSortOrder(event.target.value as "asc" | "desc"); setPage(1); }} className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"><option value="desc">{t("Newest first")}</option><option value="asc">{t("Oldest first")}</option></select>
              <Button type="button" variant="outline" disabled={isFetching} onClick={() => void refetch()} className="col-span-2 h-11 border-emerald-100 text-emerald-800 hover:bg-emerald-50 sm:col-span-1"><RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />{t("Refresh")}</Button>
            </div>
          </div>
        </section>

        {isLoading ? <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white"><Loader2 className="h-5 w-5 animate-spin text-emerald-700" /><p className="text-sm text-slate-500">{t("Loading Agent Transit records...")}</p></div> : isError ? <section className="rounded-2xl border border-rose-200 bg-white p-8 text-center"><FileText className="mx-auto h-9 w-9 text-rose-500" /><h2 className="mt-3 font-bold text-slate-900">{t("Unable to load Agent Transit records")}</h2><p className="mt-1 text-sm text-slate-500">{t("Check your access and connection, then try again.")}</p><Button type="button" onClick={() => void refetch()} className="mt-4 bg-emerald-700 hover:bg-emerald-800">{t("Try again")}</Button></section> : records.length === 0 ? <section className="rounded-2xl border border-dashed border-emerald-200 bg-white px-5 py-16 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><PackageCheck size={27} /></span><h2 className="mt-4 text-lg font-bold text-slate-900">{t("No Agent Transit records found")}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{search ? t("Try a different search term.") : t("Your transit records will appear here after the first record is created.")}</p>{canCreate && <Button onClick={() => navigate("/agent-transits/new")} className="mt-5 bg-emerald-700 hover:bg-emerald-800"><Plus className="mr-2 h-4 w-4" />{t("Create first record")}</Button>}</section> : <>
          <section className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-slate-900">{t("Transit records")}</h2><p className="text-xs text-slate-500">{t("Showing {{from}}–{{to}} of {{total}}", { from: Math.min((page - 1) * PAGE_SIZE + 1, total).toLocaleString(i18n.language), to: Math.min(page * PAGE_SIZE, total).toLocaleString(i18n.language), total: total.toLocaleString(i18n.language) })}</p></div>
            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:block"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-4">S/N</th><th className="px-4 py-4">{t("Transit record")}</th><th className="px-4 py-4">{t("Goods")}</th><th className="px-4 py-4">{t("Owner")}</th><th className="px-4 py-4">{t("Agent")}</th><th className="px-4 py-4">{t("Transit date")}</th><th className="px-4 py-4">{t("Items")}</th><th className="px-4 py-4">{t("Documents")}</th><th className="px-4 py-4 text-right">{t("Action")}</th></tr></thead><tbody className="divide-y divide-slate-100">{records.map((record, index) => <tr key={record.id} className="transition hover:bg-emerald-50/40"><td className="px-4 py-4 text-xs text-slate-400">{(page - 1) * PAGE_SIZE + index + 1}</td><td className="px-4 py-4"><p className="font-bold text-emerald-800">{t("Transit record")}</p><p className="mt-1 text-xs text-slate-500">{record.id}</p></td><td className="px-4 py-4"><p className="font-semibold text-slate-800">{[...new Set(record.items.map((item) => item.goodsName).filter(Boolean))].join(", ") || "—"}</p></td><td className="px-4 py-4">{record.ownerName}</td><td className="px-4 py-4">{record.agent?.name || "—"}</td><td className="whitespace-nowrap px-4 py-4">{dateLabel(record.transitDate, i18n.language)}</td><td className="px-4 py-4 font-semibold">{record._count?.items ?? record.items.length}</td><td className="px-4 py-4">{record._count?.documents ?? 0}</td><td className="px-4 py-4 text-right"><Button variant="outline" size="sm" onClick={() => navigate(`/agent-transits/${record.id}`)} className="border-emerald-100 text-emerald-800 hover:bg-emerald-50">{t("View")} <ArrowRight className="ml-1 h-3.5 w-3.5" /></Button></td></tr>)}</tbody></table></div>
            <div className="grid gap-3 md:grid-cols-2 lg:hidden">{records.map((record) => <TransitCard key={record.id} record={record} onOpen={() => navigate(`/agent-transits/${record.id}`)} />)}</div>
          </section>
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-500">{t("Page {{page}} of {{pages}}", { page, pages: Math.max(totalPages, 1) })}</p><div className="flex gap-2"><Button type="button" variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((current) => Math.max(1, current - 1))}>{t("Previous")}</Button><Button type="button" variant="outline" size="sm" disabled={page >= totalPages || isFetching} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>{t("Next")}</Button></div></div>
        </>}
        <p className="flex items-center gap-2 text-xs leading-5 text-slate-400"><CalendarDays size={13} />{t("Record visibility and available actions are determined by your account permissions.")}</p>
      </div>
    </main>
  );
}


export default function AgentTransitsPage() {
  return (
    <AgentTransitI18nProvider>
      <AgentTransitsPageContent />
    </AgentTransitI18nProvider>
  );
}
