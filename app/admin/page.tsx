import Link from "next/link";
import { requireStaff } from "@/lib/session";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function AdminPage() {
  await requireStaff();
  const locale = await getLocale();

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">{t(locale, "appName")}</p>
          <h1>{t(locale, "administration")}</h1>
        </div>
        <Link href="/" className="muted">← {t(locale, "backToQuotes")}</Link>
      </header>
      <section className="admin-grid">
        <Link href="/" className="admin-card">
          <strong>{t(locale, "dashboard")}</strong>
          <span>{t(locale, "manageQuotes")}</span>
        </Link>
        <Link href="/admin/catalog" className="admin-card">
          <strong>{t(locale, "priceList")}</strong>
          <span>{t(locale, "priceItems")}</span>
        </Link>
        <Link href="/admin/catalog/models" className="admin-card">
          <strong>{t(locale, "poolModels")}</strong>
          <span>{t(locale, "poolCatalog")}</span>
        </Link>
        <Link href="/admin/users" className="admin-card">
          <strong>{t(locale, "usersLinks")}</strong>
          <span>{t(locale, "companyProfile")}</span>
        </Link>
      </section>
    </main>
  );
}
