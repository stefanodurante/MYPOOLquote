import Link from "next/link";
import { redirect } from "next/navigation";
import { listQuotes, loadCatalog } from "@/app/actions/quotes";
import { getSession } from "@/lib/session";
import { getOrganizationProfile, isOrganizationProfileComplete } from "@/lib/organization";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const locale = await getLocale();
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const session = await getSession();
  if (!session?.user || !["staff", "professional", "customer"].includes(session.user.role)) {
    redirect("/login");
  }
  if (session.user.role === "professional") {
    const organization = session.user.organizationId
      ? await getOrganizationProfile(session.user.organizationId)
      : null;
    if (!organization || !isOrganizationProfileComplete(organization)) {
      redirect("/professional/onboarding");
    }
  }
  const [quotePage, catalog] = await Promise.all([
    listQuotes({ search: params.q, status: params.status, page }),
    session.user.role === "customer" ? Promise.resolve({ models: [], prices: {} }) : loadCatalog(),
  ]);
  const quotes = quotePage.quotes;
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.status) query.set("status", params.status);
  const queryString = query.toString();
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div className="brand"><img src="/logo-piscina.png" alt="MYPOOL" /><div><p className="eyebrow">{t(locale, "appName")}</p><h1>{t(locale, "dashboard")}</h1></div></div>
        <span className="user-pill">{session.user.name}{session.user.role === "professional" ? ` · ${session.user.plan === "lite" ? "LITE" : "PRO"}` : ""}</span>
      </header>
      <section className="dashboard-hero"><div><p className="muted">{t(locale, "privateArea")} {session.user.role}{session.user.role === "professional" ? ` · ${session.user.plan === "lite" ? "LITE" : "PRO"}` : ""}</p><h2>{session.user.role === "customer" ? t(locale, "myQuotes") : t(locale, "manageQuotes")}</h2><p className="muted">{session.user.role === "customer" ? t(locale, "readOnlyQuotes") : `${t(locale, "activeModels")}: ${catalog.models.length} · ${t(locale, "priceItems")}: ${Object.keys(catalog.prices).length}`}</p></div><div className="builder-actions">{session.user.role === "staff" && <Link href="/admin" className="secondary-button">{t(locale, "administration")}</Link>}{session.user.role === "professional" && <Link href="/professional/profile" className="secondary-button">{t(locale, "companyProfile")}</Link>}{session.user.role !== "customer" && <Link href="/quotes/new" className="primary-button">{t(locale, "newQuote")}</Link>}</div></section>
      <section className="quote-list">
        <div className="section-heading"><h2>{t(locale, "recentQuotes")}</h2><span className="muted">{t(locale, "page")} {page}</span></div>
        <form className="quote-filters">
          <input name="q" defaultValue={params.q} placeholder={t(locale, "searchPlaceholder")} />
          <select name="status" defaultValue={params.status}><option value="">{t(locale, "allStatuses")}</option><option value="saved">{t(locale, "saved")}</option><option value="draft">{t(locale, "drafts")}</option></select>
          <button className="secondary-button">{t(locale, "filter")}</button>
        </form>
        {quotes.length === 0 ? <div className="empty-state"><p>{t(locale, "noQuotes")}</p><Link href="/quotes/new">{t(locale, "createOne")}</Link></div> : <div className="quote-grid">{quotes.map((quote) => <Link href={`/quotes/${quote.id}`} className="quote-card" key={quote.id}><div><strong>{quote.clientName}</strong><p className="muted">{quote.status} · {quote.quoteMode} · {quote.appVersion.toUpperCase()}</p></div><strong>€ {quote.total.toLocaleString(locale === "en" ? "en-US" : locale === "es" ? "es-ES" : "it-IT", { minimumFractionDigits: 2 })}</strong></Link>)}</div>}
        <div className="pagination">{page > 1 && <Link href={`/?${queryString}${queryString ? "&" : ""}page=${page - 1}`}>← {t(locale, "previous")}</Link>}{quotePage.hasMore && <Link href={`/?${queryString}${queryString ? "&" : ""}page=${page + 1}`}>{t(locale, "next")} →</Link>}</div>
      </section>
    </main>
  );
}
