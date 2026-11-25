import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LumenLogo from "./LumenLogo";
import SocialButtons from "./SocialButtons";
import { CONTACT_EMAIL, WHATSAPP_NUMBER, WHATSAPP_URL } from "../utils/contact";
import { openCookieBanner } from "../utils/consent";
import { PROJECTS_PATH, SERVICE_LINES } from "../utils/navigation";

const HEADING = "mb-4 font-display text-sm font-extrabold text-lumen-dark";
const LINK = "rounded-sm text-sm text-lumen-dark/80 underline-offset-4 hover:text-lumen-dark hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark";
const LEGAL_LINK = "rounded-sm text-xs font-medium text-lumen-dark/80 underline-offset-4 hover:text-lumen-dark hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-lumen-ice bg-white text-lumen-dark">
      <div className="mx-auto w-full max-w-[1440px] px-[5%] pb-8 pt-12 xl:px-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.8fr_0.85fr_1.15fr] lg:gap-7">
          <div>
            <Link to="/" className="inline-flex rounded-md pr-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark"><LumenLogo /></Link>
            <p className="mt-4 max-w-64 text-sm leading-relaxed text-lumen-dark/75">{t("home.headline")}</p>
          </div>
          <div>
            <h2 className={HEADING}>{t("nav.projects")}</h2>
            <ul className="space-y-2.5">
              {SERVICE_LINES.map(({ key, path }) => (
                <li key={key}><Link to={path} className={LINK}>{t(`site.lines.${key}.title`)}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={HEADING}>{t("site.footer.company")}</h2>
            <ul className="space-y-2.5">
              <li><Link to="/#About" className={LINK}>{t("about.title")}</Link></li>
              <li><Link to={PROJECTS_PATH} className={LINK}>{t("site.projects.title")}</Link></li>
              <li><Link to="/#Contact" className={LINK}>{t("nav.contact")}</Link></li>
            </ul>
          </div>
          <div className="min-w-0">
            <h2 className={HEADING}>{t("site.footer.direct")}</h2>
            <ul className="space-y-2.5">
              <li><a className={`inline-flex items-start gap-2 ${LINK}`} href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{WHATSAPP_NUMBER}</a></li>
              <li><a className={`inline-flex items-start gap-2 ${LINK}`} href={`mailto:${CONTACT_EMAIL}`}><Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><span className="[overflow-wrap:anywhere]">{CONTACT_EMAIL}</span></a></li>
              <li className="flex items-start gap-2 text-sm text-lumen-dark/80"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />{t("footer.location")}</li>
            </ul>
            <div className="mt-4"><SocialButtons compact /></div>
          </div>
        </div>

        <div className="mt-9 flex flex-col gap-4 border-t border-lumen-ice pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs leading-relaxed text-lumen-dark/75">© {new Date().getFullYear()} Lumen. {t("footer.rights")}</p>
            <nav aria-label={t("legal.relatedNav")} className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Link to="/aviso-legal" className={LEGAL_LINK}>{t("footer.legal")}</Link>
              <Link to="/privacidad" className={LEGAL_LINK}>{t("footer.privacy")}</Link>
              <Link to="/cookies" className={LEGAL_LINK}>{t("footer.cookies")}</Link>
              <button type="button" onClick={openCookieBanner} className={LEGAL_LINK}>
                {t("footer.cookieSettings")}
              </button>
            </nav>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
            aria-label={t("footer.backToTop")}
            className="grid size-10 shrink-0 place-items-center self-start rounded-lg border border-lumen-ice hover:border-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark sm:self-center"
          >
            <ArrowUp aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
