import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Rotate3d, 
  ZoomIn, 
  ZoomOut, 
  Camera, 
  Maximize2, 
  Minimize2, 
  Eye, 
  Sparkles, 
  Flame,
  Download
} from 'lucide-react';
import { createF1Car } from '../utils/f1Car3D';
import { f1Audio } from '../utils/audio';

export default function CarViewer({ carConfig, onExportPng }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSpinningWheels, setIsSpinningWheels] = useState(false);
  const [cameraAngle, setCameraAngle] = useState('iso');
  const [wireframe, setWireframe] = useState(false);

  const sceneState = useRef({
    scene: null,
    camera: null,
    renderer: null,
    carInstance: null,
    controls: {
      isDragging: false,
      prevMouse: { x: 0, y: 0 },
      rotation: { x: 0.25, y: -0.7 },
      distance: 6.2
    },
    animId: null
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08090b);
    scene.fog = new THREE.FogExp2(0x08090b, 0.05);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.5, 2.2, 4.5);

    // 3. Renderer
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

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const mainSpot = new THREE.SpotLight(0xffffff, 2.5);
    mainSpot.position.set(5, 8, 5);
    mainSpot.angle = Math.PI / 4;
    mainSpot.penumbra = 0.8;
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.width = 1024;
    mainSpot.shadow.mapSize.height = 1024;
    scene.add(mainSpot);

    // Accent red rim light
    const redRim = new THREE.DirectionalLight(0xef4444, 1.8);
    redRim.position.set(-6, 3, -4);
    scene.add(redRim);

    // Accent cyan fill light
    const cyanRim = new THREE.DirectionalLight(0x00d2be, 1.4);
    cyanRim.position.set(4, 2, -5);
    scene.add(cyanRim);

    // 5. Studio Floor Grid
    const floorGeom = new THREE.PlaneGeometry(30, 30);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0c0e14,
      roughness: 0.8,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(24, 24, 0xef4444, 0x222632);
    grid.position.y = 0.005;
    scene.add(grid);

    // 6. Build 3D F1 Car
    const car = createF1Car(carConfig);
    scene.add(car.mesh);

    sceneState.current = {
      scene,
      camera,
      renderer,
      carInstance: car,
      controls: {
        isDragging: false,
        prevMouse: { x: 0, y: 0 },
        rotation: { x: 0.22, y: -0.7 },
        distance: 6.0
      },
      animId: null
    };

    // Animation Loop
    const animate = () => {
      sceneState.current.animId = requestAnimationFrame(animate);

      // Rotate camera based on orbit angles
      const { rotation, distance } = sceneState.current.controls;
      camera.position.x = distance * Math.sin(rotation.y) * Math.cos(rotation.x);
      camera.position.y = distance * Math.sin(rotation.x) + 0.3;
      camera.position.z = distance * Math.cos(rotation.y) * Math.cos(rotation.x);
      camera.lookAt(0, 0.45, 0);

      // Wheel spinning simulation
      if (isSpinningWheels && car.wheels) {
        car.wheels.forEach(w => {
          w.rotation.x += 0.25;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    // Window Resize Handler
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
      if (sceneState.current.animId) cancelAnimationFrame(sceneState.current.animId);
      renderer.dispose();
    };
  }, []);

  // Update car materials when carConfig changes
  useEffect(() => {
    if (sceneState.current.carInstance) {
      sceneState.current.carInstance.updateConfig(carConfig);
    }
  }, [carConfig]);

  // Wireframe toggle
  useEffect(() => {
    if (sceneState.current.carInstance?.materials) {
      Object.values(sceneState.current.carInstance.materials).forEach(mat => {
        if (mat) mat.wireframe = wireframe;
      });
    }
  }, [wireframe]);

  // Mouse / Touch interaction handlers
  const handleMouseDown = (e) => {
    sceneState.current.controls.isDragging = true;
    sceneState.current.controls.prevMouse = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!sceneState.current.controls.isDragging) return;
    const deltaX = e.clientX - sceneState.current.controls.prevMouse.x;
    const deltaY = e.clientY - sceneState.current.controls.prevMouse.y;

    sceneState.current.controls.rotation.y += deltaX * 0.008;
    sceneState.current.controls.rotation.x = Math.max(
      0.02,
      Math.min(Math.PI / 2.1, sceneState.current.controls.rotation.x + deltaY * 0.008)
    );

    sceneState.current.controls.prevMouse = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    sceneState.current.controls.isDragging = false;
  };

  const handleWheel = (e) => {
    sceneState.current.controls.distance = Math.max(
      3.2,
      Math.min(10.5, sceneState.current.controls.distance + e.deltaY * 0.004)
    );
  };

  // Camera presets
  const setCameraPreset = (preset) => {
    f1Audio.playClick();
    setCameraAngle(preset);
    const c = sceneState.current.controls;
    switch (preset) {
      case 'front':
        c.rotation = { x: 0.15, y: 0 };
        c.distance = 5.8;
        break;
      case 'side':
        c.rotation = { x: 0.15, y: -Math.PI / 2 };
        c.distance = 6.0;
        break;
      case 'rear':
        c.rotation = { x: 0.25, y: -Math.PI };
        c.distance = 5.5;
        break;
      case 'top':
        c.rotation = { x: Math.PI / 2.05, y: 0 };
        c.distance = 7.0;
        break;
      case 'iso':
      default:
        c.rotation = { x: 0.25, y: -0.7 };
        c.distance = 6.2;
        break;
    }
  };

  const zoom = (direction) => {
    f1Audio.playClick();
    const c = sceneState.current.controls;
    c.distance = Math.max(3.2, Math.min(10.5, c.distance + direction * 0.8));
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
      className={`relative w-full h-full bg-[#08090b] select-none overflow-hidden rounded-2xl border border-white/10 ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: sceneState.current.controls.isDragging ? 'grabbing' : 'grab' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Top Left: 3D Telemetry HUD */}
      <div className="absolute top-4 left-4 pointer-events-none space-y-1">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          <span className="text-xs font-racing font-bold tracking-wider text-white">
            {carConfig.customName || 'APX-2026 SPEC'}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-gray-300 font-mono">
            #{carConfig.driverNumber ?? 1}
          </span>
        </div>
        <div className="text-[11px] font-telemetry text-gray-400">
          AERO SPEC: {carConfig.aeroConfig?.wingAngle?.toUpperCase() || 'HIGH'} DOWNFORCE | {carConfig.paintFinish?.toUpperCase() || 'GLOSS'}
        </div>
      </div>

      {/* Camera Angle Presets Toolbar */}
      <div className="absolute top-4 right-4 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md p-1.5 rounded-xl border border-white/10">
        {[
          { id: 'iso', label: '3/4 Iso' },
          { id: 'front', label: 'Front' },
          { id: 'side', label: 'Side' },
          { id: 'rear', label: 'Rear' },
          { id: 'top', label: 'Top' }
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setCameraPreset(btn.id)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              cameraAngle === btn.id
                ? 'bg-red-600 text-white font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Bottom Floating Control Bar */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        {/* Interaction hints */}
        <div className="hidden sm:flex items-center space-x-2 text-[11px] font-telemetry text-gray-400 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 pointer-events-auto">
          <Rotate3d className="w-3.5 h-3.5 text-red-500" />
          <span>DRAG TO ROTATE • SCROLL TO ZOOM</span>
        </div>

        {/* Action Tools */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          <button
            onClick={() => {
              f1Audio.playGearShift();
              setIsSpinningWheels(!isSpinningWheels);
            }}
            title="Dyno Wheel Spin Simulation"
            className={`p-2 rounded-xl border backdrop-blur-md transition-colors ${
              isSpinningWheels 
                ? 'bg-red-600/20 border-red-500 text-red-400 animate-pulse' 
                : 'bg-black/60 border-white/10 text-gray-300 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
          </button>

          <button
            onClick={() => setWireframe(!wireframe)}
            title="Toggle Wireframe Aerodynamics"
            className={`p-2 rounded-xl border backdrop-blur-md transition-colors ${
              wireframe 
                ? 'bg-cyan-600/20 border-cyan-500 text-cyan-400' 
                : 'bg-black/60 border-white/10 text-gray-300 hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={() => zoom(-1)}
            title="Zoom In"
            className="p-2 rounded-xl bg-black/60 border border-white/10 text-gray-300 hover:text-white backdrop-blur-md"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={() => zoom(1)}
            title="Zoom Out"
            className="p-2 rounded-xl bg-black/60 border border-white/10 text-gray-300 hover:text-white backdrop-blur-md"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={capturePng}
            title="Export High-Res PNG"
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs shadow-lg shadow-red-950/40 transition-colors pointer-events-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export PNG</span>
          </button>

          <button
            onClick={() => {
              f1Audio.playClick();
              setIsFullscreen(!isFullscreen);
            }}
            title="Toggle Fullscreen"
            className="p-2 rounded-xl bg-black/60 border border-white/10 text-gray-300 hover:text-white backdrop-blur-md"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
