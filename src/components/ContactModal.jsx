/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogBackdrop, DialogDescription, DialogPanel, DialogTitle } from "@headlessui/react";
import { AlertCircle, ArrowUpRight, MessageCircle, ShieldCheck, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TURNSTILE_SITE_KEY } from "../config/site";
import { trackEvent } from "../utils/analytics";
import { WHATSAPP_URL } from "../utils/contact";
import { SERVICE_LINES } from "../utils/navigation";
import SocialButtons from "./SocialButtons";

const FIELD =
  "field-validate mt-1.5 min-h-12 w-full min-w-0 rounded-xl border border-[#738291] bg-white px-3 py-2.5 text-base text-lumen-dark placeholder:text-lumen-dark/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lumen-dark";
const MIN_HUMAN_FILL_MS = 1500;
const SUBMIT_COOLDOWN_MS = 8000;

/** @param {{onClose: () => void, service?: string, message?: string}} props */
export default function ContactModal({ onClose, service = "", message = "" }) {
  const { t } = useTranslation();
  const openedAtRef = useRef(Date.now());
  const lastSubmitRef = useRef(0);
  const turnstileRef = useRef(null);
  const turnstileWidgetIdRef = useRef(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  useEffect(() => {
    openedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || typeof window === "undefined") return undefined;

    let cancelled = false;
    function renderWidget() {
      if (cancelled || !turnstileRef.current || !window.turnstile || turnstileWidgetIdRef.current !== null) return;
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: "light",
        callback: (token) => {
          setTurnstileToken(token);
          setErrorMessage("");
        },
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    }

    if (window.turnstile) {
      renderWidget();
    } else {
      const existing = document.querySelector('script[data-turnstile="true"]');
      if (existing) {
        existing.addEventListener("load", renderWidget, { once: true });
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = "true";
        script.addEventListener("load", renderWidget, { once: true });
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current);
        turnstileWidgetIdRef.current = null;
      }
    };
  }, []);

  function sendToWhatsApp(event) {
    event.preventDefault();
    setErrorMessage("");

    const form = new FormData(event.currentTarget);

    // 1. Honeypot check: bots fill hidden trap fields; abort silently.
    const honeypot = String(form.get("company_website") || "").trim();
    if (honeypot) {
      onClose();
      return;
    }

    // 2. Minimum human fill-time check.
    const now = Date.now();
    if (now - openedAtRef.current < MIN_HUMAN_FILL_MS) {
      setErrorMessage(t("site.modal.spamBlocked"));
      return;
    }

    // 3. Rate-limit cooldown against rapid resubmissions.
    if (now - lastSubmitRef.current < SUBMIT_COOLDOWN_MS) {
      setErrorMessage(t("site.modal.cooldown"));
      return;
    }

    // 4. Privacy policy consent.
    if (!privacyAccepted) {
      setErrorMessage(t("site.modal.privacyError"));
      return;
    }

    // 5. Optional Cloudflare Turnstile verification when configured.
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setErrorMessage(t("site.modal.turnstilePending"));
      return;
    }

    const serviceValue = String(form.get("service") || "").trim();
    const note = ["service", "name", "phone", "message"]
      .map((key) => {
        const value = String(form.get(key) || "").trim();
        const text = key === "service" ? t(`site.modal.options.${value}`) : value;
        return `${t(`site.modal.${key}`)}: ${text}`;
      })
      .join("\n");

    lastSubmitRef.current = now;
    trackEvent("contact_submit", { service: serviceValue || "other", channel: "whatsapp" });
    window.open(`${WHATSAPP_URL}?text=${encodeURIComponent(note)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Dialog open onClose={onClose} className="relative z-[100] text-lumen-dark">
      <DialogBackdrop className="fixed inset-0 bg-[#141517]/65" />
      <div className="fixed inset-0 overflow-y-auto overscroll-contain">
        <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
          <DialogPanel className="relative w-full max-w-lg rounded-3xl bg-lumen-snow p-5 shadow-xl sm:p-8">
            <button
              type="button"
              onClick={onClose}
              aria-label={t("site.modal.close")}
              className="absolute right-4 top-4 grid size-11 place-items-center rounded-xl border border-[#738291] bg-white hover:bg-lumen-ice/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
            <DialogTitle className="pr-12 font-display text-3xl font-extrabold tracking-tight">{t("contact.title")}</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-lumen-dark/80">{t("site.modal.description")}</DialogDescription>

            <form onSubmit={sendToWhatsApp} className="mt-5 grid gap-4">
              {/* Accessible anti-spam honeypot hidden from humans and assistive tech */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-company-website">Website</label>
                <input
                  id="contact-company-website"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div>
                <label htmlFor="contact-service" className="block text-sm font-semibold">
                  {t("site.modal.service")} <span aria-hidden="true">*</span>
                </label>
                <select id="contact-service" name="service" defaultValue={service} required className={FIELD}>
                  <option value="" disabled>{t("site.modal.choose")}</option>
                  {[...SERVICE_LINES.map(({ key }) => key), "other"].map((key) => (
                    <option key={key} value={key}>{t(`site.modal.options.${key}`)}</option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="contact-name" className="block text-sm font-semibold">
                    {t("site.modal.name")} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    minLength={2}
                    maxLength={80}
                    className={FIELD}
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="contact-phone" className="block text-sm font-semibold">
                    {t("site.modal.phone")} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    required
                    minLength={7}
                    maxLength={30}
                    className={FIELD}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message-field" className="block text-sm font-semibold">
                  {t("site.modal.message")} <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message-field"
                  name="message"
                  defaultValue={message}
                  rows={3}
                  enterKeyHint="send"
                  required
                  minLength={5}
                  maxLength={1200}
                  className={`${FIELD} block resize-y`}
                />
              </div>

              <div className="flex items-start gap-2.5">
                <input
                  id="contact-privacy"
                  name="privacy"
                  type="checkbox"
                  checked={privacyAccepted}
                  onChange={(event) => {
                    setPrivacyAccepted(event.target.checked);
                    if (event.target.checked) setErrorMessage("");
                  }}
                  required
                  className="mt-1 size-5 shrink-0 cursor-pointer rounded border border-[#738291] accent-[#141517] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                />
                <label htmlFor="contact-privacy" className="text-xs leading-relaxed text-lumen-dark/85">
                  {t("site.modal.privacyPrefix")}{" "}
                  <Link
                    to="/privacidad"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-sm font-semibold text-lumen-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                  >
                    {t("footer.privacy")}
                  </Link>
                  .
                </label>
              </div>

              {TURNSTILE_SITE_KEY && <div ref={turnstileRef} className="min-h-[65px]" />}

              {errorMessage && (
                <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-700/30 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900">
                  <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{errorMessage}</span>
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-lumen-lime px-4 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
              >
                {t("site.modal.send")}<ArrowUpRight aria-hidden="true" className="size-4" />
              </button>

              <p className="flex items-center gap-1.5 text-[11px] text-lumen-dark/75">
                <ShieldCheck aria-hidden="true" className="size-3.5 shrink-0" />
                {t("site.modal.antiSpamNote")}
              </p>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-lumen-ice pt-4">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "contact_modal" })}
                className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
              >
                <MessageCircle aria-hidden="true" className="size-4" />{t("contact.whatsapp")}
              </a>
              <SocialButtons compact />
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
