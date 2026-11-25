import { useState } from "react";
import { Routes, Route, Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, Film, FolderGit2, LogOut, Menu, X } from "lucide-react";
import SeoHead from "../components/SeoHead";
import { supabase } from "../supabase";
import Projects from "./dashboard/Projects";
import ServiceVideos from "./dashboard/ServiceVideos";

const NAV_ITEMS = [
  { to: "projects", label: "Proyectos", icon: FolderGit2 },
  { to: "videos", label: "Videos por apartado", icon: Film },
];

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    navigate("/login");
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col gap-6 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-lumen-lime text-lumen-dark">
            <img src="/lumen-star.png" alt="" width="22" height="22" className="size-5 object-contain" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold text-white">Panel Lumen</p>
            <p className="text-xs text-lumen-snow/70">Gestor de contenido</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Cerrar menú lateral"
          onClick={() => setSidebarOpen(false)}
          className="grid size-9 place-items-center rounded-lg text-lumen-snow/80 hover:bg-white/10 lg:hidden"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <nav aria-label="Navegación del panel" className="flex flex-1 flex-col gap-1.5">
        <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-widest text-lumen-snow/55">
          Secciones
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.pathname.includes(`/dashboard/${to}`);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-lime ${
                active
                  ? "bg-lumen-lime text-lumen-dark"
                  : "text-lumen-snow/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-lumen-snow/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
        >
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
          <span>Ver sitio público</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-lime"
        >
          <LogOut aria-hidden="true" className="size-4 shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-lumen-snow text-lumen-dark">
      <SeoHead title="Panel Admin | Lumen" description="Panel administrativo de Lumen." noindex />

      {sidebarOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-[#141517] text-lumen-snow lg:flex">
        {renderSidebar()}
      </aside>

      <aside
        aria-label="Menú lateral móvil"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#141517] text-lumen-snow transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebar()}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-lumen-ice bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            aria-label="Abrir menú del panel"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
            className="grid size-10 place-items-center rounded-xl border border-[#738291] bg-lumen-snow text-lumen-dark"
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>
          <span className="font-display text-sm font-extrabold">Panel Lumen</span>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-lumen-ice px-2.5 py-1.5 text-xs font-semibold text-lumen-dark"
          >
            Sitio
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<Navigate to="projects" replace />} />
            <Route path="projects" element={<Projects />} />
            <Route path="videos" element={<ServiceVideos />} />
            <Route path="*" element={<Navigate to="projects" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
