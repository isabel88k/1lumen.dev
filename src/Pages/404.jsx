import { ArrowLeft, ArrowUpRight, Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SeoHead from "../components/SeoHead";
import { PROJECTS_PATH, SERVICE_LINES } from "../utils/navigation";

export default function NotFoundPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-[5%] py-16 text-lumen-dark">
      <SeoHead
        title={`${t("notFound.title")} | Lumen`}
        description={t("notFound.description")}
        noindex
      />

      <div className="w-full max-w-xl rounded-3xl border border-lumen-ice bg-lumen-snow p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#141517]">
          <img
            src="/lumen-star.png"
            alt=""
            width="28"
            height="28"
            className="size-7 object-contain invert"
          />
        </div>

        <p className="mt-5 font-display text-xs font-extrabold uppercase tracking-[0.2em] text-lumen-dark/70">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          {t("notFound.title")}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-lumen-dark/80 sm:text-base">
          {t("notFound.description")}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-lumen-lime px-5 py-3 text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
          >
            <Home aria-hidden="true" className="size-4" />
            {t("notFound.goHome")}
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#738291] bg-white px-5 py-3 text-sm font-semibold text-lumen-dark transition-colors hover:bg-lumen-ice/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t("notFound.goBack")}
          </button>
        </div>

        <nav aria-label={t("notFound.quickLinks")} className="mt-8 border-t border-lumen-ice pt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-lumen-dark/70">
            {t("notFound.quickLinks")}
          </p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {SERVICE_LINES.map(({ key, path }) => (
              <li key={key}>
                <Link
                  to={path}
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-lumen-ice bg-white px-3 py-1.5 text-xs font-semibold text-lumen-dark hover:border-lumen-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
                >
                  {t(`site.lines.${key}.title`)}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                to={PROJECTS_PATH}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-lumen-ice bg-white px-3 py-1.5 text-xs font-semibold text-lumen-dark hover:border-lumen-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
              >
                {t("site.projects.title")}
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </main>
  );
}
