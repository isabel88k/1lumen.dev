/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Camera, Check, CodeXml, Film, Globe, LayoutTemplate, Megaphone, MessageCircle, Palette, PanelsTopLeft, Search, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router-dom";
import DemoVideoFrame from "../components/DemoVideoFrame";
import SeoHead from "../components/SeoHead";
import ServiceContactBanner from "../components/ServiceContactBanner";
import { absoluteUrl, buildBreadcrumbSchema } from "../config/site";
import { DEFAULT_SERVICE_VIDEOS } from "../data/serviceDemos";
import { isSupabaseConfigured } from "../supabase";
import { fetchAllServiceVideos } from "../utils/cms";

const SERVICES = {
  corporativos: { icon: Globe, quote: "web" },
  landing: { icon: LayoutTemplate },
  ecommerce: { icon: ShoppingBag },
  "catalogo-whatsapp": { icon: MessageCircle },
  medida: { icon: CodeXml, quote: "software" },
  crm: { icon: PanelsTopLeft },
  reservas: { icon: CalendarDays, quote: "appointments" },
  redes: { icon: Megaphone },
  "seo-ads": { icon: Search },
  branding: { icon: Palette },
  audiovisual: { icon: Camera },
};

/** @param {{ line: { key: string, path: string, sections: string[] } }} props */
export default function ServicePage({ line }) {
  const { t } = useTranslation();
  const { openContact } = useOutletContext();
  const [allVideos, setAllVideos] = useState(DEFAULT_SERVICE_VIDEOS);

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

  const lineVideos = allVideos.filter((video) => video.line_key === line.key);
  const extraVideos = lineVideos.filter((video) => video.section_key === "extra");

  const header = `site.servicePages.${line.key}`;
  const title = t(`${header}.title`);
  const description = t(`site.lines.${line.key}.description`);
  const serviceSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: title,
      description,
      url: absoluteUrl(line.path),
      provider: { "@type": "Organization", name: "Lumen", url: absoluteUrl("/") },
      areaServed: { "@type": "Country", name: "Bolivia" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: title,
        itemListElement: line.sections.map((id) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: t(`site.serviceDetails.${id}.title`),
            description: t(`site.serviceDetails.${id}.description`),
          },
        })),
      },
    },
    buildBreadcrumbSchema([
      { name: t("nav.home"), path: "/" },
      { name: title, path: line.path },
    ]),
  ];

  return (
    <div className="bg-white px-[5%] pb-20 pt-32 text-lumen-dark sm:pb-28 sm:pt-40 xl:px-14">
      <SeoHead
        title={`${title} | Lumen`}
        description={description}
        path={line.path}
        jsonLd={serviceSchemas}
      />

      <div className="mx-auto max-w-6xl">
        <header className="mb-11 max-w-4xl sm:mb-16">
          {line.key !== "marketing" && (
            <p className="mb-4 inline-flex rounded-full bg-lumen-snow px-3.5 py-2 text-xs font-bold uppercase tracking-wide ring-1 ring-lumen-ice">
              {t(`${header}.badge`)}
            </p>
          )}
          <h1 className="text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-lumen-dark/80">{description}</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {line.sections.map((id) => (
              <li key={id}>
                <Link to={`#${id}`} className="inline-flex min-h-10 items-center rounded-full border border-lumen-ice bg-lumen-snow px-3.5 py-2 text-sm font-semibold hover:border-lumen-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark">
                  {t(`site.anchors.${id}`)}
                </Link>
              </li>
            ))}
          </ul>
        </header>

        <div className="divide-y divide-lumen-ice border-y border-lumen-ice">
          {line.sections.map((id, index) => {
            const { icon, quote } = SERVICES[id];
            const sectionVideos = lineVideos.filter((video) => video.section_key === id);
            const copy = `site.serviceDetails.${id}`;
            const heading = t(`${copy}.title`);
            const quoteCopy = quote && `website.custom.services.${quote}`;

            return (
              <section
                id={id}
                aria-labelledby={`${id}-title`}
                key={id}
                className="grid scroll-mt-24 items-center gap-7 py-9 sm:py-12 lg:grid-cols-2 lg:gap-12 xl:gap-16"
              >
                <div className={`min-w-0 ${index % 2 ? "lg:order-2" : ""}`}>
                  <h2 id={`${id}-title`} className="text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{heading}</h2>
                  <p className="mt-3 max-w-2xl leading-relaxed text-lumen-dark/80">{t(`${copy}.description`)}</p>
                  <ul className="mt-4 space-y-2.5 text-sm leading-relaxed">
                    {t(`${copy}.benefits`, { returnObjects: true }).map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <Check aria-hidden="true" strokeWidth={2.5} className="mt-0.5 size-4 shrink-0 rounded-full bg-lumen-lime p-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  {id === "catalogo-whatsapp" && (
                    <p className="mt-4 rounded-xl border border-lumen-ice bg-lumen-snow px-3.5 py-3 text-sm leading-relaxed text-lumen-dark/80">
                      {t("site.serviceDetails.catalogo-whatsapp.posNote")}{" "}
                      <Link to="/lumen-pos" className="rounded-sm font-bold text-lumen-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark">Lumen POS</Link>.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => openContact({
                      service: line.key,
                      message: quoteCopy ? t(`${quoteCopy}.contactMsg`) : t("site.modal.request", { service: heading }),
                    })}
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-lumen-dark px-4 py-2.5 text-left text-sm font-bold text-lumen-snow transition-colors hover:bg-[#141517] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lumen-dark"
                  >
                    {quoteCopy ? t(`${quoteCopy}.cta`) : t("site.modal.quote")}<ArrowRight aria-hidden="true" className="size-4 shrink-0 text-lumen-lime" />
                  </button>
                </div>
                <DemoVideoFrame
                  icon={icon}
                  label={heading}
                  items={sectionVideos}
                />
              </section>
            );
          })}
        </div>

        {extraVideos.length > 0 && (
          <section aria-labelledby="extra-demos-title" className="mt-12 sm:mt-16">
            <h2 id="extra-demos-title" className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("site.demo.moreDemos", { defaultValue: "Más demos en video" })}
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {extraVideos.map((video) => (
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

        <ServiceContactBanner service={line.key} />
      </div>
    </div>
  );
}
