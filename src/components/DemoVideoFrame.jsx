/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getEmbedUrl } from "../utils/cms";
import ImageWithSkeleton from "./ImageWithSkeleton";

const PLAYBACK_THRESHOLD = 0.25;

/** @param {{
 * icon: import("lucide-react").LucideIcon,
 * label: string,
 * webmSrc?: string,
 * mp4Src?: string,
 * posterSrc?: string,
 * videoSrc?: string,
 * src?: string,
 * poster?: string,
 * imageSrc?: string,
 * imageAlt?: string,
 * imageFit?: "cover" | "contain",
 * badgeLabel?: string,
 * items?: Array<{ id?: string, title?: string, video_url?: string, webm_url?: string, poster_url?: string }>,
 * }} props */
export default function DemoVideoFrame({
  icon: Icon,
  label,
  webmSrc,
  mp4Src,
  posterSrc,
  videoSrc,
  src,
  poster,
  imageSrc,
  imageAlt = label,
  imageFit = "cover",
  badgeLabel,
  items,
}) {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const [loadedVideoKey, setLoadedVideoKey] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasItems = Array.isArray(items) && items.length > 0;
  const safeIndex = hasItems ? Math.min(activeIndex, items.length - 1) : 0;
  const activeItem = hasItems ? items[safeIndex] : null;

  const resolvedLabel = activeItem?.title || label;
  const resolvedMp4 = activeItem ? activeItem.video_url || undefined : mp4Src;
  const resolvedWebm = activeItem ? activeItem.webm_url || undefined : webmSrc;
  const resolvedPoster = activeItem ? activeItem.poster_url || undefined : posterSrc || poster;
  const resolvedImage = activeItem && !activeItem.video_url && !activeItem.webm_url
    ? activeItem.poster_url || undefined
    : imageSrc;

  const embedUrl = getEmbedUrl(resolvedMp4 || videoSrc || src);
  const hasDirectSources = Boolean(!embedUrl && (resolvedWebm || resolvedMp4));
  const fallbackSrc = !embedUrl ? videoSrc || src : undefined;
  const videoKey = hasDirectSources ? JSON.stringify([resolvedWebm, resolvedMp4]) : fallbackSrc;
  const sourcesReady = !hasDirectSources || loadedVideoKey === videoKey;

  const badge = embedUrl
    ? badgeLabel ?? "Video"
    : !videoKey && resolvedImage
      ? badgeLabel ?? t("site.demo.preview")
      : t("site.demo.duration");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function syncPlayback() {
      if (visible && sourcesReady && !motionPreference.matches) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= PLAYBACK_THRESHOLD;
        if (visible && !sourcesReady) {
          setLoadedVideoKey(videoKey);
        } else {
          syncPlayback();
        }
      },
      { threshold: PLAYBACK_THRESHOLD }
    );

    observer.observe(video.parentElement);
    motionPreference.addEventListener("change", syncPlayback);

    return () => {
      observer.disconnect();
      motionPreference.removeEventListener("change", syncPlayback);
      video.pause();
    };
  }, [sourcesReady, videoKey]);

  return (
    <figure className="min-w-0 overflow-hidden rounded-2xl border border-lumen-ice bg-white text-lumen-dark shadow-sm shadow-lumen-dark/10">
      <figcaption className="flex items-center justify-between gap-3 border-b border-lumen-ice px-3.5 py-2.5">
        <span aria-hidden="true" className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-lumen-dark/25" />
          <span className="size-2 rounded-full bg-lumen-dark/20" />
          <span className="size-2 rounded-full bg-lumen-dark/15" />
        </span>
        <span className="truncate text-xs font-semibold text-lumen-dark/80">{badge}</span>
      </figcaption>
      <div className="relative grid aspect-video w-full place-items-center overflow-hidden bg-lumen-snow">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={resolvedLabel}
            width="1280"
            height="720"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 size-full border-0 bg-lumen-dark"
          />
        ) : videoKey ? (
          <video
            key={videoKey}
            ref={videoRef}
            width="1280"
            height="720"
            src={hasDirectSources ? undefined : fallbackSrc}
            poster={resolvedPoster}
            aria-label={resolvedLabel}
            className={`absolute inset-0 size-full bg-lumen-dark ${hasDirectSources ? "object-cover" : "object-contain"}`}
            controls
            playsInline
            muted
            loop
            preload="metadata"
          >
            {sourcesReady && resolvedWebm && <source src={resolvedWebm} type="video/webm" />}
            {sourcesReady && resolvedMp4 && <source src={resolvedMp4} type="video/mp4" />}
          </video>
        ) : resolvedImage ? (
          <ImageWithSkeleton
            src={resolvedImage}
            alt={imageAlt || resolvedLabel}
            loading="eager"
            className="w-full bg-lumen-dark [&>div]:bg-lumen-snow/10"
            imageClassName={imageFit === "contain" ? "object-contain" : "object-cover object-top"}
          />
        ) : (
          <div className="grid justify-items-center gap-3 px-4 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#141517] text-lumen-lime shadow-lg shadow-lumen-dark/15 sm:size-16">
              <Icon aria-hidden="true" className="size-5 sm:size-7" strokeWidth={1.6} />
            </span>
            <p className="text-xs font-semibold text-lumen-dark/80 sm:text-sm">{t("website.custom.demoPending")}</p>
          </div>
        )}
      </div>
      {hasItems && items.length > 1 && (
        <div
          role="group"
          aria-label={label}
          className="flex flex-wrap gap-1.5 border-t border-lumen-ice bg-lumen-snow px-3 py-2"
        >
          {items.map((item, idx) => (
            <button
              key={item.id || idx}
              type="button"
              aria-pressed={idx === safeIndex}
              onClick={() => setActiveIndex(idx)}
              className="min-h-8 rounded-lg border border-lumen-ice bg-white px-2.5 py-1 text-xs font-semibold text-lumen-dark transition-colors hover:border-lumen-dark aria-pressed:border-[#141517] aria-pressed:bg-[#141517] aria-pressed:text-lumen-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lumen-dark"
            >
              {item.title || `Demo ${idx + 1}`}
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
