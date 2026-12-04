import Link from "next/link";
import { db } from "@/lib/db";
import { catalogModels } from "@/lib/db/schema";
import { requireStaff } from "@/lib/session";
import { createCatalogModel, updateCatalogModel } from "../actions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

const poolTypes = [
  ["skimmer", "Skimmer"],
  ["sfioratore", "Bordo sfioratore"],
  ["vetroresina", "Vetroresina"],
  ["fuoriterra", "Fuori terra"],
] as const;

export default async function CatalogModelsPage() {
  await requireStaff();
  const locale = await getLocale();
  const models = await db.select().from(catalogModels).orderBy(catalogModels.label);

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">{t(locale, "appName")}</p>
          <h1>{t(locale, "poolModels")}</h1>
        </div>
        <Link href="/admin" className="muted">← {t(locale, "administration")}</Link>
      </header>
      <section className="builder-card">
        <h2>{locale === "en" ? "Add model" : locale === "es" ? "Añadir modelo" : "Aggiungi modello"}</h2>
        <form action={createCatalogModel} className="form-grid catalog-model-form">
          <label>{locale === "en" ? "Internal ID" : "ID interno"}<input name="id" placeholder="modello-8x4" required /></label>
          <label>{locale === "en" ? "Name" : locale === "es" ? "Nombre" : "Nome"}<input name="label" placeholder="Modello 8 x 4 m" required /></label>
          <label>{t(locale, "length")}<input name="lengthM" type="number" min="0.1" step="0.1" required /></label>
          <label>{t(locale, "width")}<input name="widthM" type="number" min="0.1" step="0.1" required /></label>
          <label>{t(locale, "depth")}<input name="depthM" type="number" min="0.1" step="0.1" required /></label>
          <label>{t(locale, "poolType")}<select name="poolType" defaultValue="skimmer">{poolTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          <button className="primary-button">{locale === "en" ? "Add model" : locale === "es" ? "Añadir modelo" : "Aggiungi modello"}</button>
        </form>
      </section>
      <section className="builder-card">
        <h2>{locale === "en" ? "Existing models" : locale === "es" ? "Modelos existentes" : "Modelli esistenti"}</h2>
        <div className="catalog-admin-list">
          {models.map((model) => (
            <form action={updateCatalogModel} className="catalog-admin-row" key={model.id}>
              <input type="hidden" name="id" value={model.id} />
              <div><strong>{model.label}</strong><small>{model.id} · {model.poolType}</small></div>
              <input name="label" value={model.label} readOnly aria-label={`Nombre ${model.label}`} />
              <input name="lengthM" type="hidden" value={model.lengthM} readOnly />
              <input name="widthM" type="hidden" value={model.widthM} readOnly />
              <input name="depthM" type="hidden" value={model.depthM} readOnly />
              <input name="poolType" type="hidden" value={model.poolType} readOnly />
              <label className="catalog-active"><input name="active" type="checkbox" defaultChecked={model.active} /> {locale === "en" ? "Active" : locale === "es" ? "Activo" : "Attivo"}</label>
              <button className="secondary-button">{locale === "en" ? "Save" : locale === "es" ? "Guardar" : "Salva"}</button>
            </form>
          ))}
        </div>
      </section>
    </main>
  );
}
