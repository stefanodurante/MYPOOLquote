import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function Loading() {
  const locale = await getLocale();
  return (
    <main className="loading-shell" aria-live="polite" aria-busy="true">
      <div className="loading-card">
        <span className="loading-spinner" aria-hidden="true" />
        <p className="eyebrow">{t(locale, "appName")} · DEMO V1</p>
        <p className="loading-text">{t(locale, "loading")}</p>
      </div>
    </main>
  );
}
