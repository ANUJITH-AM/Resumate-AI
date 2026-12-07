import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const AmbientBackground: React.FC = () => {
  const bgRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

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

  // Three.js real-time 3D particle starfield & orbital rings
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isMobile = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 8;

    // 3D Particle Starfield
    const count = isMobile ? 120 : 280;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(0x145bdb);
    const c2 = new THREE.Color(0x38bdf8);
    const c3 = new THREE.Color(0xf1f5f9);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      const c = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        size: 0.055,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(pts);

    // Subtle 3D Orbital Ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.014, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x145bdb, transparent: true, opacity: 0.28 })
    );
    ring.rotation.x = 1.15;
    ring.rotation.y = 0.25;
    scene.add(ring);

    let mx = 0;
    let my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.8;
      my = -(e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener('mousemove', onMouse);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      pts.rotation.y = t * 0.03;
      pts.rotation.x = Math.sin(t * 0.05) * 0.05;
      ring.rotation.z = t * 0.08;
      camera.position.x += (mx - camera.position.x) * 0.03;
      camera.position.y += (my - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('resize', onResize);
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      renderer.dispose();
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
        <div ref={canvasHostRef} className="absolute inset-0" />
      </div>
      <div ref={spotRef} className="spotlight" aria-hidden="true" />
    </>
  );
};
