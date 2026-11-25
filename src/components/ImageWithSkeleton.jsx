/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useLayoutEffect, useRef, useState } from "react";

/** @param {{
 * src: string,
 * alt: string,
 * onError?: () => void,
 * className?: string,
 * imageClassName?: string,
 * loading?: "lazy" | "eager",
 * }} props */
export default function ImageWithSkeleton({
  src, alt, onError,
  className = "bg-lumen-ice/30",
  imageClassName = "object-cover motion-safe:group-hover:scale-[1.03]",
  loading = "lazy",
}) {
  const imgRef = useRef(null);
  const [imageState, setImageState] = useState(null);
  const status = imageState?.src === src ? imageState.status : "pending";
  const loaded = status === "loaded" || status === "cached";

  useLayoutEffect(() => {
    const image = imgRef.current;
    // Check the cache before painting so a ready image skips the pulse and fade.
    if (image?.complete && image.naturalWidth > 0) {
      setImageState({ src, status: "cached" });
    }
  }, [src]);

  return (
    <div className={`relative aspect-video overflow-hidden ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-[#F4F7F9] ${status === "pending" ? "motion-safe:animate-pulse" : ""}`}
        />
      )}
      <img
        key={src}
        ref={imgRef}
        src={src}
        alt={alt}
        width="1280"
        height="720"
        loading={loading}
        decoding="async"
        onLoad={() => setImageState((previous) => (
          previous?.src === src && previous.status === "cached" ? previous : { src, status: "loaded" }
        ))}
        onError={() => {
          setImageState({ src, status: "error" });
          onError?.();
        }}
        className={`absolute inset-0 size-full duration-300 ${imageClassName} ${
          status === "cached"
            ? "opacity-100 motion-safe:transition-transform"
            : `transition-[opacity,transform] motion-reduce:transition-none ${loaded ? "opacity-100" : "opacity-0"}`
        }`}
      />
    </div>
  );
}
