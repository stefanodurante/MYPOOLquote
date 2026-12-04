import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/session";
import { getOrganizationProfile } from "@/lib/organization";
import { ProfileForm } from "../profile/profile-form";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function ProfessionalOnboardingPage() {
  const context = await getAuthContext();
  const locale = await getLocale();
  if (context.role !== "professional" || !context.organizationId) redirect("/login");
  const organization = await getOrganizationProfile(context.organizationId);
  if (!organization) redirect("/login");

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div><p className="eyebrow">{t(locale, "appName")} · PROFESSIONAL</p><h1>{t(locale, "welcome")}</h1></div>
      </header>
      <ProfileForm organization={organization} onboarding locale={locale} />
    </main>
  );
}
