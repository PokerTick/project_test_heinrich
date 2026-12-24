import { useEffect, useState } from "react";

interface BannerProps {
  imageUrl: string;
  title?: string;
  subtitle?: string;
}

function Banner({
  imageUrl,
  title = "Ideas",
  subtitle = "Where all our great things begin",
}: BannerProps) {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section
      className="relative w-full h-[60vh] overflow-hidden flex items-center justify-center text-white bg-neutral-800 "
      style={{ clipPath: "polygon(0 0, 100% 0, 100% 75%, 0 100%)" }}
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={{ transform: `translateY(${scrollY * 0.5}px) scale(1.5)` }}
        />
      )}

      <div className="absolute inset-0 bg-black/40" />

      <div
        className="relative z-10 text-center px-4 will-change-transform"
        style={{ transform: `translateY(${-scrollY * 0.15}px)` }}
      >
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="text-lg mt-2">{subtitle}</p>
      </div>
    </section>
  );
}

export default Banner;
