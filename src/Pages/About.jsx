import { motion } from "framer-motion";
import { Github, Instagram, Linkedin, ShieldCheck, UserCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AnimatedCounter, RevealText, SpotlightCard } from "../components/MotionPrimitives";
import { useSectionReveal } from "../utils/sectionMotion";

const TEAM = [
  {
    name: "Yoel Bulacia",
    photo: "team-Lumen.webp",
    roleKey: "developer",
    linkedin: "https://www.linkedin.com/in/bulacia-yoel/",
    github: "https://github.com/1Benji-1",
  },
  {
    name: "Isabel Vaquera",
    photo: "team-isabel.webp",
    roleKey: "pm",
    linkedin: "https://bo.linkedin.com/in/isabel-vaquera-7a909a373",
    instagram: "https://www.instagram.com/vaq.isa",
  },
];

const TEAM_SOCIALS = [
  { key: "linkedin", name: "LinkedIn", icon: Linkedin },
  { key: "instagram", name: "Instagram", icon: Instagram },
  { key: "github", name: "GitHub", icon: Github },
];

const STATS = [
  { key: "projects", value: 5 },
  { key: "certificates", value: 100, suffix: "%" },
  { key: "experience", value: 4 },
];

export default function AboutPage() {
  const { t } = useTranslation();
  const { reveal } = useSectionReveal();

  return (
    <section
      id="About"
      className="scroll-mt-24 bg-white px-[5%] py-16 text-lumen-dark sm:py-24 lg:px-[10%]"
      aria-labelledby="about-title"
    >
      <div className="mx-auto max-w-5xl">
        <h2 id="about-title" className="font-display mb-10 text-center text-3xl font-extrabold tracking-tight sm:mb-14 sm:text-4xl lg:text-5xl">
          {t("about.title")}
        </h2>

        <div className="grid items-start gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h3 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl sm:leading-[1.08] lg:text-5xl lg:leading-[1.08]">
              {t("about.heroTitle")}
            </h3>
          </div>

          <motion.div {...reveal} className="space-y-6 lg:col-span-7">
            <p className="leading-relaxed text-lumen-dark/80 sm:text-lg">
              {t("about.description")}
            </p>
            <div className="flex items-start gap-4 rounded-2xl border border-lumen-ice bg-lumen-snow p-5 sm:p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lumen-dark text-lumen-lime">
                <ShieldCheck aria-hidden="true" className="size-6" />
              </span>
              <div>
                <h4 className="font-bold">{t("about.promiseTitle")}</h4>
                <p className="mt-1 text-sm leading-relaxed text-lumen-dark/80">{t("about.quote")}</p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-16 sm:mt-20">
          <RevealText as="h3" className="font-display mb-8 text-center text-xs font-bold uppercase tracking-widest sm:text-sm">
            {t("about.teamTitle")}
          </RevealText>
          <div className="mx-auto grid max-w-2xl gap-6 sm:grid-cols-2">
            {TEAM.map((member) => {
              const roleLabel = t(`about.team.${member.roleKey}.role`);
              return (
                <article key={member.name} className="flex h-full flex-col items-center rounded-2xl border border-lumen-ice bg-lumen-snow p-6 text-center shadow-sm shadow-lumen-dark/5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 sm:p-8">
                  <div className="relative mb-5">
                    <div className="size-32 overflow-hidden rounded-full border-4 border-lumen-ice sm:size-36">
                      <img
                        src={`/${member.photo}`}
                        alt={t("about.teamAlt", { name: member.name, role: roleLabel })}
                        width="144"
                        height="144"
                        decoding="async"
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <span className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full border-4 border-lumen-snow bg-lumen-dark text-lumen-lime">
                      <UserCheck aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <h4 className="text-lg font-bold sm:text-xl">{member.name}</h4>
                  <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-lumen-dark/80 sm:text-sm">
                    {roleLabel}
                  </span>
                  <p className="mb-5 mt-3 max-w-xs text-sm leading-relaxed text-lumen-dark/80">
                    {t(`about.team.${member.roleKey}.bio`)}
                  </p>
                  <div className="mt-auto flex gap-3">
                    {TEAM_SOCIALS.filter(({ key }) => member[key]).map(({ key, name, icon: Icon }) => (
                      <a
                        key={key}
                        href={member[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} · ${name}`}
                        className="grid size-10 place-items-center rounded-lg border border-lumen-ice transition-colors hover:border-lumen-dark hover:bg-lumen-ice/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                      >
                        <Icon aria-hidden="true" className="size-4" />
                      </a>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <dl className="mt-12 grid gap-4 sm:mt-16 sm:grid-cols-3">
          {STATS.map(({ key, value, suffix }) => (
            <SpotlightCard
              as="div"
              key={key}
              className="rounded-2xl border border-lumen-ice bg-lumen-snow p-6 transition-shadow hover:shadow-lg hover:shadow-lumen-dark/10"
            >
              <dt className="text-sm font-bold">{t(`about.stats.${key}`)}</dt>
              <dd className="mt-3 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                <AnimatedCounter value={value} suffix={suffix} />
                <span aria-hidden="true" className="ml-2 inline-block size-2 rounded-full bg-lumen-lime ring-1 ring-lumen-dark/25" />
              </dd>
              <dd className="mt-3 text-sm leading-relaxed text-lumen-dark/80">{t(`about.stats.${key}Desc`)}</dd>
            </SpotlightCard>
          ))}
        </dl>
      </div>
    </section>
  );
}
