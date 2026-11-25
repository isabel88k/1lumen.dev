import { useTranslation } from "react-i18next";
import { useOutletContext } from "react-router-dom";
import ProjectGallery from "../components/ProjectGallery";
import SeoHead from "../components/SeoHead";
import { absoluteUrl, buildBreadcrumbSchema } from "../config/site";
import { projects } from "../data/projects";
import { PROJECTS_PATH } from "../utils/navigation";

export default function PublicProjects() {
  const { t } = useTranslation();
  const { openContact } = useOutletContext();

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: t("site.projects.heading"),
      description: t("seo.projectsDescription"),
      url: absoluteUrl(PROJECTS_PATH),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: absoluteUrl(`/project/${project.id}`),
        })),
      },
    },
    buildBreadcrumbSchema([
      { name: t("nav.home"), path: "/" },
      { name: t("site.projects.title"), path: PROJECTS_PATH },
    ]),
  ];

  return (
    <section aria-labelledby="public-projects-title" className="min-h-[65svh] bg-white px-[5%] pb-20 pt-32 text-lumen-dark sm:pb-28 sm:pt-40 xl:px-14">
      <SeoHead
        title={t("seo.projectsTitle")}
        description={t("seo.projectsDescription")}
        path={PROJECTS_PATH}
        jsonLd={schemas}
      />
      <div className="mx-auto max-w-6xl">
        <h1 id="public-projects-title" className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">{t("site.projects.heading")}</h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-lumen-dark/80 sm:text-lg">{t("site.projects.intro")}</p>
        <div className="mt-8">
          <ProjectGallery onQuote={({ title, category }) => openContact({
            service: category === "uncategorized" ? "other" : category,
            message: t("site.projects.quoteMessage", { title }),
          })} />
        </div>
      </div>
    </section>
  );
}
