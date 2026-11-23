/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useRef } from "react";
import {
  animate, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform,
} from "framer-motion";
import { useSectionReveal } from "../utils/sectionMotion";

const CARD_TAGS = { article: motion.article, div: motion.div, section: motion.section };
const HEADING_TAGS = { h1: motion.h1, h2: motion.h2, h3: motion.h3 };
const MAGNETIC_SPRING = { stiffness: 260, damping: 24, mass: 0.45 };

/** @param {{ as?: "article" | "div" | "section", className: string, children: import("react").ReactNode }} props */
export function SpotlightCard({ as = "article", className, children }) {
  const Card = CARD_TAGS[as];
  const reduceMotion = useReducedMotion();
  const { reveal } = useSectionReveal();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

  function moveLight(event) {
    if (reduceMotion) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - bounds.left);
    y.set(event.clientY - bounds.top);
  }

  return (
    <Card
      {...reveal}
      className={`group/spotlight relative isolate ${className}`}
      onMouseMove={moveLight}
      whileHover={reduceMotion ? undefined : { y: -5, transition: { duration: 0.24, ease: "easeOut" } }}
    >
      {!reduceMotion && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover/spotlight:opacity-100">
          <motion.span
            className="absolute left-0 top-0 block size-80 bg-[radial-gradient(circle,theme(colors.lumen-lime/18%)_0%,transparent_68%)]"
            style={{ transform }}
          />
        </span>
      )}
      {children}
    </Card>
  );
}

/** @param {{ className?: string, children: import("react").ReactNode }} props */
export function MagneticButton({ className, children }) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, MAGNETIC_SPRING);
  const y = useSpring(0, MAGNETIC_SPRING);

  function attract(event) {
    if (reduceMotion) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - left - width / 2) * 0.12);
    y.set((event.clientY - top - height / 2) * 0.2);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className={className} onMouseMove={attract} onMouseLeave={reset}>
      <motion.div style={reduceMotion ? undefined : { x, y }}>{children}</motion.div>
    </div>
  );
}

/** @param {{ value: number, suffix?: string }} props */
export function AnimatedCounter({ value, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (current) => Math.round(current));

  useEffect(() => {
    if (reduceMotion || !inView) return;
    const animation = animate(count, value, { duration: 1.15, ease: "easeOut" });
    return () => animation.stop();
  }, [count, inView, reduceMotion, value]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">{value}{suffix}</span>
      <span aria-hidden="true" className="inline-block" style={{ minWidth: `${String(value).length}ch` }}>
        {reduceMotion ? value : <motion.span>{rounded}</motion.span>}{suffix}
      </span>
    </span>
  );
}

/** @param {{ as?: "h1" | "h2" | "h3", className?: string, id?: string, tabIndex?: number, children: import("react").ReactNode }} props */
export function RevealText({ as = "h2", children, ...props }) {
  const Heading = HEADING_TAGS[as];
  const reduceMotion = useReducedMotion();

  return (
    <Heading
      {...props}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Heading>
  );
}

const TILT_SPRING = { stiffness: 190, damping: 24, mass: 0.55 };
const HEADING_EASE = [0.22, 1, 0.36, 1];

/** @param {{ as?: "article" | "div" | "section", className?: string, delay?: number, children: import("react").ReactNode }} props */
export function Tilt3DCard({ as = "div", className, delay = 0, children }) {
  const Card = CARD_TAGS[as];
  const reduceMotion = useReducedMotion();
  const { reveal } = useSectionReveal();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-1, 1], [6, -6]), TILT_SPRING);
  const rotateY = useSpring(useTransform(mouseX, [-1, 1], [-6, 6]), TILT_SPRING);
  const lightX = useTransform(rotateY, [-6, 6], [0, 100]);
  const lightY = useTransform(rotateX, [6, -6], [0, 100]);
  const lightPosition = useMotionTemplate`translate3d(${lightX}%, ${lightY}%, 0) translate(-50%, -50%)`;

  function movePointer(event) {
    if (reduceMotion) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    mouseX.set(((event.clientX - left) / width) * 2 - 1);
    mouseY.set(((event.clientY - top) / height) * 2 - 1);
  }

  function resetPointer() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <motion.div
      {...reveal}
      transition={reveal.transition && { ...reveal.transition, delay }}
      className="group/tilt h-full"
      style={{ perspective: 1000 }}
      onMouseMove={movePointer}
      onMouseLeave={resetPointer}
    >
      <Card className={`relative isolate ${className ?? ""}`} style={reduceMotion ? undefined : { rotateX, rotateY }}>
        {children}
        {!reduceMotion && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover/tilt:opacity-100">
            <motion.span
              className="absolute inset-0 bg-[radial-gradient(ellipse,theme(colors.lumen-ice/35%)_0%,transparent_65%)]"
              style={{ transform: lightPosition }}
            />
          </span>
        )}
      </Card>
    </motion.div>
  );
}

const MASKED_HEADING_VARIANTS = {
  visible: { transition: { staggerChildren: 0.05 } },
};

const MASKED_WORD_VARIANTS = {
  hidden: { y: "100%" },
  visible: { y: "0%", transition: { duration: 0.6, ease: HEADING_EASE } },
};

/** @param {{ as?: "h1" | "h2" | "h3", className?: string, text: string, highlight?: string }} props */
export function MaskedHeading({ as = "h2", className, text, highlight }) {
  const Heading = HEADING_TAGS[as];
  const reduceMotion = useReducedMotion();

  return (
    <Heading
      className={className}
      aria-label={text}
      variants={MASKED_HEADING_VARIANTS}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      {text.split(/\s+/).map((word, index) => (
        <span key={index} aria-hidden="true">
          {index > 0 && " "}
          <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
            <motion.span className="inline-block" variants={reduceMotion ? undefined : MASKED_WORD_VARIANTS}>
              {word === highlight ? <AnimatedHighlight>{word}</AnimatedHighlight> : word}
            </motion.span>
          </span>
        </span>
      ))}
    </Heading>
  );
}

/** @param {{ children: import("react").ReactNode }} props */
export function AnimatedHighlight({ children }) {
  const reduceMotion = useReducedMotion();

  return (
    <span className="relative isolate inline-block">
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[0.06em] -z-10 h-[0.22em] rounded-sm bg-lumen-lime"
        style={{ originX: 0 }}
        initial={reduceMotion ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: reduceMotion ? 0 : 0.55, ease: HEADING_EASE }}
      />
      {children}
    </span>
  );
}
