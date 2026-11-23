import { Linkedin, Instagram, Github, Mail, Phone, MapPin, ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import LumenLogo from "./LumenLogo";
import { CONTACT_EMAIL, WHATSAPP_NUMBER, WHATSAPP_URL } from "../utils/contact";

const SOCIALS = [
  { name: "LinkedIn", icon: Linkedin, url: "https://www.linkedin.com/in/bulacia-yoel/" },
  { name: "Instagram", icon: Instagram, url: "https://www.instagram.com/lumen.devs/?hl=id" },
  { name: "GitHub", icon: Github, url: "https://github.com/1Benji-1" },
];

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const navItems = [
    { href: "#Home", key: "home" },
    { href: "#Projects", key: "projects" },
    { href: "#About", key: "about" },
    { href: "#Contact", key: "contact" },
  ];

  const scrollToSection = (e, href) => {
    const section = document.querySelector(href);
    if (!section || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    const top = section.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-white border-t border-lumen-ice">
      <div className="mx-auto px-[5%] sm:px-[5%] lg:px-[10%] pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Marca */}
          <div className="sm:col-span-2 lg:col-span-1">
            <a
              href="/#Home"
              onClick={(e) => scrollToSection(e, "#Home")}
              className="inline-flex rounded-sm pr-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark"
            >
              <LumenLogo />
            </a>
            <p className="mt-4 text-sm text-lumen-dark/75 leading-relaxed max-w-xs">
              {t("footer.tagline")}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-lumen-ice text-lumen-dark transition-colors hover:border-lumen-dark hover:bg-lumen-ice/30"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-lumen-dark mb-4">
              {t("footer.linksTitle")}
            </h4>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.key}>
                  <a
                    href={`/${item.href}`}
                    onClick={(e) => scrollToSection(e, item.href)}
                    className="text-sm text-lumen-dark/80 hover:text-lumen-dark transition-colors"
                  >
                    {t(`nav.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-lumen-dark mb-4">
              {t("footer.contactTitle")}
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-start gap-2 text-sm text-lumen-dark/80 hover:text-lumen-dark transition-colors"
                >
                  <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                  <span className="break-all">{CONTACT_EMAIL}</span>
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-sm text-lumen-dark/80 hover:text-lumen-dark transition-colors"
                >
                  <Phone className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{WHATSAPP_NUMBER}</span>
                </a>
              </li>
              <li className="flex items-start gap-2 text-sm text-lumen-dark/80">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{t("footer.location")}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter / CTA */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-lumen-dark mb-4">
              {t("footer.ctaTitle")}
            </h4>
            <p className="text-sm text-lumen-dark/75 leading-relaxed mb-4">
              {t("footer.ctaDesc")}
            </p>
            <a
              href="/#Contact"
              onClick={(e) => scrollToSection(e, "#Contact")}
              className="inline-flex items-center gap-2 bg-lumen-dark text-lumen-snow px-5 py-2.5 rounded-full font-semibold text-sm hover:bg-lumen-lime hover:text-lumen-dark transition-all duration-300"
            >
              {t("footer.ctaButton")}
            </a>
          </div>
        </div>

        <hr className="my-10 border-lumen-ice" />

        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-lumen-dark text-center sm:text-left">
            © {currentYear}. {t("footer.rights")}
          </span>

          <button
            onClick={scrollToTop}
            aria-label={t("footer.backToTop")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-lumen-ice text-lumen-dark transition-colors hover:border-lumen-dark hover:bg-lumen-ice/30"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
