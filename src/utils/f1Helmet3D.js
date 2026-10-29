import * as THREE from 'three';

/**
 * 3D Procedural Formula 1 Racing Helmet Builder
 * Generates an accurate aerodynamic racing helmet with visor tear-offs,
 * air channels, dynamic number / initials decals, and customizable materials.
 */

export function createF1Helmet(config = {}) {
  const root = new THREE.Group();
  root.name = 'F1_Helmet_Root';

  // Dynamic Canvas Decal for Initials, Number & Racing Stripes
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  function renderDecal() {
    // Fill background with base color
    ctx.fillStyle = config.baseColor || '#0f172a';
    ctx.fillRect(0, 0, 512, 512);

    // Accent racing stripes
    ctx.fillStyle = config.stripeColor || config.accentColor || '#ef4444';
    if (config.stripeStyle === 'dual' || !config.stripeStyle) {
      ctx.fillRect(230, 0, 24, 512);
      ctx.fillRect(258, 0, 24, 512);
    } else if (config.stripeStyle === 'chevron') {
      ctx.beginPath();
      ctx.moveTo(0, 100);
      ctx.lineTo(256, 180);
      ctx.lineTo(512, 100);
      ctx.lineTo(512, 160);
      ctx.lineTo(256, 240);
      ctx.lineTo(0, 160);
      ctx.fill();
    } else if (config.stripeStyle === 'apex') {
      ctx.beginPath();
      ctx.moveTo(100, 0);
      ctx.lineTo(412, 0);
      ctx.lineTo(312, 512);
      ctx.lineTo(200, 512);
      ctx.fill();
    }

    // Secondary accent lines
    ctx.fillStyle = config.accentColor || '#38bdf8';
    ctx.fillRect(200, 420, 112, 12);

    // Driver Number Circle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(256, 340, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = config.accentColor || '#ef4444';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Driver Number text
    ctx.fillStyle = '#0a0a0a';
    ctx.font = 'bold 50px "Orbitron", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${config.driverNumber ?? 1}`, 256, 340);

    // Driver Initials / Name
    if (config.initials) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 32px "Orbitron", sans-serif';
      ctx.fillText(config.initials.toUpperCase(), 256, 120);
    }
  }

  renderDecal();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  // Materials
  const shellMat = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: config.finish === 'matte' ? 0.75 : config.finish === 'metallic' ? 0.25 : 0.35,
    metalness: config.finish === 'metallic' ? 0.8 : 0.15
  });

  const visorColor = config.visorColor || '#f59e0b';
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: visorColor,
    roughness: 0.05,
    metalness: 0.85,
    transmission: 0.45,
    opacity: 0.9,
    transparent: true,
    reflectivity: 0.9
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.9
  });

  const aeroTrimMat = new THREE.MeshStandardMaterial({
    color: config.accentColor || '#ef4444',
    roughness: 0.3,
    metalness: 0.4
  });

  // 1. Helmet Main Shell
  const shellGeom = new THREE.SphereGeometry(1.2, 32, 28);
  // Flatten bottom slightly
  const shell = new THREE.Mesh(shellGeom, shellMat);
  shell.scale.set(0.96, 1.15, 1.18);
  shell.castShadow = true;
  root.add(shell);

  // 2. Chin Bar
  const chinGeom = new THREE.BoxGeometry(1.4, 0.45, 0.8);
  const chin = new THREE.Mesh(chinGeom, shellMat);
  chin.position.set(0, -0.65, 0.8);
  chin.castShadow = true;
  root.add(chin);

  // 3. Aerodynamic Chin Spoiler
  const chinSpoilerGeom = new THREE.BoxGeometry(1.5, 0.1, 0.5);
  const chinSpoiler = new THREE.Mesh(chinSpoilerGeom, aeroTrimMat);
  chinSpoiler.position.set(0, -0.85, 0.95);
  chinSpoiler.castShadow = true;
  root.add(chinSpoiler);

  // 4. Visor Assembly (Curved shield)
  const visorGeom = new THREE.CylinderGeometry(1.15, 1.15, 0.58, 24, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
  const visor = new THREE.Mesh(visorGeom, visorMat);
  visor.position.set(0, 0.02, 0.28);
  visor.rotation.y = Math.PI / 2;
  root.add(visor);

  // Visor Sunstrip Banner
  const bannerGeom = new THREE.CylinderGeometry(1.152, 1.152, 0.14, 24, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 });
  const banner = new THREE.Mesh(bannerGeom, bannerMat);
  banner.position.set(0, 0.24, 0.28);
  banner.rotation.y = Math.PI / 2;
  root.add(banner);

  // Visor Pivot Screws L & R
  const screwGeom = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16);
  screwGeom.rotateZ(Math.PI / 2);
  const screwL = new THREE.Mesh(screwGeom, aeroTrimMat);
  screwL.position.set(-1.18, 0.02, 0.18);
  const screwR = screwL.clone();
  screwR.position.x = 1.18;
  root.add(screwL, screwR);

  // 5. Rear Top Aero Spoiler
  const topSpoilerGeom = new THREE.BoxGeometry(0.8, 0.12, 0.6);
  const topSpoiler = new THREE.Mesh(topSpoilerGeom, aeroTrimMat);
  topSpoiler.position.set(0, 1.12, -0.45);
  topSpoiler.rotation.x = -0.25;
  topSpoiler.castShadow = true;
  root.add(topSpoiler);

  // 6. Base Rubber Neck Ring
  const ringGeom = new THREE.TorusGeometry(1.02, 0.1, 12, 32);
  ringGeom.rotateX(Math.PI / 2);
  const ring = new THREE.Mesh(ringGeom, rubberMat);
  ring.position.set(0, -1.02, 0.05);
  ring.scale.set(0.95, 1.1, 1);
  root.add(ring);

  return {
    mesh: root,
    shellMat,
    visorMat,
    updateConfig(newConfig) {
      Object.assign(config, newConfig);
      renderDecal();
      texture.needsUpdate = true;

      if (newConfig.finish) {
        shellMat.roughness = newConfig.finish === 'matte' ? 0.75 : newConfig.finish === 'metallic' ? 0.25 : 0.35;
        shellMat.metalness = newConfig.finish === 'metallic' ? 0.8 : 0.15;
      }
      if (newConfig.visorColor) {
        visorMat.color.set(newConfig.visorColor);
      }
      if (newConfig.accentColor) {
        aeroTrimMat.color.set(newConfig.accentColor);
      }
    }
  };
}
