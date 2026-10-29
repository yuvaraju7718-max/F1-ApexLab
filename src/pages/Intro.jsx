import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FastForward, Volume2, VolumeX, Sparkles, Flag, ArrowRight } from 'lucide-react';
import { createF1Car } from '../utils/f1Car3D';
import { createF1Driver } from '../utils/f1Driver3D';
import { f1Audio } from '../utils/audio';
import { storageService } from '../services/storageService';

export default function Intro({ onComplete }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const [currentScene, setCurrentScene] = useState(1); // 1: Dark atmosphere, 2: Car zooms in, 3: Helmet removal, 4: Welcome to Paddock
  const [lightsCount, setLightsCount] = useState(0); // 0 to 5 lights for the F1 start gantry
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
    // Respect reduced motion preference if set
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

      // 1. Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x040507);
      scene.fog = new THREE.FogExp2(0x040507, 0.045);

      // 2. Camera: Wide cinematic aspect
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 1.6, 7.5);

      // 3. Renderer
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // 4. Lighting - Dark motorsport atmosphere with red & blue accent lights
      const ambientLight = new THREE.AmbientLight(0x0d1117, 1.2);
      scene.add(ambientLight);

      // Main follow overhead spotlight
      const spotLight = new THREE.SpotLight(0xffffff, 3.5);
      spotLight.position.set(0, 7, 3);
      spotLight.penumbra = 0.85;
      spotLight.castShadow = true;
      scene.add(spotLight);

      // Red Bull Red Accent
      const redAccent = new THREE.PointLight(0xea1d2d, 5.0, 15);
      redAccent.position.set(-4, 2, -2);
      scene.add(redAccent);

      // Red Bull Blue Accent
      const blueAccent = new THREE.PointLight(0x1e40af, 4.5, 15);
      blueAccent.position.set(4, 2, -2);
      scene.add(blueAccent);

      // 5. Wet Asphalt Paddock Floor with reflections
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

      // Floor grid lines
      const grid = new THREE.GridHelper(40, 40, 0x1e3a8a, 0x111624);
      grid.position.y = 0.002;
      scene.add(grid);

      // 6. Build the Red Bull-inspired F1 Car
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
      // Start car far to the right offscreen: x = 14
      car.mesh.position.set(14, 0, 0);
      car.mesh.rotation.y = -Math.PI / 2; // Facing towards the left
      scene.add(car.mesh);

      // 7. Driver Standing Beside Car
      const driver = createF1Driver();
      // Stand beside the cockpit: x = -0.9, z = 0.6
      driver.mesh.position.set(0, 0, 0.7);
      driver.mesh.rotation.y = Math.PI / 8; // angled towards viewer
      driver.mesh.visible = false; // Becomes visible when car arrives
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

      // Start engine sound if enabled
      if (audioEnabled) {
        f1Audio.startEngineRev(6.5);
      }

      // 8. Cinematic Animation Timeline
      const animate = (time) => {
        animRef.current.reqId = requestAnimationFrame(animate);
        const elapsed = (time - animRef.current.startTime) / 1000;

        // SCENE 1: (0s - 1.2s) Dark atmosphere, logo glowing
        if (elapsed < 1.2) {
          setCurrentScene(1);
          setSubtitle('ENGINEER YOUR LEGACY');
          camera.position.set(0, 1.4, 7.8);
          camera.lookAt(0, 0.6, 0);
        }

        // SCENE 2: (1.2s - 4.5s) Red Bull-inspired car zooms in from right, slows down & stops at centre
        else if (elapsed < 4.5) {
          setCurrentScene(2);
          setSubtitle('ORACLE APEX RACING • 2026 GROUND EFFECT');

          const carProgress = (elapsed - 1.2) / 3.3; // 0 to 1
          // Smooth ease-out deceleration: starts fast from right (14), settles cleanly at center (0)
          const easeOutCubic = 1 - Math.pow(1 - carProgress, 3);
          const carX = THREE.MathUtils.lerp(14, 0, easeOutCubic);
          car.mesh.position.x = carX;

          // Rotate wheels proportionally to velocity
          const speedFactor = (1 - easeOutCubic) * 0.45;
          if (car.wheels) {
            car.wheels.forEach(w => {
              w.rotation.x += speedFactor;
            });
          }

          // Camera subtle push-in & dolly tracking
          camera.position.x = THREE.MathUtils.lerp(3.5, 1.2, easeOutCubic);
          camera.position.y = THREE.MathUtils.lerp(1.8, 1.4, easeOutCubic);
          camera.position.z = THREE.MathUtils.lerp(7.5, 4.8, easeOutCubic);
          camera.lookAt(carX * 0.4, 0.5, 0);

          // Reveal driver beside the car as it arrives at center
          if (carProgress > 0.85) {
            driver.mesh.visible = true;
          }
        }

        // SCENE 3: (4.5s - 8.5s) Driver turns towards camera, removes helmet, face reveal
        else if (elapsed < 8.5) {
          setCurrentScene(3);
          setSubtitle('APEX DRIVER • VISOR HOMOLOGATED');

          car.mesh.position.x = 0; // locked at center
          driver.mesh.visible = true;

          // Camera cinematic focus on driver
          const camProgress = Math.min(1, (elapsed - 4.5) / 2.0);
          camera.position.x = THREE.MathUtils.lerp(1.2, 0.4, camProgress);
          camera.position.y = THREE.MathUtils.lerp(1.4, 1.48, camProgress);
          camera.position.z = THREE.MathUtils.lerp(4.8, 3.2, camProgress);
          camera.lookAt(0, 1.35, 0.7);

          // Animate helmet removal from 4.8s to 7.8s
          const helmetProgress = Math.max(0, Math.min(1, (elapsed - 4.8) / 3.0));
          driver.setHelmetRemovalProgress(helmetProgress);

          if (helmetProgress > 0.4 && !animRef.current.visorClicked) {
            f1Audio.playVisorClick();
            animRef.current.visorClicked = true;
          }
        }

        // SCENE 4: (8.5s - 11.5s) "WELCOME TO THE PADDOCK" & Start Lights sequence
        else if (elapsed < 11.5) {
          setCurrentScene(4);
          setSubtitle('WELCOME TO THE PADDOCK');

          // 5 red lights sequence
          const lightsPhase = Math.floor((elapsed - 8.5) / 0.5);
          setLightsCount(Math.min(5, lightsPhase + 1));

          // Camera pull back slightly for majestic view
          camera.position.z = 4.2;
          camera.position.y = 1.4;
          camera.lookAt(0, 0.7, 0);
        }

        // Complete!
        else {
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
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-[#040507] select-none overflow-hidden scanline-effect"
    >
      {/* 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Fallback if 3D fails */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/90">
          <div className="text-4xl mb-4">🏎️</div>
          <h2 className="text-2xl font-racing font-bold text-white mb-2">WELCOME TO APEXLAB</h2>
          <p className="text-sm text-gray-400 mb-6">Experience the pinnacle of Formula 1 design and intelligence.</p>
          <button
            onClick={finishIntro}
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-racing font-bold text-sm"
          >
            ENTER THE PADDOCK
          </button>
        </div>
      )}

      {/* Top Overlay Controls: Skip Intro & Audio Toggle */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-20 pointer-events-auto">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-blue-600 flex items-center justify-center font-racing font-black text-base text-white shadow-xl shadow-red-950/40">
            APX
          </div>
          <div>
            <div className="font-racing font-black text-sm text-white tracking-widest flex items-center space-x-2">
              <span>APEXLAB</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-600/20 text-red-400 border border-red-500/30">
                SCENE {currentScene}/4
              </span>
            </div>
            <div className="text-[11px] font-telemetry text-red-500 tracking-wider">
              {subtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              const next = !audioEnabled;
              setAudioEnabled(next);
              storageService.set('soundEnabled', next);
              if (next) f1Audio.startEngineRev(4);
              else f1Audio.stopAll();
            }}
            className="p-2.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-gray-300 hover:text-white transition-colors"
            title={audioEnabled ? 'Mute' : 'Enable Engine Sound'}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4 text-red-400" /> : <VolumeX className="w-4 h-4 text-gray-400" />}
          </button>

          <button
            onClick={finishIntro}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-racing font-bold text-xs tracking-wider shadow-lg shadow-red-950/40 backdrop-blur-md transition-all hover:scale-105"
          >
            <span>SKIP INTRO</span>
            <FastForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Cinematic Titles & Start Gantry Lights */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6">
        {currentScene === 1 && (
          <div className="text-center animate-fadeIn space-y-3">
            <h1 className="text-4xl md:text-6xl font-racing font-black text-white tracking-widest uppercase drop-shadow-[0_0_25px_rgba(239,68,68,0.5)]">
              ENGINEER YOUR LEGACY
            </h1>
            <p className="text-sm md:text-base font-telemetry tracking-widest text-red-400">
              INITIALIZING RED BULL-INSPIRED V6 HYBRID POWER UNIT...
            </p>
          </div>
        )}

        {currentScene === 4 && (
          <div className="text-center animate-fadeIn space-y-6">
            {/* 5 F1 Starting Lights */}
            <div className="flex items-center justify-center space-x-3 p-3 rounded-2xl bg-black/70 border border-white/10 backdrop-blur-md">
              {[1, 2, 3, 4, 5].map((lightIndex) => {
                const isLit = lightIndex <= lightsCount;
                return (
                  <div
                    key={lightIndex}
                    className={`w-6 h-6 md:w-8 md:h-8 rounded-full border-2 transition-all duration-200 ${
                      isLit
                        ? 'bg-red-600 border-red-400 shadow-[0_0_20px_#ef4444]'
                        : 'bg-zinc-900 border-zinc-700'
                    }`}
                  />
                );
              })}
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl md:text-6xl font-racing font-black text-white tracking-wider uppercase drop-shadow-[0_0_30px_rgba(59,130,246,0.6)]">
                WELCOME TO THE PADDOCK
              </h1>
              <p className="text-sm md:text-base font-telemetry tracking-widest text-cyan-400">
                APEXLAB 2026 • DESIGN • LEARN • PREDICT • RACE
              </p>
            </div>

            <button
              onClick={finishIntro}
              className="pointer-events-auto inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-blue-600 text-white font-racing font-bold text-sm tracking-wider shadow-2xl hover:scale-105 transition-transform"
            >
              <span>ENTER GARAGE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Scene Indicators */}
      <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`h-1 rounded-full transition-all duration-500 ${
                currentScene >= step 
                  ? 'w-10 bg-red-500 shadow-[0_0_10px_#ef4444]' 
                  : 'w-4 bg-white/20'
              }`}
            />
          ))}
        </div>

        <div className="text-[11px] font-telemetry text-gray-500 hidden sm:block">
          POWERED BY THREE.JS WEBGL ACCELERATION
        </div>
      </div>
    </div>
  );
}
