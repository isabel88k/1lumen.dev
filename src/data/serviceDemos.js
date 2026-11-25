export const SERVICE_VIDEO_SLOTS = {
  pos: {
    label: "Lumen POS",
    sections: [
      { key: "pos-hero", label: "Vista principal de Lumen POS" },
      { key: "extra", label: "Video adicional en Lumen POS" },
    ],
  },
  web: {
    label: "Web",
    sections: [
      { key: "corporativos", label: "Sitios Web Corporativos" },
      { key: "landing", label: "Landing Pages de Conversión" },
      { key: "ecommerce", label: "Tiendas Online" },
      { key: "catalogo-whatsapp", label: "Catálogo Ligero por WhatsApp" },
      { key: "extra", label: "Video adicional en Web" },
    ],
  },
  apps: {
    label: "Apps",
    sections: [
      { key: "medida", label: "Apps y Software a Medida" },
      { key: "crm", label: "Paneles Internos y CRM" },
      { key: "reservas", label: "Sistemas de Reservas y Citas" },
      { key: "extra", label: "Video adicional en Apps" },
    ],
  },
  marketing: {
    label: "Marketing",
    sections: [
      { key: "redes", label: "Gestión de Redes Sociales" },
      { key: "seo-ads", label: "SEO & Google Ads" },
      { key: "branding", label: "Diseño Gráfico & Branding" },
      { key: "audiovisual", label: "Fotografía y Video" },
      { key: "extra", label: "Video adicional en Marketing" },
    ],
  },
};

export const DEFAULT_SERVICE_VIDEOS = [
  {
    id: "default-pos-hero",
    line_key: "pos",
    section_key: "pos-hero",
    title: "Vista previa de Lumen POS",
    video_url: "",
    webm_url: "",
    poster_url: "/demos/lumen-pos-preview.webp",
    sort_order: 0,
  },
  {
    id: "default-web-corporativos",
    line_key: "web",
    section_key: "corporativos",
    title: "Sitios Web Corporativos",
    video_url: "/demos/web/corporativos.mp4",
    webm_url: "/demos/web/corporativos.webm",
    poster_url: "/demos/web/corporativos-poster.webp",
    sort_order: 0,
  },
  {
    id: "default-web-landing",
    line_key: "web",
    section_key: "landing",
    title: "Landing Pages de Conversión",
    video_url: "/demos/web/landing.mp4",
    webm_url: "/demos/web/landing.webm",
    poster_url: "/demos/web/landing-poster.webp",
    sort_order: 1,
  },
  {
    id: "default-web-ecommerce",
    line_key: "web",
    section_key: "ecommerce",
    title: "Tiendas Online",
    video_url: "/demos/web/TiendaOnline.mp4",
    webm_url: "/demos/web/TiendaOnline.webm",
    poster_url: "/demos/web/TiendaOnline-poster.webp",
    sort_order: 2,
  },
  {
    id: "default-web-catalogo-whatsapp",
    line_key: "web",
    section_key: "catalogo-whatsapp",
    title: "Catálogo Ligero por WhatsApp",
    video_url: "/demos/web/wpp.mp4",
    webm_url: "/demos/web/wpp.webm",
    poster_url: "/demos/web/wpp-poster.webp",
    sort_order: 3,
  },
  {
    id: "default-apps-medida",
    line_key: "apps",
    section_key: "medida",
    title: "Apps y Software a Medida",
    video_url: "/demos/apps/Medida.mp4",
    webm_url: "/demos/apps/Medida.webm",
    poster_url: "/demos/apps/Medida-poster.webp",
    sort_order: 0,
  },
  {
    id: "default-apps-crm",
    line_key: "apps",
    section_key: "crm",
    title: "Paneles Internos y CRM",
    video_url: "/demos/apps/Software.mp4",
    webm_url: "/demos/apps/Software.webm",
    poster_url: "/demos/apps/Software-poster.webp",
    sort_order: 1,
  },
  {
    id: "default-apps-reservas",
    line_key: "apps",
    section_key: "reservas",
    title: "Sistemas de Reservas y Citas",
    video_url: "/demos/apps/SistemasReserva.mp4",
    webm_url: "/demos/apps/SistemasReserva.webm",
    poster_url: "/demos/apps/SistemasReserva-poster.webp",
    sort_order: 2,
  },
];

export function getSectionLabel(lineKey, sectionKey) {
  const line = SERVICE_VIDEO_SLOTS[lineKey];
  const found = line?.sections.find((section) => section.key === sectionKey);
  return found?.label || sectionKey;
}
