import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FastForward, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { createF1Car } from '../utils/f1Car3D';
import { createF1Driver } from '../utils/f1Driver3D';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';
import { Button, IconButton } from '../components/ui/Button';
import { Badge } from '../components/ui/Card';

export default function Intro({ onComplete }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [currentScene, setCurrentScene] = useState(1);
  const [lightsCount, setLightsCount] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(storageService.get('soundEnabled', true));
  const [subtitle, setSubtitle] = useState('ENGINEER YOUR LEGACY');
  const [hasError, setHasError] = useState(false);

  const animRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    car: null,
    driver: null,
    reqId: null,
    startTime: 0,
    carStopped: false
  });

  const finishIntro = () => {
    f1Audio.stopAll();
    f1Audio.playPaddockChime();
    storageService.set('introCompleted', true);
    if (onComplete) onComplete();
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userReducedMotion = storageService.get('reducedMotion', false);
    if (prefersReducedMotion || userReducedMotion) {
      finishIntro();
      return;
    }

    if (!containerRef.current || !canvasRef.current) return;

    try {
      const width = containerRef.current.clientWidth || window.innerWidth;
      const height = containerRef.current.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x040507);
      scene.fog = new THREE.FogExp2(0x040507, 0.045);

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 1.6, 7.5);

      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const ambientLight = new THREE.AmbientLight(0x0d1117, 1.2);
      scene.add(ambientLight);

      const spotLight = new THREE.SpotLight(0xffffff, 3.5);
      spotLight.position.set(0, 7, 3);
      spotLight.penumbra = 0.85;
      spotLight.castShadow = true;
      scene.add(spotLight);

      const redAccent = new THREE.PointLight(0xe10600, 5.0, 15);
      redAccent.position.set(-4, 2, -2);
      scene.add(redAccent);

      const blueAccent = new THREE.PointLight(0x00d2be, 4.0, 15);
      blueAccent.position.set(4, 2, -2);
      scene.add(blueAccent);

      const groundGeom = new THREE.PlaneGeometry(60, 60);
      const groundMat = new THREE.MeshStandardMaterial({
        color: 0x07080b,
        roughness: 0.35,
        metalness: 0.6
      });
      const ground = new THREE.Mesh(groundGeom, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = 0;
      ground.receiveShadow = true;
      scene.add(ground);

      const grid = new THREE.GridHelper(40, 40, 0x1e3a8a, 0x111624);
      grid.position.y = 0.002;
      scene.add(grid);

      const car = createF1Car({
        bodyColor: '#10223d',
        noseColor: '#10223d',
        frontWingColor: '#ea1d2d',
        rearWingColor: '#ea1d2d',
        sidepodsColor: '#0a172a',
        engineCoverColor: '#10223d',
        haloColor: '#ea1d2d',
        wheelRimColor: '#fcd800',
        brakeColor: '#ea1d2d',
        paintFinish: 'matte',
        aeroConfig: { wingAngle: 'high', sidepodStyle: 'undercut' }
      });
      car.mesh.position.set(14, 0, 0);
      car.mesh.rotation.y = -Math.PI / 2;
      scene.add(car.mesh);

      const driver = createF1Driver();
      driver.mesh.position.set(0, 0, 0.7);
      driver.mesh.rotation.y = Math.PI / 8;
      driver.mesh.visible = false;
      scene.add(driver.mesh);

      animRef.current = {
        scene,
        camera,
        renderer,
        car,
        driver,
        reqId: null,
        startTime: performance.now(),
        carStopped: false
      };

      if (audioEnabled) {
        f1Audio.startEngineRev(6.5);
      }

      const animate = (time) => {
        animRef.current.reqId = requestAnimationFrame(animate);
        const elapsed = (time - animRef.current.startTime) / 1000;

        if (elapsed < 1.2) {
          setCurrentScene(1);
          setSubtitle('ENGINEER YOUR LEGACY');
          camera.position.set(0, 1.4, 7.8);
          camera.lookAt(0, 0.6, 0);
        } else if (elapsed < 4.5) {
          setCurrentScene(2);
          setSubtitle('ORACLE APEX RACING • 2026 GROUND EFFECT');

          const carProgress = (elapsed - 1.2) / 3.3;
          const easeOutCubic = 1 - Math.pow(1 - carProgress, 3);
          const carX = THREE.MathUtils.lerp(14, 0, easeOutCubic);
          car.mesh.position.x = carX;

          const speedFactor = (1 - easeOutCubic) * 0.45;
          if (car.wheels) {
            car.wheels.forEach((w) => {
              w.rotation.x += speedFactor;
            });
          }

          camera.position.x = THREE.MathUtils.lerp(3.5, 1.2, easeOutCubic);
          camera.position.y = THREE.MathUtils.lerp(1.8, 1.4, easeOutCubic);
          camera.position.z = THREE.MathUtils.lerp(7.5, 4.8, easeOutCubic);
          camera.lookAt(carX * 0.4, 0.5, 0);

          if (carProgress > 0.85) {
            driver.mesh.visible = true;
          }
        } else if (elapsed < 8.5) {
          setCurrentScene(3);
          setSubtitle('APEX DRIVER • VISOR HOMOLOGATED');

          car.mesh.position.x = 0;
          driver.mesh.visible = true;

          const camProgress = Math.min(1, (elapsed - 4.5) / 2.0);
          camera.position.x = THREE.MathUtils.lerp(1.2, 0.4, camProgress);
          camera.position.y = THREE.MathUtils.lerp(1.4, 1.48, camProgress);
          camera.position.z = THREE.MathUtils.lerp(4.8, 3.2, camProgress);
          camera.lookAt(0, 1.35, 0.7);

          const helmetProgress = Math.max(0, Math.min(1, (elapsed - 4.8) / 3.0));
          driver.setHelmetRemovalProgress(helmetProgress);

          if (helmetProgress > 0.4 && !animRef.current.visorClicked) {
            f1Audio.playVisorClick();
            animRef.current.visorClicked = true;
          }
        } else if (elapsed < 11.5) {
          setCurrentScene(4);
          setSubtitle('WELCOME TO THE PADDOCK');

          const lightsPhase = Math.floor((elapsed - 8.5) / 0.5);
          setLightsCount(Math.min(5, lightsPhase + 1));

          camera.position.z = 4.2;
          camera.position.y = 1.4;
          camera.lookAt(0, 0.7, 0);
        } else {
          finishIntro();
        }

        renderer.render(scene, camera);
      };

      animRef.current.reqId = requestAnimationFrame(animate);

      const handleResize = () => {
        if (!containerRef.current) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (animRef.current.reqId) cancelAnimationFrame(animRef.current.reqId);
        renderer.dispose();
      };
    } catch (err) {
      console.error('Three.js Intro Init Error:', err);
      setHasError(true);
    }
  }, []);

  return (
    <div ref={containerRef} className="apx-intro">
      <canvas ref={canvasRef} className="apx-viewer-canvas" />

      {hasError && (
        <div className="apx-loading-screen" style={{ background: 'rgba(4,5,8,0.92)' }}>
          <div style={{ fontSize: '2.5rem' }}>🏎️</div>
          <h2 className="apx-page-title">WELCOME TO APEXLAB</h2>
          <p className="apx-subtitle">Experience the pinnacle of Formula 1 design and intelligence.</p>
          <Button variant="primary" size="lg" onClick={finishIntro}>
            ENTER THE PADDOCK
          </Button>
        </div>
      )}

      <div className="apx-intro-topbar">
        <div className="apx-brand">
          <div className="apx-brand-mark">APX</div>
          <div>
            <div className="apx-brand-name">
              <span>APEXLAB</span>
              <Badge variant="red">SCENE {currentScene}/4</Badge>
            </div>
            <div className="apx-kicker" style={{ fontSize: '0.7rem' }}>{subtitle}</div>
          </div>
        </div>

        <div className="apx-row">
          <IconButton
            active={audioEnabled}
            onClick={() => {
              const next = !audioEnabled;
              setAudioEnabled(next);
              storageService.set('soundEnabled', next);
              if (next) f1Audio.startEngineRev(4);
              else f1Audio.stopAll();
            }}
            title={audioEnabled ? 'Mute' : 'Enable Engine Sound'}
            aria-label={audioEnabled ? 'Mute' : 'Enable Engine Sound'}
          >
            {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </IconButton>

          <Button variant="primary" onClick={finishIntro}>
            <span>SKIP INTRO</span>
            <FastForward size={15} />
          </Button>
        </div>
      </div>

      <div className="apx-intro-center">
        {currentScene === 1 && (
          <div className="apx-stack-sm apx-fade-in">
            <h1 className="apx-intro-title">ENGINEER YOUR LEGACY</h1>
            <p className="font-telemetry" style={{ color: '#f87171', letterSpacing: '0.14em', fontSize: '0.95rem' }}>
              INITIALIZING RED BULL-INSPIRED V6 HYBRID POWER UNIT...
            </p>
          </div>
        )}

        {currentScene === 4 && (
          <div className="apx-stack-lg apx-fade-in" style={{ alignItems: 'center' }}>
            <div className="apx-gantry">
              {[1, 2, 3, 4, 5].map((lightIndex) => (
                <div
                  key={lightIndex}
                  className={`apx-gantry-light ${lightIndex <= lightsCount ? 'apx-gantry-light--on' : ''}`.trim()}
                />
              ))}
            </div>

            <div className="apx-stack-sm">
              <h1 className="apx-intro-title">WELCOME TO THE PADDOCK</h1>
              <p className="font-telemetry" style={{ color: 'var(--accent-cyan)', letterSpacing: '0.14em', fontSize: '0.95rem' }}>
                APEXLAB 2026 • DESIGN • LEARN • PREDICT • RACE
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              style={{ pointerEvents: 'auto' }}
              onClick={finishIntro}
            >
              <span>ENTER GARAGE</span>
              <ArrowRight size={16} />
            </Button>
          </div>
        )}
      </div>

      <div className="apx-intro-bottom">
        <div className="apx-scene-bars">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`apx-scene-bar ${currentScene >= step ? 'apx-scene-bar--active' : ''}`.trim()}
            />
          ))}
        </div>

        <div className="font-telemetry apx-muted">
          POWERED BY THREE.JS WEBGL ACCELERATION
        </div>
      </div>
    </div>
  );
}
