import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Github,
  Code2,
  Star,
  ChevronRight,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import SeoHead from "./SeoHead";
import { absoluteUrl, buildBreadcrumbSchema } from "../config/site";
import { projects as staticProjects } from "../data/projects";
import { isSupabaseConfigured } from "../supabase";
import { fetchPublicProjectBySlug } from "../utils/cms";
import { PROJECTS_PATH } from "../utils/navigation";

const ProjectDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const initialProject = staticProjects.find(({ id }) => id === slug) || null;
  const [project, setProject] = useState(initialProject);
  const [loading, setLoading] = useState(isSupabaseConfigured && !initialProject);

  useEffect(() => {
    const localMatch = staticProjects.find(({ id }) => id === slug) || null;
    setProject(localMatch);
    if (!isSupabaseConfigured) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(!localMatch);
    fetchPublicProjectBySlug(slug).then((loaded) => {
      if (!active) return;
      setProject(loaded);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[65svh] bg-slate-50 flex items-center justify-center p-6">
        <p role="status" className="text-sm font-semibold text-slate-600">
          {t("projectDetail.loading")}
        </p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <SeoHead
          title={`${t("notFound.title")} | Lumen`}
          description={t("notFound.description")}
          noindex
        />
        <div className="text-center max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-4">
          <h1 className="text-2xl font-bold text-slate-900">Proyecto no encontrado</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            No se pudo encontrar la información para el proyecto solicitado.
          </p>
          <div className="pt-2">
            <Link
              to={PROJECTS_PATH}
              className="inline-flex min-h-11 items-center justify-center px-6 py-2.5 bg-slate-900 text-white rounded-xl font-semibold text-sm hover:bg-slate-800 transition-colors"
            >
              {t("projectDetail.projects")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { title, description, image, repoUrl, liveUrl, techStack = [], features = [] } = project;
  const projectPath = `/project/${slug}`;
  const metaDescription = description
    ? description.slice(0, 155)
    : `Proyecto ${title} desarrollado por Lumen — Software & Web Studio.`;

  const projectSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: title,
      description,
      url: absoluteUrl(projectPath),
      image: image ? absoluteUrl(image) : undefined,
      creator: { "@type": "Organization", name: "Lumen", url: absoluteUrl("/") },
      keywords: techStack.join(", "),
    },
    buildBreadcrumbSchema([
      { name: t("nav.home"), path: "/" },
      { name: t("projectDetail.projects"), path: PROJECTS_PATH },
      { name: title, path: projectPath },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={`${title} | Lumen`}
        description={metaDescription}
        path={projectPath}
        image={image}
        imageAlt={t("site.projects.imageAlt", { title })}
        jsonLd={projectSchemas}
      />

      <div className="min-h-screen bg-slate-50 text-slate-900 py-8 md:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-8 md:mb-12 pb-5 border-b border-slate-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex min-h-10 items-center gap-2 px-4 py-2 bg-white hover:bg-slate-900 hover:text-white text-slate-800 rounded-xl border border-slate-300 hover:border-slate-900 shadow-xs hover:shadow-sm font-semibold text-sm transition-all duration-200 cursor-pointer group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              <span>{t("projectDetail.back")}</span>
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 font-medium truncate">
              <Link to={PROJECTS_PATH} className="hover:text-slate-900 underline-offset-4 hover:underline transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900">
                {t("projectDetail.projects")}
              </Link>
              <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
              <span aria-current="page" className="text-slate-900 font-bold truncate">
                {title}
              </span>
            </nav>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-200/80 border border-slate-300/80 px-3.5 py-1 rounded-full inline-block mb-3">
                  Lumen Portfolio
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {title}
                </h1>
              </div>

              <div>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal whitespace-pre-line">
                  {description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3 p-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
                    <Code2 aria-hidden="true" className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-slate-900">
                      {techStack.length}
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      {t("projectDetail.technologies")}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 shrink-0">
                    <Layers aria-hidden="true" className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-slate-900">
                      {features.length}
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                      {t("projectDetail.keyFeatures")}
                    </div>
                  </div>
                </div>
              </div>

              {(repoUrl || liveUrl) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {repoUrl && (
                    <a
                      href={repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2.5 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      <Github aria-hidden="true" className="w-4 h-4" />
                      <span>{t("projectDetail.viewCode")}</span>
                    </a>
                  )}
                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      <ArrowUpRight aria-hidden="true" className="w-4 h-4" />
                      <span>{t("site.projects.visitLink")}</span>
                    </a>
                  )}
                </div>
              )}

              <div className="space-y-3 pt-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                  <Code2 aria-hidden="true" className="w-4 h-4 text-slate-900" />
                  <span>{t("projectDetail.technologiesUsed")}</span>
                </h2>

                {techStack.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {techStack.map((tech, index) => (
                      <span
                        key={index}
                        className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-800 rounded-xl text-xs sm:text-sm font-semibold shadow-xs"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">
                    {t("projectDetail.noTechnologies")}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {image ? (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-lg">
                  <img
                    src={image}
                    alt={t("site.projects.imageAlt", { title })}
                    width="1280"
                    height="720"
                    decoding="async"
                    className="w-full h-auto object-cover max-h-[460px]"
                  />
                </div>
              ) : null}

              <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2.5">
                  <Star aria-hidden="true" className="w-4 h-4 text-slate-900 fill-slate-900" />
                  <span>{t("projectDetail.featuredCapabilities")}</span>
                </h2>

                {features.length > 0 ? (
                  <ul className="space-y-3">
                    {features.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 font-medium"
                      >
                        <div className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5" />
                        </div>
                        <span className="leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-600">
                    {t("projectDetail.noFeatures")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectDetails;
