/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useCallback, useEffect, useId, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderGit2,
  Github,
  ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AdminDialog, ConfirmDialog } from "../../components/AdminDialog";
import { projects as starterProjects } from "../../data/projects";
import { supabase } from "../../supabase";
import { invalidateCmsCache, sanitizeStorageFileName } from "../../utils/cms";
import { toSlug } from "../../utils/slug";

const CATEGORIES = [
  { key: "pos", label: "Lumen POS" },
  { key: "web", label: "Web" },
  { key: "apps", label: "Apps" },
  { key: "marketing", label: "Marketing" },
];

const FIELD =
  "field-validate mt-1.5 min-h-11 w-full rounded-xl border border-[#738291] bg-white px-3.5 py-2.5 text-base text-lumen-dark placeholder:text-lumen-dark/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lumen-dark";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function categoryLabel(key) {
  return CATEGORIES.find((item) => item.key === key)?.label || key || "Web";
}

function ProjectForm({ initial, onSubmit, onCancel, submitLabel, saving }) {
  const idPrefix = useId();
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [form, setForm] = useState({
    title: initial?.title || "",
    slug: initial?.slug || (initial?.title ? toSlug(initial.title) : ""),
    category: initial?.category || "web",
    description: initial?.description || "",
    techStack: Array.isArray(initial?.tech_stack) ? initial.tech_stack.join(", ") : "",
    features: Array.isArray(initial?.features) ? initial.features.join(", ") : "",
    link: initial?.link || "",
    github: initial?.github || "",
    imgUrl: initial?.img || "",
    sortOrder: initial?.sort_order ?? 0,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial?.img || "");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const updateField = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !slugTouched) {
        next.slug = toSlug(value);
      }
      return next;
    });
  };

  const handleFileChange = (event) => {
    setLocalError("");
    const picked = event.target.files?.[0];
    if (!picked) return;
    if (picked.size > MAX_IMAGE_BYTES) {
      setLocalError("La imagen supera el límite de 10 MB. Comprímela antes de subirla.");
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const clearImage = () => {
    setFile(null);
    setPreview("");
    setForm((prev) => ({ ...prev, imgUrl: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLocalError("");
    if (!form.title.trim()) {
      setLocalError("El título del proyecto es obligatorio.");
      return;
    }
    onSubmit(form, file);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${idPrefix}-title`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Título del proyecto *
          </label>
          <input
            id={`${idPrefix}-title`}
            type="text"
            required
            autoFocus
            value={form.title}
            onChange={updateField("title")}
            placeholder="Ej. Triamedic"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-slug`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Slug (URL pública)
          </label>
          <input
            id={`${idPrefix}-slug`}
            type="text"
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              setForm((prev) => ({ ...prev, slug: toSlug(event.target.value) }));
            }}
            placeholder="triamedic"
            className={FIELD}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${idPrefix}-category`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
              Categoría *
            </label>
            <select
              id={`${idPrefix}-category`}
              value={form.category}
              onChange={updateField("category")}
              required
              className={FIELD}
            >
              {CATEGORIES.map(({ key, label }) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-order`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
              Orden
            </label>
            <input
              id={`${idPrefix}-order`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={String(form.sortOrder)}
              onChange={(event) => {
                const digits = event.target.value.replace(/[^0-9]/g, "");
                setForm((prev) => ({ ...prev, sortOrder: digits === "" ? 0 : Number(digits) }));
              }}
              className={FIELD}
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${idPrefix}-description`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Descripción *
          </label>
          <textarea
            id={`${idPrefix}-description`}
            rows={3}
            required
            value={form.description}
            onChange={updateField("description")}
            placeholder="Explica qué resuelve este proyecto y qué resultado logró para el cliente…"
            className={`${FIELD} block resize-y`}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-tech`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Tecnologías (separadas por coma)
          </label>
          <input
            id={`${idPrefix}-tech`}
            type="text"
            value={form.techStack}
            onChange={updateField("techStack")}
            placeholder="React, Django, PostgreSQL"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-features`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Funcionalidades clave (separadas por coma)
          </label>
          <input
            id={`${idPrefix}-features`}
            type="text"
            value={form.features}
            onChange={updateField("features")}
            placeholder="Registro de pacientes, Historial clínico"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-link`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            URL del sitio en vivo (opcional)
          </label>
          <input
            id={`${idPrefix}-link`}
            type="url"
            value={form.link}
            onChange={updateField("link")}
            placeholder="https://proyecto.com"
            className={FIELD}
          />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-github`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            URL de GitHub (opcional)
          </label>
          <input
            id={`${idPrefix}-github`}
            type="url"
            value={form.github}
            onChange={updateField("github")}
            placeholder="https://github.com/usuario/repo"
            className={FIELD}
          />
        </div>

        <div className="space-y-2.5 sm:col-span-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Imagen de portada
          </span>
          <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#738291] bg-lumen-snow p-4 sm:flex-row sm:items-center">
            {preview ? (
              <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl border border-lumen-ice bg-white">
                <img src={preview} alt="Vista previa" className="size-full object-cover" />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Quitar imagen"
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-[#141517]/85 text-white hover:bg-red-700"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            ) : (
              <div className="grid h-20 w-36 shrink-0 place-items-center rounded-xl border border-lumen-ice bg-white text-lumen-dark/45">
                <ImageIcon aria-hidden="true" className="size-6" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <label
                htmlFor={`${idPrefix}-file`}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#141517] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-lumen-dark focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lumen-dark"
              >
                <Upload aria-hidden="true" className="size-3.5 text-lumen-lime" />
                <span>{preview ? "Cambiar archivo" : "Subir imagen (WebP, PNG, JPG)"}</span>
                <input
                  id={`${idPrefix}-file`}
                  type="file"
                  accept="image/webp,image/png,image/jpeg,image/avif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <div>
                <label htmlFor={`${idPrefix}-imgurl`} className="sr-only">
                  O pegar URL de imagen
                </label>
                <input
                  id={`${idPrefix}-imgurl`}
                  type="text"
                  value={form.imgUrl}
                  onChange={(event) => {
                    const url = event.target.value;
                    setFile(null);
                    setForm((prev) => ({ ...prev, imgUrl: url }));
                    setPreview(url);
                  }}
                  placeholder="O pega una ruta /proyectos/mi-imagen.webp o URL https://..."
                  className="min-h-10 w-full rounded-xl border border-[#738291] bg-white px-3 py-1.5 text-sm text-lumen-dark placeholder:text-lumen-dark/55"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {localError && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-700/30 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{localError}</span>
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-lumen-ice pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#738291] bg-white px-4 py-2 text-sm font-semibold text-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-lumen-lime px-5 py-2 text-sm font-bold text-lumen-dark transition-colors hover:bg-lumen-ice disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          <Upload aria-hidden="true" className="size-4" />
          <span>{saving ? "Guardando…" : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showNotice = (type, text) => {
    setFeedback({ type, text });
  };

  const fetchProjects = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setFeedback({ type: "error", text: `No se pudieron cargar los proyectos: ${error.message}` });
    } else {
      setProjects(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const uploadImage = async (file) => {
    const fileName = sanitizeStorageFileName(file.name);
    const { error: uploadError } = await supabase.storage
      .from("project-images")
      .upload(fileName, file, { cacheControl: "3600", upsert: false });

    if (uploadError) {
      showNotice("error", `Error al subir imagen: ${uploadError.message}`);
      return null;
    }

    const { data } = supabase.storage.from("project-images").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const buildPayload = (form, imgUrl) => ({
    title: form.title.trim(),
    slug: toSlug(form.slug.trim() || form.title.trim()),
    category: form.category,
    description: form.description.trim(),
    img: imgUrl,
    tech_stack: form.techStack.split(",").map((s) => s.trim()).filter(Boolean),
    features: form.features.split(",").map((s) => s.trim()).filter(Boolean),
    link: form.link.trim(),
    github: form.github.trim(),
    sort_order: Number(form.sortOrder) || 0,
  });

  const handleCreate = async (form, file) => {
    setSaving(true);
    setFeedback(null);

    let imgUrl = form.imgUrl.trim();
    if (file) {
      const uploaded = await uploadImage(file);
      if (uploaded === null) {
        setSaving(false);
        return;
      }
      imgUrl = uploaded;
    }

    const { error } = await supabase.from("projects").insert(buildPayload(form, imgUrl));
    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo guardar el proyecto: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setShowCreate(false);
    showNotice("success", "Proyecto añadido correctamente. Ya está visible en tu sitio.");
    fetchProjects();
  };

  const handleEdit = async (form, file) => {
    setSaving(true);
    setFeedback(null);

    let imgUrl = form.imgUrl.trim();
    if (file) {
      const uploaded = await uploadImage(file);
      if (uploaded === null) {
        setSaving(false);
        return;
      }
      imgUrl = uploaded;
    }

    const { error } = await supabase
      .from("projects")
      .update(buildPayload(form, imgUrl))
      .eq("id", editProject.id);

    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo actualizar el proyecto: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setEditProject(null);
    showNotice("success", "Proyecto actualizado correctamente.");
    fetchProjects();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback(null);

    const { error } = await supabase.from("projects").delete().eq("id", deleteTarget.id);
    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo eliminar el proyecto: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setDeleteTarget(null);
    showNotice("success", "Proyecto eliminado.");
    fetchProjects();
  };

  const handleImportStarter = async () => {
    setSeeding(true);
    setFeedback(null);
    const rows = starterProjects.map((project, index) => ({
      slug: project.id,
      title: project.title,
      category: project.category,
      description: project.description,
      img: project.image,
      tech_stack: project.techStack || [],
      features: project.features || [],
      link: project.liveUrl || "",
      github: project.repoUrl || "",
      sort_order: index,
    }));

    const { error } = await supabase.from("projects").upsert(rows, { onConflict: "slug" });
    setSeeding(false);

    if (error) {
      showNotice("error", `No se pudieron importar los proyectos iniciales: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    showNotice("success", "Se importaron los 3 proyectos actuales de Lumen.");
    fetchProjects();
  };

  const filtered = projects.filter((project) => {
    if (filterCategory !== "all" && project.category !== filterCategory) return false;
    if (!query.trim()) return true;
    const needle = query.toLowerCase();
    return (
      project.title?.toLowerCase().includes(needle) ||
      project.description?.toLowerCase().includes(needle) ||
      (project.tech_stack || []).some((tech) => tech.toLowerCase().includes(needle))
    );
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#141517] text-lumen-lime">
            <FolderGit2 aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Proyectos</h1>
            <p className="text-xs font-medium text-lumen-dark/70 sm:text-sm">
              {loading ? "Cargando…" : `${projects.length} proyectos publicados en Supabase`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumen-lime px-4 py-2.5 text-sm font-bold text-lumen-dark shadow-sm transition-colors hover:bg-lumen-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>Nuevo proyecto</span>
        </button>
      </header>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "error"
              ? "border-red-700/30 bg-red-50 text-red-900"
              : "border-emerald-700/25 bg-emerald-50 text-emerald-950"
          }`}
        >
          <span className="flex items-start gap-2">
            {feedback.type === "error" ? (
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            ) : (
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar aviso"
            className="grid size-7 shrink-0 place-items-center rounded-lg hover:bg-black/5"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-lumen-ice bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-1.5">
          {[{ key: "all", label: "Todos" }, ...CATEGORIES].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filterCategory === key}
              onClick={() => setFilterCategory(key)}
              className="min-h-9 rounded-xl border border-lumen-ice bg-lumen-snow px-3 py-1.5 text-xs font-semibold text-lumen-dark transition-colors hover:border-lumen-dark aria-pressed:border-[#141517] aria-pressed:bg-[#141517] aria-pressed:text-lumen-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
            >
              {label}
            </button>
          ))}
        </div>

        <search className="relative w-full sm:max-w-xs">
          <label htmlFor="admin-project-search" className="sr-only">
            Buscar proyectos
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-lumen-dark/55" />
          <input
            id="admin-project-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nombre o tecnología…"
            className="min-h-10 w-full rounded-xl border border-[#738291] bg-white pl-9 pr-3 text-sm text-lumen-dark placeholder:text-lumen-dark/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
          />
        </search>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-2xl border border-lumen-ice bg-white p-4" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-3xl border border-lumen-ice bg-white p-10 text-center">
          <FolderGit2 aria-hidden="true" className="mx-auto size-10 text-lumen-dark/40" />
          <h2 className="mt-3 font-display text-lg font-extrabold">Aún no hay proyectos en Supabase</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-lumen-dark/75">
            Puedes crear un proyecto nuevo o importar los 3 proyectos actuales de Lumen para editarlos desde aquí.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleImportStarter}
              disabled={seeding}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#141517] px-4 py-2.5 text-sm font-bold text-white hover:bg-lumen-dark disabled:opacity-60"
            >
              <Download aria-hidden="true" className="size-4 text-lumen-lime" />
              <span>{seeding ? "Importando…" : "Importar los 3 proyectos actuales"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumen-lime px-4 py-2.5 text-sm font-bold text-lumen-dark hover:bg-lumen-ice"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Crear proyecto desde cero</span>
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <p role="status" className="rounded-2xl border border-lumen-ice bg-white p-8 text-center text-sm text-lumen-dark/75">
          No hay proyectos que coincidan con tu filtro.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <li
              key={project.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-lumen-ice bg-white shadow-sm"
            >
              <div className="relative aspect-video bg-lumen-snow">
                {project.img ? (
                  <img
                    src={project.img}
                    alt={project.title}
                    width="640"
                    height="360"
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="grid size-full place-items-center text-lumen-dark/35">
                    <ImageIcon aria-hidden="true" className="size-8" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-[#141517]/90 px-2.5 py-1 text-[11px] font-bold text-lumen-lime">
                  {categoryLabel(project.category)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-base font-extrabold text-lumen-dark">{project.title}</h2>
                {project.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-lumen-dark/75">
                    {project.description}
                  </p>
                )}
                {project.tech_stack?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-lumen-ice bg-lumen-snow px-2 py-0.5 text-[11px] font-semibold text-lumen-dark"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-lumen-ice pt-3.5 mt-4">
                  <div className="flex items-center gap-1.5">
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir sitio de ${project.title}`}
                        className="grid size-9 place-items-center rounded-lg border border-lumen-ice text-lumen-dark hover:border-lumen-dark"
                      >
                        <ExternalLink aria-hidden="true" className="size-4" />
                      </a>
                    )}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Abrir GitHub de ${project.title}`}
                        className="grid size-9 place-items-center rounded-lg border border-lumen-ice text-lumen-dark hover:border-lumen-dark"
                      >
                        <Github aria-hidden="true" className="size-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditProject(project)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#738291] bg-white px-3 py-1.5 text-xs font-bold text-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-700/35 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminDialog open={showCreate} title="Añadir nuevo proyecto" onClose={() => setShowCreate(false)}>
        <ProjectForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
          submitLabel="Guardar proyecto"
          saving={saving}
        />
      </AdminDialog>

      <AdminDialog
        open={Boolean(editProject)}
        title="Editar proyecto"
        onClose={() => setEditProject(null)}
      >
        {editProject && (
          <ProjectForm
            key={editProject.id}
            initial={editProject}
            onSubmit={handleEdit}
            onCancel={() => setEditProject(null)}
            submitLabel="Guardar cambios"
            saving={saving}
          />
        )}
      </AdminDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar proyecto"
        message={`¿Seguro que quieres eliminar «${deleteTarget?.title || ""}»? Esta acción lo quitará del portafolio público inmediatamente.`}
        confirmLabel="Sí, eliminar"
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
