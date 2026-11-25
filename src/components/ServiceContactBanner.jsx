/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";

/** @param {{ service: string }} props */
export default function ServiceContactBanner({ service }) {
  const { t } = useTranslation();
  const { openContact } = useOutletContext();

  return (
    <section aria-labelledby="service-contact-title" className="mx-auto mt-12 flex max-w-7xl flex-col gap-5 rounded-2xl bg-[#141517] p-5 text-lumen-snow sm:mt-16 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 id="service-contact-title" className="text-balance font-display text-xl font-extrabold sm:text-2xl">{t("site.serviceContact.title")}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-lumen-snow/85">{t("site.serviceContact.description")}</p>
      </div>
      <button
        type="button"
        onClick={() => openContact({ service })}
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-lumen-lime px-5 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime lg:self-center"
      >
        {t("site.home.contactCta")}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
      </button>
    </section>
  );
}
