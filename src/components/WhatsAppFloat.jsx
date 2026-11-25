/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { WHATSAPP_URL } from "../utils/contact";
import { trackEvent } from "../utils/analytics";

const ROUTE_MESSAGE_KEY = {
  "/lumen-pos": "whatsappFloat.messages.pos",
  "/web": "whatsappFloat.messages.web",
  "/apps": "whatsappFloat.messages.apps",
  "/marketing": "whatsappFloat.messages.marketing",
  "/proyectos": "whatsappFloat.messages.projects",
};

/** @param {{ cookieBannerOpen?: boolean }} props */
export default function WhatsAppFloat({ cookieBannerOpen = false }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const messageKey = ROUTE_MESSAGE_KEY[pathname] || "whatsappFloat.messages.default";
  const href = `${WHATSAPP_URL}?text=${encodeURIComponent(t(messageKey))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("whatsappFloat.ariaLabel")}
      onClick={() => trackEvent("whatsapp_click", { location: "floating_button", page_path: pathname })}
      className={`group fixed right-4 z-40 inline-flex min-h-[52px] min-w-[52px] items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#141517] p-2 text-sm font-bold text-white shadow-xl shadow-black/25 transition-[bottom,transform,background-color] duration-200 hover:bg-lumen-dark motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark sm:bottom-5 sm:right-5 sm:pl-2 sm:pr-4 ${
        cookieBannerOpen ? "bottom-[10rem]" : "bottom-4"
      }`}
    >
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25D366] text-[#141517]">
        <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.82 14.08c-.25.69-1.44 1.32-1.99 1.4-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.13 1.01 2.09 1.33 2.39 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.56.35.07.12.07.72-.18 1.41Z" />
        </svg>
      </span>
      <span className="hidden sm:inline">{t("whatsappFloat.label")}</span>
    </a>
  );
}
