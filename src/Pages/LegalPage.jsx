/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Cookie, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SeoHead from "../components/SeoHead";
import { buildBreadcrumbSchema, LEGAL_ENTITY, SITE_URL } from "../config/site";
import { getConsent, saveConsent, subscribeConsent } from "../utils/consent";
import { WHATSAPP_URL } from "../utils/contact";

const LEGAL_PATHS = {
  legal: "/aviso-legal",
  privacy: "/privacidad",
  cookies: "/cookies",
};

const UPDATED_DATE = "25 de noviembre de 2026";
const UPDATED_DATE_EN = "November 25, 2026";

/** @param {{ type: "legal" | "privacy" | "cookies" }} props */
export default function LegalPage({ type }) {
  const { t, i18n } = useTranslation();
  const isEnglish = (i18n.resolvedLanguage || i18n.language || "es").startsWith("en");
  const [consent, setConsent] = useState(() => getConsent());
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => subscribeConsent(setConsent), []);

  const routePath = LEGAL_PATHS[type];
  const title = t(`legal.${type}.title`);
  const description = t(`legal.${type}.metaDescription`);
  const sections = t(`legal.${type}.sections`, {
    returnObjects: true,
    brand: LEGAL_ENTITY.brand,
    representatives: LEGAL_ENTITY.representatives,
    location: `${LEGAL_ENTITY.city}, ${LEGAL_ENTITY.country}`,
    email: LEGAL_ENTITY.email,
    phone: LEGAL_ENTITY.phone,
    siteUrl: SITE_URL,
  });

  const cookieRows = type === "cookies" ? t("legal.cookies.table.rows", { returnObjects: true }) : [];

  function updateAnalyticsPreference(allow) {
    saveConsent({ analytics: allow });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  }

  return (
    <article className="bg-white px-[5%] pb-20 pt-28 text-lumen-dark sm:pb-28 sm:pt-36 xl:px-14">
      <SeoHead
        title={`${title} | Lumen`}
        description={description}
        path={routePath}
        jsonLd={buildBreadcrumbSchema([
          { name: t("nav.home"), path: "/" },
          { name: title, path: routePath },
        ])}
      />

      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-lumen-dark/80 underline-offset-4 hover:text-lumen-dark hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("nav.home")}
        </Link>

        <header className="mt-5 border-b border-lumen-ice pb-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-lumen-snow px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-lumen-dark ring-1 ring-lumen-ice">
            {type === "cookies" ? (
              <Cookie aria-hidden="true" className="size-3.5" />
            ) : (
              <ShieldCheck aria-hidden="true" className="size-3.5" />
            )}
            {t("legal.badge")}
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-lumen-dark/80">{t(`legal.${type}.intro`)}</p>
          <p className="mt-4 text-xs font-medium text-lumen-dark/70">
            {t("legal.lastUpdated")}: {isEnglish ? UPDATED_DATE_EN : UPDATED_DATE}
          </p>
        </header>

        <div className="mt-8 space-y-8">
          {Array.isArray(sections) &&
            sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{section.heading}</h2>
                {Array.isArray(section.paragraphs) &&
                  section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-sm leading-relaxed text-lumen-dark/85 sm:text-base">
                      {paragraph}
                    </p>
                  ))}
                {Array.isArray(section.items) && (
                  <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-lumen-dark/85 sm:text-base">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

          {type === "cookies" && Array.isArray(cookieRows) && (
            <>
              <section aria-labelledby="cookies-table-title" className="space-y-3">
                <h2 id="cookies-table-title" className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                  {t("legal.cookies.table.heading")}
                </h2>
                <div className="overflow-x-auto rounded-2xl border border-lumen-ice">
                  <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                    <caption className="sr-only">{t("legal.cookies.table.caption")}</caption>
                    <thead className="bg-lumen-snow text-xs font-bold uppercase tracking-wide text-lumen-dark">
                      <tr>
                        <th scope="col" className="border-b border-lumen-ice px-4 py-3">{t("legal.cookies.table.name")}</th>
                        <th scope="col" className="border-b border-lumen-ice px-4 py-3">{t("legal.cookies.table.category")}</th>
                        <th scope="col" className="border-b border-lumen-ice px-4 py-3">{t("legal.cookies.table.purpose")}</th>
                        <th scope="col" className="border-b border-lumen-ice px-4 py-3">{t("legal.cookies.table.duration")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-lumen-ice bg-white text-lumen-dark/85">
                      {cookieRows.map((row) => (
                        <tr key={row.name}>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-lumen-dark">{row.name}</td>
                          <td className="px-4 py-3 font-medium">{row.category}</td>
                          <td className="px-4 py-3 leading-relaxed">{row.purpose}</td>
                          <td className="px-4 py-3 whitespace-nowrap">{row.duration}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section aria-labelledby="cookies-preferences-title" className="rounded-2xl border border-lumen-ice bg-lumen-snow p-5 sm:p-6">
                <h2 id="cookies-preferences-title" className="font-display text-lg font-extrabold">
                  {t("legal.cookies.preferences.title")}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-lumen-dark/80">
                  {t("legal.cookies.preferences.statusLabel")}{" "}
                  <strong className="font-bold text-lumen-dark">
                    {consent === null
                      ? t("legal.cookies.preferences.undecided")
                      : consent.analytics
                        ? t("legal.cookies.preferences.accepted")
                        : t("legal.cookies.preferences.necessaryOnly")}
                  </strong>
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateAnalyticsPreference(true)}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-lumen-dark px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#141517] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                  >
                    {t("cookies.acceptAll")}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAnalyticsPreference(false)}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#738291] bg-white px-4 py-2 text-sm font-semibold text-lumen-dark transition-colors hover:bg-lumen-ice/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                  >
                    {t("cookies.necessaryOnly")}
                  </button>
                </div>
                {savedNotice && (
                  <p role="status" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-lumen-dark">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                    {t("legal.cookies.preferences.saved")}
                  </p>
                )}
              </section>
            </>
          )}
        </div>

        <aside className="mt-10 rounded-2xl border border-lumen-ice bg-lumen-snow p-5 sm:p-6">
          <h2 className="font-display text-base font-extrabold">{t("legal.contactBoxTitle")}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-lumen-dark/80">
            {t("legal.contactBoxText")}{" "}
            <a
              href={`mailto:${LEGAL_ENTITY.email}`}
              className="rounded-sm font-semibold text-lumen-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
            >
              {LEGAL_ENTITY.email}
            </a>{" "}
            ·{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-semibold text-lumen-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
            >
              {LEGAL_ENTITY.phone}
            </a>
          </p>
        </aside>

        <nav aria-label={t("legal.relatedNav")} className="mt-8 flex flex-wrap gap-3 border-t border-lumen-ice pt-6 text-sm">
          {Object.entries(LEGAL_PATHS).map(([key, path]) => (
            <Link
              key={key}
              to={path}
              aria-current={key === type ? "page" : undefined}
              className={`rounded-lg px-3 py-2 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark ${
                key === type
                  ? "bg-lumen-dark text-white"
                  : "border border-lumen-ice bg-lumen-snow text-lumen-dark hover:border-lumen-dark"
              }`}
            >
              {t(`legal.${key}.title`)}
            </Link>
          ))}
        </nav>
      </div>
    </article>
  );
}
