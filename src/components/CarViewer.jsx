import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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
import { f1Audio } from '../utils/audio';
import { Button, IconButton } from './ui/Button';
import { Badge } from './ui/Card';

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

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090f);
    scene.fog = new THREE.FogExp2(0x07090f, 0.05);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(4.5, 2.2, 4.5);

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

    const redRim = new THREE.DirectionalLight(0xe10600, 1.8);
    redRim.position.set(-6, 3, -4);
    scene.add(redRim);

    const cyanRim = new THREE.DirectionalLight(0x00d2be, 1.4);
    cyanRim.position.set(4, 2, -5);
    scene.add(cyanRim);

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

    const grid = new THREE.GridHelper(24, 24, 0xe10600, 0x1e2536);
    grid.position.y = 0.005;
    scene.add(grid);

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

    const animate = () => {
      sceneState.current.animId = requestAnimationFrame(animate);

      const { rotation, distance } = sceneState.current.controls;
      camera.position.x = distance * Math.sin(rotation.y) * Math.cos(rotation.x);
      camera.position.y = distance * Math.sin(rotation.x) + 0.3;
      camera.position.z = distance * Math.cos(rotation.y) * Math.cos(rotation.x);
      camera.lookAt(0, 0.45, 0);

      if (isSpinningWheels && car.wheels) {
        car.wheels.forEach((w) => {
          w.rotation.x += 0.25;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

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

  useEffect(() => {
    if (sceneState.current.carInstance) {
      sceneState.current.carInstance.updateConfig(carConfig);
    }
  }, [carConfig]);

  useEffect(() => {
    if (sceneState.current.carInstance?.materials) {
      Object.values(sceneState.current.carInstance.materials).forEach((mat) => {
        if (mat) mat.wireframe = wireframe;
      });
    }
  }, [wireframe]);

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
      className={`apx-viewer-root ${isFullscreen ? 'apx-viewer-root--fullscreen' : ''}`.trim()}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: sceneState.current.controls.isDragging ? 'grabbing' : 'grab' }}
    >
      <canvas ref={canvasRef} className="apx-viewer-canvas" />

      <div className="apx-hud-top-left">
        <div className="apx-row" style={{ gap: '8px' }}>
          <span className="apx-live-dot" />
          <span className="font-racing" style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff' }}>
            {carConfig.customName || 'APX-2026 SPEC'}
          </span>
          <Badge variant="neutral">#{carConfig.driverNumber ?? 1}</Badge>
        </div>
        <div className="font-telemetry apx-muted" style={{ fontSize: '0.72rem' }}>
          AERO SPEC: {carConfig.aeroConfig?.wingAngle?.toUpperCase() || 'HIGH'} DOWNFORCE | {carConfig.paintFinish?.toUpperCase() || 'GLOSS'}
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
          <span>DRAG TO ROTATE • SCROLL TO ZOOM</span>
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
