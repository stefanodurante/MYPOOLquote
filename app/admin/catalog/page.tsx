import Link from "next/link";
import { db } from "@/lib/db";
import { catalogPrices } from "@/lib/db/schema";
import { requireStaff } from "@/lib/session";
import { updateCatalogPrice } from "./actions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function CatalogAdminPage() {
  await requireStaff();
  const locale = await getLocale();
  const prices = await db.select().from(catalogPrices).orderBy(catalogPrices.category);

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div><p className="eyebrow">{t(locale, "appName")}</p><h1>{t(locale, "adminCatalog")}</h1></div>
        <div className="builder-actions"><Link href="/admin/catalog/models" className="secondary-button">{t(locale, "poolModels")}</Link><Link href="/admin" className="muted">← {t(locale, "administration")}</Link></div>
      </header>
      <section className="builder-card">
        <p className="muted">{t(locale, "priceItems")}</p>
        <div className="catalog-admin-list">
          {prices.map((price) => (
            <form action={updateCatalogPrice} className="catalog-admin-row" key={price.key}>
              <input type="hidden" name="key" value={price.key} />
              <div><strong>{price.label}</strong><small>{price.category} · {price.key}</small></div>
              <input name="value" type="number" min="0" step="0.01" defaultValue={price.value} required />
              <button className="secondary-button">{t(locale, "saveProfile")}</button>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
