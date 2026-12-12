import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FastForward, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { loadMercedesW14 } from '../utils/mercedesW14GLB';
import { createF1Car } from '../utils/f1Car3D';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { Button, IconButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';

function createIntroFloorTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 14, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#121828');
  grad.addColorStop(0.55, '#090c16');
  grad.addColorStop(1, '#04050a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function disposeObjectTree(root) {
  if (!root) return;
  const geoms = new Set();
  const mats = new Set();
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !geoms.has(obj.geometry)) {
      geoms.add(obj.geometry);
      obj.geometry.dispose();
    }
    const list = Array.isArray(obj.material) ? obj.material : [obj.material];
    list.forEach((m) => {
      if (m && !mats.has(m)) {
        mats.add(m);
        m.dispose();
      }
    });
  });
}

export default function Intro({ onComplete }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [revealPhase, setRevealPhase] = useState(1);
  const [audioEnabled, setAudioEnabled] = useState(() => storageService.get('soundEnabled', true));
  const [skipAlways, setSkipAlways] = useState(() => storageService.get('skipIntroAlways', false));
  const [isModelReady, setIsModelReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const animRef = useRef({
    reqId: null,
    carInstance: null
  });

  const finishIntro = () => {
    f1Audio.stopAll();
    f1Audio.playPaddockChime();
    storageService.set('introCompleted', true);
    if (skipAlways) {
      storageService.set('skipIntroAlways', true);
    }
    if (onComplete) onComplete();
  };

  const handleToggleSkipAlways = (checked) => {
    setSkipAlways(checked);
    storageService.set('skipIntroAlways', checked);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isReducedMotion = prefersReducedMotion || storageService.get('reducedMotion', false);

    if (!containerRef.current || !canvasRef.current) return undefined;

    let cancelled = false;
    let renderer;
    let pmrem;
    let envTarget;
    let floorTex;
    let ground;
    let turntable;
    let ringCyan;
    let ringRed;
    let grid;

    try {
      const width = containerRef.current.clientWidth || window.innerWidth;
      const height = containerRef.current.clientHeight || window.innerHeight;
      const aspect = width / height;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x05070d);
      scene.fog = new THREE.FogExp2(0x05070d, 0.032);

      const camera = new THREE.PerspectiveCamera(aspect < 0.95 ? 46 : 38, aspect, 0.05, 100);
      camera.position.set(4.5, 1.45, 4.9);
      camera.lookAt(0, 0.32, 0);

      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      pmrem = new THREE.PMREMGenerator(renderer);
      envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      scene.environmentIntensity = isReducedMotion ? 0.85 : 0.15;

      // Dramatic reveal lighting setup
      const ambientLight = new THREE.AmbientLight(0xdbeafe, isReducedMotion ? 0.25 : 0.05);
      scene.add(ambientLight);

      const keySpot = new THREE.SpotLight(0xf8fafc, isReducedMotion ? 95 : 0);
      keySpot.position.set(3.8, 7.6, 4.2);
      keySpot.angle = Math.PI / 4.2;
      keySpot.penumbra = 0.85;
      keySpot.castShadow = true;
      keySpot.shadow.mapSize.set(1024, 1024);
      keySpot.shadow.bias = -0.0002;
      scene.add(keySpot);

      const frontFill = new THREE.DirectionalLight(0xe2e8f0, isReducedMotion ? 0.65 : 0);
      frontFill.position.set(1.5, 2.1, 5.8);
      scene.add(frontFill);

      const redRim = new THREE.DirectionalLight(0xe10600, 1.9);
      redRim.position.set(-5.8, 2.2, -3.5);
      scene.add(redRim);

      const cyanRim = new THREE.DirectionalLight(0x00d2be, 1.6);
      cyanRim.position.set(5.2, 2.0, -4.4);
      scene.add(cyanRim);

      // Dark studio ground & turntable
      floorTex = createIntroFloorTexture();
      ground = new THREE.Mesh(
        new THREE.PlaneGeometry(42, 42),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.22 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);

      turntable = new THREE.Mesh(
        new THREE.CylinderGeometry(3.45, 3.55, 0.02, 64),
        new THREE.MeshStandardMaterial({ color: 0x0a0f1b, roughness: 0.35, metalness: 0.68 })
      );
      turntable.position.y = -0.011;
      turntable.receiveShadow = true;
      scene.add(turntable);

      ringCyan = new THREE.Mesh(
        new THREE.RingGeometry(3.41, 3.45, 96),
        new THREE.MeshBasicMaterial({ color: 0x00d2be, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      ringCyan.rotation.x = -Math.PI / 2;
      ringCyan.position.y = 0.002;
      scene.add(ringCyan);

      ringRed = new THREE.Mesh(
        new THREE.RingGeometry(2.65, 2.668, 96),
        new THREE.MeshBasicMaterial({ color: 0xe10600, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
      );
      ringRed.rotation.x = -Math.PI / 2;
      ringRed.position.y = 0.002;
      scene.add(ringRed);

      grid = new THREE.GridHelper(24, 24, 0xe10600, 0x161f32);
      grid.position.y = 0.001;
      if (Array.isArray(grid.material)) {
        grid.material.forEach((m) => {
          m.transparent = true;
          m.opacity = 0.16;
        });
      }
      scene.add(grid);

      const showcasePivot = new THREE.Group();
      scene.add(showcasePivot);

      // Load stock Mercedes W14 GLB with procedural fallback
      loadMercedesW14({ showDecals: true })
        .then((w14) => {
          if (cancelled) {
            w14.dispose();
            return;
          }
          animRef.current.carInstance = w14;
          showcasePivot.add(w14.mesh);
          setIsModelReady(true);
        })
        .catch(() => {
          if (cancelled) return;
          const fallback = createF1Car({
            bodyColor: '#11151d',
            frontWingColor: '#00d2be',
            rearWingColor: '#e10600',
            haloColor: '#00d2be',
            paintFinish: 'metallic'
          });
          animRef.current.carInstance = fallback;
          showcasePivot.add(fallback.mesh);
          setIsModelReady(true);
        });

      if (audioEnabled && !isReducedMotion) {
        f1Audio.startEngineRev(4.8);
      }

      const startTime = performance.now();
      const targetLook = new THREE.Vector3(0, 0.32, 0);

      const animate = (now) => {
        animRef.current.reqId = requestAnimationFrame(animate);
        const elapsed = (now - startTime) / 1000;

        if (!isReducedMotion) {
          // Gradual dramatic studio illumination over first 2.6s
          const lightReveal = Math.min(1, elapsed / 2.6);
          const easeReveal = 1 - Math.pow(1 - lightReveal, 3);
          keySpot.intensity = 96 * easeReveal;
          frontFill.intensity = 0.65 * easeReveal;
          ambientLight.intensity = 0.05 + 0.22 * easeReveal;
          scene.environmentIntensity = 0.15 + 0.72 * easeReveal;

          // Slow, controlled turntable rotation
          showcasePivot.rotation.y += 0.0024;

          // Subtle wheel roll during opening reveal
          if (elapsed < 2.8 && animRef.current.carInstance) {
            const rollSpeed = (1 - elapsed / 2.8) * 0.09;
            if (typeof animRef.current.carInstance.spinWheels === 'function') {
              animRef.current.carInstance.spinWheels(rollSpeed);
            }
          }

          // Smooth cinematic camera choreography keeping W14 dead-center focus
          if (elapsed < 2.5) {
            setRevealPhase(1);
            const t = elapsed / 2.5;
            const k = 1 - Math.pow(1 - t, 3);
            camera.position.set(
              THREE.MathUtils.lerp(2.7, 4.4, k),
              THREE.MathUtils.lerp(0.85, 1.38, k),
              THREE.MathUtils.lerp(4.9, 3.85, k)
            );
            targetLook.set(0, THREE.MathUtils.lerp(0.28, 0.34, k), THREE.MathUtils.lerp(1.1, 0.15, k));
          } else if (elapsed < 5.2) {
            setRevealPhase(2);
            const t = (elapsed - 2.5) / 2.7;
            const k = t * t * (3 - 2 * t);
            camera.position.set(
              THREE.MathUtils.lerp(4.4, 5.1, k),
              THREE.MathUtils.lerp(1.38, 1.55, k),
              THREE.MathUtils.lerp(3.85, -1.65, k)
            );
            targetLook.set(0, 0.34, THREE.MathUtils.lerp(0.15, 0, k));
          } else {
            setRevealPhase(3);
            const orbitT = elapsed - 5.2;
            const radius = 5.3;
            const baseAngle = -0.3 + orbitT * 0.09;
            camera.position.set(
              Math.cos(baseAngle) * radius,
              1.55 + Math.sin(orbitT * 0.35) * 0.08,
              Math.sin(baseAngle) * radius
            );
            targetLook.set(0, 0.32, 0);
          }
          camera.lookAt(targetLook);
        } else {
          setRevealPhase(3);
          camera.position.set(4.15, 1.48, 4.45);
          camera.lookAt(0, 0.34, 0);
        }

        renderer.render(scene, camera);
      };

      animRef.current.reqId = requestAnimationFrame(animate);

      const handleResize = () => {
        if (!containerRef.current) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        if (!w || !h) return;
        const nextAspect = w / h;
        camera.fov = nextAspect < 0.95 ? 46 : 38;
        camera.aspect = nextAspect;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        cancelled = true;
        window.removeEventListener('resize', handleResize);
        f1Audio.stopAll();
        if (animRef.current.reqId) cancelAnimationFrame(animRef.current.reqId);
        if (animRef.current.carInstance) {
          showcasePivot.remove(animRef.current.carInstance.mesh);
          if (typeof animRef.current.carInstance.dispose === 'function') {
            animRef.current.carInstance.dispose();
          } else {
            disposeObjectTree(animRef.current.carInstance.mesh);
          }
          animRef.current.carInstance = null;
        }
        floorTex?.dispose();
        disposeObjectTree(ground);
        disposeObjectTree(turntable);
        disposeObjectTree(ringCyan);
        disposeObjectTree(ringRed);
        grid?.geometry.dispose();
        if (Array.isArray(grid?.material)) {
          grid.material.forEach((m) => m.dispose());
        } else {
          grid?.material?.dispose();
        }
        envTarget?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
      };
    } catch (err) {
      console.error('Three.js Intro Init Error:', err);
      setHasError(true);
      return undefined;
    }
  }, []);

  const handleAudioToggle = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    storageService.set('soundEnabled', next);
    if (next) f1Audio.startEngineRev(3.5);
    else f1Audio.stopAll();
  };

  return (
    <div ref={containerRef} className="apx-intro">
      <canvas ref={canvasRef} className="apx-viewer-canvas" />

      {!isModelReady && !hasError && (
        <div className="apx-loading-screen" style={{ background: 'rgba(5, 7, 13, 0.72)' }}>
          <span className="font-racing" style={{ color: 'var(--accent-cyan)', letterSpacing: '0.12em' }}>
            PREPARING MERCEDES W14 SHOWCASE...
          </span>
        </div>
      )}

      {hasError && (
        <div className="apx-loading-screen" style={{ background: 'rgba(4, 5, 8, 0.94)' }}>
          <h1 className="apx-intro-title">F1 APEXLAB</h1>
          <p className="apx-subtitle">Precision Motorsport Engineering &amp; Interactive Telemetry.</p>
          <Button variant="primary" size="lg" onClick={finishIntro}>
            <span>ENTER APEXLAB</span>
            <ArrowRight size={16} />
          </Button>
        </div>
      )}

      <div className="apx-intro-topbar">
        <div className="apx-brand">
          <div className="apx-brand-mark">APX</div>
          <div>
            <div className="apx-brand-name">
              <span>F1 APEXLAB</span>
              <Badge variant="cyan">2026 PADDOCK</Badge>
            </div>
            <div className="apx-kicker" style={{ fontSize: '0.68rem' }}>
              {revealPhase === 1
                ? 'MERCEDES W14 • STUDIO REVEAL'
                : revealPhase === 2
                  ? 'AERODYNAMIC ARCHITECTURE & TELEMETRY'
                  : 'INTERACTIVE F1 ENGINEERING PLATFORM'}
            </div>
          </div>
        </div>

        <div className="apx-row">
          <IconButton
            active={audioEnabled}
            onClick={handleAudioToggle}
            title={audioEnabled ? 'Mute Engine Sound' : 'Enable Engine Sound'}
            aria-label={audioEnabled ? 'Mute Engine Sound' : 'Enable Engine Sound'}
          >
            {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </IconButton>

          <Button variant="secondary" size="sm" onClick={finishIntro}>
            <span>SKIP</span>
            <FastForward size={14} />
          </Button>
        </div>
      </div>

      <div className="apx-intro-hero-overlay">
        <div className="apx-stack-sm apx-fade-in" style={{ alignItems: 'center' }}>
          <h1 className="apx-intro-title">F1 APEXLAB</h1>
          <p
            className="font-telemetry"
            style={{
              color: 'var(--accent-cyan)',
              letterSpacing: '0.14em',
              fontSize: '0.82rem',
              maxWidth: '580px'
            }}
          >
            PRECISION MOTORSPORT DESIGN • LIVE TELEMETRY • RACE STRATEGY
          </p>
        </div>

        <div className="apx-intro-actions">
          <Button variant="primary" size="lg" onClick={finishIntro}>
            <span>ENTER APEXLAB</span>
            <ArrowRight size={16} />
          </Button>

          <label className="apx-intro-skip-check">
            <input
              type="checkbox"
              checked={skipAlways}
              onChange={(e) => handleToggleSkipAlways(e.target.checked)}
            />
            <span>Skip intro on future visits</span>
          </label>
        </div>
      </div>

      <div className="apx-intro-bottom">
        <div className="apx-scene-bars">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`apx-scene-bar ${revealPhase >= step ? 'apx-scene-bar--active' : ''}`.trim()}
            />
          ))}
        </div>

        <div className="font-telemetry apx-muted">
          MERCEDES F1 W14 • THREE.JS WEBGL STUDIO
        </div>
      </div>
    </div>
  );
}
