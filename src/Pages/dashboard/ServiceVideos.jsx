/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useCallback, useEffect, useId, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Film,
  ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { AdminDialog, ConfirmDialog } from "../../components/AdminDialog";
import {
  DEFAULT_SERVICE_VIDEOS,
  getSectionLabel,
  SERVICE_VIDEO_SLOTS,
} from "../../data/serviceDemos";
import { supabase } from "../../supabase";
import { getEmbedUrl, invalidateCmsCache, sanitizeStorageFileName } from "../../utils/cms";

const LINE_KEYS = Object.keys(SERVICE_VIDEO_SLOTS);
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_POSTER_BYTES = 10 * 1024 * 1024;

const FIELD =
  "field-validate mt-1.5 min-h-11 w-full rounded-xl border border-[#738291] bg-white px-3.5 py-2.5 text-base text-lumen-dark placeholder:text-lumen-dark/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lumen-dark";

function VideoPreviewBox({ videoUrl, webmUrl, posterUrl, title }) {
  const embed = getEmbedUrl(videoUrl);
  if (embed) {
    return (
      <iframe
        src={embed}
        title={title || "Vista previa de video"}
        loading="lazy"
        className="size-full border-0 bg-[#141517]"
        allowFullScreen
      />
    );
  }
  if (videoUrl || webmUrl) {
    return (
      <video
        key={`${videoUrl}|${webmUrl}`}
        controls
        muted
        playsInline
        preload="metadata"
        poster={posterUrl || undefined}
        className="size-full bg-[#141517] object-cover"
      >
        {webmUrl && <source src={webmUrl} type="video/webm" />}
        {videoUrl && <source src={videoUrl} type="video/mp4" />}
      </video>
    );
  }
  if (posterUrl) {
    return <img src={posterUrl} alt={title || "Portada"} className="size-full object-cover" />;
  }
  return (
    <div className="grid size-full place-items-center text-lumen-dark/40">
      <Video aria-hidden="true" className="size-8" />
    </div>
  );
}

function VideoForm({ initial, presetLine, presetSection, onSubmit, onCancel, submitLabel, saving }) {
  const idPrefix = useId();
  const initialLine = initial?.line_key || presetLine || "web";
  const defaultSections = SERVICE_VIDEO_SLOTS[initialLine]?.sections || [];
  const initialSection = initial?.section_key || presetSection || defaultSections[0]?.key || "extra";

  const [form, setForm] = useState({
    line_key: initialLine,
    section_key: initialSection,
    title: initial?.title || getSectionLabel(initialLine, initialSection),
    video_url: initial?.video_url || "",
    webm_url: initial?.webm_url || "",
    poster_url: initial?.poster_url || "",
    sort_order: initial?.sort_order ?? 0,
  });
  const [videoFile, setVideoFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [videoBlobUrl, setVideoBlobUrl] = useState("");
  const [posterBlobUrl, setPosterBlobUrl] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    return () => {
      if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
      if (posterBlobUrl) URL.revokeObjectURL(posterBlobUrl);
    };
  }, [videoBlobUrl, posterBlobUrl]);

  const sections = SERVICE_VIDEO_SLOTS[form.line_key]?.sections || [];

  const handleLineChange = (event) => {
    const nextLine = event.target.value;
    const firstSection = SERVICE_VIDEO_SLOTS[nextLine]?.sections[0]?.key || "extra";
    setForm((prev) => ({
      ...prev,
      line_key: nextLine,
      section_key: firstSection,
      title: initial ? prev.title : getSectionLabel(nextLine, firstSection),
    }));
  };

  const handleSectionChange = (event) => {
    const nextSection = event.target.value;
    setForm((prev) => ({
      ...prev,
      section_key: nextSection,
      title: initial ? prev.title : getSectionLabel(prev.line_key, nextSection),
    }));
  };

  const handleVideoFileChange = (event) => {
    setLocalError("");
    const picked = event.target.files?.[0];
    if (!picked) return;
    if (picked.size > MAX_VIDEO_BYTES) {
      setLocalError("El video supera los 50 MB (límite de Supabase Free). Comprímelo o pega un enlace de YouTube/Vimeo/URL directa.");
      return;
    }
    if (videoBlobUrl) URL.revokeObjectURL(videoBlobUrl);
    setVideoFile(picked);
    setVideoBlobUrl(URL.createObjectURL(picked));
  };

  const handlePosterFileChange = (event) => {
    setLocalError("");
    const picked = event.target.files?.[0];
    if (!picked) return;
    if (picked.size > MAX_POSTER_BYTES) {
      setLocalError("La imagen de portada supera los 10 MB.");
      return;
    }
    if (posterBlobUrl) URL.revokeObjectURL(posterBlobUrl);
    setPosterFile(picked);
    setPosterBlobUrl(URL.createObjectURL(picked));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setLocalError("");
    const hasMedia =
      Boolean(videoFile) ||
      Boolean(posterFile) ||
      Boolean(form.video_url.trim()) ||
      Boolean(form.webm_url.trim()) ||
      Boolean(form.poster_url.trim());

    if (!hasMedia) {
      setLocalError("Sube un archivo de video o pega una URL de video / portada antes de guardar.");
      return;
    }
    onSubmit(form, { videoFile, posterFile });
  };

  const previewVideo = videoBlobUrl || form.video_url;
  const previewPoster = posterBlobUrl || form.poster_url;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-line`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Apartado *
          </label>
          <select
            id={`${idPrefix}-line`}
            value={form.line_key}
            onChange={handleLineChange}
            required
            className={FIELD}
          >
            {LINE_KEYS.map((key) => (
              <option key={key} value={key}>{SERVICE_VIDEO_SLOTS[key].label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-section`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Subsección *
          </label>
          <select
            id={`${idPrefix}-section`}
            value={form.section_key}
            onChange={handleSectionChange}
            required
            className={FIELD}
          >
            {sections.map(({ key, label }) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-title`} className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Título del video *
          </label>
          <input
            id={`${idPrefix}-title`}
            type="text"
            required
            autoFocus
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Ej. Demo Tienda Online"
            className={FIELD}
          />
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
            value={String(form.sort_order)}
            onChange={(event) => {
              const digits = event.target.value.replace(/[^0-9]/g, "");
              setForm((prev) => ({ ...prev, sort_order: digits === "" ? 0 : Number(digits) }));
            }}
            className={FIELD}
          />
        </div>

        <div className="space-y-2.5 sm:col-span-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Archivo de video (MP4 / WebM) o URL (directa / YouTube / Vimeo)
          </span>

          <div className="rounded-2xl border border-dashed border-[#738291] bg-lumen-snow p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`${idPrefix}-video-file`}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#141517] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-lumen-dark"
              >
                <Upload aria-hidden="true" className="size-3.5 text-lumen-lime" />
                <span>{videoFile ? `Archivo: ${videoFile.name}` : "Subir video MP4 / WebM (máx. 50 MB)"}</span>
                <input
                  id={`${idPrefix}-video-file`}
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={handleVideoFileChange}
                  className="sr-only"
                />
              </label>

              {(videoFile || form.video_url) && (
                <button
                  type="button"
                  onClick={() => {
                    setVideoFile(null);
                    setVideoBlobUrl("");
                    setForm((prev) => ({ ...prev, video_url: "", webm_url: "" }));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-700/35 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-800 hover:bg-red-100"
                >
                  <X aria-hidden="true" className="size-3.5" />
                  Quitar video
                </button>
              )}
            </div>

            <div>
              <label htmlFor={`${idPrefix}-video-url`} className="sr-only">
                URL directa de video o enlace de YouTube/Vimeo
              </label>
              <input
                id={`${idPrefix}-video-url`}
                type="text"
                value={form.video_url}
                onChange={(event) => {
                  setVideoFile(null);
                  setVideoBlobUrl("");
                  setForm((prev) => ({ ...prev, video_url: event.target.value }));
                }}
                placeholder="O pega URL directa (/demos/..., https://...mp4) o enlace de YouTube / Vimeo"
                className="min-h-10 w-full rounded-xl border border-[#738291] bg-white px-3 py-1.5 text-sm text-lumen-dark placeholder:text-lumen-dark/55"
              />
            </div>

            <div>
              <label htmlFor={`${idPrefix}-webm-url`} className="block text-[11px] font-semibold text-lumen-dark/70">
                URL WebM opcional (para carga más liviana junto al MP4)
              </label>
              <input
                id={`${idPrefix}-webm-url`}
                type="text"
                value={form.webm_url}
                onChange={(event) => setForm((prev) => ({ ...prev, webm_url: event.target.value }))}
                placeholder="/demos/web/landing.webm o https://...webm"
                className="mt-1 min-h-10 w-full rounded-xl border border-[#738291] bg-white px-3 py-1.5 text-sm text-lumen-dark placeholder:text-lumen-dark/55"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <span className="block text-xs font-bold uppercase tracking-wider text-lumen-dark/80">
            Portada / Póster del video (opcional)
          </span>
          <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#738291] bg-lumen-snow p-3.5 sm:flex-row sm:items-center">
            {previewPoster ? (
              <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-lumen-ice bg-white">
                <img src={previewPoster} alt="Portada" className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setPosterFile(null);
                    setPosterBlobUrl("");
                    setForm((prev) => ({ ...prev, poster_url: "" }));
                  }}
                  aria-label="Quitar portada"
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-[#141517]/85 text-white hover:bg-red-700"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </div>
            ) : (
              <div className="grid h-16 w-28 shrink-0 place-items-center rounded-xl border border-lumen-ice bg-white text-lumen-dark/40">
                <ImageIcon aria-hidden="true" className="size-5" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <label
                htmlFor={`${idPrefix}-poster-file`}
                className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-[#738291] bg-white px-3 py-1.5 text-xs font-bold text-lumen-dark hover:bg-lumen-ice/30"
              >
                <Upload aria-hidden="true" className="size-3.5" />
                <span>{posterFile ? posterFile.name : "Subir imagen de portada"}</span>
                <input
                  id={`${idPrefix}-poster-file`}
                  type="file"
                  accept="image/webp,image/png,image/jpeg"
                  onChange={handlePosterFileChange}
                  className="sr-only"
                />
              </label>
              <input
                type="text"
                aria-label="URL de portada del video"
                value={form.poster_url}
                onChange={(event) => {
                  setPosterFile(null);
                  setPosterBlobUrl("");
                  setForm((prev) => ({ ...prev, poster_url: event.target.value }));
                }}
                placeholder="O pega ruta /demos/...-poster.webp o URL https://..."
                className="min-h-9 w-full rounded-xl border border-[#738291] bg-white px-3 py-1 text-sm text-lumen-dark placeholder:text-lumen-dark/55"
              />
            </div>
          </div>
        </div>

        {(previewVideo || previewPoster || form.webm_url) && (
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-lumen-dark/80">Vista previa</p>
            <div className="aspect-video w-full max-w-md overflow-hidden rounded-2xl border border-lumen-ice bg-[#141517]">
              <VideoPreviewBox
                videoUrl={previewVideo}
                webmUrl={videoFile ? "" : form.webm_url}
                posterUrl={previewPoster}
                title={form.title}
              />
            </div>
          </div>
        )}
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
          <span>{saving ? "Subiendo y guardando…" : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}

export default function ServiceVideos() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeLine, setActiveLine] = useState("all");
  const [createPreset, setCreatePreset] = useState(null);
  const [editVideo, setEditVideo] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const showNotice = (type, text) => setFeedback({ type, text });

  const fetchVideos = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("service_videos")
      .select("*")
      .order("line_key", { ascending: true })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setFeedback({ type: "error", text: `No se pudieron cargar los videos: ${error.message}` });
    } else {
      setVideos(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const uploadToStorage = async (file, folder) => {
    const filePath = `${folder}/${sanitizeStorageFileName(file.name)}`;
    const { error: uploadError } = await supabase.storage
      .from("service-videos")
      .upload(filePath, file, { cacheControl: "3600", upsert: false });

    if (uploadError) {
      showNotice("error", `Error al subir archivo: ${uploadError.message}`);
      return null;
    }

    const { data } = supabase.storage.from("service-videos").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const resolveMediaPayload = async (form, { videoFile, posterFile }) => {
    let videoUrl = form.video_url.trim();
    let webmUrl = form.webm_url.trim();
    let posterUrl = form.poster_url.trim();

    if (videoFile) {
      const uploadedUrl = await uploadToStorage(videoFile, form.line_key);
      if (uploadedUrl === null) return null;
      if (videoFile.type === "video/webm" || videoFile.name.toLowerCase().endsWith(".webm")) {
        webmUrl = uploadedUrl;
        if (!videoUrl) videoUrl = uploadedUrl;
      } else {
        videoUrl = uploadedUrl;
        webmUrl = "";
      }
    }

    if (posterFile) {
      const uploadedPoster = await uploadToStorage(posterFile, `${form.line_key}/posters`);
      if (uploadedPoster === null) return null;
      posterUrl = uploadedPoster;
    }

    return {
      line_key: form.line_key,
      section_key: form.section_key,
      title: form.title.trim(),
      video_url: videoUrl,
      webm_url: webmUrl,
      poster_url: posterUrl,
      sort_order: Number(form.sort_order) || 0,
    };
  };

  const handleCreate = async (form, files) => {
    setSaving(true);
    setFeedback(null);
    const payload = await resolveMediaPayload(form, files);
    if (!payload) {
      setSaving(false);
      return;
    }

    const { error } = await supabase.from("service_videos").insert(payload);
    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo guardar el video: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setCreatePreset(null);
    showNotice("success", "Video añadido correctamente. Ya se muestra en ese apartado.");
    fetchVideos();
  };

  const handleEdit = async (form, files) => {
    setSaving(true);
    setFeedback(null);
    const payload = await resolveMediaPayload(form, files);
    if (!payload) {
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("service_videos")
      .update(payload)
      .eq("id", editVideo.id);

    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo actualizar el video: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setEditVideo(null);
    showNotice("success", "Video actualizado correctamente.");
    fetchVideos();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback(null);

    const { error } = await supabase.from("service_videos").delete().eq("id", deleteTarget.id);
    setSaving(false);

    if (error) {
      showNotice("error", `No se pudo eliminar el video: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    setDeleteTarget(null);
    showNotice("success", "Video eliminado del apartado.");
    fetchVideos();
  };

  const handleImportDefaults = async () => {
    setSeeding(true);
    setFeedback(null);
    const rows = DEFAULT_SERVICE_VIDEOS.map((item) => ({
      line_key: item.line_key,
      section_key: item.section_key,
      title: item.title,
      video_url: item.video_url,
      webm_url: item.webm_url,
      poster_url: item.poster_url,
      sort_order: item.sort_order,
    }));

    const { error } = await supabase.from("service_videos").insert(rows);
    setSeeding(false);

    if (error) {
      showNotice("error", `No se pudieron importar los videos actuales: ${error.message}`);
      return;
    }

    invalidateCmsCache();
    showNotice("success", "Se importaron los videos actuales del sitio. Ahora puedes editarlos, cambiarlos o eliminarlos.");
    fetchVideos();
  };

  const visibleVideos =
    activeLine === "all" ? videos : videos.filter((video) => video.line_key === activeLine);

  const missingSlots = (activeLine === "all" ? LINE_KEYS : [activeLine]).flatMap((lineKey) =>
    SERVICE_VIDEO_SLOTS[lineKey].sections
      .filter(({ key }) => key !== "extra")
      .filter(
        ({ key }) => !videos.some((video) => video.line_key === lineKey && video.section_key === key)
      )
      .map((section) => ({ lineKey, ...section }))
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#141517] text-lumen-lime">
            <Film aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Videos por apartado
            </h1>
            <p className="text-xs font-medium text-lumen-dark/70 sm:text-sm">
              {loading ? "Cargando…" : `${videos.length} videos configurados en Web, Apps, Marketing y Lumen POS`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setCreatePreset({
              line: activeLine === "all" ? "web" : activeLine,
              section: undefined,
            })
          }
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumen-lime px-4 py-2.5 text-sm font-bold text-lumen-dark shadow-sm transition-colors hover:bg-lumen-ice focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>Añadir video</span>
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

      <div
        role="group"
        aria-label="Filtrar videos por apartado"
        className="flex flex-wrap gap-2 rounded-2xl border border-lumen-ice bg-white p-3"
      >
        <button
          type="button"
          aria-pressed={activeLine === "all"}
          onClick={() => setActiveLine("all")}
          className="min-h-10 rounded-xl border border-lumen-ice bg-lumen-snow px-3.5 py-1.5 text-xs font-bold text-lumen-dark transition-colors hover:border-lumen-dark aria-pressed:border-[#141517] aria-pressed:bg-[#141517] aria-pressed:text-lumen-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
        >
          Todos ({videos.length})
        </button>
        {LINE_KEYS.map((key) => {
          const count = videos.filter((video) => video.line_key === key).length;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={activeLine === key}
              onClick={() => setActiveLine(key)}
              className="min-h-10 rounded-xl border border-lumen-ice bg-lumen-snow px-3.5 py-1.5 text-xs font-bold text-lumen-dark transition-colors hover:border-lumen-dark aria-pressed:border-[#141517] aria-pressed:bg-[#141517] aria-pressed:text-lumen-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
            >
              {SERVICE_VIDEO_SLOTS[key].label} ({count})
            </button>
          );
        })}
      </div>

      {!loading && videos.length === 0 ? (
        <div className="rounded-3xl border border-lumen-ice bg-white p-10 text-center">
          <Film aria-hidden="true" className="mx-auto size-10 text-lumen-dark/40" />
          <h2 className="mt-3 font-display text-lg font-extrabold">Aún no hay videos cargados en Supabase</h2>
          <p className="mx-auto mt-1 max-w-lg text-sm text-lumen-dark/75">
            Importa los 8 demos actuales de Lumen (Web, Apps y Lumen POS) en 1 clic o sube un video nuevo para cualquier apartado.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleImportDefaults}
              disabled={seeding}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#141517] px-4 py-2.5 text-sm font-bold text-white hover:bg-lumen-dark disabled:opacity-60"
            >
              <Download aria-hidden="true" className="size-4 text-lumen-lime" />
              <span>{seeding ? "Importando…" : "Importar videos actuales del sitio"}</span>
            </button>
            <button
              type="button"
              onClick={() => setCreatePreset({ line: "web" })}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-lumen-lime px-4 py-2.5 text-sm font-bold text-lumen-dark hover:bg-lumen-ice"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Subir primer video</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {missingSlots.length > 0 && (
            <section aria-labelledby="missing-videos-title" className="rounded-2xl border border-lumen-ice bg-white p-4">
              <h2 id="missing-videos-title" className="font-display text-xs font-extrabold uppercase tracking-wider text-lumen-dark/75">
                Subsecciones sin video asignado (clic para añadir)
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {missingSlots.map((slot) => (
                  <button
                    key={`${slot.lineKey}-${slot.key}`}
                    type="button"
                    onClick={() => setCreatePreset({ line: slot.lineKey, section: slot.key })}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-dashed border-[#738291] bg-lumen-snow px-3 py-1.5 text-xs font-semibold text-lumen-dark transition-colors hover:border-lumen-dark hover:bg-lumen-lime/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                    <span>
                      {SERVICE_VIDEO_SLOTS[slot.lineKey].label} · {slot.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-72 animate-pulse rounded-2xl border border-lumen-ice bg-white p-4" />
              ))}
            </div>
          ) : visibleVideos.length === 0 ? (
            <p role="status" className="rounded-2xl border border-lumen-ice bg-white p-8 text-center text-sm text-lumen-dark/75">
              Este apartado todavía no tiene videos. Usa los accesos de arriba o «Añadir video».
            </p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {visibleVideos.map((video) => (
                <li
                  key={video.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-lumen-ice bg-white shadow-sm"
                >
                  <div className="aspect-video bg-[#141517]">
                    <VideoPreviewBox
                      videoUrl={video.video_url}
                      webmUrl={video.webm_url}
                      posterUrl={video.poster_url}
                      title={video.title}
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#141517] px-2.5 py-0.5 text-[11px] font-bold text-lumen-lime">
                        {SERVICE_VIDEO_SLOTS[video.line_key]?.label || video.line_key}
                      </span>
                      <span className="rounded-full border border-lumen-ice bg-lumen-snow px-2.5 py-0.5 text-[11px] font-semibold text-lumen-dark">
                        {getSectionLabel(video.line_key, video.section_key)}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-extrabold text-lumen-dark">{video.title}</h2>

                    <div className="mt-auto flex items-center justify-end gap-2 border-t border-lumen-ice pt-3">
                      <button
                        type="button"
                        onClick={() => setEditVideo(video)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#738291] bg-white px-3 py-1.5 text-xs font-bold text-lumen-dark hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-lumen-dark"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Cambiar / Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(video)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-700/35 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <AdminDialog
        open={Boolean(createPreset)}
        title="Añadir video a apartado"
        onClose={() => setCreatePreset(null)}
      >
        {createPreset && (
          <VideoForm
            key={`${createPreset.line}-${createPreset.section || "default"}`}
            presetLine={createPreset.line}
            presetSection={createPreset.section}
            onSubmit={handleCreate}
            onCancel={() => setCreatePreset(null)}
            submitLabel="Guardar video"
            saving={saving}
          />
        )}
      </AdminDialog>

      <AdminDialog
        open={Boolean(editVideo)}
        title="Cambiar o editar video"
        onClose={() => setEditVideo(null)}
      >
        {editVideo && (
          <VideoForm
            key={editVideo.id}
            initial={editVideo}
            onSubmit={handleEdit}
            onCancel={() => setEditVideo(null)}
            submitLabel="Guardar cambios"
            saving={saving}
          />
        )}
      </AdminDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar video"
        message={`¿Seguro que quieres quitar «${deleteTarget?.title || ""}» del apartado ${SERVICE_VIDEO_SLOTS[deleteTarget?.line_key]?.label || ""}?`}
        confirmLabel="Sí, eliminar"
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
