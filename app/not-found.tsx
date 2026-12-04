import Link from "next/link";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function NotFound() {
  const locale = await getLocale();
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">{t(locale, "appName")}</p>
        <h1>{t(locale, "notFound")}</h1>
        <p className="muted">{t(locale, "notFoundDescription")}</p>
        <Link href="/" className="primary-button">
          {t(locale, "backDashboard")}
        </Link>
      </section>
    </main>
  );
}
