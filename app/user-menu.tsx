"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOutUser } from "./user-actions";
import { LanguageSwitcher } from "./language-switcher";
import { t, type Locale } from "@/lib/i18n";

type UserMenuProps = {
  locale: Locale;
  name: string;
  email: string;
  role: string;
  plan: string;
};

export function UserMenu({ locale, name, email, role, plan }: UserMenuProps) {
  const isPro = role === "staff" || plan === "pro";
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [brandColor, setBrandColor] = useState("#38bdf8");

  useEffect(() => {
    const storedTheme = localStorage.getItem("mypoolquote-theme");
    const storedBrand = localStorage.getItem("mypoolquote-brand-color");
    if (storedTheme === "light" || storedTheme === "dark") {
      document.documentElement.dataset.theme = storedTheme;
      window.requestAnimationFrame(() => setTheme(storedTheme));
    }
    if (storedBrand) {
      document.documentElement.style.setProperty("--accent", storedBrand);
      window.requestAnimationFrame(() => setBrandColor(storedBrand));
    }
  }, []);

  function applyTheme(nextTheme: "dark" | "light") {
    setTheme(nextTheme);
    localStorage.setItem("mypoolquote-theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }

  function applyBrandColor(nextColor: string) {
    setBrandColor(nextColor);
    localStorage.setItem("mypoolquote-brand-color", nextColor);
    document.documentElement.style.setProperty("--accent", nextColor);
  }

  return (
    <details className="user-menu">
      <summary aria-label={t(locale, "userMenu")}>
        <span className="user-menu-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
        <span className="user-menu-name">{name}</span>
        <span aria-hidden="true">⌄</span>
      </summary>
      <div className="user-menu-panel">
        <div className="user-menu-account">
          <strong>{name}</strong>
          <span>{email}</span>
          <small>{t(locale, "role")}: {role}{isPro ? ` · ${plan.toUpperCase()}` : ""}</small>
        </div>
        <LanguageSwitcher locale={locale} label={t(locale, "language")} />
        {role === "professional" && <Link href="/professional/profile" className="user-menu-link">{t(locale, "companyProfile")}</Link>}
        {role === "staff" && <Link href="/admin" className="user-menu-link">{t(locale, "administration")}</Link>}
        <fieldset className="theme-settings">
          <legend>{t(locale, "themeSettings")}</legend>
          {isPro ? (
            <>
              <div className="theme-choice">
                <button type="button" className={theme === "dark" ? "active" : ""} onClick={() => applyTheme("dark")}>{t(locale, "dark")}</button>
                <button type="button" className={theme === "light" ? "active" : ""} onClick={() => applyTheme("light")}>{t(locale, "light")}</button>
              </div>
              <label className="brand-color">
                {t(locale, "brandColor")}
                <input type="color" value={brandColor} onChange={(event) => applyBrandColor(event.target.value)} />
              </label>
            </>
          ) : <small className="muted">{t(locale, "proOnly")}</small>}
        </fieldset>
        <form action={signOutUser}>
          <button type="submit" className="user-menu-signout">{t(locale, "signOut")}</button>
        </form>
      </div>
    </details>
  );
}
