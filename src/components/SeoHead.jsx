/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "../config/site";

/**
 * @param {{
 *   title: string,
 *   description?: string,
 *   path?: string,
 *   image?: string,
 *   imageAlt?: string,
 *   type?: string,
 *   noindex?: boolean,
 *   jsonLd?: object | object[] | null,
 * }} props
 */
export default function SeoHead({
  title,
  description = "",
  path = "/",
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  type = "website",
  noindex = false,
  jsonLd = null,
}) {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language || "es").startsWith("en") ? "en" : "es";
  const locale = lang === "en" ? "en_US" : "es_BO";
  const alternateLocale = lang === "en" ? "es_BO" : "en_US";
  const canonicalUrl = absoluteUrl(path);
  const ogImageUrl = absoluteUrl(image || DEFAULT_OG_IMAGE);
  const resolvedAlt = imageAlt || title;
  const schemas = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];

  return (
    <Helmet htmlAttributes={{ lang }}>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <meta
        name="robots"
        content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1"}
      />
      {!noindex && <link rel="canonical" href={canonicalUrl} />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={locale} />
      <meta property="og:locale:alternate" content={alternateLocale} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={resolvedAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:image:alt" content={resolvedAlt} />

      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
