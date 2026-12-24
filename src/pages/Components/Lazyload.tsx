import { useEffect, useRef, useState } from "react";

interface LazyloadProps {
  src?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
}

function Lazyload({
  src,
  alt,
  className = "w-full h-full object-cover",
  wrapperClassName = "w-full h-full",
}: LazyloadProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-neutral-200 ${wrapperClassName}`}
    >
      {src && !hasError && !isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-neutral-200" />
      )}

      {!src || hasError ? (
        <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs">
          No Image
        </div>
      ) : (
        isInView && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            className={`${className} transition-opacity duration-300 ${
              isLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )
      )}
    </div>
  );
}

export default Lazyload;
