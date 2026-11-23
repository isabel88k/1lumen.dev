import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MEDIA = {
  video: "/hero-laptop-v1.mp4",
  poster: "/hero-laptop-v1-poster.webp",
  fallbackVideo: "/hero-laptop.mp4",
  fallbackPoster: "/hero-laptop-poster.webp",
  logo: "/lumen-wordmark-dark.png",
};

const MODES = [
  { id: "scroll", label: "Scroll interactivo (GSAP)" },
  { id: "loop", label: "Loop automático fluido" },
];

const HEADINGS = [
  { id: "slogan", label: "Eslogan delgado" },
  { id: "logo", label: "Logo LUMEN" },
];

const SELECT_CLASS = "mt-1 block w-full rounded-lg border border-[#e2e9ed] bg-white px-2 py-2 text-xs text-[#242423]";

export default function DesignV1({ Toolbar }) { // eslint-disable-line react/prop-types -- Shared toolbar component.
  const [mode, setMode] = useState(MODES[0].id);
  const [heading, setHeading] = useState(HEADINGS[0].id);
  const [cycles, setCycles] = useState(1);
  const [useFallback, setUseFallback] = useState(false);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const cycleCount = useRef(cycles);
  const queueSeek = useRef(null);

  const isLoop = mode === "loop";
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.55]);

  useEffect(() => {
    cycleCount.current = cycles;
    queueSeek.current?.();
  }, [cycles]);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;

    if (isLoop) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
      observer.observe(video);
      return () => {
        observer.disconnect();
        video.pause();
      };
    }

    let frame = 0;
    let progress = 0;
    let currentCycle = 0;
    let active = true;
    let unlocking = false;
    let unlocked = false;
    video.pause();

    function scheduleSeek() {
      if (active && !frame) frame = requestAnimationFrame(seek);
    }

    function seek() {
      frame = 0;
      if (unlocking || video.seeking || video.readyState < 1 || !Number.isFinite(video.duration)) return;

      const targetCycle = progress * cycleCount.current;
      const remaining = targetCycle - currentCycle;
      currentCycle = Math.abs(remaining) < 0.001 ? targetCycle : currentCycle + remaining * 0.22;

      // Stop on the last frame for one cycle and wrap when testing more than one.
      const phase = currentCycle === 1 && cycleCount.current === 1 ? 1 : currentCycle % 1;
      const time = Math.min(phase * video.duration, Math.max(0, video.duration - 1 / 30));

      if (Math.abs(video.currentTime - time) >= 1 / 60) video.currentTime = time;
      if (currentCycle !== targetCycle) scheduleSeek();
    }

    function unlock() {
      if (unlocked || unlocking) return;
      unlocking = true;
      video.play().then(() => {
        unlocked = true;
        if (active) video.pause();
      }).catch(() => {}).finally(() => {
        unlocking = false;
        scheduleSeek();
      });
    }

    function updateProgress(trigger) {
      progress = trigger.progress;
      progressRef.current?.style.setProperty("transform", `scaleX(${progress})`);
      scheduleSeek();
    }

    queueSeek.current = scheduleSeek;
    video.addEventListener("loadedmetadata", scheduleSeek);
    video.addEventListener("seeked", scheduleSeek);
    section.addEventListener("touchend", unlock, { passive: true });
    section.addEventListener("pointerup", unlock, { passive: true });

    const context = gsap.context(() => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "+=220%",
        pin: true,
        onUpdate: updateProgress,
        onRefresh: updateProgress,
      });
      updateProgress(trigger);
    }, section);

    return () => {
      active = false;
      queueSeek.current = null;
      cancelAnimationFrame(frame);
      context.revert();
      video.removeEventListener("loadedmetadata", scheduleSeek);
      video.removeEventListener("seeked", scheduleSeek);
      section.removeEventListener("touchend", unlock);
      section.removeEventListener("pointerup", unlock);
      video.pause();
    };
  }, [isLoop]);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-4 pb-36 pt-8 lg:pb-24 lg:pt-12"
      >
        {heading === "slogan" ? (
          <h1 className="max-w-3xl text-center text-xl font-light leading-snug tracking-wide sm:text-3xl md:text-4xl">
            Iluminando el camino digital de tu empresa
          </h1>
        ) : (
          <h1>
            <img src={MEDIA.logo} alt="LUMEN" className="w-44 max-w-[55vw] object-contain sm:w-60" />
          </h1>
        )}

        <motion.div
          key={mode}
          className="mt-6 w-full max-w-5xl lg:mt-8"
          initial={isLoop ? { opacity: 0, y: 20 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        >
          <motion.video
            ref={videoRef}
            className="block aspect-video max-h-[max(9rem,calc(100svh-17rem))] w-full object-contain mix-blend-multiply lg:max-h-[max(9rem,calc(100svh-13.5rem))]"
            style={isLoop ? { scale, opacity } : undefined}
            src={useFallback ? MEDIA.fallbackVideo : MEDIA.video}
            poster={useFallback ? MEDIA.fallbackPoster : MEDIA.poster}
            onError={() => setUseFallback(true)}
            preload="auto"
            muted
            playsInline
            autoPlay={isLoop}
            loop={isLoop}
            aria-label="Animación de una laptop"
          />
        </motion.div>

        {!isLoop && (
          <div
            className="absolute bottom-[7.25rem] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 lg:bottom-8"
            aria-hidden="true"
          >
            <span className="text-xs tracking-[0.16em] text-[#7c8b98]">DESLIZA</span>
            <div className="h-px w-20 bg-[#e6edf2]">
              <div ref={progressRef} className="h-full origin-left scale-x-0 bg-[#C9DAEA]" />
            </div>
          </div>
        )}
      </section>

      <section className="flex min-h-[75svh] items-center bg-[#F4F7F9] px-6 py-24">
        <div className="mx-auto w-full max-w-4xl">
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[#718292]">El siguiente capítulo</p>
          <h2 className="max-w-2xl text-3xl font-light leading-tight sm:text-5xl">Ideas que toman forma en lo digital.</h2>
          <p className="mt-6 max-w-lg leading-relaxed text-[#62717c]">
            Un espacio para imaginar lo que viene después del primer encuentro.
          </p>
        </div>
      </section>

      <section className="flex min-h-[75svh] items-center bg-white px-6 py-24">
        <div className="mx-auto w-full max-w-4xl">
          <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[#718292]">Sigamos creando</p>
          <h2 className="max-w-2xl text-3xl font-light leading-tight sm:text-5xl">Cada proyecto comienza con una buena idea.</h2>
        </div>
      </section>

      <Toolbar actions={!isLoop && (
        <button
          type="button"
          onClick={() => setCycles((count) => count === 1 ? 1.5 : 1)}
          className="rounded-full bg-[#F4F7F9] px-3 py-1 text-xs font-medium text-[#405360]"
          aria-label={`Ciclos por scroll: ${cycles}. Cambiar`}
        >
          {cycles}× ciclo
        </button>
      )}>
        <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
          <label className="min-w-0 text-xs text-[#62717c]">
            Animación
            <select value={mode} onChange={(event) => setMode(event.target.value)} className={SELECT_CLASS}>
              {MODES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs text-[#62717c]">
            Encabezado
            <select value={heading} onChange={(event) => setHeading(event.target.value)} className={SELECT_CLASS}>
              {HEADINGS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
      </Toolbar>
    </>
  );
}
