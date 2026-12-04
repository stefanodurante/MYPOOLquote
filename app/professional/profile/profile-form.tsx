import Link from "next/link";
import { updateProfessionalProfile } from "./actions";
import { t, type Locale } from "@/lib/i18n";

type OrganizationProfile = {
  name: string;
  legalName: string;
  taxId: string;
  address: string;
  postalCode: string;
  city: string;
  phone: string;
  email: string;
  logoUrl: string | null;
  quotePrefix: string;
  quoteFooter: string;
};

export function ProfileForm({
  organization,
  onboarding = false,
  locale,
}: {
  organization: OrganizationProfile;
  onboarding?: boolean;
  locale: Locale;
}) {
  return (
    <section className="builder-card">
      <h2>{onboarding ? t(locale, "companyProfileSetup") : t(locale, "professionalProfile")}</h2>
      <p className="muted">{t(locale, "profileDescription")}</p>
      <form action={updateProfessionalProfile} className="form-grid">
        <label htmlFor="organization-name">{t(locale, "commercialName")}<input id="organization-name" name="name" defaultValue={organization.name} required /></label>
        <label htmlFor="organization-legalName">{t(locale, "legalName")}<input id="organization-legalName" name="legalName" defaultValue={organization.legalName} required /></label>
        <label htmlFor="organization-taxId">{t(locale, "vatNumber")}<input id="organization-taxId" name="taxId" defaultValue={organization.taxId} required /></label>
        <label htmlFor="organization-email">{t(locale, "email")}<input id="organization-email" name="email" type="email" autoComplete="email" defaultValue={organization.email} required /></label>
        <label htmlFor="organization-phone">{t(locale, "phone")}<input id="organization-phone" name="phone" type="tel" inputMode="tel" defaultValue={organization.phone} /></label>
        <label htmlFor="organization-address">{t(locale, "address")}<input id="organization-address" name="address" autoComplete="street-address" defaultValue={organization.address} required /></label>
        <label htmlFor="organization-postalCode">{t(locale, "postalCode")}<input id="organization-postalCode" name="postalCode" inputMode="numeric" defaultValue={organization.postalCode} /></label>
        <label htmlFor="organization-city">{t(locale, "city")}<input id="organization-city" name="city" defaultValue={organization.city} required /></label>
        <label htmlFor="organization-logoUrl">{t(locale, "logoUrl")}<input id="organization-logoUrl" name="logoUrl" type="url" defaultValue={organization.logoUrl ?? ""} placeholder="https://..." /></label>
        <label htmlFor="organization-quotePrefix">{t(locale, "quotePrefix")}<input id="organization-quotePrefix" name="quotePrefix" maxLength={12} defaultValue={organization.quotePrefix} /></label>
        <label htmlFor="organization-quoteFooter">{t(locale, "quoteFooter")}<textarea id="organization-quoteFooter" name="quoteFooter" defaultValue={organization.quoteFooter} rows={3} /></label>
        <div className="builder-actions">
          <button className="primary-button">{t(locale, "saveProfile")}</button>
          {!onboarding && <Link href="/" className="secondary-button">← {t(locale, "dashboardLink")}</Link>}
        </div>
      </form>
    </section>
  );
}
