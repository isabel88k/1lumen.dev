import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

const PAGE_TITLE = "Lumen | Software & Web Studio — Iluminando el camino digital de tu empresa";
const HERO_DEVICE_VIDEO = "/Animation2-1.mp4";
const FLOAT_TRANSITION = { duration: 4, repeat: Infinity, ease: "easeInOut" };

function FloatingDevice() {
  const deviceRef = useRef(null);
  const videoRef = useRef(null);
  const inView = useInView(deviceRef);
  const reduceMotion = useReducedMotion();
  const floating = inView && !reduceMotion;
  const transition = floating ? FLOAT_TRANSITION : { duration: 0 };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Stop decoding the preview when the Hero leaves the viewport.
    if (inView) {
      video.play().catch(() => {
        // Autoplay can be restricted by the browser's power-saving policy.
      });
    } else {
      video.pause();
    }

    return () => video.pause();
  }, [inView]);

  return (
    <figure
      ref={deviceRef}
      aria-hidden="true"
      className="relative isolate w-full max-w-[min(16rem,32svh)] pb-10 md:max-w-[min(52rem,94svh)] md:pb-12"
    >
      <motion.div
        className="pointer-events-none absolute inset-x-[9%] bottom-0 h-4 rounded-[50%] bg-lumen-dark blur-md md:h-6"
        initial={false}
        animate={floating
          ? { scaleX: [0.88, 1, 0.88], opacity: [0.09, 0.16, 0.09] }
          : { scaleX: 1, opacity: 0.14 }}
        transition={transition}
      />
      <motion.div
        className="relative"
        initial={false}
        animate={floating ? { y: [-12, 12, -12] } : { y: 0 }}
        transition={transition}
      >
        {/* One screen/video: only the CSS frame changes at the md breakpoint. */}
        <div className="relative mx-auto w-full rounded-[2.25rem] border border-lumen-ice/50 bg-lumen-dark p-2 shadow-sm shadow-lumen-dark/10 md:w-[90%] md:rounded-b-none md:rounded-t-[1.25rem] md:px-2.5 md:pb-3 md:pt-5">
          <span className="absolute left-1/2 top-4 z-10 flex h-4 w-[28%] -translate-x-1/2 items-center justify-end rounded-full bg-lumen-dark px-1.5 md:top-2 md:size-2 md:justify-center md:bg-lumen-ice/15 md:p-0">
            <span className="size-1 rounded-full bg-lumen-ice/50" />
          </span>
          <div className="aspect-[9/16] overflow-hidden rounded-[1.75rem] bg-lumen-snow md:aspect-[16/10] md:rounded-lg">
            <video
              ref={videoRef}
              src={HERO_DEVICE_VIDEO}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <div className="relative hidden h-5 rounded-b-[40%_70%] border-t border-lumen-ice/80 bg-lumen-dark shadow-[inset_0_-2px_2px_0_#C9DAEA33] md:block">
          <div className="absolute inset-x-[43%] top-0 h-1.5 rounded-b-md bg-lumen-ice/70" />
        </div>
      </motion.div>
    </figure>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const description = t("home.description");

  return (
    <>
      <Helmet htmlAttributes={{ lang: i18n.resolvedLanguage }}>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={description} />
      </Helmet>

      <section
        id="Home"
        aria-labelledby="home-title"
        className="grid min-h-svh place-items-center overflow-hidden bg-white px-4 pb-10 pt-24 text-center md:px-10 md:pb-16 md:pt-32"
      >
        <div className="flex w-full flex-col items-center gap-10">
          <h1 id="home-title">
            <img
              src="/lumen-wordmark-dark.png"
              alt="Lumen — Software & Web Studio"
              width="908"
              height="277"
              className="h-auto w-44 max-w-full md:w-64 lg:w-72"
            />
          </h1>
          <FloatingDevice />
        </div>
      </section>
    </>
  );
}
