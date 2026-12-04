"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { saveQuote } from "@/app/actions/quotes";
import { calculateQuote, euro, applyCatalogModel } from "@/lib/quote/calculate";
import { PoolRenderPanel, usePoolRender } from "@/app/quotes/new/pool-render";
import { generateQuotePdf } from "@/lib/quote/pdf";
import { numericDraft, parseNumericDraft } from "@/lib/quote/numeric-input";
import {
  DEFAULT_INPUTS,
  DEFAULT_PARTY,
  LINING_OPTIONS,
  type AppVersion,
  type CatalogModel,
  type QuoteInputs,
  type QuoteMode,
  type QuoteParty,
  type SavedQuote,
} from "@/lib/quote/types";
import { t, type Locale } from "@/lib/i18n";

type Props = {
  models: CatalogModel[];
  prices: Record<string, number>;
  initialQuote?: SavedQuote | null;
  edition: AppVersion;
  editionLocked: boolean;
  locale: Locale;
  organization?: {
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
  } | null;
};

type NumericInputKey =
  | "poolL"
  | "poolW"
  | "poolH"
  | "solariumArea"
  | "materialMarkup"
  | "laborMarkup"
  | "companyMargin";

const NUMERIC_INPUTS: ReadonlyArray<{
  key: NumericInputKey;
  label: string;
  min: number;
  step: string;
  required?: boolean;
}> = [
  { key: "poolL", label: "length", min: 0.1, step: "0.1", required: true },
  { key: "poolW", label: "width", min: 0.1, step: "0.1", required: true },
  { key: "poolH", label: "depth", min: 0.1, step: "0.1", required: true },
  { key: "solariumArea", label: "solarium", min: 0, step: "0.1" },
  { key: "materialMarkup", label: "materialMarkup", min: 0, step: "0.1", required: true },
  { key: "laborMarkup", label: "laborMarkup", min: 0, step: "0.1", required: true },
  { key: "companyMargin", label: "companyMargin", min: 0, step: "0.1", required: true },
];

export default function QuoteBuilder({ models, prices, initialQuote, organization, edition, editionLocked, locale }: Props) {
  const [step, setStep] = useState(1);
  const [party, setParty] = useState<QuoteParty>(initialQuote ?? DEFAULT_PARTY);
  const [inputs, setInputs] = useState<QuoteInputs>(initialQuote?.inputs ?? DEFAULT_INPUTS);
  const [appVersion, setAppVersion] = useState<AppVersion>(
    editionLocked ? edition : (initialQuote?.appVersion ?? edition),
  );
  const [quoteMode, setQuoteMode] = useState<QuoteMode>(initialQuote?.quoteMode ?? "completo");
  const [bom, setBom] = useState<ReturnType<typeof calculateQuote>["bom"]>(
    initialQuote?.bomState ?? {},
  );
  const [message, setMessage] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedQuoteId, setSavedQuoteId] = useState(initialQuote?.id ?? "");
  const [hasChanges, setHasChanges] = useState(false);
  const [numericDrafts, setNumericDrafts] = useState<Record<NumericInputKey, string>>(() =>
    Object.fromEntries(
      NUMERIC_INPUTS.map(({ key }) => [key, numericDraft(initialQuote?.inputs[key] ?? DEFAULT_INPUTS[key])]),
    ) as Record<NumericInputKey, string>,
  );
  const [invalidNumericKeys, setInvalidNumericKeys] = useState<NumericInputKey[]>([]);

  useEffect(() => {
    if (!hasChanges) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [hasChanges]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("mypoolquote:unsaved-changes", {
        detail: { hasChanges },
      }),
    );
  }, [hasChanges]);

  useEffect(() => () => {
    window.dispatchEvent(
      new CustomEvent("mypoolquote:unsaved-changes", {
        detail: { hasChanges: false },
      }),
    );
  }, []);

  const result = useMemo(
    () => calculateQuote(inputs, prices, appVersion, quoteMode, bom),
    [inputs, prices, appVersion, quoteMode, bom],
  );
  const poolRender = usePoolRender(inputs, models);

  function updateInput<K extends keyof QuoteInputs>(key: K, value: QuoteInputs[K]) {
    setHasChanges(true);
    setInputs((current) => ({ ...current, [key]: value }));
    setBom({});
  }

  function updateNumericInput(key: NumericInputKey, value: string) {
    setHasChanges(true);
    setNumericDrafts((current) => ({ ...current, [key]: value }));
    setInvalidNumericKeys((current) => current.filter((invalidKey) => invalidKey !== key));
    const parsed = parseNumericDraft(value);
    if (parsed !== null) {
      setInputs((current) => ({ ...current, [key]: parsed }));
      setBom({});
    }
  }

  function updateParty<K extends keyof QuoteParty>(key: K, value: string) {
    setHasChanges(true);
    setParty((current) => ({ ...current, [key]: value }));
  }

  function selectModel(id: string) {
    setHasChanges(true);
    const modelValues = applyCatalogModel(models, id);
    if (modelValues) {
      setInputs((current) => ({ ...current, catalogModel: id, ...modelValues }));
      setNumericDrafts((current) => ({
        ...current,
        poolL: numericDraft(modelValues.poolL),
        poolW: numericDraft(modelValues.poolW),
        poolH: numericDraft(modelValues.poolH),
      }));
    }
    else updateInput("catalogModel", id);
    setBom({});
  }

  function toggleItem(key: string) {
    setHasChanges(true);
    setBom((current) => ({
      ...current,
      [key]: { ...(result.bom[key] ?? { price: 0 }), checked: !result.bom[key]?.checked },
    }));
  }

  function nextStep() {
    if (step === 1 && !party.clientName.trim()) {
      setSaveState("error");
      setMessage(t(locale, "invalidCustomer"));
      return;
    }
    if (step === 2) {
      const measurementKeys: NumericInputKey[] = ["poolL", "poolW", "poolH"];
      const invalidKeys = measurementKeys.filter((key) => {
        const value = parseNumericDraft(numericDrafts[key]);
        return value === null || value <= 0;
      });
      if (invalidKeys.length > 0) {
        setSaveState("error");
        setInvalidNumericKeys(invalidKeys);
        setMessage(t(locale, "invalidMeasurements"));
        return;
      }
    }
    if (step === 2 && (inputs.poolL <= 0 || inputs.poolW <= 0 || inputs.poolH <= 0)) {
      setSaveState("error");
      setMessage(t(locale, "invalidMeasurements"));
      return;
    }
    if (step === 3) {
      const markupKeys: NumericInputKey[] = ["materialMarkup", "laborMarkup", "companyMargin"];
      const invalidKeys = markupKeys.filter((key) => {
        const value = parseNumericDraft(numericDrafts[key]);
        return value === null || value < 0;
      });
      if (invalidKeys.length > 0) {
        setSaveState("error");
        setInvalidNumericKeys(invalidKeys);
        setMessage(t(locale, "invalidMarkups"));
        return;
      }
    }
    setSaveState("idle");
    setMessage("");
    setStep((current) => Math.min(4, current + 1));
  }

  async function save() {
    if (!party.clientName.trim()) {
      setMessage(t(locale, "invalidCustomer"));
      setSaveState("error");
      return;
    }
    setSaveState("saving");
    setMessage(t(locale, "saving"));
    try {
      const saved = await saveQuote({
        id: initialQuote?.id,
        party,
        appVersion,
        quoteMode,
        inputs,
        lineItems: result.items,
        bomState: result.bom,
        totals: result.totals,
      });
      setSavedQuoteId(saved.id);
      setHasChanges(false);
      setSaveState("saved");
      setMessage(`${t(locale, "savedMessage")}: ${saved.id.slice(0, 8)}`);
    } catch (error) {
      setSaveState("error");
      const reason = error instanceof Error ? error.message : "";
      setMessage(
        reason === "Unauthorized"
          ? t(locale, "sessionExpired")
          : reason.startsWith("Invalid")
            ? t(locale, "invalidData")
            : t(locale, "connectionError"),
      );
    }
  }

  return (
    <div className="builder">
      <div className="wizard-progress" aria-label={t(locale, "reviewSave")}>
        {[[ "1", "customerData" ], [ "2", "poolCatalog" ], [ "3", "priceList" ], [ "4", "reviewSave" ]].map(([number, label]) => (
          <button
            type="button"
            key={number}
            className={step === Number(number) ? "wizard-step active" : "wizard-step"}
            onClick={() => Number(number) < step && setStep(Number(number))}
            disabled={Number(number) > step}
          >
            <strong>{number}</strong>
            <span>{t(locale, label)}</span>
          </button>
        ))}
      </div>

      {step === 1 && <section className="builder-card">
        <h2>1. {t(locale, "customerData")}</h2>
        <div className="form-grid">
          {([
            ["clientName", "customerName"],
            ["clientAddress", "siteAddress"],
            ["clientPhone", "phone"],
            ["clientEmail", "email"],
            ["builderName", "company"],
            ["builderRef", "contact"],
            ["builderPiva", "vatNumber"],
          ] as const).map(([key, label]) => (
            <label key={key} htmlFor={`quote-${key}`}>{label}<input id={`quote-${key}`} name={key} type={key === "clientEmail" ? "email" : "text"} value={party[key]} onChange={(e) => updateParty(key, e.target.value)} required={key === "clientName"} autoComplete={key === "clientEmail" ? "email" : key === "clientName" ? "name" : "street-address"} /></label>
          ))}
        </div>
      </section>}

      {step === 2 && <section className="builder-card">
        <div className="section-heading"><h2>2. {t(locale, "poolCatalog")}</h2><span className="muted">{t(locale, "liveCalculation")}</span></div>
        <div className="form-grid">
          <label htmlFor="quote-catalogModel">{t(locale, "poolModel")}<select id="quote-catalogModel" value={inputs.catalogModel} onChange={(e) => selectModel(e.target.value)} disabled={models.length === 0}>{models.map((model) => <option value={model.id} key={model.id}>{model.label}</option>)}</select>{models.length === 0 && <small className="form-hint">{t(locale, "noCatalog")}</small>}</label>
          <label htmlFor="quote-poolType">{t(locale, "poolType")}<select id="quote-poolType" value={inputs.poolType} onChange={(e) => updateInput("poolType", e.target.value as QuoteInputs["poolType"])}><option value="skimmer">Skimmer</option><option value="sfioratore">Bordo sfioratore</option><option value="vetroresina">Vetroresina</option><option value="fuoriterra">Fuori terra</option></select></label>
          {NUMERIC_INPUTS.slice(0, 4).map(({ key, label, min, step, required }) => <label key={key} htmlFor={`quote-${key}`}>{t(locale, label)}<input id={`quote-${key}`} name={key} type="text" inputMode="decimal" value={numericDrafts[key]} onChange={(e) => updateNumericInput(key, e.target.value)} min={min} step={step} required={required} aria-invalid={invalidNumericKeys.includes(key)} aria-describedby={invalidNumericKeys.includes(key) ? "quote-numeric-error" : undefined} /></label>)}
          <label htmlFor="quote-liningModel">{t(locale, "lining")}<select id="quote-liningModel" value={inputs.liningModel} onChange={(e) => updateInput("liningModel", e.target.value)}>{LINING_OPTIONS.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>
          <label htmlFor="quote-turnoverTime">{t(locale, "turnover")}<select id="quote-turnoverTime" value={inputs.turnoverTime} onChange={(e) => updateInput("turnoverTime", Number(e.target.value))}><option value={4}>4 {locale === "en" ? "hours" : locale === "es" ? "horas" : "ore"}</option><option value={6}>6 {locale === "en" ? "hours" : locale === "es" ? "horas" : "ore"}</option><option value={8}>8 {locale === "en" ? "hours" : locale === "es" ? "horas" : "ore"}</option></select></label>
        </div>
      </section>}
      {step === 2 && appVersion === "pro" && (
        <PoolRenderPanel
          view={poolRender.view}
          outdated={poolRender.outdated}
          canGenerate={poolRender.canGenerate}
          onGenerate={poolRender.generate}
          locale={locale}
        />
      )}

      {step === 3 && <section className="builder-card">
        <div className="section-heading"><h2>3. {t(locale, "priceList")}</h2>{editionLocked ? <p className="muted">{edition.toUpperCase()}</p> : <div className="builder-tabs"><button type="button" className={appVersion === "pro" ? "active" : ""} onClick={() => { setHasChanges(true); setAppVersion("pro"); }}>PRO</button><button type="button" className={appVersion === "lite" ? "active" : ""} onClick={() => { setHasChanges(true); setAppVersion("lite"); }}>LITE</button></div>}</div>
        <div className="form-grid">
          {appVersion === "pro" && <label htmlFor="quote-mode">Vista PRO<select id="quote-mode" value={quoteMode} onChange={(e) => { setHasChanges(true); setQuoteMode(e.target.value as QuoteMode); }}><option value="completo">Globale</option><option value="edile">Opere edili</option><option value="impianto">Impianto</option></select></label>}
          {NUMERIC_INPUTS.slice(4).map(({ key, label, min, step, required }) => <label key={key} htmlFor={`quote-${key}`}>{label}<input id={`quote-${key}`} name={key} type="text" inputMode="decimal" value={numericDrafts[key]} onChange={(e) => updateNumericInput(key, e.target.value)} min={min} step={step} required={required} aria-invalid={invalidNumericKeys.includes(key)} aria-describedby={invalidNumericKeys.includes(key) ? "quote-numeric-error" : undefined} /></label>)}
        </div>
        {appVersion === "pro" && <ul className="bom-editor">{result.items.map((item) => <li key={item.key}><label><input type="checkbox" checked={result.bom[item.key]?.checked ?? true} onChange={() => toggleItem(item.key)} />{item.name}</label><strong>€ {euro(result.bom[item.key]?.price ?? item.price)}</strong></li>)}</ul>}
        <div className="total-box"><p>Imponibile: € {euro(result.totals.imponibile)}</p><p>IVA: € {euro(result.totals.vat)}</p><strong>Totale: € {euro(result.totals.total)}</strong></div>
      </section>}

      {step === 4 && <section className="builder-card">
        <h2>4. {t(locale, "reviewSave")}</h2>
        <div className="review-grid">
          <div><span className="muted">{t(locale, "customerName")}</span><strong>{party.clientName || "—"}</strong><span>{party.clientAddress || t(locale, "address")}</span></div>
          <div><span className="muted">{t(locale, "poolCatalog")}</span><strong>{inputs.poolL} × {inputs.poolW} × {inputs.poolH} m</strong><span>{appVersion.toUpperCase()} · {quoteMode}</span></div>
          <div><span className="muted">{t(locale, "total")}</span><strong>€ {euro(result.totals.total)}</strong><span>{locale === "en" ? "VAT included" : locale === "es" ? "IVA incluido" : "IVA inclusa"}</span></div>
        </div>
      </section>}
      {step === 4 && appVersion === "pro" && (
        <PoolRenderPanel
          view={poolRender.view}
          outdated={poolRender.outdated}
          canGenerate={poolRender.canGenerate}
          onGenerate={poolRender.generate}
          locale={locale}
        />
      )}
      {step === 4 && <div className="builder-actions">
        <button type="button" className="primary-button" onClick={save} disabled={saveState === "saving"}>
          {saveState === "saving" ? t(locale, "saving") : t(locale, "saveQuote")}
        </button>
        <button type="button" className="secondary-button" onClick={async () => generateQuotePdf({ party, inputs, appVersion, quoteMode, items: result.items, bom: result.bom, totals: result.totals, organization: organization ?? undefined, locale })}>{t(locale, "generatePdf")}</button>
        {savedQuoteId && <Link href={`/quotes/${savedQuoteId}`} className="secondary-button">{t(locale, "openSaved")}</Link>}
      </div>}

      {message && <p id="quote-numeric-error" className={saveState === "error" ? "form-error" : "save-message"} role={saveState === "error" ? "alert" : "status"} aria-live="polite">{message}</p>}

      <div className="wizard-navigation">
        <button type="button" className="secondary-button" onClick={() => setStep((current) => Math.max(1, current - 1))} disabled={step === 1}>← {t(locale, "back")}</button>
        {step < 4 && <button type="button" className="primary-button" onClick={nextStep}>{t(locale, "continue")} →</button>}
      </div>
    </div>
  );
}
