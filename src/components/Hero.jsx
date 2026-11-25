import { useEffect, useRef, useSyncExternalStore } from "react";

const DESKTOP_MEDIA = "(min-width: 768px)";
const VIDEO_MASK = [
  "linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)",
  "linear-gradient(to bottom, transparent, #000 4%, #000 96%, transparent)",
].join(", ");

function isDesktopViewport() {
  return window.matchMedia(DESKTOP_MEDIA).matches;
}

function subscribeToViewport(onChange) {
  const query = window.matchMedia(DESKTOP_MEDIA);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export default function Hero() {
  const videoRef = useRef(null);
  const isDesktop = useSyncExternalStore(subscribeToViewport, isDesktopViewport);
  const device = isDesktop ? "desktop" : "mobile";
  const source = `/hero/${device}`;

  useEffect(() => {
    const video = videoRef.current;
    let visible = true;

    function play() {
      video.play().catch(() => {});
    }

    function onTouchEnd() {
      if (visible && video.paused) play();
    }

    function onFirstTouch() {
      if (!visible || !video.paused) return;
      play();
      window.addEventListener("touchend", onTouchEnd, { once: true, passive: true });
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else video.pause();
    });
    observer.observe(video);
    window.addEventListener("touchstart", onFirstTouch, { once: true, passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("touchstart", onFirstTouch);
      window.removeEventListener("touchend", onTouchEnd);
      video.pause();
    };
  }, [device]);

  return (
    <figure
      aria-hidden="true"
      className="isolate grid aspect-[4/5] max-h-[min(54svh,calc(100svh-14.5rem))] w-full min-w-0 max-w-[290px] place-items-center overflow-hidden bg-white sm:max-w-[330px] md:col-span-7 md:aspect-[16/10] md:max-h-none md:max-w-none"
    >
      <video
        key={device}
        ref={videoRef}
        width={isDesktop ? 1280 : 864}
        height={isDesktop ? 720 : 1080}
        className="block h-full min-h-0 w-full bg-white object-contain md:aspect-video md:h-auto md:scale-110"
        style={{
          WebkitMaskImage: VIDEO_MASK,
          WebkitMaskComposite: "source-in, source-over",
          maskImage: VIDEO_MASK,
          maskComposite: "intersect",
        }}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster={`${source}-poster.webp`}
      >
        <source src={`${source}-loop.webm`} type="video/webm" />
        <source src={`${source}-loop.mp4`} type="video/mp4" />
      </video>
    </figure>
  );
}
