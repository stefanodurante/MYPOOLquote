"use client";

import { useEffect } from "react";
import { DEFAULT_LOCALE, t } from "@/lib/i18n";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("MYPOOLquote application error", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">{t(DEFAULT_LOCALE, "appName")}</p>
        <h1>{t(DEFAULT_LOCALE, "errorTitle")}</h1>
        <p className="muted">{t(DEFAULT_LOCALE, "errorDescription")}</p>
        <button className="primary-button" onClick={() => reset()}>
          {t(DEFAULT_LOCALE, "retry")}
        </button>
      </section>
    </main>
  );
}
