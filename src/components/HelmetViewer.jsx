import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Rotate3d, ZoomIn, ZoomOut } from 'lucide-react';
import { createF1Helmet } from '../utils/f1Helmet3D';
import { f1Audio } from '../utils/audio';

export default function HelmetViewer({ helmetConfig }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const sceneState = useRef({
    scene: null,
    camera: null,
    renderer: null,
    helmetInstance: null,
    controls: {
      isDragging: false,
      prevMouse: { x: 0, y: 0 },
      rotation: { x: 0.15, y: -0.6 },
      distance: 4.8
    },
    animId: null
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c10);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.5, 4.8);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      preserveDrawingBuffer: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambient);

    const spot = new THREE.SpotLight(0xffffff, 3.0);
    spot.position.set(3, 5, 4);
    spot.penumbra = 0.8;
    spot.castShadow = true;
    scene.add(spot);

    const rimBlue = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimBlue.position.set(-4, 2, -3);
    scene.add(rimBlue);

    const rimRed = new THREE.DirectionalLight(0xef4444, 1.5);
    rimRed.position.set(4, -1, -3);
    scene.add(rimRed);

    // Build Helmet
    const helmet = createF1Helmet(helmetConfig);
    scene.add(helmet.mesh);

    sceneState.current = {
      scene,
      camera,
      renderer,
      helmetInstance: helmet,
      controls: {
        isDragging: false,
        prevMouse: { x: 0, y: 0 },
        rotation: { x: 0.15, y: -0.6 },
        distance: 4.8
      },
      animId: null
    };

    const animate = () => {
      sceneState.current.animId = requestAnimationFrame(animate);

      const { rotation, distance } = sceneState.current.controls;
      camera.position.x = distance * Math.sin(rotation.y) * Math.cos(rotation.x);
      camera.position.y = distance * Math.sin(rotation.x);
      camera.position.z = distance * Math.cos(rotation.y) * Math.cos(rotation.x);
      camera.lookAt(0, 0, 0);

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
    if (sceneState.current.helmetInstance) {
      sceneState.current.helmetInstance.updateConfig(helmetConfig);
    }
  }, [helmetConfig]);

  const handleMouseDown = (e) => {
    sceneState.current.controls.isDragging = true;
    sceneState.current.controls.prevMouse = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!sceneState.current.controls.isDragging) return;
    const deltaX = e.clientX - sceneState.current.controls.prevMouse.x;
    const deltaY = e.clientY - sceneState.current.controls.prevMouse.y;

    sceneState.current.controls.rotation.y += deltaX * 0.01;
    sceneState.current.controls.rotation.x = Math.max(
      -Math.PI / 3,
      Math.min(Math.PI / 3, sceneState.current.controls.rotation.x + deltaY * 0.01)
    );

    sceneState.current.controls.prevMouse = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    sceneState.current.controls.isDragging = false;
  };

  const handleWheel = (e) => {
    sceneState.current.controls.distance = Math.max(
      3.0,
      Math.min(7.5, sceneState.current.controls.distance + e.deltaY * 0.003)
    );
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-[#0a0c10] select-none overflow-hidden rounded-2xl border border-white/10"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      style={{ cursor: sceneState.current.controls.isDragging ? 'grabbing' : 'grab' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating Info */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <div className="text-xs font-racing font-bold text-white tracking-wider">
          FIA 8860-2018 HOMOLOGATED
        </div>
        <div className="text-[11px] font-telemetry text-gray-400">
          CARBON-KEVLAR BALLISTIC COMPOSITE
        </div>
      </div>

      <div className="absolute bottom-4 left-4 pointer-events-none flex items-center space-x-2 text-[11px] font-telemetry text-gray-400 bg-black/60 px-3 py-1.5 rounded-lg border border-white/10">
        <Rotate3d className="w-3.5 h-3.5 text-blue-400" />
        <span>360° DRAG TO INSPECT</span>
      </div>
    </div>
  );
}
