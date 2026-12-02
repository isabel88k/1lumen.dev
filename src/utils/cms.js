import { isSupabaseConfigured, supabase } from "../supabase";
import { projects as staticProjects } from "../data/projects";
import { DEFAULT_SERVICE_VIDEOS } from "../data/serviceDemos";
import { toSlug } from "./slug";

const CACHE_TTL_MS = 60_000;

let projectsCache = { data: null, at: 0 };
let videosCache = { data: null, at: 0 };

function normalizeList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function normalizeProject(row) {
  const slug = (row.slug || "").trim() || toSlug(row.title || "") || String(row.id);
  return {
    id: slug,
    dbId: row.id,
    slug,
    title: row.title || "",
    category: row.category || "web",
    description: row.description || "",
    image: row.img || row.image || "",
    liveUrl: row.link || row.liveUrl || "",
    repoUrl: row.github || row.repoUrl || "",
    techStack: normalizeList(row.tech_stack ?? row.techStack),
    features: normalizeList(row.features),
    sortOrder: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0,
  };
}

export function invalidateCmsCache() {
  projectsCache = { data: null, at: 0 };
  videosCache = { data: null, at: 0 };
}

export async function fetchPublicProjects({ force = false } = {}) {
  if (!isSupabaseConfigured || !supabase) return staticProjects;

  const now = Date.now();
  if (!force && projectsCache.data && now - projectsCache.at < CACHE_TTL_MS) {
    return projectsCache.data;
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !Array.isArray(data)) {
      return staticProjects;
    }

    const normalized = data.length ? data.map(normalizeProject) : staticProjects;
    projectsCache = { data: normalized, at: now };
    return normalized;
  } catch {
    return staticProjects;
  }
}

export async function fetchPublicProjectBySlug(slug) {
  const list = await fetchPublicProjects();
  return (
    list.find((item) => item.id === slug || item.slug === slug || String(item.dbId) === slug) ||
    null
  );
}

export async function fetchAllServiceVideos({ force = false } = {}) {
  if (!isSupabaseConfigured || !supabase) return DEFAULT_SERVICE_VIDEOS;

  const now = Date.now();
  if (!force && videosCache.data && now - videosCache.at < CACHE_TTL_MS) {
    return videosCache.data;
  }

  try {
    const { data, error } = await supabase
      .from("service_videos")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !Array.isArray(data)) {
      return DEFAULT_SERVICE_VIDEOS;
    }

    videosCache = { data, at: now };
    return data;
  } catch {
    return DEFAULT_SERVICE_VIDEOS;
  }
}

export function getEmbedUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`;
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

export function sanitizeStorageFileName(fileName) {
  const clean = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-");
  return `${Date.now()}-${clean}`;
}
