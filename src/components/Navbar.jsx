/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import { PROJECTS_PATH, SERVICE_LINES } from "../utils/navigation";

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark";
const SERVICE_FOCUS = "focus-visible:bg-lumen-ice/50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark/60";
const NAV_LINK = "inline-flex min-h-10 items-center gap-2 px-2.5 text-sm font-semibold transition-colors hover:bg-lumen-ice/35 aria-[current=page]:bg-lumen-ice/50";
const ROUTE_PILL = `${NAV_LINK} rounded-full after:size-1.5 after:shrink-0 after:rounded-full after:bg-lumen-lime after:opacity-0 after:ring-1 after:ring-lumen-dark/25 aria-[current=page]:text-lumen-dark aria-[current=page]:after:opacity-100 ${SERVICE_FOCUS}`;
const CONTACT_BUTTON = `inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-lumen-lime px-4 py-2.5 text-sm font-bold hover:bg-lumen-ice ${FOCUS}`;

/** @param {{ onContact: () => void }} props */
export default function Navbar({ onContact }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const navRef = useRef(null);
  const menuButton = useRef(null);
  const groupButton = useRef(null);

  function closeNavigation() {
    setMobileOpen(false);
    setOpenGroup(null);
  }

  useEffect(() => {
    closeNavigation();
  }, [location.key]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", closeNavigation);
    return () => desktop.removeEventListener("change", closeNavigation);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !openGroup) return;

    function dismissOutside(event) {
      if (!navRef.current?.contains(event.target)) closeNavigation();
    }
    function dismissOnEscape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (openGroup) {
        setOpenGroup(null);
        groupButton.current?.focus();
      } else {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    }

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [mobileOpen, openGroup]);

  function showContact() {
    onContact();
  }

  return (
    <nav
      ref={navRef}
      aria-label={t("site.navigation.label")}
      className="fixed inset-x-0 top-0 z-50 border-b border-lumen-ice bg-lumen-snow text-lumen-dark"
    >
      <div className="mx-auto flex h-[70px] w-full max-w-[1440px] items-center justify-between gap-3 px-[5%] xl:px-14">
        <Link
          to="/"
          onClick={closeNavigation}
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
        </Link>

        <div
          id="primary-navigation-links"
          className={`${mobileOpen ? "grid" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-71px)] gap-3 overflow-y-auto border-b border-lumen-ice bg-lumen-snow px-[5%] pb-5 pt-3 shadow-lg shadow-lumen-dark/10 lg:static lg:flex lg:max-h-none lg:items-center lg:gap-0 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          <ul className="grid gap-1 lg:flex lg:items-center lg:gap-0 xl:gap-2">
            {SERVICE_LINES.map(({ key, path, sections }) => {
              const serviceFocus = key === "pos" ? FOCUS : SERVICE_FOCUS;

              return (
                <li key={key} className="relative min-w-0">
                  <div className="flex items-center">
                    <NavLink to={path} end onClick={closeNavigation} className={`flex-1 whitespace-nowrap lg:flex-none ${key === "pos" ? `${NAV_LINK} rounded-lg ${FOCUS}` : ROUTE_PILL}`}>
                      {key === "pos" && <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-lumen-lime ring-1 ring-lumen-dark/25" />}
                      {t(`site.lines.${key}.title`)}
                    </NavLink>
                    <button
                      type="button"
                      aria-label={t("site.navigation.toggle", { section: t(`site.lines.${key}.title`) })}
                      aria-controls={`nav-${key}`}
                      aria-expanded={openGroup === key}
                      onClick={(event) => {
                        groupButton.current = event.currentTarget;
                        setOpenGroup((current) => current === key ? null : key);
                      }}
                      className={`grid size-10 shrink-0 place-items-center rounded-lg hover:bg-lumen-ice/45 lg:size-7 ${key === "pos" ? FOCUS : `${SERVICE_FOCUS} aria-expanded:bg-lumen-ice/50`}`}
                    >
                      <ChevronDown aria-hidden="true" className={`size-4 motion-safe:transition-transform ${openGroup === key ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  <ul
                    id={`nav-${key}`}
                    hidden={openGroup !== key}
                    className="my-1 space-y-1 rounded-xl border border-lumen-ice bg-white p-1.5 lg:absolute lg:left-0 lg:top-full lg:z-10 lg:mt-2 lg:w-max lg:min-w-56 lg:max-w-72 lg:p-2 lg:shadow-xl lg:shadow-lumen-dark/10"
                  >
                    {sections.map((id) => (
                      <li key={id}>
                        <Link
                          to={`${path}#${id}`}
                          onClick={closeNavigation}
                          className={`block rounded-lg px-3 py-2.5 text-sm leading-snug transition-colors hover:bg-lumen-snow ${serviceFocus}`}
                        >
                          {t(`site.anchors.${id}`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
            <li>
              <NavLink to={PROJECTS_PATH} end onClick={closeNavigation} className={ROUTE_PILL}>{t("site.projects.title")}</NavLink>
            </li>
          </ul>
          <button type="button" onClick={showContact} className={`${CONTACT_BUTTON} w-fit lg:hidden`}>
            {t("contact.title")}<ArrowUpRight aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher />
          <button type="button" onClick={showContact} className={`${CONTACT_BUTTON} hidden lg:inline-flex`}>
            {t("contact.title")}<ArrowUpRight aria-hidden="true" className="size-4" />
          </button>
          <button
            ref={menuButton}
            type="button"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setOpenGroup(null);
            }}
            aria-expanded={mobileOpen}
            aria-controls="primary-navigation-links"
            aria-label={t(mobileOpen ? "nav.closeMenu" : "nav.openMenu")}
            className={`grid size-10 place-items-center rounded-lg border border-lumen-ice hover:bg-lumen-ice lg:hidden ${FOCUS}`}
          >
            {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
}
