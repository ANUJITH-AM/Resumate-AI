# ============================================================
# RESUMATE AI — components/three_components.py
# Embedded Three.js + GSAP 3D WebGL components for Streamlit.
# ============================================================

import streamlit.components.v1 as components


def render_hero_3d_scene(height: int = 540):
    """
    Render a real-time Three.js 3D Hero Scene inside a Streamlit HTML component:
    - Rotating 3D holographic AI sphere with wireframe + inner energy core
    - Animated shader-style energy rings
    - Floating 3D holographic resume document with perspective, shadows & glow
    - Neon particle starfield (adaptive count for mobile, respects reduced-motion)
    - Mouse-responsive 3D camera parallax
    - WebGL fallback if unsupported
    """
    html = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body {
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: transparent;
          font-family: 'Inter', system-ui, sans-serif;
        }
        #canvas-wrap {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 24px;
          overflow: hidden;
          background: radial-gradient(circle at 55% 45%, rgba(124, 58, 237, 0.22) 0%, rgba(10, 15, 30, 0.0) 68%);
          border: 1px solid rgba(139, 92, 246, 0.28);
          box-shadow: 0 24px 70px rgba(0, 0, 0, 0.55), inset 0 0 40px rgba(124, 58, 237, 0.12);
        }
        canvas {
          display: block;
          width: 100% !important;
          height: 100% !important;
        }
        .hud-badge {
          position: absolute;
          bottom: 16px;
          left: 18px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(8, 12, 28, 0.72);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(6, 182, 212, 0.35);
          color: #E2E8F0;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          pointer-events: none;
        }
        .hud-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #06B6D4;
          box-shadow: 0 0 10px #06B6D4;
          animation: pulse 1.8s infinite;
        }
        .hud-hint {
          position: absolute;
          top: 16px;
          right: 18px;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(8, 12, 28, 0.6);
          border: 1px solid rgba(139, 92, 246, 0.28);
          color: #94A3B8;
          font-size: 10.5px;
          pointer-events: none;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }
        #fallback {
          display: none;
          width: 100%;
          height: 100%;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          color: #CBD5E1;
          text-align: center;
          padding: 2rem;
        }
      </style>
    </head>
    <body>
      <div id="canvas-wrap">
        <div id="fallback">
          <div style="font-size:3rem;margin-bottom:0.75rem;">🤖📄</div>
          <div style="font-weight:700;font-size:1.1rem;color:#A855F7;">RESUMATE AI 3D Engine</div>
          <div style="font-size:0.85rem;color:#94A3B8;margin-top:0.4rem;">Interactive holographic preview</div>
        </div>
        <div class="hud-badge"><span class="hud-dot"></span>HOLOGRAPHIC AI CORE · LIVE 3D</div>
        <div class="hud-hint">Move cursor to orbit</div>
      </div>

      <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
      <script>
        (function() {
          const wrap = document.getElementById('canvas-wrap');
          const fallback = document.getElementById('fallback');
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const isMobile = window.innerWidth < 640;

          if (!window.THREE) {
            fallback.style.display = 'flex';
            return;
          }

          let renderer;
          try {
            renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
          } catch (e) {
            fallback.style.display = 'flex';
            return;
          }

          const width = wrap.clientWidth || 600;
          const height = wrap.clientHeight || 520;
          renderer.setSize(width, height);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.15;
          wrap.insertBefore(renderer.domElement, wrap.firstChild);

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
          camera.position.set(0, 0.2, 6.2);

          // Lights
          const ambient = new THREE.AmbientLight(0x8b5cf6, 0.7);
          scene.add(ambient);

          const keyLight = new THREE.PointLight(0x7c3aed, 3.2, 20);
          keyLight.position.set(-3, 2.5, 4);
          scene.add(keyLight);

          const rimLight = new THREE.PointLight(0x06b6d4, 2.8, 20);
          rimLight.position.set(3.5, -1.5, 3);
          scene.add(rimLight);

          const topLight = new THREE.PointLight(0x3b82f6, 2.2, 18);
          topLight.position.set(0, 4, 2);
          scene.add(topLight);

          // ── 1. Holographic AI Sphere ───────────────────────────────
          const sphereGroup = new THREE.Group();
          sphereGroup.position.set(-1.15, 0.05, -0.3);
          scene.add(sphereGroup);

          const coreGeo = new THREE.IcosahedronGeometry(0.95, 2);
          const coreMat = new THREE.MeshStandardMaterial({
            color: 0x3b82f6,
            emissive: 0x6d28d9,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.8,
            transparent: true,
            opacity: 0.85,
          });
          const coreMesh = new THREE.Mesh(coreGeo, coreMat);
          sphereGroup.add(coreMesh);

          const wireGeo = new THREE.IcosahedronGeometry(1.18, 1);
          const wireMat = new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            wireframe: true,
            transparent: true,
            opacity: 0.45,
          });
          const wireMesh = new THREE.Mesh(wireGeo, wireMat);
          sphereGroup.add(wireMesh);

          // Energy Rings
          const rings = [];
          const ringConfigs = [
            { r: 1.55, tube: 0.018, color: 0xa855f7, rx: 1.15, ry: 0.35 },
            { r: 1.82, tube: 0.014, color: 0x06b6d4, rx: -0.95, ry: 0.65 },
            { r: 2.08, tube: 0.010, color: 0x3b82f6, rx: 0.4, ry: -1.1 },
          ];
          ringConfigs.forEach(cfg => {
            const rg = new THREE.TorusGeometry(cfg.r, cfg.tube, 16, 90);
            const rm = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.7 });
            const ring = new THREE.Mesh(rg, rm);
            ring.rotation.x = cfg.rx;
            ring.rotation.y = cfg.ry;
            sphereGroup.add(ring);
            rings.push(ring);
          });

          // ── 2. Floating 3D Holographic Resume Document ─────────────
          function createResumeTexture() {
            const c = document.createElement('canvas');
            c.width = 512;
            c.height = 680;
            const ctx = c.getContext('2d');

            // Paper dark glass gradient
            const grad = ctx.createLinearGradient(0, 0, 512, 680);
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 512, 680);

            // Neon border
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 6;
            ctx.strokeRect(10, 10, 492, 660);

            // Header bar
            const hGrad = ctx.createLinearGradient(32, 32, 480, 120);
            hGrad.addColorStop(0, '#7c3aed');
            hGrad.addColorStop(1, '#2563eb');
            ctx.fillStyle = hGrad;
            ctx.fillRect(32, 32, 448, 92);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 28px Inter, Arial, sans-serif';
            ctx.fillText('[YOUR FULL NAME]', 52, 76);
            ctx.fillStyle = '#bae6fd';
            ctx.font = '16px Inter, Arial, sans-serif';
            ctx.fillText('Senior AI & Full-Stack Engineer', 52, 104);

            // AI Verified chip
            ctx.fillStyle = 'rgba(6, 182, 212, 0.22)';
            ctx.fillRect(340, 48, 122, 30);
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(340, 48, 122, 30);
            ctx.fillStyle = '#67e8f9';
            ctx.font = 'bold 12px Inter, Arial, sans-serif';
            ctx.fillText('✦ AI OPTIMIZED', 352, 68);

            // Sections
            function drawSection(y, title, lines) {
              ctx.fillStyle = '#c084fc';
              ctx.font = 'bold 15px Inter, Arial, sans-serif';
              ctx.fillText(title, 36, y);
              ctx.fillStyle = 'rgba(168, 85, 247, 0.45)';
              ctx.fillRect(36, y + 8, 440, 2);
              lines.forEach((w, idx) => {
                ctx.fillStyle = idx === 0 ? 'rgba(226, 232, 240, 0.85)' : 'rgba(148, 163, 184, 0.55)';
                ctx.fillRect(36, y + 22 + idx * 18, w, 9);
              });
            }

            drawSection(165, 'PROFESSIONAL SUMMARY', [420, 390, 310]);
            drawSection(275, 'EXPERIENCE · GOOGLE / WYNTRIX', [360, 410, 380, 290]);
            drawSection(410, 'TECHNICAL SKILLS', [120, 140, 110]);

            // Skill pills
            const skills = ['Python', 'Gemini AI', 'React', 'Three.js', 'FastAPI', 'Docker'];
            let sx = 36, sy = 450;
            skills.forEach(sk => {
              const tw = ctx.measureText(sk).width + 26;
              ctx.fillStyle = 'rgba(124, 58, 237, 0.28)';
              ctx.fillRect(sx, sy, tw, 26);
              ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
              ctx.strokeRect(sx, sy, tw, 26);
              ctx.fillStyle = '#e9d5ff';
              ctx.font = '13px Inter, Arial, sans-serif';
              ctx.fillText(sk, sx + 12, sy + 17);
              sx += tw + 10;
              if (sx > 410) { sx = 36; sy += 34; }
            });

            drawSection(555, 'ATS SCORE: 98 / 100', [420, 320]);
            return new THREE.CanvasTexture(c);
          }

          const docGroup = new THREE.Group();
          docGroup.position.set(1.25, 0.05, 0.45);
          scene.add(docGroup);

          const docGeo = new THREE.BoxGeometry(2.05, 2.75, 0.05);
          const docTex = createResumeTexture();
          const sideMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, emissive: 0x7c3aed, emissiveIntensity: 0.4 });
          const faceMat = new THREE.MeshStandardMaterial({
            map: docTex,
            roughness: 0.25,
            metalness: 0.15,
            emissive: 0x1e1b4b,
            emissiveIntensity: 0.25,
          });
          const docMesh = new THREE.Mesh(docGeo, [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]);
          docGroup.add(docMesh);

          // Holographic glow frame behind doc
          const frameGeo = new THREE.PlaneGeometry(2.25, 2.95);
          const frameMat = new THREE.MeshBasicMaterial({
            color: 0x06b6d4,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
          });
          const frameMesh = new THREE.Mesh(frameGeo, frameMat);
          frameMesh.position.z = -0.08;
          docGroup.add(frameMesh);

          // ── 3. Neon Particle Field ─────────────────────────────────
          const particleCount = isMobile ? 140 : 340;
          const pGeo = new THREE.BufferGeometry();
          const pPos = new Float32Array(particleCount * 3);
          const pCol = new Float32Array(particleCount * 3);
          const c1 = new THREE.Color(0xa855f7);
          const c2 = new THREE.Color(0x06b6d4);
          const c3 = new THREE.Color(0x3b82f6);

          for (let i = 0; i < particleCount; i++) {
            pPos[i * 3]     = (Math.random() - 0.5) * 12;
            pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
            pPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
            const pick = i % 3 === 0 ? c1 : (i % 3 === 1 ? c2 : c3);
            pCol[i * 3] = pick.r;
            pCol[i * 3 + 1] = pick.g;
            pCol[i * 3 + 2] = pick.b;
          }
          pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
          pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

          const pMat = new THREE.PointsMaterial({
            size: 0.055,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
          });
          const particles = new THREE.Points(pGeo, pMat);
          scene.add(particles);

          // GSAP Entrance
          if (window.gsap && !reducedMotion) {
            gsap.from(sphereGroup.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 1.2, ease: 'elastic.out(1, 0.6)' });
            gsap.from(docGroup.position, { y: -1.8, duration: 1.1, ease: 'power3.out' });
          }

          // Mouse parallax
          let targetX = 0, targetY = 0;
          window.addEventListener('mousemove', (e) => {
            const rect = wrap.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            targetX = nx * 0.45;
            targetY = -ny * 0.3;
          });

          // Resize
          window.addEventListener('resize', () => {
            const w = wrap.clientWidth;
            const h = wrap.clientHeight;
            if (!w || !h) return;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          });

          const clock = new THREE.Clock();
          function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            if (!reducedMotion) {
              coreMesh.rotation.y = t * 0.35;
              coreMesh.rotation.x = t * 0.18;
              wireMesh.rotation.y = -t * 0.25;
              wireMesh.rotation.z = t * 0.12;

              rings[0].rotation.z = t * 0.4;
              rings[1].rotation.z = -t * 0.32;
              rings[2].rotation.x += 0.004;

              docGroup.position.y = 0.05 + Math.sin(t * 1.4) * 0.14;
              docGroup.rotation.y = -0.22 + Math.sin(t * 0.9) * 0.12;
              docGroup.rotation.x = Math.cos(t * 0.7) * 0.05;

              particles.rotation.y = t * 0.04;
            }

            camera.position.x += (targetX - camera.position.x) * 0.05;
            camera.position.y += (targetY + 0.2 - camera.position.y) * 0.05;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
          }
          animate();
        })();
      </script>
    </body>
    </html>
    """
    components.html(html, height=height, scrolling=False)


def render_ai_generation_cinema(status: str = "processing", height: int = 360):
    """
    Cinematic Three.js + GSAP AI Generation animation sequence:
    1. AI sphere activates
    2. Neon particles circulate in a vortex
    3. Holographic resume materializes
    4. Scanning laser sweeps across document
    """
    is_done = status == "complete"
    badge_text = "✦ GEMINI AI SYNTHESIS COMPLETE" if is_done else "✦ ACTIVATING GEMINI NEURAL ENGINE..."
    accent_hex = "#10B981" if is_done else "#06B6D4"

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        html, body {{ width: 100%; height: 100%; overflow: hidden; background: transparent; font-family: Inter, sans-serif; }}
        #cinema-box {{
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 20px;
          overflow: hidden;
          background: radial-gradient(circle at center, rgba(124, 58, 237, 0.22), rgba(5, 8, 20, 0.95));
          border: 1px solid rgba(139, 92, 246, 0.38);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
        }}
        .status-pill {{
          position: absolute;
          bottom: 14px;
          left: 50%;
          transform: translateX(-50%);
          padding: 7px 18px;
          border-radius: 999px;
          background: rgba(5, 8, 20, 0.85);
          border: 1px solid {accent_hex};
          color: #F8FAFC;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.06em;
          box-shadow: 0 0 20px {accent_hex}55;
          white-space: nowrap;
        }}
      </style>
    </head>
    <body>
      <div id="cinema-box">
        <div class="status-pill" id="stage-label">{badge_text}</div>
      </div>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
      <script>
        (function() {{
          const box = document.getElementById('cinema-box');
          const label = document.getElementById('stage-label');
          if (!window.THREE) return;

          const renderer = new THREE.WebGLRenderer({{ antialias: true, alpha: true }});
          renderer.setSize(box.clientWidth || 640, box.clientHeight || 350);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          box.insertBefore(renderer.domElement, box.firstChild);

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(45, (box.clientWidth || 640) / (box.clientHeight || 350), 0.1, 100);
          camera.position.set(0, 0, 5.4);

          const pLight = new THREE.PointLight(0xa855f7, 3, 20);
          pLight.position.set(-2, 2, 4);
          scene.add(pLight);
          const cLight = new THREE.PointLight(0x06b6d4, 3, 20);
          cLight.position.set(2, -2, 4);
          scene.add(cLight);

          // Sphere
          const sphere = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.75, 1),
            new THREE.MeshBasicMaterial({{ color: { '0x10b981' if is_done else '0xa855f7' }, wireframe: true }})
          );
          sphere.position.x = -1.5;
          scene.add(sphere);

          // Holographic Document
          const doc = new THREE.Mesh(
            new THREE.PlaneGeometry(1.75, 2.35),
            new THREE.MeshStandardMaterial({{
              color: 0x1e1b4b,
              emissive: 0x4c1d95,
              emissiveIntensity: 0.65,
              transparent: true,
              opacity: 0.88,
              side: THREE.DoubleSide
            }})
          );
          doc.position.x = 1.1;
          scene.add(doc);

          // Scanning Laser Bar
          const laser = new THREE.Mesh(
            new THREE.PlaneGeometry(1.9, 0.06),
            new THREE.MeshBasicMaterial({{ color: 0x06b6d4, transparent: true, opacity: 0.95 }})
          );
          laser.position.set(1.1, 0, 0.05);
          scene.add(laser);

          // Circulating Vortex Particles
          const count = 220;
          const geo = new THREE.BufferGeometry();
          const pos = new Float32Array(count * 3);
          for (let i = 0; i < count; i++) {{
            const a = (i / count) * Math.PI * 2;
            const r = 1.2 + Math.random() * 2.2;
            pos[i*3] = Math.cos(a) * r;
            pos[i*3+1] = (Math.random() - 0.5) * 3.0;
            pos[i*3+2] = Math.sin(a) * r - 1;
          }}
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          const pts = new THREE.Points(geo, new THREE.PointsMaterial({{ color: 0x38bdf8, size: 0.05, transparent: true, opacity: 0.85 }}));
          scene.add(pts);

          const stages = [
            "1/4 · ACTIVATING AI CORE...",
            "2/4 · CIRCULATING NEURAL CONTEXT...",
            "3/4 · SCANNING & STRUCTURING SECTIONS...",
            "4/4 · FINALIZING HOLOGRAPHIC RESUME..."
          ];
          let sIdx = 0;
          if (!{str(is_done).lower()}) {{
            setInterval(() => {{
              sIdx = (sIdx + 1) % stages.length;
              label.textContent = "✦ " + stages[sIdx];
            }}, 1100);
          }}

          const clock = new THREE.Clock();
          function animate() {{
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            sphere.rotation.y = t * 1.4;
            sphere.rotation.x = t * 0.7;
            doc.rotation.y = Math.sin(t * 1.2) * 0.18;
            laser.position.y = Math.sin(t * 2.8) * 1.05;
            pts.rotation.y = t * 0.65;
            renderer.render(scene, camera);
          }}
          animate();
        }})();
      </script>
    </body>
    </html>
    """
    components.html(html, height=height, scrolling=False)
