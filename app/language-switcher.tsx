"use client";

import { useRef, useTransition } from "react";
import { setLocale } from "./language-actions";
import type { Locale } from "@/lib/i18n";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      action={(formData) => {
        startTransition(async () => {
          await setLocale(formData);
          window.location.reload();
        });
      }}
      className="language-switcher"
    >
      <label htmlFor="language-select">{label}</label>
      <select id="language-select" name="locale" defaultValue={locale} disabled={pending} onChange={() => formRef.current?.requestSubmit()}>
        <option value="it">IT</option>
        <option value="es">ES</option>
        <option value="en">EN</option>
      </select>
    </form>
  );
}
