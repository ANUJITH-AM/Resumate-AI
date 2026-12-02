import React, { useEffect, useRef } from 'react';

export const AmbientBackground: React.FC = () => {
  const bgRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (bgRef.current) {
          const px = (e.clientX / window.innerWidth - 0.5).toFixed(3);
          const py = (e.clientY / window.innerHeight - 0.5).toFixed(3);
          bgRef.current.style.setProperty('--px', px);
          bgRef.current.style.setProperty('--py', py);
        }
        if (spotRef.current) {
          spotRef.current.style.setProperty('--mx', `${e.clientX}px`);
          spotRef.current.style.setProperty('--my', `${e.clientY}px`);
        }
      });
    };
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={bgRef}
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="aurora opacity-80" />
        <div className="halo spin-slow absolute left-1/2 top-[-24%] h-[46rem] w-[46rem] -translate-x-1/2 rounded-full opacity-70" />
        <div
          className="absolute -left-24 top-1/3"
          style={{ transform: 'translate3d(calc(var(--px, 0) * 46px), calc(var(--py, 0) * 46px), 0)' }}
        >
          <div className="orb orb-violet drift h-72 w-72" />
        </div>
        <div
          className="absolute -right-16 top-16"
          style={{ transform: 'translate3d(calc(var(--px, 0) * -60px), calc(var(--py, 0) * -34px), 0)' }}
        >
          <div className="orb orb-cyan drift-slow h-64 w-64" />
        </div>
        <div
          className="absolute bottom-[-6rem] left-1/3"
          style={{ transform: 'translate3d(calc(var(--px, 0) * 30px), calc(var(--py, 0) * -24px), 0)' }}
        >
          <div className="orb orb-fuchsia drift h-80 w-80" />
        </div>
        <div className="grid-lines absolute inset-0 opacity-60" />
      </div>
      <div ref={spotRef} className="spotlight" aria-hidden="true" />
    </>
  );
};
