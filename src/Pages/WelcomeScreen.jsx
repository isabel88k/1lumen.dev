import "./WelcomeScreen.css";

const STAR_PATH = "M50 0 C53 35 65 47 100 50 C65 53 53 65 50 100 C47 65 35 53 0 50 C35 47 47 35 50 0 Z";

export default function WelcomeScreen({ onLoadingComplete }) { // eslint-disable-line react/prop-types -- Optional completion callback.
  return (
    <div
      className="welcome-screen fixed inset-0 z-[9999] grid place-items-center overflow-hidden bg-lumen-dark"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onLoadingComplete?.();
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="welcome-star size-[max(5rem,4.5vmax)] overflow-visible"
      >
        <path d={STAR_PATH} />
      </svg>
    </div>
  );
}
