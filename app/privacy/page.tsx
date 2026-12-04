import type { Metadata } from "next";
import Link from "next/link";
import { DEMO_VERSION_LABEL } from "@/lib/app-version";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: `${t(locale, "privacyTitle")} · ${DEMO_VERSION_LABEL}`,
    description: t(locale, "privacyIntro"),
  };
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  return (
    <main className="auth-shell">
      <article className="auth-card install-card">
        <p className="eyebrow">{t(locale, "appName")} · {DEMO_VERSION_LABEL}</p>
        <h1>{t(locale, "privacyTitle")}</h1>
        <p className="muted">{t(locale, "privacyIntro")}</p>

        <section className="install-section">
          <h2>{t(locale, "privacyStoredTitle")}</h2>
          <ul>
            <li>{t(locale, "privacyStoredAccount")}</li>
            <li>{t(locale, "privacyStoredClients")}</li>
            <li>{t(locale, "privacyStoredQuotes")}</li>
            <li>{t(locale, "privacyStoredSession")}</li>
          </ul>
        </section>

        <section className="install-section">
          <h2>{t(locale, "privacyWhyTitle")}</h2>
          <p>{t(locale, "privacyWhy")}</p>
        </section>

        <section className="install-section">
          <h2>{t(locale, "privacyAccessTitle")}</h2>
          <p>{t(locale, "privacyAccess")}</p>
        </section>

        <section className="install-section">
          <h2>{t(locale, "privacyCookiesTitle")}</h2>
          <p>{t(locale, "privacyCookies")}</p>
        </section>

        <section className="install-section">
          <h2>{t(locale, "privacyRetentionTitle")}</h2>
          <p>{t(locale, "privacyRetention")}</p>
        </section>

        <p className="auth-links">
          <Link href="/login">{t(locale, "goToLogin")}</Link>
        </p>
      </article>
    </main>
  );
}
