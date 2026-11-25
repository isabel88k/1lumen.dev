import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const PROGRESS_FRAMES = [
  { transform: "scaleX(0)", opacity: 1, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  { transform: "scaleX(1)", opacity: 1, offset: 350 / 460, easing: "ease-out" },
  { transform: "scaleX(1)", opacity: 0 },
];

export default function TopProgressBar() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const bar = useRef(null);

  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = bar.current.animate(PROGRESS_FRAMES, { duration: 460 });
    return () => animation.cancel();
  }, [pathname]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] origin-left bg-[#AFFF00] opacity-0 shadow-[0_0_8px_rgba(175,255,0,0.55)]"
    />
  );
}
