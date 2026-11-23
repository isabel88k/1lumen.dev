import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./DesignV4.module.css";

gsap.registerPlugin(ScrollTrigger);

const MODES = {
  open: "Apertura 3D (Lid Open)",
  zoom: "Zoom Inmersivo (Inmersión)",
};

const DASHBOARD = [
  {
    id: "overview",
    name: "Resumen",
    metrics: [["Proyectos", "12", "4 por entregar"], ["En marcha", "8", "Esta semana"]],
    chart: "Actividad semanal",
    bars: [34, 52, 42, 72, 63, 94, 78],
  },
  {
    id: "projects",
    name: "Proyectos",
    metrics: [["Activos", "8", "3 equipos"], ["Entregados", "4", "Este mes"]],
    chart: "Avance por proyecto",
    bars: [68, 88, 55, 43, 76, 61, 92],
  },
  {
    id: "metrics",
    name: "Métricas",
    metrics: [["Avance", "82%", "Meta del mes"], ["A tiempo", "94%", "Entregas"]],
    chart: "Rendimiento semanal",
    bars: [49, 56, 65, 58, 82, 89, 94],
  },
];

const KEY_ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
  [1.65, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.85],
  [2.15, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.65],
  [1, 1, 1.2, 1.3, 5.4, 1.3, 1.1, 1.1, 1.1],
];

const SELECT = "mt-1 block w-full rounded-lg border border-[#e2e9ed] bg-white px-2 py-2 text-xs text-[#242423]";

function Keyboard() {
  return (
    <svg className={styles.keys} viewBox="0 0 640 348" preserveAspectRatio="none" aria-hidden="true">
      <rect x="47" y="17" width="546" height="188" rx="13" fill="#1c1d1f" />
      {KEY_ROWS.map((row, rowIndex) => {
        const unit = 524 / row.reduce((total, width) => total + width, 0);
        let x = 58;
        return row.map((width, index) => {
          const left = x;
          x += width * unit;
          return (
            <rect
              key={`${rowIndex}-${index}`}
              x={left}
              y={26 + rowIndex * 29}
              width={width * unit - 4}
              height={24}
              rx={4}
              fill={rowIndex === 0 ? "#414348" : "#2e3033"}
              stroke="#525459"
              strokeWidth={0.8}
            />
          );
        });
      })}
      <rect x="210" y="218" width="220" height="108" rx="10" fill="#d8dadc" stroke="#9da0a4" strokeWidth="2" />
    </svg>
  );
}

function Dashboard({ active }) { // eslint-disable-line react/prop-types -- Dashboard is interactive once revealed.
  const [selected, setSelected] = useState(0);
  const tabRefs = useRef([]);
  const id = useId();
  const { metrics, chart, bars } = DASHBOARD[selected];

  function onTabKey(event) {
    const last = DASHBOARD.length - 1;
    let next;
    switch (event.key) {
      case "ArrowRight": next = selected === last ? 0 : selected + 1; break;
      case "ArrowLeft": next = selected === 0 ? last : selected - 1; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    setSelected(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div
      className={styles.dashboard}
      data-active={active}
      aria-hidden={!active}
      inert={active ? undefined : ""}
    >
      <header className={styles.dashboardHeader}>
        <p className={styles.appName}><span className={styles.appMark} aria-hidden="true" /> LUMEN</p>
        <h2>Tu espacio de trabajo</h2>
      </header>
      <div role="tablist" aria-label="Vistas del sistema LUMEN" className={styles.tabs} onKeyDown={onTabKey}>
        {DASHBOARD.map(({ id: tabId, name }, index) => (
          <button
            key={tabId}
            ref={(element) => { tabRefs.current[index] = element; }}
            id={`${id}-${tabId}`}
            type="button"
            role="tab"
            aria-selected={selected === index}
            aria-controls={`${id}-panel`}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className={styles.cards}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${DASHBOARD[selected].id}`}
      >
        {metrics.map(([label, value, note], index) => (
          <div key={index} className={`${styles.metric} ${index === 0 ? styles.primary : styles.secondary}`}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        ))}
        <div className={styles.chart}>
          <p>{chart}</p>
          <div className={styles.plot} role="img" aria-label={`${chart}: ${bars.join(", ")} por ciento`}>
            <div className={styles.chartGrowth} aria-hidden="true">
              {bars.map((height, index) => (
                <span className={styles.bar} key={index} style={{ "--bar-scale": height / 100 }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Macbook({ active, immersive }) { // eslint-disable-line react/prop-types -- Driven by the lab's scroll timeline.
  return (
    <div className={styles.stage} data-immersive={immersive}>
      <div className={styles.shadow} aria-hidden="true" />
      <div className={styles.pose}>
        <div className={styles.parallax}>
          <div className={styles.float}>
            <div className={styles.lid}>
              <div className={styles.rear} aria-hidden="true">
                <img src="/lumen-star.png" alt="" width="156" height="158" draggable="false" />
                <div className={styles.metalGlint} />
              </div>
              <div className={styles.front}>
                <div className={styles.display}>
                  <div className={styles.brand} aria-hidden="true">
                    <div className={styles.wordmark}>
                      <img src="/lumen-wordmark-light.png" alt="" width="908" height="277" draggable="false" />
                      <span className={styles.brandStar} />
                    </div>
                  </div>
                  <Dashboard active={active} />
                  <div className={styles.glass} aria-hidden="true" />
                  <div className={styles.notch} aria-hidden="true"><span /></div>
                </div>
              </div>
            </div>
            <div className={styles.hinge} aria-hidden="true" />
            <div className={styles.deck} aria-hidden="true">
              <Keyboard />
              <div className={styles.deckEdge}><span /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DesignV4({ Toolbar }) { // eslint-disable-line react/prop-types -- Shared lab toolbar.
  const heroRef = useRef(null);
  const [mode, setMode] = useState("open");
  const [heading, setHeading] = useState("slogan");
  const [active, setActive] = useState(false);
  const immersive = mode === "zoom";

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const select = gsap.utils.selector(hero);
    const node = (className) => select(`.${className}`)[0];
    const pose = node(styles.pose);
    const parallax = node(styles.parallax);
    const lid = node(styles.lid);
    const brand = node(styles.brand);
    const dashboard = node(styles.dashboard);
    const paint = node(styles.chartGrowth);
    const glint = node(styles.metalGlint);
    const shadow = node(styles.shadow);
    const progress = node(styles.scrollProgress);
    const finePointer = window.matchMedia("(min-width: 768px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");

    let pointAt;
    let centerTilt;
    let revealed = false;
    let disposed = false;

    const context = gsap.context(() => {
      gsap.set(pose, {
        y: 0,
        z: -64,
        yPercent: immersive ? -2 : -19,
        rotationX: immersive ? -6 : -19,
        rotationY: immersive ? -6 : 0,
      });
      gsap.set(lid, { rotationX: immersive ? 0 : -96 });
      gsap.set(brand, { opacity: immersive ? 1 : 0 });
      gsap.set(dashboard, { opacity: 0, y: 8 });
      gsap.set(paint, { scaleY: 0.04 });
      gsap.set(shadow, { y: immersive ? 0 : -16 });

      const revealAt = immersive ? 0.48 : 0.61;
      const interactiveAt = revealAt + 0.15;
      const timeline = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onUpdate() {
          if (disposed) return;
          const interactive = this.progress() >= interactiveAt;
          if (interactive === revealed) return;
          revealed = interactive;
          if (interactive) centerTilt?.();
          setActive(interactive);
        },
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=200%",
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      if (immersive) {
        const pitch = gsap.quickTo(parallax, "rotationX", { duration: 0.4, ease: "power3.out" });
        const yaw = gsap.quickTo(parallax, "rotationY", { duration: 0.4, ease: "power3.out" });
        centerTilt = () => { pitch(0); yaw(0); };
        pointAt = (event) => {
          if (!finePointer.matches || event.pointerType !== "mouse" || revealed) return;
          const strength = 1 - timeline.progress() / interactiveAt;
          pitch((event.clientY / window.innerHeight - 0.5) * -8 * strength);
          yaw((event.clientX / window.innerWidth - 0.5) * 11 * strength);
        };
        timeline.to(pose, {
          rotationX: 0,
          rotationY: 0,
          yPercent: 2,
          scale: () => {
            if (window.innerWidth < 640) return 1.07;
            return window.innerWidth < 900 ? 1.14 : 1.16;
          },
          duration: 0.88,
        }, 0);
      } else {
        timeline
          .to(lid, { rotationX: 0, duration: 0.57 }, 0)
          .to(pose, { rotationX: -3, yPercent: -1, duration: 0.61 }, 0)
          .to(shadow, { y: 0, duration: 0.61 }, 0)
          .to(glint, { xPercent: 40, opacity: 0.48, duration: 0.25 }, 0)
          .to(brand, { opacity: 1, duration: 0.18 }, 0.22);
      }

      timeline
        .to(dashboard, { opacity: 1, y: 0, duration: 0.18 }, revealAt)
        .to(brand, { opacity: 0, duration: 0.17 }, revealAt + 0.03)
        .to(paint, { scaleY: 1, duration: 0.22, ease: "power2.out" }, revealAt + 0.12)
        .to(progress, { scaleX: 1, duration: 1, ease: "none" }, 0);
    }, hero);

    if (pointAt) {
      hero.addEventListener("pointermove", pointAt, { passive: true });
      hero.addEventListener("pointerleave", centerTilt);
    }
    return () => {
      disposed = true;
      if (pointAt) {
        hero.removeEventListener("pointermove", pointAt);
        hero.removeEventListener("pointerleave", centerTilt);
      }
      context.revert();
    };
  }, [immersive]);

  function changeMode(event) {
    window.scrollTo(0, 0);
    setActive(false);
    setMode(event.target.value);
  }

  return (
    <>
      <section ref={heroRef} className={styles.hero}>
        {heading === "slogan" ? (
          <h1 className="max-w-3xl text-center text-xl font-light leading-snug tracking-wide sm:text-3xl md:text-4xl">
            Iluminando el camino digital de tu empresa
          </h1>
        ) : (
          <h1>
            <img src="/lumen-wordmark-dark.png" alt="LUMEN" className="w-44 max-w-[55vw] sm:w-60" />
          </h1>
        )}
        <Macbook active={active} immersive={immersive} />
        <div className={styles.scrollHint} aria-hidden="true">
          <span>DESLIZA</span>
          <div><span className={styles.scrollProgress} /></div>
        </div>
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

      <Toolbar>
        <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
          <label className="min-w-0 text-xs text-[#62717c]">
            Animación
            <select value={mode} onChange={changeMode} className={SELECT}>
              {Object.entries(MODES).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
            </select>
          </label>
          <label className="min-w-0 text-xs text-[#62717c]">
            Encabezado
            <select value={heading} onChange={(event) => setHeading(event.target.value)} className={SELECT}>
              <option value="slogan">Eslogan delgado</option>
              <option value="logo">Logo LUMEN</option>
            </select>
          </label>
        </div>
      </Toolbar>
    </>
  );
}
