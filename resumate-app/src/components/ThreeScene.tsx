import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const ThreeScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // ── 1. Holographic Rotating AI Core (Sphere with wireframe) ──
    const sphereGeometry = new THREE.IcosahedronGeometry(1.6, 2);
    const sphereMaterial = new THREE.MeshBasicMaterial({
      color: 0x8B5CF6,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const coreSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(coreSphere);

    // Inner glowing sphere
    const innerGeo = new THREE.SphereGeometry(1.0, 24, 24);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x3B82F6,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerSphere);

    // ── 2. Floating 3D Resume Card ────────────────────────────────
    const cardGroup = new THREE.Group();
    const cardGeo = new THREE.PlaneGeometry(2.2, 3.0);
    const cardMat = new THREE.MeshStandardMaterial({
      color: 0x0E142B,
      roughness: 0.3,
      metalness: 0.8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardGroup.add(cardMesh);

    // Glowing border outline for the 3D card
    const borderGeo = new THREE.EdgesGeometry(cardGeo);
    const borderMat = new THREE.LineBasicMaterial({
      color: 0xA855F7,
      linewidth: 2,
    });
    const borderLine = new THREE.LineSegments(borderGeo, borderMat);
    cardGroup.add(borderLine);

    cardGroup.position.set(0.5, 0.2, 1.2);
    cardGroup.rotation.y = -0.25;
    cardGroup.rotation.x = 0.1;
    scene.add(cardGroup);

    // ── 3. Orbital Holographic Rings ──────────────────────────────
    const ringGeo1 = new THREE.TorusGeometry(2.4, 0.03, 16, 100);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x06B6D4,
      transparent: true,
      opacity: 0.6,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2.8;
    scene.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.8, 0.02, 16, 100);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x8B5CF6,
      transparent: true,
      opacity: 0.45,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI / 2.2;
    ring2.rotation.y = Math.PI / 4;
    scene.add(ring2);

    // ── 4. Cyber Starfield Particles ─────────────────────────────
    const particleCount = 200;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 14;
      positions[i + 1] = (Math.random() - 0.5) * 10;
      positions[i + 2] = (Math.random() - 0.5) * 10;

      // Color variation between violet and neon blue
      const isViolet = Math.random() > 0.5;
      colors[i] = isViolet ? 0.65 : 0.23;
      colors[i + 1] = isViolet ? 0.36 : 0.51;
      colors[i + 2] = isViolet ? 0.96 : 0.96;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xA855F7, 2, 50);
    pointLight.position.set(2, 3, 4);
    scene.add(pointLight);

    const cyanLight = new THREE.PointLight(0x06B6D4, 1.5, 50);
    cyanLight.position.set(-3, -2, 3);
    scene.add(cyanLight);

    // Mouse Interaction (Parallax)
    let mouseX = 0;
    let mouseY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / width - 0.5) * 2;
      mouseY = -((e.clientY - rect.top) / height - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate AI sphere
      coreSphere.rotation.y = elapsedTime * 0.25;
      coreSphere.rotation.x = elapsedTime * 0.15;
      innerSphere.rotation.y = -elapsedTime * 0.3;

      // Rotate holographic rings
      ring1.rotation.z = elapsedTime * 0.2;
      ring2.rotation.z = -elapsedTime * 0.15;

      // Floating card oscillation + mouse reaction
      cardGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.15;
      cardGroup.rotation.y = -0.25 + mouseX * 0.2;
      cardGroup.rotation.x = 0.1 - mouseY * 0.2;

      // Gentle drift of background particles
      particles.rotation.y = elapsedTime * 0.03;

      // Camera parallax
      camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
      camera.position.y += (mouseY * 0.5 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      scene.clear();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[380px] pointer-events-auto"
      style={{ touchAction: 'none' }}
    />
  );
};
