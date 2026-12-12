import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Rotate3d,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Eye,
  Flame,
  Download
} from 'lucide-react';
import { createF1Car } from '../utils/f1Car3D';
import { loadMercedesW14 } from '../utils/mercedesW14GLB';
import { f1Audio } from '../utils/audio';
import { Button, IconButton } from './ui/Button';
import { Badge } from './ui/Card';

const CAMERA_PRESETS = {
  iso: { pos: [4.15, 1.48, 4.45], target: [0, 0.38, 0.05] },
  front: { pos: [0, 0.88, 4.85], target: [0, 0.36, 0.45] },
  side: { pos: [6.05, 0.82, 0], target: [0, 0.38, 0] },
  rear: { pos: [0, 1.08, -4.65], target: [0, 0.42, -0.35] },
  top: { pos: [0, 6.5, 0.35], target: [0, 0.36, 0] }
};

function createStudioFloorTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#131928');
  grad.addColorStop(0.55, '#0b0f1a');
  grad.addColorStop(1, '#07090f');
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
    const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
    matList.forEach((m) => {
      if (m && !mats.has(m)) {
        mats.add(m);
        m.dispose();
      }
    });
  });
}

export default function CarViewer({
  carConfig,
  onExportPng,
  modelMode = 'mercedes-w14',
  onModelStatusChange
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpinningWheels, setIsSpinningWheels] = useState(false);
  const [cameraAngle, setCameraAngle] = useState('iso');
  const [wireframe, setWireframe] = useState(false);
  const [isLoadingModel, setIsLoadingModel] = useState(modelMode === 'mercedes-w14');
  const [loadProgress, setLoadProgress] = useState(0);
  const [fallbackNotice, setFallbackNotice] = useState(null);

  const carConfigRef = useRef(carConfig);
  carConfigRef.current = carConfig;

  const isSpinningRef = useRef(isSpinningWheels);
  isSpinningRef.current = isSpinningWheels;

  const wireframeRef = useRef(wireframe);
  wireframeRef.current = wireframe;

  const sceneState = useRef({
    scene: null,
    camera: null,
    renderer: null,
    controls: null,
    carInstance: null,
    camTransition: null,
    animId: null
  });

  // 1. Initialize WebGL studio, lighting, turntable, and OrbitControls once
  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 500;
    const aspect = width / height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090f);
    scene.fog = new THREE.FogExp2(0x07090f, 0.028);

    const camera = new THREE.PerspectiveCamera(aspect < 0.95 ? 46 : 40, aspect, 0.05, 100);
    camera.position.set(...CAMERA_PRESETS.iso.pos);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.9;

    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.28);
    scene.add(ambientLight);

    const mainSpot = new THREE.SpotLight(0xf8fafc, 96);
    mainSpot.position.set(4.2, 7.8, 4.4);
    mainSpot.angle = Math.PI / 4;
    mainSpot.penumbra = 0.85;
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.set(1024, 1024);
    mainSpot.shadow.bias = -0.0002;
    scene.add(mainSpot);

    const frontFill = new THREE.DirectionalLight(0xe2e8f0, 0.72);
    frontFill.position.set(1.8, 2.4, 6.2);
    scene.add(frontFill);

    const redRim = new THREE.DirectionalLight(0xe10600, 1.55);
    redRim.position.set(-6.0, 2.6, -3.8);
    scene.add(redRim);

    const cyanRim = new THREE.DirectionalLight(0x00d2be, 1.35);
    cyanRim.position.set(5.2, 2.2, -4.6);
    scene.add(cyanRim);

    const floorTex = createStudioFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.72,
        metalness: 0.22
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.5, 0.02, 64),
      new THREE.MeshStandardMaterial({ color: 0x0b101d, roughness: 0.36, metalness: 0.65 })
    );
    disc.position.y = -0.011;
    disc.receiveShadow = true;
    scene.add(disc);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.37, 3.4, 96),
      new THREE.MeshBasicMaterial({ color: 0x00d2be, side: THREE.DoubleSide, transparent: true, opacity: 0.28 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    scene.add(ring);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.665, 96),
      new THREE.MeshBasicMaterial({ color: 0xe10600, side: THREE.DoubleSide, transparent: true, opacity: 0.2 })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.002;
    scene.add(innerRing);

    const grid = new THREE.GridHelper(24, 24, 0xe10600, 0x1a2234);
    grid.position.y = 0.001;
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.22;
      });
    } else if (grid.material) {
      grid.material.transparent = true;
      grid.material.opacity = 0.22;
    }
    scene.add(grid);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 2.2;
    controls.maxDistance = 12.5;
    controls.target.set(...CAMERA_PRESETS.iso.target);
    controls.update();

    const cancelTransition = () => {
      sceneState.current.camTransition = null;
    };
    controls.addEventListener('start', cancelTransition);

    sceneState.current = {
      scene,
      camera,
      renderer,
      controls,
      carInstance: null,
      camTransition: null,
      animId: null
    };

    const animate = () => {
      sceneState.current.animId = requestAnimationFrame(animate);

      const transition = sceneState.current.camTransition;
      if (transition) {
        camera.position.lerp(transition.pos, 0.12);
        controls.target.lerp(transition.target, 0.12);
        if (
          camera.position.distanceTo(transition.pos) < 0.015 &&
          controls.target.distanceTo(transition.target) < 0.015
        ) {
          camera.position.copy(transition.pos);
          controls.target.copy(transition.target);
          sceneState.current.camTransition = null;
        }
      }

      const activeCar = sceneState.current.carInstance;
      if (isSpinningRef.current && activeCar) {
        if (typeof activeCar.spinWheels === 'function') {
          activeCar.spinWheels(0.12);
        } else if (activeCar.wheels) {
          activeCar.wheels.forEach((w) => {
            w.rotation.x += 0.2;
          });
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (!w || !h) return;
      const nextAspect = w / h;
      camera.fov = nextAspect < 0.95 ? 46 : 40;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', cancelTransition);
      if (sceneState.current.animId) cancelAnimationFrame(sceneState.current.animId);
      if (sceneState.current.carInstance) {
        scene.remove(sceneState.current.carInstance.mesh);
        if (typeof sceneState.current.carInstance.dispose === 'function') {
          sceneState.current.carInstance.dispose();
        } else {
          disposeObjectTree(sceneState.current.carInstance.mesh);
        }
        sceneState.current.carInstance = null;
      }
      controls.dispose();
      floorTex.dispose();
      disposeObjectTree(floor);
      disposeObjectTree(disc);
      disposeObjectTree(ring);
      disposeObjectTree(innerRing);
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) {
        grid.material.forEach((m) => m.dispose());
      } else {
        grid.material.dispose();
      }
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  // 2. Load Mercedes W14 GLB or mount Procedural fallback when modelMode switches
  useEffect(() => {
    const { scene } = sceneState.current;
    if (!scene) return;

    let cancelled = false;

    const clearCurrentCar = () => {
      const current = sceneState.current.carInstance;
      if (!current) return;
      scene.remove(current.mesh);
      if (typeof current.dispose === 'function') {
        current.dispose();
      } else {
        disposeObjectTree(current.mesh);
      }
      sceneState.current.carInstance = null;
    };

    const applyWireframeAndConfig = (inst) => {
      if (inst?.materials) {
        Object.values(inst.materials).forEach((mat) => {
          if (mat) mat.wireframe = wireframeRef.current;
        });
      }
      if (inst?.updateConfig) {
        inst.updateConfig(carConfigRef.current);
      }
      if (carConfigRef.current?.tireColor && inst?.materials?.wheelRubber) {
        inst.materials.wheelRubber.color.set(carConfigRef.current.tireColor);
      }
    };

    const mountProcedural = (notice = null) => {
      clearCurrentCar();
      const proc = createF1Car(carConfigRef.current);
      scene.add(proc.mesh);
      sceneState.current.carInstance = proc;
      applyWireframeAndConfig(proc);
      setIsLoadingModel(false);
      setFallbackNotice(notice);
      if (onModelStatusChange) {
        onModelStatusChange(notice ? 'fallback' : 'procedural');
      }
    };

    if (modelMode === 'procedural') {
      mountProcedural(null);
      return () => { cancelled = true; };
    }

    setIsLoadingModel(true);
    setLoadProgress(0);
    setFallbackNotice(null);

    loadMercedesW14(carConfigRef.current, (pct) => {
      if (!cancelled) setLoadProgress(pct);
    })
      .then((w14) => {
        if (cancelled) {
          w14.dispose();
          return;
        }
        clearCurrentCar();
        scene.add(w14.mesh);
        sceneState.current.carInstance = w14;
        applyWireframeAndConfig(w14);
        setIsLoadingModel(false);
        setFallbackNotice(null);
        if (onModelStatusChange) onModelStatusChange('mercedes-w14');
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('[ApexLab CarViewer] Mercedes W14 GLB load failed, falling back to procedural car:', err);
        mountProcedural('W14 GLB unavailable — Procedural fallback active');
      });

    return () => {
      cancelled = true;
    };
  }, [modelMode]);

  // 3. Apply live CarStudio configuration updates
  useEffect(() => {
    const inst = sceneState.current.carInstance;
    if (!inst) return;
    if (inst.updateConfig) {
      inst.updateConfig(carConfig);
    }
    if (carConfig?.tireColor && inst.materials?.wheelRubber) {
      inst.materials.wheelRubber.color.set(carConfig.tireColor);
    }
  }, [carConfig]);

  // 4. Sync wireframe mode across active model materials
  useEffect(() => {
    const inst = sceneState.current.carInstance;
    if (inst?.materials) {
      Object.values(inst.materials).forEach((mat) => {
        if (mat) mat.wireframe = wireframe;
      });
    }
  }, [wireframe]);

  const setCameraPreset = (preset) => {
    f1Audio.playClick();
    setCameraAngle(preset);
    const { camera, controls } = sceneState.current;
    const p = CAMERA_PRESETS[preset] || CAMERA_PRESETS.iso;
    if (!camera || !controls) return;
    sceneState.current.camTransition = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target)
    };
  };

  const zoom = (direction) => {
    f1Audio.playClick();
    const { camera, controls } = sceneState.current;
    if (!camera || !controls) return;
    sceneState.current.camTransition = null;
    const offset = camera.position.clone().sub(controls.target);
    const dist = offset.length();
    const nextDist = Math.max(2.2, Math.min(12.5, dist + direction * 0.85));
    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  };

  const capturePng = () => {
    f1Audio.playClick();
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `${carConfig.name || 'ApexLab-F1'}-3D-Studio.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    if (onExportPng) onExportPng();
  };

  return (
    <div
      ref={containerRef}
      className={`apx-viewer-root ${isFullscreen ? 'apx-viewer-root--fullscreen' : ''}`.trim()}
    >
      <canvas ref={canvasRef} className="apx-viewer-canvas" />

      {isLoadingModel && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'rgba(7, 9, 15, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 12
          }}
        >
          <span className="font-racing" style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem', letterSpacing: '0.08em' }}>
            LOADING MERCEDES F1 W14 3D...
          </span>
          <span className="font-mono apx-muted" style={{ fontSize: '0.75rem' }}>
            {loadProgress > 0 ? `${loadProgress}%` : 'Initializing WebGL Studio'}
          </span>
        </div>
      )}

      <div className="apx-hud-top-left">
        <div className="apx-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
          <span className="apx-live-dot" />
          <span className="font-racing" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
            {carConfig.customName || 'APX-2026 SPEC'}
          </span>
          <Badge variant="neutral">#{carConfig.driverNumber ?? 1}</Badge>
          <Badge variant={modelMode === 'mercedes-w14' && !fallbackNotice ? 'cyan' : 'amber'}>
            {modelMode === 'mercedes-w14' && !fallbackNotice ? 'W14 GLB' : 'PROCEDURAL'}
          </Badge>
        </div>
        <div className="font-telemetry apx-muted" style={{ fontSize: '0.72rem' }}>
          {fallbackNotice ||
            `AERO SPEC: ${carConfig.aeroConfig?.wingAngle?.toUpperCase() || 'HIGH'} DOWNFORCE | ${carConfig.paintFinish?.toUpperCase() || 'GLOSS'}`}
        </div>
      </div>

      <div className="apx-hud-top-right">
        {[
          { id: 'iso', label: '3/4 Iso' },
          { id: 'front', label: 'Front' },
          { id: 'side', label: 'Side' },
          { id: 'rear', label: 'Rear' },
          { id: 'top', label: 'Top' }
        ].map((btn) => (
          <Button
            key={btn.id}
            size="sm"
            variant={cameraAngle === btn.id ? 'primary' : 'ghost'}
            onClick={() => setCameraPreset(btn.id)}
          >
            {btn.label}
          </Button>
        ))}
      </div>

      <div className="apx-hud-bottom">
        <div className="apx-hud-chip">
          <Rotate3d size={14} style={{ color: 'var(--accent-red)' }} />
          <span>ORBIT • PINCH / SCROLL TO ZOOM</span>
        </div>

        <div className="apx-hud-tools">
          <IconButton
            active={isSpinningWheels}
            onClick={() => {
              f1Audio.playGearShift();
              setIsSpinningWheels(!isSpinningWheels);
            }}
            title="Dyno Wheel Spin Simulation"
            aria-label="Toggle wheel spin"
          >
            <Flame size={16} />
          </IconButton>

          <IconButton
            variant={wireframe ? 'cyan' : ''}
            onClick={() => setWireframe(!wireframe)}
            title="Toggle Wireframe Aerodynamics"
            aria-label="Toggle wireframe"
          >
            <Eye size={16} />
          </IconButton>

          <IconButton onClick={() => zoom(-1)} title="Zoom In" aria-label="Zoom in">
            <ZoomIn size={16} />
          </IconButton>

          <IconButton onClick={() => zoom(1)} title="Zoom Out" aria-label="Zoom out">
            <ZoomOut size={16} />
          </IconButton>

          <Button size="sm" variant="primary" onClick={capturePng} title="Export High-Res PNG">
            <Download size={14} />
            <span>Export PNG</span>
          </Button>

          <IconButton
            onClick={() => {
              f1Audio.playClick();
              setIsFullscreen(!isFullscreen);
            }}
            title="Toggle Fullscreen"
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </IconButton>
        </div>
      </div>
    </div>
  );
}
