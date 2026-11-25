/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, FolderGit2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ImageWithSkeleton from "./ImageWithSkeleton";
import { projects as staticProjects } from "../data/projects";
import { isSupabaseConfigured } from "../supabase";
import { fetchPublicProjects } from "../utils/cms";
import { SERVICE_LINES } from "../utils/navigation";

const CATEGORIES = ["all", ...SERVICE_LINES.map(({ key }) => key)];

/** @param {{ limit?: number, onQuote?: (project: { title: string, category: string }) => void }} props */
export default function ProjectGallery({ limit, onQuote }) {
  const { t } = useTranslation();
  const [items, setItems] = useState(staticProjects);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [failedImages, setFailedImages] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let active = true;
    fetchPublicProjects().then((loaded) => {
      if (!active) return;
      setItems(loaded);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const visible = (
    categoryFilter === "all" ? items : items.filter(({ category }) => category === categoryFilter)
  ).slice(0, limit);
  const emptyStatus = items.length ? "emptyCategory" : "empty";
  const categoryLabel = (id) => {
    if (id === "all") return t("site.projects.all");
    const valid = SERVICE_LINES.some((line) => line.key === id);
    return valid ? t(`site.lines.${id}.title`) : t("site.projects.uncategorized");
  };

  return (
    <>
      {onQuote && (
        <div role="group" aria-label={t("site.projects.filterLabel")} className="mb-6 flex flex-wrap gap-2 sm:mb-8">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={categoryFilter === category}
              onClick={() => setCategoryFilter(category)}
              className="min-h-10 rounded-full border border-lumen-ice bg-white px-3.5 py-2 text-sm font-semibold transition-colors hover:border-lumen-dark aria-pressed:border-[#141517] aria-pressed:bg-[#141517] aria-pressed:text-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
            >
              {categoryLabel(category)}
            </button>
          ))}
        </div>
      )}
      {loading && items.length === 0 ? (
        <p role="status" className="rounded-2xl border border-lumen-ice bg-lumen-snow px-5 py-6 text-sm text-lumen-dark/75">
          {t("site.projects.loading")}
        </p>
      ) : !visible.length ? (
        <p role="status" className="rounded-2xl border border-lumen-ice bg-lumen-snow px-5 py-6 text-sm leading-relaxed text-lumen-dark/75">
          {t(`site.projects.${emptyStatus}`)}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ id, title, image, category, description, liveUrl }) => {
            const showImage = Boolean(image && !failedImages.includes(image));
            return (
              <li key={id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-lumen-ice bg-white">
                <Link to={`/project/${id}`} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lumen-dark">
                  {showImage ? (
                    <ImageWithSkeleton
                      src={image}
                      alt={t("site.projects.imageAlt", { title })}
                      onError={() => setFailedImages((previous) => [...previous, image])}
                    />
                  ) : (
                    <div className="grid aspect-video place-items-center bg-lumen-snow text-lumen-dark/50">
                      <FolderGit2 aria-hidden="true" className="size-8" />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-lumen-dark/70">{categoryLabel(category)}</span>
                      <span className="mt-0.5 block break-words text-sm font-bold">{title}</span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-lumen-dark" />
                  </div>
                </Link>
                <div className="flex flex-1 flex-col items-start gap-4 px-4 pb-4">
                  <p className="whitespace-pre-line break-words text-sm leading-relaxed text-lumen-dark/80">{description}</p>
                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("site.projects.visit", { title })}
                      className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-lumen-dark underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                    >
                      {t("site.projects.visitLink")}<ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                    </a>
                  )}
                  {onQuote && (
                    <button
                      type="button"
                      onClick={() => onQuote({ title, category })}
                      className="mt-auto inline-flex min-h-10 items-center gap-2 rounded-xl bg-lumen-lime px-3 py-2 text-left text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                    >
                      {t("site.projects.quote")}<ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
