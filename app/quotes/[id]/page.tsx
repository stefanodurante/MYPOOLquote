import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuote, getQuoteEvents } from "@/app/actions/quotes";
import { getSession } from "@/lib/session";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [quote, events, session, locale] = await Promise.all([getQuote(id), getQuoteEvents(id), getSession(), getLocale()]);
  if (!quote) notFound();

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">MYPOOL QUOTATION</p>
          <h1>{t(locale, "details")}</h1>
        </div>
        <Link href="/" className="muted">← {t(locale, "backToQuotes")}</Link>
      </header>
      <section className="builder-card">
        <div className="section-heading">
          <div>
            <h2>{quote.clientName}</h2>
            <p className="muted">{quote.status} · {quote.appVersion.toUpperCase()} · {quote.quoteMode}</p>
          </div>
          {session?.user.role !== "customer" && <Link href={`/quotes/new?edit=${quote.id}`} className="primary-button">{t(locale, "edit")}</Link>}
        </div>
        <div className="form-grid">
          <p><strong>{t(locale, "address")}</strong><br />{quote.clientAddress}</p>
          <p><strong>{t(locale, "phone")}</strong><br />{quote.clientPhone || "—"}</p>
          <p><strong>{t(locale, "email")}</strong><br />{quote.clientEmail || "—"}</p>
          <p><strong>{t(locale, "dimensions")}</strong><br />{quote.inputs.poolL} × {quote.inputs.poolW} × {quote.inputs.poolH} m</p>
          <p><strong>{t(locale, "total")}</strong><br />€ {quote.totals.total.toLocaleString(locale === "en" ? "en-US" : locale === "es" ? "es-ES" : "it-IT", { minimumFractionDigits: 2 })}</p>
        </div>
      </section>
      <section className="builder-card">
        <h2>{t(locale, "history")}</h2>
        <ul className="audit-list">
          {events.map((event) => (
            <li key={event.id}>
              <strong>{event.eventType}</strong>
              <span className="muted">{event.createdAt.toLocaleString("es-ES")}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
