import { db } from "@/lib/db";
import { clients, organizations, user } from "@/lib/db/schema";
import { requireStaff } from "@/lib/session";
import { DEMO_VERSION_LABEL } from "@/lib/app-version";
import { createManagedUser, linkCustomerToClient } from "./actions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireStaff();
  const locale = await getLocale();
  const [organizationRows, users, clientRows] = await Promise.all([
    db.select({ id: organizations.id, name: organizations.name }).from(organizations),
    db.select({ id: user.id, name: user.name, email: user.email, role: user.role, plan: user.plan, organizationId: user.organizationId }).from(user),
    db.select({ id: clients.id, name: clients.name, customerUserId: clients.customerUserId }).from(clients),
  ]);
  const customers = users.filter((item) => item.role === "customer");

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div><p className="eyebrow">{t(locale, "appName")} · {DEMO_VERSION_LABEL}</p><h1>{t(locale, "usersLinks")}</h1></div>
        <a href="/admin" className="muted">← {t(locale, "administration")}</a>
      </header>
      <section className="builder-card">
        <h2>{locale === "en" ? "Create professional or customer" : locale === "es" ? "Crear profesional o cliente" : "Creare professional o customer"}</h2>
        <form action={createManagedUser} className="form-grid">
          <label htmlFor="managed-name">{locale === "en" ? "Name" : locale === "es" ? "Nombre" : "Nome"}<input id="managed-name" name="name" autoComplete="name" required /></label>
          <label htmlFor="managed-email">Email<input id="managed-email" name="email" type="email" autoComplete="email" required /></label>
          <label htmlFor="managed-password">{t(locale, "password")}<input id="managed-password" name="password" type="password" minLength={12} autoComplete="new-password" required /></label>
          <label htmlFor="managed-role">Rol<select id="managed-role" name="role" defaultValue="professional"><option value="professional">Professional</option><option value="customer">Customer</option></select></label>
          <label htmlFor="managed-plan">Plan<select id="managed-plan" name="plan" defaultValue="pro"><option value="pro">PRO</option><option value="lite">LITE</option></select></label>
          <label htmlFor="managed-organization">Organización<select id="managed-organization" name="organizationId" required><option value="">Organización</option>{organizationRows.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}</select></label>
          <button className="primary-button">{locale === "en" ? "Create user" : locale === "es" ? "Crear usuario" : "Crea utente"}</button>
        </form>
      </section>
      <section className="builder-card">
        <h2>{locale === "en" ? "Link customer to final customer" : locale === "es" ? "Vincular customer con cliente final" : "Collegare customer al cliente finale"}</h2>
        <form action={linkCustomerToClient} className="form-grid">
          <label htmlFor="link-customer">Customer<select id="link-customer" name="customerUserId" required><option value="">Customer</option>{customers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.email}</option>)}</select></label>
          <label htmlFor="link-client">Cliente final<select id="link-client" name="clientId" required><option value="">Cliente final</option>{clientRows.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
          <button className="secondary-button">{locale === "en" ? "Link" : locale === "es" ? "Vincular" : "Collega"}</button>
        </form>
      </section>
      <section className="builder-card">
        <h2>{locale === "en" ? "Existing users" : locale === "es" ? "Usuarios existentes" : "Utenti esistenti"}</h2>
        <ul className="audit-list">{users.map((item) => <li key={item.id}><strong>{item.name}</strong><span>{item.role} · {item.plan === "lite" ? "LITE" : "PRO"} · {item.email} · {item.organizationId ?? "global"}</span></li>)}</ul>
      </section>
    </main>
  );
}
