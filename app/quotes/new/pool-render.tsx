"use client";

import { useEffect, useState } from "react";
import { poolRenderSignature, resolvePoolRender } from "@/lib/quote/calculate";
import type { CatalogModel, QuoteInputs } from "@/lib/quote/types";

type RenderPhase = "idle" | "loading" | "ready" | "error";

type PoolRenderView = {
  phase: RenderPhase;
  imageUrl: string;
  badgeText: string;
  signature: string;
  fallbackUrl: string;
};

const IDLE_RENDER: PoolRenderView = {
  phase: "idle",
  imageUrl: "",
  badgeText: "",
  signature: "",
  fallbackUrl: "",
};

export function usePoolRender(inputs: QuoteInputs, models: CatalogModel[]) {
  const [view, setView] = useState<PoolRenderView>(IDLE_RENDER);
  const signature = poolRenderSignature(inputs);
  const outdated = view.phase === "ready" && view.signature !== signature;
  const canGenerate = inputs.poolL > 0 && inputs.poolW > 0 && inputs.poolH > 0;

  useEffect(() => {
    if (view.phase !== "loading" || !view.imageUrl) return;
    let cancelled = false;
    const requested = view.imageUrl;
    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      setView((current) =>
        current.phase === "loading" && current.imageUrl === requested
          ? { ...current, phase: "ready" }
          : current,
      );
    };
    image.onerror = () => {
      if (cancelled) return;
      setView((current) => {
        if (current.phase !== "loading" || current.imageUrl !== requested) return current;
        if (current.fallbackUrl && current.imageUrl !== current.fallbackUrl) {
          return { ...current, imageUrl: current.fallbackUrl };
        }
        return { ...current, phase: "error" };
      });
    };
    image.src = requested;
    return () => {
      cancelled = true;
    };
  }, [view.phase, view.imageUrl, view.fallbackUrl]);

  function generate() {
    if (!canGenerate) return;
    const resolved = resolvePoolRender(inputs, models);
    setView({
      phase: "loading",
      imageUrl: resolved.imageUrl,
      badgeText: resolved.badgeText,
      signature,
      fallbackUrl: resolved.fallbackUrl,
    });
  }

  return { view, outdated, canGenerate, generate };
}

type PanelProps = {
  view: PoolRenderView;
  outdated: boolean;
  canGenerate: boolean;
  onGenerate: () => void;
};

export function PoolRenderPanel({ view, outdated, canGenerate, onGenerate }: PanelProps) {
  const showImage = view.phase === "ready" && view.imageUrl;
  const buttonLabel = view.phase === "idle" ? "Genera render" : "Rigenera render";

  return (
    <section className="builder-card pool-render" aria-labelledby="pool-render-title">
      <h2 id="pool-render-title">Render del catalogo</h2>
      <div className="pool-render-frame">
        {view.phase === "idle" && (
          <div className="pool-render-placeholder">
            <p>Genera un&apos;immagine del catalogo in base a tipologia, misure e membrana.</p>
            <button type="button" className="primary-button" onClick={onGenerate} disabled={!canGenerate}>
              Genera render
            </button>
          </div>
        )}
        {view.phase === "loading" && (
          <div className="pool-render-status" role="status" aria-live="polite">
            <span className="pool-render-spinner" aria-hidden="true" />
            <p>Caricamento immagine del catalogo...</p>
          </div>
        )}
        {view.phase === "error" && (
          <div className="pool-render-status" role="alert">
            <p>Impossibile caricare l&apos;immagine del catalogo.</p>
          </div>
        )}
        {showImage && (
          <>
            <img src={view.imageUrl} alt={view.badgeText || "Render della piscina"} />
            {view.badgeText && <p className="pool-render-badge">{view.badgeText}</p>}
          </>
        )}
      </div>
      {outdated && (
        <p className="pool-render-warning" role="status">
          Modifiche rilevate. Rigenera per aggiornare l&apos;immagine.
        </p>
      )}
      {view.phase !== "idle" && (
        <button type="button" className="primary-button" onClick={onGenerate} disabled={!canGenerate || view.phase === "loading"}>
          {view.phase === "loading" ? "Caricamento..." : buttonLabel}
        </button>
      )}
    </section>
  );
}
