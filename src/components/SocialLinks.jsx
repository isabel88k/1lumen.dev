import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, Instagram, Linkedin, Music2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SpotlightCard } from "./MotionPrimitives";

const SOCIALS = [
  { name: "LinkedIn", icon: Linkedin, url: "https://www.linkedin.com/in/bulacia-yoel/" },
  { name: "Instagram", icon: Instagram, url: "https://www.instagram.com/lumen.devs/?hl=id" },
  { name: "GitHub", icon: Github, url: "https://github.com/1Benji-1" },
  { name: "TikTok", icon: Music2, url: "https://tiktok.com/@lumen.devs" },
];

const SOCIAL_LIST = { visible: { transition: { staggerChildren: 0.08 } } };
const SOCIAL_ITEM = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export default function SocialLinks() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <SpotlightCard as="section" className="flex min-w-0 flex-col justify-between rounded-3xl border border-lumen-ice bg-lumen-snow p-6 text-lumen-dark shadow-sm shadow-lumen-dark/5 sm:p-8">
      <h3 className="font-display text-2xl font-extrabold tracking-tight">{t("contact.socialTitle")}</h3>
      <div aria-hidden="true" className="mb-6 mt-3 h-1 w-10 rounded-full bg-lumen-lime" />
      <motion.ul
        className="grid flex-1 content-end gap-3"
        variants={SOCIAL_LIST}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        {SOCIALS.map(({ name, icon: Icon, url }) => (
          <motion.li key={name} variants={reduceMotion ? undefined : SOCIAL_ITEM}>
            <motion.a
              whileHover={reduceMotion ? undefined : { x: 5 }}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-2xl border border-lumen-ice px-3 py-2.5 text-sm font-semibold transition-colors hover:border-lumen-dark hover:bg-lumen-ice/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lumen-ice/40">
                <Icon aria-hidden="true" className="size-4" />
              </span>
              {name}
              <ArrowUpRight aria-hidden="true" className="ml-auto size-4 shrink-0" />
            </motion.a>
          </motion.li>
        ))}
      </motion.ul>
    </SpotlightCard>
  );
}
