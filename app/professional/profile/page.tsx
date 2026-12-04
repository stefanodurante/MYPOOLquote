import Link from "next/link";
import { getAuthContext } from "@/lib/session";
import { getOrganizationProfile } from "@/lib/organization";
import { ProfileForm } from "./profile-form";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function ProfessionalProfilePage() {
  const context = await getAuthContext();
  const locale = await getLocale();
  if (context.role !== "professional" || !context.organizationId) {
    throw new Error("Forbidden");
  }
  const organization = await getOrganizationProfile(context.organizationId);
  if (!organization) throw new Error("Organization not found");

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div><p className="eyebrow">{t(locale, "appName")} · PROFESSIONAL</p><h1>{t(locale, "companyProfile")}</h1></div>
        <Link href="/" className="muted">← {t(locale, "dashboardLink")}</Link>
      </header>
      <ProfileForm organization={organization} locale={locale} />
    </main>
  );
}
