import { CONTACT_EMAIL, CONTACT_SOCIALS, WHATSAPP_NUMBER } from "../utils/contact";

const ENV_SITE_URL = (import.meta.env.VITE_SITE_URL || "").trim().replace(/\/+$/, "");

export function getSiteUrl() {
  if (ENV_SITE_URL) return ENV_SITE_URL;
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "https://1lumen.dev";
}

export const SITE_URL = getSiteUrl();
export const SITE_NAME = "Lumen";
export const DEFAULT_OG_IMAGE = "/og-lumen.png";

export const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || "").trim();
export const CF_BEACON_TOKEN = (import.meta.env.VITE_CF_BEACON_TOKEN || "").trim();
export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || "").trim();
export const GOOGLE_BUSINESS_URL = (import.meta.env.VITE_GOOGLE_BUSINESS_URL || "").trim();

export const LEGAL_ENTITY = {
  brand: "Lumen — Software & Web Studio",
  representatives: "Yoel Bulacia e Isabel Vaquera",
  city: "Santa Cruz de la Sierra",
  region: "Santa Cruz",
  country: "Bolivia",
  countryCode: "BO",
  email: CONTACT_EMAIL,
  phone: WHATSAPP_NUMBER,
};

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function buildOrganizationGraph(lang = "es") {
  const baseUrl = getSiteUrl();
  const isSpanish = lang.startsWith("es");
  const sameAs = [
    ...CONTACT_SOCIALS.map(({ url }) => url),
    ...(GOOGLE_BUSINESS_URL ? [GOOGLE_BUSINESS_URL] : []),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${baseUrl}/#organization`,
        name: "Lumen",
        alternateName: "Lumen — Software & Web Studio",
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${baseUrl}${DEFAULT_OG_IMAGE}`,
        description: isSpanish
          ? "Estudio de software, desarrollo web a medida, Lumen POS y marketing digital en Santa Cruz de la Sierra, Bolivia."
          : "Software studio building custom websites, web apps, Lumen POS, and digital marketing from Santa Cruz de la Sierra, Bolivia.",
        email: CONTACT_EMAIL,
        telephone: WHATSAPP_NUMBER.replace(/\s+/g, ""),
        priceRange: "$$",
        address: {
          "@type": "PostalAddress",
          addressLocality: LEGAL_ENTITY.city,
          addressRegion: LEGAL_ENTITY.region,
          addressCountry: LEGAL_ENTITY.countryCode,
        },
        areaServed: [
          { "@type": "City", name: LEGAL_ENTITY.city },
          { "@type": "Country", name: LEGAL_ENTITY.country },
        ],
        founder: [
          { "@type": "Person", name: "Yoel Bulacia", jobTitle: "Lead Developer" },
          { "@type": "Person", name: "Isabel Vaquera", jobTitle: "Project Director" },
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: WHATSAPP_NUMBER.replace(/\s+/g, ""),
            email: CONTACT_EMAIL,
            contactType: "customer service",
            availableLanguage: ["Spanish", "English"],
          },
        ],
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Lumen — Software & Web Studio",
        inLanguage: ["es", "en"],
        publisher: { "@id": `${baseUrl}/#organization` },
      },
    ],
  };
}

export function buildBreadcrumbSchema(items) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path ? `${baseUrl}${item.path}` : baseUrl,
    })),
  };
}
