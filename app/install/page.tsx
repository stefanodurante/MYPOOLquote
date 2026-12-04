import Link from "next/link";
import { DEMO_VERSION_LABEL } from "@/lib/app-version";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const metadata = {
  title: `Installa MYPOOL · ${DEMO_VERSION_LABEL}`,
  description: "Guida italiana per installare MYPOOL come app sul telefono.",
};

export default async function InstallPage() {
  const locale = await getLocale();
  return (
    <main className="auth-shell">
      <section className="auth-card install-card">
        <img src="/icon-192.png" alt="MYPOOL" className="auth-logo" />
        <p className="eyebrow">{t(locale, "appName")} · {DEMO_VERSION_LABEL}</p>
        <h1>{t(locale, "installTitle")}</h1>
        <p className="muted">{t(locale, "installDescription")}</p>

        <div className="install-section">
          <h2>{t(locale, "android")}</h2>
          <ol>
            <li>{t(locale, "androidOpen")}</li>
            <li>{t(locale, "androidMenu")}</li>
            <li>{t(locale, "androidInstall")}</li>
            <li>{t(locale, "confirm")}</li>
          </ol>
        </div>

        <div className="install-section">
          <h2>{t(locale, "iphone")}</h2>
          <ol>
            <li>{t(locale, "iphoneOpen")}</li>
            <li>{t(locale, "iphoneShare")}</li>
            <li>{t(locale, "iphoneAdd")}</li>
            <li>{t(locale, "iphoneConfirm")}</li>
          </ol>
        </div>

        <p className="form-hint">
          {t(locale, "httpsHint")}
        </p>
        <div className="builder-actions">
          <Link href="/" className="primary-button">{t(locale, "openApp")}</Link>
          <Link href="/login" className="secondary-button">{t(locale, "goToLogin")}</Link>
        </div>
      </section>
    </main>
  );
}
