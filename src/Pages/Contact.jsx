import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import SocialLinks from "../components/SocialLinks";
import { CONTACT_EMAIL, WHATSAPP_NUMBER, WHATSAPP_URL } from "../utils/contact";
import { MagneticButton, RevealText, SpotlightCard } from "../components/MotionPrimitives";

export default function ContactPage() {
  const { t } = useTranslation();
  const [message, setMessage] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialMessage = params.get("msg");
    if (initialMessage) {
      setMessage(initialMessage);
      setShowMessage(true);
      const url = new URL(window.location.href);
      url.searchParams.delete("msg");
      window.history.replaceState(window.history.state, "", url);
      document.getElementById("Contact")?.scrollIntoView();
    }

    const handlePrefill = (event) => {
      const prefilled = event.detail?.message;
      if (typeof prefilled === "string" && prefilled.trim()) {
        setMessage(prefilled);
        setShowMessage(true);
      }
    };

    window.addEventListener("prefill-contact", handlePrefill);
    return () => window.removeEventListener("prefill-contact", handlePrefill);
  }, []);

  useEffect(() => {
    if (!copyStatus) return;
    const timer = window.setTimeout(() => setCopyStatus(""), 2500);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("copyError");
    }
  };

  const encodedMessage = encodeURIComponent(message.trim());
  const whatsappHref = encodedMessage ? `${WHATSAPP_URL}?text=${encodedMessage}` : WHATSAPP_URL;
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_EMAIL}${encodedMessage ? `&body=${encodedMessage}` : ""}`;

  return (
    <section id="Contact" aria-labelledby="contact-title" className="scroll-mt-[70px] border-t border-lumen-ice px-[5%] py-16 text-lumen-dark sm:py-24">
      <header className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
        <RevealText id="contact-title" tabIndex={-1} className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {t("contact.title")}
        </RevealText>
        <p className="mt-4 leading-relaxed text-lumen-dark/80 sm:text-lg">{t("contact.subtitle")}</p>
      </header>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 lg:grid-cols-2">
        <SocialLinks />

        <SpotlightCard as="section" className="flex min-w-0 flex-col justify-between gap-6 rounded-3xl border border-lumen-dark bg-lumen-dark p-6 text-lumen-snow shadow-xl shadow-lumen-dark/20 sm:p-8">
          <div>
            <h3 className="font-display text-2xl font-extrabold tracking-tight">{t("contact.cardTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-lumen-snow/80">{t("contact.cardSubtitle")}</p>
          </div>

          {showMessage && (
            <div className="rounded-2xl border border-lumen-ice/25 bg-lumen-snow/5 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="contact-message" className="text-xs font-semibold text-lumen-lime">
                  {t("contact.messageLabel")}
                </label>
                <button
                  type="button"
                  aria-label={t("contact.clearMessage")}
                  className="grid size-7 place-items-center rounded-md hover:bg-lumen-snow/10 focus-visible:outline focus-visible:outline-lumen-lime"
                  onClick={() => {
                    setMessage("");
                    setShowMessage(false);
                  }}
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>
              <textarea
                id="contact-message"
                rows={3}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="block w-full resize-y rounded-lg border border-lumen-ice/30 bg-lumen-dark px-3 py-2 text-sm text-lumen-snow focus-visible:outline focus-visible:outline-lumen-lime"
              />
            </div>
          )}

          <div className="mt-auto space-y-3">
            <MagneticButton>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group/whatsapp flex items-center gap-3 rounded-2xl bg-lumen-lime px-4 py-3.5 text-lumen-dark transition-[filter] hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-lime"
              >
                <span aria-hidden="true" className="relative grid size-8 shrink-0 place-items-center rounded-full bg-lumen-dark text-lumen-lime">
                  <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-lumen-lime/40 motion-safe:animate-[ping_2.8s_ease-out_infinite]" />
                  <MessageCircle className="relative size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{t("contact.whatsapp")}</span>
                  <span className="block text-sm">{WHATSAPP_NUMBER}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="ml-auto size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover/whatsapp:-translate-y-0.5 motion-safe:group-hover/whatsapp:translate-x-0.5" />
              </a>
            </MagneticButton>

            <div className="rounded-2xl border border-lumen-snow/15 bg-lumen-snow/5 p-4">
              <p className="flex items-center gap-2 break-all text-sm font-semibold">
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                {CONTACT_EMAIL}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={gmailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-lumen-ice/25 px-2.5 py-2 text-xs font-semibold transition-colors hover:bg-lumen-snow/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
                >
                  {t("contact.openGmail")}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-lumen-ice/25 px-2.5 py-2 text-xs font-semibold transition-colors hover:bg-lumen-snow/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
                >
                  {copyStatus === "copied" ? <Check aria-hidden="true" className="size-3.5 text-lumen-lime" /> : <Copy aria-hidden="true" className="size-3.5" />}
                  <span className={copyStatus === "copied" ? "text-lumen-lime" : undefined}>
                    {t(copyStatus === "copied" ? "contact.copied" : "contact.copyEmail")}
                  </span>
                </button>
              </div>
              <p role="status" className={copyStatus === "copyError" ? "mt-2 text-xs text-lumen-lime" : "sr-only"}>
                {copyStatus && t(`contact.${copyStatus}`)}
              </p>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
