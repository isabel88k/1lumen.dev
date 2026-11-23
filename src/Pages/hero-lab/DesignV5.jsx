import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const DESKTOP_MEDIA = "(min-width: 768px)";
const VIDEO_MASK = [
  "linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)",
  "linear-gradient(to bottom, transparent, #000 4%, #000 96%, transparent)",
].join(", ");

function isMobileViewport() {
  return !window.matchMedia(DESKTOP_MEDIA).matches;
}

function subscribeToViewport(onChange) {
  const query = window.matchMedia(DESKTOP_MEDIA);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function HeroVideo({ isMobile }) { // eslint-disable-line react/prop-types -- Responsive lab media.
  const videoRef = useRef(null);
  const source = `/hero-frames-v5/${isMobile ? "mobile" : "desktop"}`;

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
  }, [isMobile]);

  const stageClass = isMobile
    ? "relative mx-auto mt-6 aspect-[4/5] max-h-[68svh] w-full max-w-[min(360px,54.4svh)]"
    : "relative mt-6 aspect-video w-full max-w-[min(64rem,max(16rem,calc((100svh-17rem)*16/9)))] lg:mt-8 lg:max-w-[min(64rem,max(16rem,calc((100svh-13.5rem)*16/9)))]";

  return (
    <div className={stageClass}>
      <video
        key={isMobile ? "mobile" : "desktop"}
        ref={videoRef}
        className="absolute inset-0 block h-full w-full bg-white object-contain"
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
        aria-label={isMobile ? "Animación de un teléfono LUMEN" : "Animación de una laptop LUMEN"}
      >
        <source src={`${source}-loop.webm`} type="video/webm" />
        <source src={`${source}-loop.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}

export default function DesignV5({ Toolbar }) { // eslint-disable-line react/prop-types -- Shared lab toolbar.
  const isMobile = useSyncExternalStore(subscribeToViewport, isMobileViewport);
  const [heading, setHeading] = useState("slogan");

  const heroClass = isMobile
    ? "flex min-h-[100svh] flex-col items-center justify-center bg-white px-4 py-8"
    : "relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-4 pb-36 pt-8 lg:pb-24 lg:pt-12";

  return (
    <>
      <section className={heroClass}>
        {!isMobile && heading === "logo" ? (
          <h1>
            <img src="/lumen-wordmark-dark.png" alt="LUMEN" className="w-44 max-w-[55vw] sm:w-60" />
          </h1>
        ) : (
          <h1 className="max-w-3xl text-center text-xl font-light leading-snug tracking-wide sm:text-3xl md:text-4xl">
            Iluminando el camino digital de tu empresa
          </h1>
        )}
        <HeroVideo isMobile={isMobile} />
      </section>

      <section className="flex min-h-[75svh] items-center bg-[#F4F7F9] px-6 py-24">
        <div className="mx-auto w-full max-w-4xl">
          <h2 className="max-w-2xl text-3xl font-light leading-tight sm:text-5xl">Ideas que toman forma en lo digital.</h2>
        </div>
      </section>

      <section className="flex min-h-[75svh] items-center bg-white px-6 py-24">
        <div className="mx-auto w-full max-w-4xl">
          <h2 className="max-w-2xl text-3xl font-light leading-tight sm:text-5xl">Cada proyecto comienza con una buena idea.</h2>
        </div>
      </section>

      {!isMobile && (
        <Toolbar>
          <label className="block text-xs text-[#62717c]">
            Encabezado
            <select
              value={heading}
              onChange={(event) => setHeading(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-[#e2e9ed] bg-white px-2 py-2 text-xs text-[#242423]"
            >
              <option value="slogan">Eslogan delgado</option>
              <option value="logo">Logo LUMEN</option>
            </select>
          </label>
        </Toolbar>
      )}
    </>
  );
}
