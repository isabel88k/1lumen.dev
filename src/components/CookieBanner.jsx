/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getConsent, saveConsent, subscribeOpenBanner } from "../utils/consent";

/** @param {{ onVisibilityChange?: (visible: boolean) => void }} props */
export default function CookieBanner({ onVisibilityChange }) {
  const { t } = useTranslation();
  const [hasStoredChoice, setHasStoredChoice] = useState(() => getConsent() !== null);
  const [visible, setVisible] = useState(() => getConsent() === null);

  useEffect(() => {
    onVisibilityChange?.(visible);
  }, [onVisibilityChange, visible]);

  useEffect(() => {
    return subscribeOpenBanner(() => {
      setHasStoredChoice(getConsent() !== null);
      setVisible(true);
    });
  }, []);

  if (!visible) return null;

  function choose(analytics) {
    saveConsent({ analytics });
    setHasStoredChoice(true);
    setVisible(false);
  }

  return (
    <aside
      aria-label={t("cookies.bannerLabel")}
      className="fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-lumen-snow/20 bg-[#141517] px-3.5 py-3 text-lumen-snow shadow-2xl shadow-black/30 sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-xl sm:px-4"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span aria-hidden="true" className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-lumen-lime/15 text-lumen-lime">
            <Cookie className="size-3.5" />
          </span>
          <p className="text-xs leading-snug text-lumen-snow/90">
            {t("cookies.bannerText")}{" "}
            <Link
              to="/cookies"
              className="rounded-sm font-semibold text-lumen-lime underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
            >
              {t("cookies.policyLink")}
            </Link>
            .
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose(true)}
            className="inline-flex min-h-9 items-center justify-center rounded-xl bg-lumen-lime px-3 py-1.5 text-xs font-bold text-lumen-dark transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
          >
            {t("cookies.acceptAll")}
          </button>
          <button
            type="button"
            onClick={() => choose(false)}
            className="inline-flex min-h-9 items-center justify-center rounded-xl border border-lumen-snow/40 px-3 py-1.5 text-xs font-semibold text-lumen-snow transition-colors hover:bg-lumen-snow/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
          >
            {t("cookies.necessaryOnly")}
          </button>
          {hasStoredChoice && (
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label={t("cookies.close")}
              className="grid size-8 shrink-0 place-items-center rounded-md text-lumen-snow/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
