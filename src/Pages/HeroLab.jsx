import { useEffect, useLayoutEffect, useState } from "react";
import { designs } from "./hero-lab/registry";

const Design = designs[0].component;

const SCROLL_STYLES = {
  "scroll-behavior": "auto",
  "overflow-x": "clip",
};

function LabToolbar({ actions, children }) { // eslint-disable-line react/prop-types -- Optional design controls.
  return (
    <aside
      aria-label="Controles del laboratorio Hero"
      className="fixed bottom-3 right-3 z-50 w-[min(23rem,calc(100vw-1.5rem))] rounded-2xl border border-[#e2e9ed] bg-white/95 px-3 py-2 shadow-lg backdrop-blur-sm sm:bottom-5 sm:right-5"
    >
      {actions}
      {children}
    </aside>
  );
}

export default function HeroLab() {
  const [scrollStylesReady, setScrollStylesReady] = useState(false);

  useEffect(() => {
    const snapshots = [document.documentElement, document.body].map(({ style }) => ({
      style,
      properties: Object.keys(SCROLL_STYLES).map((property) => ({
        property,
        value: style.getPropertyValue(property),
        priority: style.getPropertyPriority(property),
      })),
    }));

    for (const { style } of snapshots) {
      for (const [property, value] of Object.entries(SCROLL_STYLES)) {
        style.setProperty(property, value, "important");
      }
    }

    // Mount the design after ScrollTrigger can measure the corrected viewport.
    setScrollStylesReady(true);

    return () => {
      for (const { style, properties } of snapshots) {
        for (const { property, value, priority } of properties) {
          if (value) style.setProperty(property, value, priority);
          else style.removeProperty(property);
        }
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (scrollStylesReady) window.scrollTo(0, 0);
  }, [scrollStylesReady]);

  return (
    <main className="min-h-screen bg-white text-[#242423]">
      {scrollStylesReady && (
        // ScrollTrigger moves pinned nodes. React can remove this wrapper as a unit.
        <div className="relative">
          <Design Toolbar={LabToolbar} />
        </div>
      )}
    </main>
  );
}
