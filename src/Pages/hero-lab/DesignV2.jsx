import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 120;
const FIRST_FRAME = 0;
const PRELOAD_WORKERS = 4;
const LOOP_FPS = 15;
const DESKTOP_QUERY = "(min-width: 768px)";
const MODES = [
  { id: "scroll", label: "Scroll interactivo (GSAP)" },
  { id: "loop", label: "Loop automático fluido" },
];
const HEADINGS = [
  { id: "slogan", label: "Eslogan delgado" },
  { id: "logo", label: "Logo LUMEN" },
];
const SELECT_CLASS = "mt-1 block w-full rounded-lg border border-[#e2e9ed] bg-white px-2 py-2 text-xs text-[#242423]";

function useFrameCanvas(canvasRef, loadMeterRef) {
  const sequenceRef = useRef(null);
  const [loadState, setLoadState] = useState("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    const meter = loadMeterRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      setLoadState("error");
      return undefined;
    }

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const frames = [];
    const pending = new Set();
    let generation = 0;
    let total = FRAME_COUNT;
    let phase = 0;
    let paintedIndex = -1;

    function paint(index) {
      const frame = frames[index];
      if (!frame || index === paintedIndex) return;

      const scale = Math.min(canvas.width / frame.naturalWidth, canvas.height / frame.naturalHeight);
      const width = frame.naturalWidth * scale;
      const height = frame.naturalHeight * scale;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(frame, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      paintedIndex = index;
    }

    function paintPhase() {
      let index = Math.round(phase * (total - 1));
      // While loading, prefer a nearby available frame to an empty canvas.
      while (index > FIRST_FRAME && !frames[index]) index--;
      paint(index);
    }

    function resize() {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width === pixelWidth && canvas.height === pixelHeight && paintedIndex >= 0) return;

      const previous = paintedIndex;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, pixelWidth, pixelHeight);
      paintedIndex = -1;
      paint(previous);
      paintPhase();
    }

    function releaseFrames() {
      generation++;
      for (const image of pending) image.removeAttribute("src");
      pending.clear();
      frames.length = 0;
      // Keep displaying the old frame until the new rendition has a first frame.
      paintedIndex = -1;
    }

    async function preload() {
      releaseFrames();
      const version = generation;
      const folder = desktop.matches ? "desktop" : "mobile";
      let next = 1;
      let completed = 0;
      total = FRAME_COUNT;
      meter.value = 0;
      setLoadState("loading");

      async function loadFrame(index) {
        const image = new Image();
        const file = `frame_${String(index + 1).padStart(3, "0")}.webp`;
        image.decoding = "async";
        if (index === FIRST_FRAME) image.fetchPriority = "high";
        pending.add(image);
        image.src = `/hero-frames/${folder}/${file}`;

        try {
          await image.decode();
          if (version !== generation) return;
          frames[index] = image;
          if (paintedIndex < 0) paint(index);
          if (index !== FIRST_FRAME) paintPhase();
        } catch {
          if (version === generation && index === FRAME_COUNT - 1) {
            total = FRAME_COUNT - 1;
            paintPhase();
          }
        } finally {
          pending.delete(image);
          if (version === generation) meter.value = ++completed;
        }
      }

      async function loadRemaining() {
        while (version === generation && next < FRAME_COUNT) {
          await loadFrame(next++);
        }
      }

      await loadFrame(FIRST_FRAME);
      if (version !== generation) return;

      await Promise.all(Array.from({ length: PRELOAD_WORKERS }, loadRemaining));
      if (version === generation) setLoadState(frames.some(Boolean) ? "ready" : "error");
    }

    sequenceRef.current = {
      show(position) {
        phase = position;
        paintPhase();
      },
      count: () => total,
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    desktop.addEventListener("change", preload);
    resize();
    void preload();

    return () => {
      sequenceRef.current = null;
      releaseFrames();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      desktop.removeEventListener("change", preload);
      // Reset the drawing surface as well as the decoded image references.
      canvas.width = 1;
      canvas.height = 1;
    };
  }, [canvasRef, loadMeterRef]);

  return { sequenceRef, loadState };
}

export default function DesignV2({ Toolbar }) { // eslint-disable-line react/prop-types -- Shared lab toolbar.
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const loadMeterRef = useRef(null);
  const scrollMeterRef = useRef(null);
  const [mode, setMode] = useState(MODES[0].id);
  const [heading, setHeading] = useState(HEADINGS[0].id);
  const [cycles, setCycles] = useState(1);
  const cycleCount = useRef(1);
  const redrawScroll = useRef(null);
  const { sequenceRef, loadState } = useFrameCanvas(canvasRef, loadMeterRef);
  const isLoop = mode === "loop";

  function changeMode(event) {
    // Keep the Hero in view when switching away from a pinned scroll position.
    window.scrollTo(0, 0);
    setMode(event.target.value);
  }

  useEffect(() => {
    cycleCount.current = cycles;
    redrawScroll.current?.();
  }, [cycles]);

  useEffect(() => {
    const sequence = sequenceRef.current;
    if (!sequence) return undefined;

    if (isLoop) {
      let timer;
      let index = FIRST_FRAME;

      function advance() {
        const count = sequence.count();
        index = (index + 1) % count;
        sequence.show(index / (count - 1));
      }

      function pause() {
        clearInterval(timer);
        timer = undefined;
      }

      sequence.show(0);
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) pause();
        else if (timer === undefined) timer = setInterval(advance, 1000 / LOOP_FPS);
      });
      observer.observe(canvasRef.current);

      return () => {
        observer.disconnect();
        pause();
      };
    }

    const playhead = { index: FIRST_FRAME };
    function renderScroll() {
      const progress = playhead.index / (FRAME_COUNT - 1);
      const cycle = progress * cycleCount.current;
      const phase = cycle === 1 && cycleCount.current === 1 ? 1 : cycle % 1;
      if (scrollMeterRef.current) scrollMeterRef.current.style.transform = `scaleX(${progress})`;
      sequence.show(phase);
    }

    redrawScroll.current = renderScroll;
    const context = gsap.context(() => {
      gsap.to(playhead, {
        index: FRAME_COUNT - 1,
        ease: "none",
        onUpdate: renderScroll,
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "+=220%",
          pin: true,
          scrub: 0.6,
        },
      });
    }, heroRef);
    renderScroll();

    return () => {
      redrawScroll.current = null;
      context.revert();
    };
  }, [isLoop, sequenceRef]);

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
          <canvas
            ref={canvasRef}
            className="absolute inset-0 block h-full w-full bg-white"
            role="img"
            aria-label="Animación de una laptop LUMEN"
          />
          <progress
            ref={loadMeterRef}
            max={FRAME_COUNT}
            aria-label="Cargando cuadros de la animación"
            className={`${loadState === "loading" ? "block" : "hidden"} absolute inset-x-0 bottom-0 mx-auto h-0.5 w-16 appearance-none [&::-webkit-progress-bar]:bg-[#F4F7F9] [&::-webkit-progress-value]:bg-[#C9DAEA] [&::-moz-progress-bar]:bg-[#C9DAEA]`}
          />
          {loadState === "error" && (
            <p className="absolute inset-x-0 bottom-0 text-center text-xs text-[#62717c]">
              No se pudo cargar la animación.
            </p>
          )}
        </div>

        {!isLoop && (
          <div className="absolute bottom-32 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 lg:bottom-8" aria-hidden="true">
            <span className="text-xs tracking-[0.16em] text-[#7c8b98]">DESLIZA</span>
            <div className="h-px w-20 bg-[#e6edf2]">
              <div ref={scrollMeterRef} className="h-full origin-left scale-x-0 bg-[#C9DAEA]" />
            </div>
          </div>
        )}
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
            <select value={mode} onChange={changeMode} className={SELECT_CLASS}>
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
