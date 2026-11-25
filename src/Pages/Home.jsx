import { lazy, Suspense } from "react";
import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, CodeXml, Globe, Megaphone, Package, QrCode, ShoppingBag, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router-dom";
import Hero from "../components/Hero";
import SeoHead from "../components/SeoHead";
import SocialButtons from "../components/SocialButtons";
import { buildOrganizationGraph } from "../config/site";
import { PROJECTS_PATH, SERVICE_LINES } from "../utils/navigation";

const About = lazy(() => import("./About"));
const ProjectGallery = lazy(() => import("../components/ProjectGallery"));

const LINE_ICONS = { pos: Wallet, web: Globe, apps: CodeXml, marketing: Megaphone };
const POS_PILLARS = [
  { anchor: "caja", icon: Wallet, copy: "sales" },
  { anchor: "inventario", icon: Package, copy: "inventory" },
  { anchor: "reportes", icon: ChartNoAxesCombined, copy: "reports" },
];
const INTEGRATIONS = [{ key: "catalog", icon: ShoppingBag }, { key: "menu", icon: QrCode }];
const WRAP = "mx-auto w-full max-w-[1440px] px-[5%] xl:px-14";
const HEADING = "text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl";
const LIME_BUTTON = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-lumen-lime px-5 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-lime";

export default function Home() {
  const { t, i18n } = useTranslation();
  const { openContact } = useOutletContext();
  const lang = i18n.resolvedLanguage || i18n.language || "es";

  return (
    <>
      <SeoHead
        title={t("seo.homeTitle")}
        description={t("seo.homeDescription")}
        path="/"
        jsonLd={buildOrganizationGraph(lang)}
      />

      <section
        id="Home"
        aria-labelledby="home-title"
        className="bg-white pt-[71px]"
      >
        <div className="hero-layout mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center gap-2 px-3 pb-5 pt-3 text-center sm:px-5 md:grid md:min-h-[calc(100svh-71px)] md:grid-cols-12 md:px-10 md:text-left lg:gap-4 lg:px-14">
          <div className="hero-brand-enter flex w-full min-w-0 shrink-0 flex-col items-center md:col-span-5 md:-translate-y-4 md:items-start lg:-translate-y-6">
            <h1 id="home-title" className="hero-wordmark relative aspect-[111.4/40] w-[168px] max-w-full sm:w-[195px] md:w-[312px] lg:w-[392px] xl:w-[428px]">
              <img
                src="/lumen-wordmark-dark.png"
                alt="Lumen — Software & Web Studio"
                width="908"
                height="277"
                fetchPriority="high"
                className="absolute bottom-0 left-0 h-auto w-[89.77%]"
              />
              <span className="hero-star-turn absolute left-[84.56%] top-0 w-[15.44%]">
                <img src="/lumen-star.png" alt="" width="156" height="158" className="hero-star-pulse h-auto w-full" />
              </span>
            </h1>
            <p className="mt-2.5 max-w-[23ch] text-balance font-display text-[1.05rem] font-semibold leading-[1.25] tracking-[-0.015em] text-lumen-dark sm:text-[1.2rem] md:mt-4 md:max-w-[17ch] md:text-[1.75rem] md:leading-[1.15] md:tracking-[-0.025em] lg:mt-5 lg:text-[2.15rem] xl:text-[2.45rem]">
              {t("home.headline")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start lg:mt-7">
              <button
                type="button"
                onClick={() => openContact()}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#141517] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-lumen-lime hover:text-lumen-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark md:px-7 md:py-3.5"
              >
                {t("site.home.contactCta")}
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
              <Link
                to="/lumen-pos"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#738291] bg-white px-5 py-3 text-sm font-semibold text-lumen-dark transition-colors hover:border-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark md:px-6 md:py-3.5"
              >
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-lumen-lime ring-1 ring-lumen-dark/30" />
                {t("site.home.posCta")}
              </Link>
            </div>
          </div>
          <Hero />
        </div>
      </section>

      <section id="Website" aria-labelledby="home-services-title" className="scroll-mt-24 bg-white py-16 text-lumen-dark sm:py-24">
        <div className={WRAP}>
          <h2 id="home-services-title" className={HEADING}>{t("site.home.linesTitle")}</h2>
          <ul className="mt-7 grid gap-3 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_LINES.map(({ key, path }) => {
              const Icon = LINE_ICONS[key];
              const product = key === "pos";
              return (
                <li key={key} className="min-w-0">
                  <Link
                    to={path}
                    className={`group flex h-full min-h-40 flex-col rounded-2xl border p-5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark sm:p-6 ${
                      product ? "border-[#141517] bg-[#141517] text-lumen-snow hover:bg-lumen-dark" : "border-lumen-ice bg-lumen-snow hover:border-lumen-dark hover:bg-white"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className={`grid size-10 place-items-center rounded-xl ${product ? "bg-lumen-lime text-lumen-dark" : "bg-lumen-ice/45"}`}>
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-extrabold">{t(`site.lines.${key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed opacity-85">{t(`site.lines.${key}.summary`)}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section aria-labelledby="home-pos-title" className="bg-[#141517] py-16 text-lumen-snow sm:py-24">
        <div className={`${WRAP} grid items-center gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:gap-14`}>
          <div>
            <h2 id="home-pos-title" className={HEADING}>{t("website.pos.title")}</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-lumen-snow/85">{t("website.pos.subtitle")}</p>
            <p className="mt-6 font-display text-xl font-extrabold text-lumen-lime">{t("site.home.posPrice")}</p>
            <Link to="/lumen-pos" className={`${LIME_BUTTON} mt-3`}>{t("site.home.posCta")}<ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <div className="min-w-0 rounded-3xl border border-lumen-snow/15 bg-lumen-snow/5 p-4 sm:p-6">
            <ul className="grid gap-2.5 sm:grid-cols-3">
              {POS_PILLARS.map(({ anchor, icon: Icon, copy }) => (
                <li key={anchor} className="min-w-0">
                  <Link
                    to={`/lumen-pos#${anchor}`}
                    className="flex h-full items-center gap-2.5 rounded-xl border border-lumen-snow/15 bg-[#141517] px-3 py-3 text-sm font-semibold leading-snug transition-colors hover:border-lumen-lime/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime sm:flex-col sm:items-start"
                  >
                    <Icon aria-hidden="true" className="size-5 shrink-0 text-lumen-lime" />
                    {t(`website.pos.pillars.${copy}.title`)}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-xl border border-lumen-lime/30 bg-lumen-lime/5 p-3.5 sm:p-4">
              <p className="text-sm font-semibold leading-relaxed text-lumen-lime">{t("site.home.fromStock")}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {INTEGRATIONS.map(({ key, icon: Icon }) => (
                  <li key={key} className="inline-flex items-center gap-2 rounded-lg bg-lumen-snow/10 px-2.5 py-2 text-xs leading-snug">
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    {t(`website.pos.addons.${key}.title`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="min-h-96" />}><About /></Suspense>

      <section id="Projects" aria-labelledby="home-projects-title" className="scroll-mt-24 border-t border-lumen-ice bg-white py-16 text-lumen-dark sm:py-24">
        <div className={WRAP}>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
            <h2 id="home-projects-title" className={HEADING}>{t("site.projects.heading")}</h2>
            <Link to={PROJECTS_PATH} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-lumen-ice px-4 py-2.5 text-sm font-bold hover:border-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark">
              {t("site.projects.viewAll")}<ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <Suspense fallback={<p role="status" className="px-4 py-6 text-sm">{t("site.projects.loading")}</p>}><ProjectGallery limit={3} /></Suspense>
        </div>
      </section>

      <section id="Contact" aria-labelledby="home-contact-title" className="scroll-mt-24">
        <div className="bg-[#141517] py-14 text-lumen-snow sm:py-20">
          <div className={`${WRAP} flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between`}>
            <div className="max-w-3xl">
              <h2 id="home-contact-title" className={HEADING}>{t("site.home.contactHeading")}</h2>
              <p className="mt-4 max-w-xl leading-relaxed text-lumen-snow/85">{t("contact.subtitle")}</p>
            </div>
            <button type="button" onClick={() => openContact()} className={LIME_BUTTON}>
              {t("site.home.contactCta")}<ArrowUpRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
        <div className="bg-lumen-snow py-12 text-lumen-dark sm:py-16">
          <div className={WRAP}>
            <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{t("site.home.socialHeading")}</h3>
            <p className="mb-5 mt-2 max-w-2xl leading-relaxed text-lumen-dark/80">{t("site.home.socialDescription")}</p>
            <SocialButtons />
          </div>
        </div>
      </section>
    </>
  );
}
