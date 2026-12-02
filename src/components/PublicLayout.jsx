import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppFloat from "./WhatsAppFloat";
import CookieBanner from "./CookieBanner";
import { trackEvent } from "../utils/analytics";

const ContactModal = lazy(() => import("./ContactModal"));

function RouteScroll() {
  const { hash, key } = useLocation();

  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const id = hash.slice(1);
    let frame;
    function scrollWhenReady() {
      const target = document.getElementById(id);
      if (!target) return false;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      frame = window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
      });
      return true;
    }

    const observer = new MutationObserver(() => {
      if (scrollWhenReady()) observer.disconnect();
    });
    if (!scrollWhenReady()) observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [hash, key]);

  return null;
}

export default function PublicLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [cookieBannerOpen, setCookieBannerOpen] = useState(false);

  useEffect(() => {
    setContact(null);
  }, [location.key]);

  function openContact(options = {}) {
    trackEvent("contact_open", { service: options.service || "general", page_path: location.pathname });
    setContact(options);
  }

  return (
    <>
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-xl focus:bg-[#141517] focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-lumen-lime focus:shadow-lg focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-lumen-lime"
      >
        {t("nav.skipToContent")}
      </a>
      <Navbar onContact={() => openContact()} />
      <main id="contenido-principal" tabIndex={-1}>
        <Suspense fallback={<div aria-hidden="true" className="min-h-[65svh]" />}>
          <Outlet context={{ openContact, cookieBannerOpen }} />
          <RouteScroll />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat cookieBannerOpen={cookieBannerOpen} />
      <CookieBanner onVisibilityChange={setCookieBannerOpen} />
      {contact && (
        <Suspense fallback={null}>
          <ContactModal service={contact.service} message={contact.message} onClose={() => setContact(null)} />
        </Suspense>
      )}
    </>
  );
}
