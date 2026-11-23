import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

const NAV_ITEMS = [
  { href: "#Home", key: "home" },
  { href: "#Projects", key: "projects" },
  { href: "#About", key: "about" },
  { href: "#Contact", key: "contact" },
];

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#242423]";
const CONTACT_BUTTON = "group inline-flex items-center justify-center gap-2 rounded-lg bg-[#AFFF00] px-4 py-2.5 text-sm font-semibold text-[#242423] ring-1 ring-inset ring-transparent transition-colors hover:ring-[#242423] " + FOCUS;

export default function Navbar() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#Home");
  const menuButton = useRef(null);

  useEffect(() => {
    const updateActiveSection = () => {
      const sections = NAV_ITEMS.map(({ href }) => {
        const element = document.querySelector(href);
        return element && { href, top: element.getBoundingClientRect().top };
      }).filter(Boolean).sort((a, b) => b.top - a.top);

      if (!sections.length) return;

      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
      const current = nearBottom ? sections[0] : sections.find(({ top }) => top <= 120) ?? sections[sections.length - 1];
      setActiveSection(current.href);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = (event) => {
      if (event.matches) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButton.current?.focus();
      }
    };

    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const scrollToSection = (event) => {
    const href = event.currentTarget.hash;
    const section = document.querySelector(href);
    if (!section || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    setIsOpen(false);
    if (window.location.hash !== href) window.history.pushState(null, "", href);

    window.scrollTo({
      top: section.getBoundingClientRect().top + window.scrollY - 70,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const contactButton = (
    <a href="#Contact" onClick={scrollToSection} className={CONTACT_BUTTON}>
      {t("nav.contact")}
      <ArrowUpRight aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
    </a>
  );

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-[#C9DAEA] bg-[#F4F7F9] text-[#242423]">
      <div className="mx-auto flex h-[70px] items-center justify-between px-[5%] lg:px-[10%]">
        <a
          href="#Home"
          onClick={scrollToSection}
          aria-label={`Lumen · ${t("nav.home")}`}
          className={`group grid size-11 shrink-0 place-items-center rounded-lg transition-colors hover:bg-lumen-ice/30 ${FOCUS}`}
        >
          <img
            src="/lumen-star.png"
            alt=""
            width="32"
            height="32"
            className="size-8 object-contain motion-safe:transition-transform motion-safe:group-hover:rotate-12"
          />
        </a>

        <div className="hidden items-center gap-5 md:flex lg:gap-7">
          {NAV_ITEMS.map(({ href, key }) => (
            <a
              key={key}
              href={href}
              onClick={scrollToSection}
              aria-current={activeSection === href ? "location" : undefined}
              className={`relative whitespace-nowrap rounded-sm py-2 text-sm font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-[#AFFF00] after:transition-transform hover:after:scale-x-100 aria-[current=location]:after:scale-x-100 ${FOCUS}`}
            >
              {t(`nav.${key}`)}
            </a>
          ))}
          <LanguageSwitcher />
          {contactButton}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={t(isOpen ? "nav.closeMenu" : "nav.openMenu")}
            className={`rounded-lg border border-[#C9DAEA] p-2 transition-colors hover:bg-[#C9DAEA] ${FOCUS}`}
          >
            {isOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        hidden={!isOpen}
        className="max-h-[calc(100dvh-70px)] overflow-y-auto border-t border-[#C9DAEA] px-[5%] pb-5 pt-3 md:hidden"
      >
        {NAV_ITEMS.map(({ href, key }) => (
          <a
            key={key}
            href={href}
            onClick={scrollToSection}
            aria-current={activeSection === href ? "location" : undefined}
            className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-[#C9DAEA] aria-[current=location]:bg-[#C9DAEA] ${FOCUS}`}
          >
            {t(`nav.${key}`)}
          </a>
        ))}
        <div className="mt-3 flex">{contactButton}</div>
      </div>
    </nav>
  );
}
