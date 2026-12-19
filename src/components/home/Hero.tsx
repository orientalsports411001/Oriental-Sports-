import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const VIDEO_SRC = '/videos/sports_fitness_16x9.mp4';
const VIDEO_POSTER = '/images/hero/sports_fitness_poster.webp';

export const Hero: React.FC = () => {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Restrained pointer depth on fine pointers: the video drifts a few px.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    let rect: DOMRect | null = null;
    const onEnter = () => {
      rect = el.getBoundingClientRect();
    };
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!rect) rect = el.getBoundingClientRect();
        el.style.setProperty('--px', `${((e.clientX - rect.left) / rect.width - 0.5) * -14}px`);
        el.style.setProperty('--py', `${((e.clientY - rect.top) / rect.height - 0.5) * -10}px`);
      });
    };
    const onLeave = () => {
      rect = null;
      el.style.setProperty('--px', '0px');
      el.style.setProperty('--py', '0px');
    };
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} className="hero hero--single" aria-label="Oriental Sports">
      <h1 className="visually-hidden">Oriental Sports Pune</h1>
      <div className="hero-slide is-active">
        <div className="hero-media">
          <div className="hero-media-inner">
            {reduced ? (
              <img src={VIDEO_POSTER} alt="" className="hero-video-fallback" />
            ) : (
              <video
                className="hero-video"
                autoPlay
                loop
                muted
                playsInline
                poster={VIDEO_POSTER}
                preload="metadata"
                aria-hidden="true"
              >
                <source src={VIDEO_SRC} type="video/mp4" />
              </video>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
