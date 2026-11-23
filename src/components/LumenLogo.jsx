export default function LumenLogo() {
  return (
    <span className="group relative inline-block w-[6.5rem] pt-[0.79rem] align-middle">
      <img src="/lumen-wordmark-dark.png" alt="Lumen" width="908" height="277" className="block w-full" />
      <img
        src="/lumen-star.png"
        alt=""
        width="156"
        height="158"
        className="absolute left-[94.2%] top-0 w-[17.2%] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:rotate-12 motion-safe:group-focus-visible:rotate-12"
      />
    </span>
  );
}
