import { signInStaff } from "./actions";
import { PasswordInput } from "./password-input";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const locale = await getLocale();

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <img src="/logo-piscina.png" alt="MYPOOL" className="auth-logo" />
        <p className="eyebrow">{t(locale, "appName")}</p>
        <h1>{t(locale, "loginTitle")}</h1>
        <p className="muted">{t(locale, "loginDescription")}</p>

        <form action={signInStaff} className="auth-form">
          <label>
            {t(locale, "email")}
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
            />
          </label>
          <label>
            {t(locale, "password")}
            <PasswordInput />
          </label>
          {params.error && <p className="form-error">{t(locale, "invalidCredentials")}</p>}
          <button className="primary-button">{t(locale, "signIn")}</button>
        </form>
        <p className="auth-links">
          <Link href="/install">{t(locale, "installLink")}</Link>
          <Link href="/privacy">{t(locale, "privacyLink")}</Link>
        </p>
      </section>
    </main>
  );
}
