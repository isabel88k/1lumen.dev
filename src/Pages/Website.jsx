import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MagneticButton, RevealText, SpotlightCard } from "../components/MotionPrimitives";
import DemoVideoFrame from "../components/DemoVideoFrame";
import SeoHead from "../components/SeoHead";
import ServiceContactBanner from "../components/ServiceContactBanner";
import { Link, useOutletContext } from "react-router-dom";
import { absoluteUrl, buildBreadcrumbSchema } from "../config/site";
import { DEFAULT_SERVICE_VIDEOS } from "../data/serviceDemos";
import { isSupabaseConfigured } from "../supabase";
import { fetchAllServiceVideos } from "../utils/cms";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Film,
  Package,
  Wallet,
  Check,
  QrCode,
  ShoppingBag,
  Store,
  Star,
  ShieldCheck,
  TrendingUp
} from "lucide-react";
import { useTranslation } from "react-i18next";

const POS_PILLARS = [
  { id: "caja", key: "sales", icon: Wallet },
  { id: "inventario", key: "inventory", icon: Package },
  { id: "reportes", key: "reports", icon: ChartNoAxesCombined },
];

const POS_ADDONS = [
  { key: "catalog", icon: ShoppingBag },
  { key: "menu", icon: QrCode },
];

const POS_BILLING_PERIODS = [
  { key: "monthly", billedKey: "billedMonthly" },
  { key: "quarterly", billedKey: "billedQuarterly", discountKey: "save15" },
  { key: "annual", billedKey: "billedAnnually", discountKey: "save25" },
];

const LUMEN_POS_PLANS = [
  {
    id: "standard",
    name: "Standard",
    icon: Store,
    pricing: { monthly: 99, quarterly: 250, annual: 900 },
  },
  {
    id: "pro",
    name: "Pro",
    icon: TrendingUp,
    pricing: { monthly: 199, quarterly: 500, annual: 1800 },
    highlighted: true,
    includesAddons: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: ShieldCheck,
    pricing: { monthly: 399, quarterly: 1000, annual: 3600 },
    includesAddons: true,
  },
];

const PLAN_FEATURES = ["f1", "f2", "f3", "f4"];

export default function LumenPosPage() {
  const { t } = useTranslation();
  const { openContact } = useOutletContext();
  const reduceMotion = useReducedMotion();
  const [posBilling, setPosBilling] = useState("monthly");
  const [allVideos, setAllVideos] = useState(DEFAULT_SERVICE_VIDEOS);
  const billingPeriod = POS_BILLING_PERIODS.find(({ key }) => key === posBilling);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let active = true;
    fetchAllServiceVideos().then((loaded) => {
      if (active) setAllVideos(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const posHeroVideos = allVideos.filter(
    (video) => video.line_key === "pos" && video.section_key === "pos-hero"
  );
  const posExtraVideos = allVideos.filter(
    (video) => video.line_key === "pos" && video.section_key === "extra"
  );

  const posSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Lumen POS",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: t("seo.posDescription"),
      url: absoluteUrl("/lumen-pos"),
      image: absoluteUrl("/demos/lumen-pos-preview.webp"),
      offers: {
        "@type": "AggregateOffer",
        priceCurrency: "BOB",
        lowPrice: "99",
        highPrice: "399",
        offerCount: "3",
      },
      publisher: { "@type": "Organization", name: "Lumen", url: absoluteUrl("/") },
    },
    buildBreadcrumbSchema([
      { name: t("nav.home"), path: "/" },
      { name: t("site.lines.pos.title"), path: "/lumen-pos" },
    ]),
  ];

  return (
    <section id="lumen-pos" aria-labelledby="lumen-pos-title" className="scroll-mt-24 bg-white pb-16 text-lumen-dark sm:pb-24">
      <SeoHead
        title={t("seo.posTitle")}
        description={t("seo.posDescription")}
        path="/lumen-pos"
        image="/demos/lumen-pos-preview.webp"
        imageAlt={t("website.pos.previewAlt")}
        jsonLd={posSchemas}
      />

      <header className="bg-[#141517] px-[5%] pb-12 pt-28 text-lumen-snow sm:pb-16 sm:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-lumen-lime/40 px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-lumen-lime">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-lumen-lime" />
              {t("website.pos.badge")}
            </p>
            <h1 id="lumen-pos-title" className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              {t("website.pos.title")}
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-lumen-snow/85 sm:text-lg">
              {t("website.pos.subtitle")}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                type="button"
                onClick={() => openContact({ service: "pos", message: t("website.pos.contactMsg") })}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-lumen-lime px-5 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
              >
                {t("website.pos.cta")}<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </button>
              <Link
                to="#planes"
                className="inline-flex min-h-10 items-center rounded-lg text-sm font-semibold text-lumen-snow underline decoration-lumen-snow/50 underline-offset-4 transition-colors hover:text-lumen-lime hover:decoration-lumen-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime"
              >
                {t("website.pos.seePlans")}
              </Link>
            </div>
          </div>
          <DemoVideoFrame
            icon={Wallet}
            label={t("website.pos.title")}
            imageAlt={t("website.pos.previewAlt")}
            items={posHeroVideos}
          />
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-[5%] pt-10 sm:pt-14">
        <ul className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-3">
          {POS_PILLARS.map(({ id, key, icon: Icon }) => (
            <li key={key} id={id} className="flex scroll-mt-24 items-start gap-3 rounded-2xl border border-lumen-ice bg-lumen-snow p-4 sm:p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lumen-ice/40">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold">{t(`website.pos.pillars.${key}.title`)}</h2>
                <p className="mt-1 text-sm leading-snug text-lumen-dark/80">
                  {t(`website.pos.pillars.${key}.description`)}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <section id="integraciones" aria-labelledby="pos-addons-title" className="mx-auto mt-5 max-w-7xl scroll-mt-24 rounded-2xl border border-lumen-ice bg-lumen-snow p-5 sm:p-7">
          <div className="max-w-2xl">
            <h2 id="pos-addons-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("website.pos.addons.title")}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-lumen-dark/80">
              {t("website.pos.addons.note")}
            </p>
          </div>
          <div className="mt-5 grid items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,2fr)]">
            <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[#141517] px-4 py-3.5 text-sm font-bold text-lumen-snow">
              <Wallet aria-hidden="true" className="size-5 shrink-0 text-lumen-lime" />
              {t("website.pos.addons.flowStart")}
            </div>
            <ArrowRight aria-hidden="true" className="mx-auto size-5 rotate-90 text-lumen-dark/70 lg:rotate-0" />
            <div className="min-w-0">
              <p className="mb-2 text-sm font-bold">{t("website.pos.addons.flowEnd")}</p>
              <ul className="grid min-w-0 gap-2.5 sm:grid-cols-2">
                {POS_ADDONS.map(({ key, icon: Icon }) => (
                  <li key={key} className="flex min-w-0 items-start gap-2.5 rounded-xl border border-lumen-ice bg-white p-3.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-lumen-lime/40">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug">{t(`website.pos.addons.${key}.title`)}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-lumen-dark/80">{t(`website.pos.addons.${key}.description`)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div id="planes" className="mb-10 mt-12 scroll-mt-24 text-center sm:mt-16">
          <RevealText className="mb-5 font-display text-2xl font-extrabold sm:text-3xl">{t("site.anchors.planes")}</RevealText>
          <div role="group" aria-label={t("website.pos.billing.label")} className="relative isolate mx-auto grid w-fit max-w-full grid-cols-3 gap-1 rounded-2xl border border-lumen-ice bg-lumen-snow p-1">
            {POS_BILLING_PERIODS.map(({ key, discountKey }) => (
              <button
                key={key}
                type="button"
                aria-pressed={posBilling === key}
                onClick={() => setPosBilling(key)}
                className="relative flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors hover:bg-lumen-ice/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark aria-pressed:text-lumen-snow sm:px-5 sm:text-sm"
              >
                {posBilling === key && (
                  <motion.div
                    layoutId={reduceMotion ? undefined : "posBillingActivePill"}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="pointer-events-none absolute inset-0 -z-10 rounded-xl bg-lumen-dark"
                  />
                )}
                {t(`website.pos.billing.${key}`)}
                {discountKey && (
                  <span className="rounded-full bg-lumen-lime px-1.5 py-0.5 text-center text-[10px] leading-tight text-lumen-dark">
                    {t(`website.pos.billing.${discountKey}`)}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-5 xl:gap-8">
          {LUMEN_POS_PLANS.map(({ id, name, icon: PlanIcon, pricing, highlighted, includesAddons }) => {
            const copy = `website.pos.plans.${id}`;

            return (
              <SpotlightCard
                key={id}
                className={`group flex min-w-0 flex-col rounded-3xl border p-6 transition-shadow sm:p-8 lg:p-6 xl:p-8 ${
                  highlighted
                    ? "border-lumen-dark bg-lumen-dark text-lumen-snow shadow-xl shadow-lumen-dark/25"
                    : "border-lumen-ice bg-lumen-snow shadow-lg shadow-lumen-dark/5 hover:shadow-lumen-dark/10"
                }`}
              >
                {highlighted && (
                  <div className="absolute inset-x-0 -top-3 flex justify-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lumen-lime px-3 py-1 text-xs font-bold text-lumen-dark">
                      <Star aria-hidden="true" className="size-3.5 fill-current" />
                      {t("website.pos.popular")}
                    </span>
                  </div>
                )}

                <div className="mb-6 mt-2 flex items-center gap-3">
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${highlighted ? "bg-lumen-ice/15" : "bg-lumen-ice/40"}`}>
                    <PlanIcon aria-hidden="true" className="size-6" />
                  </span>
                  <h3 className="text-2xl font-bold">{name}</h3>
                </div>

                <p className="mb-8 text-sm leading-relaxed opacity-85">{t(`${copy}.desc`)}</p>

                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold opacity-85">Bs</span>
                    <span className="inline-grid min-h-[1.12em] overflow-hidden text-5xl font-extrabold tabular-nums tracking-tight">
                      <AnimatePresence initial={false} mode="wait">
                        <motion.span
                          key={`${id}-${posBilling}`}
                          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduceMotion ? undefined : { opacity: 0, y: -14 }}
                          transition={{ duration: reduceMotion ? 0 : 0.22 }}
                        >
                          {pricing[posBilling].toLocaleString()}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium opacity-85">
                    {t(`website.pos.billing.${billingPeriod.billedKey}`)}
                  </p>
                </div>

                <div className={`mb-8 h-px w-full ${highlighted ? "bg-lumen-ice/30" : "bg-lumen-ice"}`} />

                <ul className="mb-6 flex-1 space-y-3.5">
                  {PLAN_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm font-medium">
                      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${highlighted ? "bg-lumen-ice/15" : "bg-lumen-ice/40"}`}>
                        <Check aria-hidden="true" className="size-3.5" />
                      </span>
                      {t(`${copy}.${feature}`)}
                    </li>
                  ))}
                </ul>

                {highlighted ? (
                  <p className="mb-5 rounded-xl bg-lumen-lime p-3.5 text-sm font-bold leading-snug text-lumen-dark">
                    {t("website.pos.addons.proIncluded")}
                  </p>
                ) : includesAddons ? (
                  <p className="mb-5 flex items-start gap-2.5 rounded-xl border border-lumen-ice bg-lumen-ice/30 p-3.5 text-sm font-semibold leading-snug">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    {t("website.pos.addons.included")}
                  </p>
                ) : (
                  <p className="mb-5 rounded-xl border border-lumen-ice px-3.5 py-3 text-sm leading-snug text-lumen-dark/80">
                    {t("website.pos.addons.upgrade")}
                  </p>
                )}

                <MagneticButton className="mt-auto">
                  <button
                    type="button"
                    onClick={() => openContact({ service: "pos", message: t("website.pos.contactMsg") })}
                    className={`w-full rounded-2xl px-3 py-4 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                      highlighted
                        ? "bg-lumen-lime text-lumen-dark hover:bg-lumen-ice focus-visible:outline-lumen-lime"
                        : "bg-lumen-dark text-lumen-snow hover:bg-lumen-dark/85 focus-visible:outline-lumen-dark"
                    }`}
                  >
                    {t("website.pos.cta")}
                  </button>
                </MagneticButton>
              </SpotlightCard>
            );
          })}
        </div>
        {posExtraVideos.length > 0 && (
          <section aria-labelledby="pos-extra-demos-title" className="mx-auto mt-12 max-w-7xl sm:mt-16">
            <h2 id="pos-extra-demos-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("site.demo.moreDemos", { defaultValue: "Más demos en video" })}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {posExtraVideos.map((video) => (
                <DemoVideoFrame
                  key={video.id}
                  icon={Film}
                  label={video.title}
                  badgeLabel={video.title}
                  items={[video]}
                />
              ))}
            </div>
          </section>
        )}
        <ServiceContactBanner service="pos" />
      </div>
    </section>
  );
}
