'use client';

import { useEffect, useRef } from 'react';

type ProductIntroVideoProps = {
  src: string;
  poster: string;
  label: string;
};

export function ProductIntroVideo({ src, poster, label }: ProductIntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    // Start only when the video comes into view. Native controls remain available
    // for pausing, replaying, and enabling audio.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (video.currentTime === 0 && video.paused) {
        video.muted = true;
        void video.play().catch(() => {});
      }
    }, { threshold: 0.35 });

    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <figure className="corporate-product-intro-video">
      <video
        ref={videoRef}
        aria-label={label}
        src={src}
        poster={poster}
        width={1080}
        height={1920}
        controls
        muted
        playsInline
        loop
        preload="metadata"
      />
    </figure>
  );
}
