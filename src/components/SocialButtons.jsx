/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { ArrowUpRight, Github, Instagram, Linkedin, Music2 } from "lucide-react";
import { CONTACT_SOCIALS } from "../utils/contact";

const ICONS = { Instagram, TikTok: Music2, LinkedIn: Linkedin, GitHub: Github };

/** @param {{ compact?: boolean }} props */
export default function SocialButtons({ compact = false }) {
  return (
    <ul className={compact ? "flex flex-wrap gap-2" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-4"}>
      {CONTACT_SOCIALS.map(({ name, url }) => {
        const Icon = ICONS[name];
        return (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={compact ? name : undefined}
              className={`flex items-center rounded-xl border border-lumen-ice bg-white font-semibold text-lumen-dark transition-colors hover:border-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark ${
                compact ? "size-10 justify-center" : "min-h-14 gap-3 px-3 py-2.5"
              }`}
            >
              <span className={compact ? "" : "grid size-9 shrink-0 place-items-center rounded-lg bg-lumen-ice/35"}>
                <Icon aria-hidden="true" className="size-4" />
              </span>
              {!compact && <>{name}<ArrowUpRight aria-hidden="true" className="ml-auto size-4 shrink-0" /></>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
