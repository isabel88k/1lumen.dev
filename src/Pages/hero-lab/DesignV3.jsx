import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const POSTER = "/hero-laptop-v1-poster.webp";
const SELECT_CLASS = "mt-1 block w-full rounded-lg border border-[#e2e9ed] bg-white px-2 py-2 text-xs text-[#242423] disabled:opacity-50";

export default function DesignV3({ Toolbar }) { // eslint-disable-line react/prop-types -- Shared lab toolbar.
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const progressRef = useRef(null);
  const sceneRef = useRef(null);
  const motion = useRef({ mode: "scroll", progress: 0 });
  const [mode, setMode] = useState("scroll");
  const [heading, setHeading] = useState("slogan");
  const [status, setStatus] = useState("loading");
  const [spinning, setSpinning] = useState(false);

  const isScroll = mode === "scroll";
  const isReady = status === "ready";
  const isFallback = status === "fallback";
  const isPinned = isScroll && !isFallback;

  useEffect(() => {
    let active = true;
    function usePoster() {
      if (!active) return;
      sceneRef.current = null;
      setStatus("fallback");
    }

    // Only V3 needs the Three.js renderer, loader and environment.
    import("./macbookScene").then(({ mountMacbook }) => {
      if (!active) return;
      sceneRef.current = mountMacbook(stageRef.current, heroRef.current, {
        motion: motion.current,
        onReady: () => { if (active) setStatus("ready"); },
        onError: usePoster,
        onSpinEnd: () => { if (active) setSpinning(false); },
      });
    }).catch(usePoster);

    return () => {
      active = false;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const playhead = motion.current;
    if (!isPinned) return undefined;

    playhead.progress = 0;
    const context = gsap.context(() => {
      gsap.to(playhead, {
        progress: 1,
        ease: "none",
        onUpdate: () => {
          if (progressRef.current) progressRef.current.style.transform = `scaleX(${playhead.progress})`;
        },
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 0.8,
        },
      });
    }, heroRef);

    return () => context.revert();
  }, [isPinned]);

  function changeMode(event) {
    const nextMode = event.target.value;
    motion.current.mode = nextMode;
    window.scrollTo(0, 0);
    setSpinning(false);
    setMode(nextMode);
  }

  function spinAndChangeScreen() {
    if (!sceneRef.current?.spin()) return;
    window.scrollTo(0, 0);
    setSpinning(true);
  }

  return (
    <>
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-4 pb-36 pt-8 lg:pb-24 lg:pt-12"
      >
        {heading === "slogan" ? (
          <h1 className="max-w-3xl text-center text-xl font-light leading-snug tracking-wide sm:text-3xl md:text-4xl">
            Iluminando el camino digital de tu empresa
          </h1>
        ) : (
          <h1>
            <img src="/lumen-wordmark-dark.png" alt="LUMEN" className="w-44 max-w-[55vw] sm:w-60" />
          </h1>
        )}

        <div className="relative mt-6 aspect-video w-full max-w-[min(64rem,max(16rem,calc((100svh-17rem)*16/9)))] lg:mt-8 lg:max-w-[min(64rem,max(16rem,calc((100svh-13.5rem)*16/9)))]">
          <div
            ref={stageRef}
            className={`absolute inset-0 ${!isScroll && isReady ? "touch-none cursor-grab outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[#C9DAEA]" : ""}`}
            role={isReady ? (isScroll ? "img" : "group") : undefined}
            tabIndex={!isScroll && isReady ? 0 : undefined}
            aria-label={isReady ? (isScroll ? "Modelo tridimensional de una laptop LUMEN" : "Modelo de laptop interactivo. Arrastra o usa las flechas para girar.") : undefined}
          />
          {!isReady && (
            <img
              src={POSTER}
              alt="Laptop LUMEN"
              className="pointer-events-none absolute inset-0 h-full w-full object-contain"
            />
          )}
          {status === "loading" && (
            <p role="status" className="absolute inset-x-0 bottom-0 text-center text-xs text-[#687683]">Cargando modelo 3D…</p>
          )}
          {isFallback && (
            <p role="status" className="absolute inset-x-0 bottom-0 text-center text-xs text-[#687683]">Vista estática · 3D no disponible</p>
          )}
        </div>

        {isPinned && (
          <div className="absolute bottom-32 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 lg:bottom-8" aria-hidden="true">
            <span className="text-xs tracking-[0.16em] text-[#7c8b98]">DESLIZA</span>
            <div className="h-px w-20 bg-[#e6edf2]">
              <div ref={progressRef} className="h-full origin-left scale-x-0 bg-[#C9DAEA]" />
            </div>
          </div>
        )}
      </section>

      <section className="flex min-h-[75svh] items-center bg-[#F4F7F9] px-6 py-24">
        <h2 className="mx-auto w-full max-w-4xl text-3xl font-light leading-tight sm:text-5xl">
          Ideas que toman forma en lo digital.
        </h2>
      </section>
      <section className="flex min-h-[75svh] items-center bg-white px-6 py-24">
        <h2 className="mx-auto w-full max-w-4xl text-3xl font-light leading-tight sm:text-5xl">
          Cada proyecto comienza con una buena idea.
        </h2>
      </section>

      <Toolbar actions={!isScroll && !isFallback && (
        <button
          type="button"
          disabled={!isReady || spinning}
          onClick={spinAndChangeScreen}
          className="rounded-full bg-[#F4F7F9] px-3 py-1 text-xs font-medium text-[#405360] disabled:opacity-50"
        >
          Girar y cambiar pantalla
        </button>
      )}>
        <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
          <label className="min-w-0 text-xs text-[#62717c]">
            Animación
            <select value={mode} onChange={changeMode} disabled={isFallback} className={SELECT_CLASS}>
              <option value="scroll">Scroll 3D (GSAP + Parallax)</option>
              <option value="free">Interactivo Libre (Arrastrar)</option>
            </select>
          </label>
          <label className="min-w-0 text-xs text-[#62717c]">
            Encabezado
            <select value={heading} onChange={(event) => setHeading(event.target.value)} className={SELECT_CLASS}>
              <option value="slogan">Eslogan delgado</option>
              <option value="logo">Logo LUMEN</option>
            </select>
          </label>
        </div>
      </Toolbar>
    </>
  );
}
