import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MagneticButton, RevealText, SpotlightCard } from "../components/MotionPrimitives";
import { useSectionReveal } from "../utils/sectionMotion";
import {
  ChartNoAxesCombined,
  Package,
  Wallet,
  ArrowRight,
  Check,
  Store,
  Star,
  ShieldCheck,
  TrendingUp
} from "lucide-react";
import { useTranslation } from "react-i18next";

const SOLUTION_VIDEOS = {
  catalogs: {
    example: "/Animation2-1.mp4",
    walkthrough: "/Animation2-1.mp4",
  },
  reservations: {
    example: "/Animation2-1.mp4",
    walkthrough: "/Animation2-1.mp4",
  },
};

const POS_PILLARS = [
  { key: "sales", icon: Wallet },
  { key: "inventory", icon: Package },
  { key: "reports", icon: ChartNoAxesCombined },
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
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: ShieldCheck,
    pricing: { monthly: 399, quarterly: 1000, annual: 3600 },
  },
];

const PLAN_FEATURES = ["f1", "f2", "f3", "f4"];

const BENEFIT_LIST = { visible: { transition: { staggerChildren: 0.1 } } };
const BENEFIT = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32 } },
};
const BENEFIT_CHECK = {
  hidden: { scale: 0.65 },
  visible: { scale: 1, transition: { type: "spring", stiffness: 410, damping: 14 } },
};

export default function ProjectsPage() {
  const { t } = useTranslation();
  const { reveal } = useSectionReveal();
  const reduceMotion = useReducedMotion();
  const [posBilling, setPosBilling] = useState("monthly");

  const handleGoToContact = (msg) => {
    // 1. Dispatch custom event so Contact.jsx pre-fills immediately
    window.dispatchEvent(
      new CustomEvent("prefill-contact", { detail: { message: msg } })
    );

    // 2. Smoothly scroll to the Contact form
    const contactEl = document.getElementById("Contact");
    if (contactEl) {
      const top = contactEl.offsetTop - 80;
      window.scrollTo({
        top: top,
        behavior: "smooth",
      });
    }

    document.getElementById("contact-title")?.focus({ preventScroll: true });
  };

  const billingPeriod = POS_BILLING_PERIODS.find(({ key }) => key === posBilling);

  return (
    <section id="Projects" className="w-full overflow-hidden px-[5%] pb-16 pt-16 text-lumen-dark sm:pt-24 lg:px-[10%]">
      <header className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
        <RevealText className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {t("website.title")}
        </RevealText>
        <p className="mt-4 text-base leading-relaxed text-lumen-dark/75 sm:text-lg">
          {t("website.subtitle")}
        </p>
      </header>

      <div className="mx-auto max-w-7xl divide-y divide-lumen-ice border-y border-lumen-ice">
        {Object.entries(SOLUTION_VIDEOS).map(([solution, videos]) => {
          const copy = `website.solutions.${solution}`;
          const videosOnRight = solution === "reservations";

          return (
            <article key={solution} className="grid grid-cols-1 items-center gap-8 py-10 sm:gap-12 sm:py-16 lg:grid-cols-12">
              <motion.div {...reveal} className={`min-w-0 lg:col-span-6 ${videosOnRight ? "lg:order-1 lg:pr-8" : "lg:order-2 lg:pl-8"}`}>
                <span className="inline-block rounded-full bg-lumen-ice/40 px-3.5 py-1.5 text-xs font-semibold leading-snug">
                  {t(`${copy}.badge`)}
                </span>
                <RevealText as="h3" className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  {t(`${copy}.title`)}
                </RevealText>
                <p className="mt-4 max-w-xl leading-relaxed text-lumen-dark/75">
                  {t(`${copy}.description`)}
                </p>
                <motion.ul
                  className="mt-6 space-y-3"
                  variants={BENEFIT_LIST}
                  initial={reduceMotion ? false : "hidden"}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                >
                  {t(`${copy}.benefits`, { returnObjects: true }).map((benefit) => (
                    <motion.li key={benefit} variants={reduceMotion ? undefined : BENEFIT} className="flex items-start gap-3 text-sm font-medium leading-relaxed sm:text-base">
                      <motion.span variants={reduceMotion ? undefined : BENEFIT_CHECK} className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-lumen-lime">
                        <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                      </motion.span>
                      {benefit}
                    </motion.li>
                  ))}
                </motion.ul>
                <button
                  type="button"
                  onClick={() => handleGoToContact(t(`${copy}.contactMsg`))}
                  className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl bg-lumen-dark px-5 py-3 text-left text-sm font-bold text-lumen-snow shadow-lumen-dark/20 transition-[transform,box-shadow] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark motion-safe:hover:-translate-y-0.5"
                >
                  {t(`${copy}.cta`)}
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-lumen-lime" />
                </button>
              </motion.div>

              <div className={`mx-auto grid w-full max-w-[28rem] min-w-0 grid-cols-2 items-end gap-4 lg:col-span-6 ${videosOnRight ? "lg:order-2" : "lg:order-1"}`}>
                {Object.entries(videos).map(([slot, src]) => (
                  <figure key={slot} className="min-w-0">
                    <figcaption className="mb-2 text-center text-xs font-semibold text-lumen-dark/75 sm:text-sm">
                      {t(`website.solutions.videoLabels.${slot}`)}
                    </figcaption>
                    <div className="aspect-[9/16] overflow-hidden rounded-2xl border border-lumen-ice bg-lumen-dark shadow-sm shadow-lumen-dark/10">
                      <video src={src} autoPlay muted loop playsInline className="block size-full object-cover" />
                    </div>
                  </figure>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <section className="mx-auto mt-16 max-w-7xl sm:mt-24">
        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-lumen-ice bg-lumen-ice/40 px-4 py-1.5 text-xs font-bold">
            <span aria-hidden="true" className="size-2 rounded-full bg-lumen-lime ring-1 ring-lumen-dark" />
            {t("website.pos.badge")}
          </span>
          <RevealText as="h3" className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            {t("website.pos.title")}
          </RevealText>
          <p className="mt-4 leading-relaxed text-lumen-dark/75">
            {t("website.pos.subtitle")}
          </p>
        </header>

        <motion.ul {...reveal} className="mx-auto mt-8 grid max-w-5xl gap-3 sm:grid-cols-3">
          {POS_PILLARS.map(({ key, icon: Icon }) => (
            <li key={key} className="flex items-start gap-3 rounded-2xl border border-lumen-ice bg-lumen-snow p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lumen-ice/40">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h4 className="text-sm font-bold">{t(`website.pos.pillars.${key}.title`)}</h4>
                <p className="mt-1 text-sm leading-snug text-lumen-dark/75">
                  {t(`website.pos.pillars.${key}.description`)}
                </p>
              </div>
            </li>
          ))}
        </motion.ul>

        <div className="mb-10 mt-8 flex justify-center">
          <div role="group" aria-label={t("website.pos.billing.label")} className="relative isolate grid max-w-full grid-cols-3 gap-1 rounded-2xl border border-lumen-ice bg-lumen-snow p-1">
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

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-5 xl:gap-8">
          {LUMEN_POS_PLANS.map(({ id, name, icon: PlanIcon, pricing, highlighted }) => {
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
                  <h4 className="text-2xl font-bold">{name}</h4>
                </div>

                <p className="mb-8 text-sm leading-relaxed opacity-80">{t(`${copy}.desc`)}</p>

                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold opacity-80">Bs</span>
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
                  <p className="mt-2 text-sm font-medium opacity-80">
                    {t(`website.pos.billing.${billingPeriod.billedKey}`)}
                  </p>
                </div>

                <div className={`mb-8 h-px w-full ${highlighted ? "bg-lumen-ice/30" : "bg-lumen-ice"}`} />

                <ul className="mb-10 flex-1 space-y-4">
                  {PLAN_FEATURES.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm font-medium">
                      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${highlighted ? "bg-lumen-ice/15" : "bg-lumen-ice/40"}`}>
                        <Check aria-hidden="true" className="size-3.5" />
                      </span>
                      {t(`${copy}.${feature}`)}
                    </li>
                  ))}
                </ul>

                <MagneticButton className="mt-auto">
                  <button
                    type="button"
                    onClick={() => handleGoToContact(t("website.pos.contactMsg"))}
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
      </section>

    </section>
  );
}
