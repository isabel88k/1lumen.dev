/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import ServiceHeaderIllustration from "./ServiceHeaderIllustration";

const DEFAULT_VARIANT = "compact";
const VARIANTS = ["card", "compact"];
const STORAGE_KEY = "lumen-service-header-variant";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

function readVariant() {
  if (import.meta.env.DEV) {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (VARIANTS.includes(saved)) return saved;
    } catch {
      // The in-memory switch still works with storage disabled.
    }
  }
  return DEFAULT_VARIANT;
}

/** @param {{ service: string, sections: string[], onQuote: () => void, cookieBannerOpen?: boolean }} props */
export default function ServicePageHeader({ service, sections, onQuote, cookieBannerOpen = false }) {
  const { t } = useTranslation();
  const [variant, setVariant] = useState(readVariant);
  const card = variant === "card";
  const copy = `site.servicePages.${service}`;
  const title = t(`${copy}.headline`);
  const accent = t(`${copy}.accent`);
  const accentIndex = title.indexOf(accent);

  function changeVariant(next) {
    setVariant(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The current selection is still available in memory.
    }
  }

  const intro = (
    <>
      <p className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] ${card ? "border-lumen-ice/25 text-lumen-ice" : "border-lumen-ice bg-white text-lumen-dark"}`}>
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-lumen-lime ring-1 ring-lumen-dark/25" />
        {t(`${copy}.badge`)}
      </p>
      <h1 className={`mt-4 text-balance font-display text-[2rem] font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem] ${card ? "text-lumen-snow" : "text-lumen-dark"}`}>
        {accentIndex < 0 ? title : (
          <>
            {title.slice(0, accentIndex)}
            <span className={card ? "text-lumen-lime" : "underline decoration-lumen-lime decoration-[0.12em] underline-offset-[0.12em]"}>{accent}</span>
            {title.slice(accentIndex + accent.length)}
          </>
        )}
      </h1>
      <p className={`mt-3 text-pretty text-sm leading-relaxed sm:text-base ${card ? "text-lumen-ice" : "text-[#4B5056]"}`}>{t(`${copy}.subtitle`)}</p>
    </>
  );

  const index = (
    <nav aria-label={t("site.serviceHeader.sections")} className={card ? "mt-4 text-center sm:mt-5" : "mt-6"}>
      <ul className={`inline-flex max-w-full flex-wrap items-center justify-center ${card ? "gap-2" : "gap-1.5 rounded-2xl bg-lumen-dark p-1.5 shadow-lg shadow-lumen-dark/20"}`}>
        {sections.map((id) => (
          <li key={id}>
            <Link
              to={`#${id}`}
              className={`inline-flex min-h-10 items-center rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${card ? `bg-lumen-snow text-lumen-dark hover:bg-lumen-dark hover:text-lumen-snow ${FOCUS} focus-visible:outline-lumen-dark` : `text-lumen-snow hover:bg-lumen-lime hover:text-lumen-dark ${FOCUS} focus-visible:outline-lumen-lime`}`}
            >
              {t(`site.anchors.${id}`)}
            </Link>
          </li>
        ))}
        {!card && (
          <li>
            <button type="button" onClick={onQuote} className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-lumen-lime px-3.5 py-2 text-xs font-bold text-lumen-dark transition-colors hover:bg-lumen-snow sm:text-sm ${FOCUS} focus-visible:outline-lumen-snow`}>
              {t("site.serviceHeader.quickQuote")}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
            </button>
          </li>
        )}
      </ul>
    </nav>
  );

  return (
    <>
      {card ? (
        <header data-service-header="card" className="px-[5%] pb-1 pt-6 sm:pt-8 lg:pt-10 xl:px-14">
          <div className="mx-auto max-w-6xl">
            <div className="relative isolate grid items-center gap-5 overflow-hidden rounded-3xl bg-lumen-dark p-7 shadow-xl shadow-lumen-dark/15 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#C9DAEA,transparent_54%)] opacity-[0.17]" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_right,#AFFF00,transparent_50%)] opacity-10" />
              <div className="min-w-0 lg:col-span-7">
                {intro}
                <button type="button" onClick={onQuote} className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumen-lime px-4 py-2.5 text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-snow ${FOCUS} focus-visible:outline-lumen-lime`}>
                  {t("site.serviceHeader.quote")}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                </button>
              </div>
              <div className="min-w-0 lg:col-span-5">
                <ServiceHeaderIllustration service={service} />
              </div>
            </div>
            {index}
          </div>
        </header>
      ) : (
        <header data-service-header="compact" className="relative isolate overflow-hidden border-b border-lumen-ice/60 bg-lumen-snow px-[5%] py-10 text-center md:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,#242423_0.8px,transparent_0.8px)] [background-size:18px_18px] opacity-10" />
          <div className="mx-auto max-w-6xl">
            {intro}
            {index}
          </div>
        </header>
      )}

      {import.meta.env.DEV && (
        <div role="group" aria-label={t("site.serviceHeader.variantLabel")} className={`fixed right-4 z-40 inline-flex gap-0.5 rounded-xl border border-lumen-ice bg-white p-1 text-xs font-semibold text-lumen-dark shadow-lg shadow-lumen-dark/15 sm:bottom-[5.25rem] sm:right-5 ${cookieBannerOpen ? "bottom-[13.75rem]" : "bottom-[4.75rem]"}`}>
          {VARIANTS.map((option) => (
            <button key={option} type="button" aria-pressed={variant === option} onClick={() => changeVariant(option)} className={`min-h-8 rounded-lg px-2.5 transition-colors hover:bg-lumen-snow aria-pressed:bg-lumen-dark aria-pressed:text-lumen-snow ${FOCUS} focus-visible:outline-lumen-dark`}>
              {t(`site.serviceHeader.${option}`)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
