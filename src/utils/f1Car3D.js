import * as THREE from 'three';

/**
 * Procedural High-Fidelity 3D Formula 1 Car Builder
 * Generates an accurate, clean, optimized modern F1 ground-effect race car
 * with independently customizable component materials and animated wheels.
 */

export function createF1Car(config = {}) {
  const root = new THREE.Group();
  root.name = 'F1_Car_Root';

  // Materials map
  const materials = {
    body: new THREE.MeshStandardMaterial({
      color: config.bodyColor || '#10223d',
      roughness: config.paintFinish === 'matte' ? 0.8 : config.paintFinish === 'metallic' ? 0.25 : 0.4,
      metalness: config.paintFinish === 'metallic' ? 0.85 : 0.15,
      name: 'mat_body'
    }),
    nose: new THREE.MeshStandardMaterial({
      color: config.noseColor || config.bodyColor || '#10223d',
      roughness: 0.35,
      metalness: 0.2,
      name: 'mat_nose'
    }),
    frontWing: new THREE.MeshStandardMaterial({
      color: config.frontWingColor || '#ea1d2d',
      roughness: 0.3,
      metalness: 0.2,
      name: 'mat_frontWing'
    }),
    rearWing: new THREE.MeshStandardMaterial({
      color: config.rearWingColor || '#ea1d2d',
      roughness: 0.3,
      metalness: 0.2,
      name: 'mat_rearWing'
    }),
    sidepods: new THREE.MeshStandardMaterial({
      color: config.sidepodsColor || '#0a172a',
      roughness: 0.4,
      metalness: 0.2,
      name: 'mat_sidepods'
    }),
    engineCover: new THREE.MeshStandardMaterial({
      color: config.engineCoverColor || config.bodyColor || '#10223d',
      roughness: 0.35,
      metalness: 0.2,
      name: 'mat_engineCover'
    }),
    halo: new THREE.MeshStandardMaterial({
      color: config.haloColor || '#ea1d2d',
      roughness: 0.2,
      metalness: 0.7,
      name: 'mat_halo'
    }),
    floor: new THREE.MeshStandardMaterial({
      color: config.floorColor || '#0a0a0c',
      roughness: 0.9,
      metalness: 0.1,
      name: 'mat_floor'
    }),
    carbon: new THREE.MeshStandardMaterial({
      color: 0x151618,
      roughness: 0.6,
      metalness: 0.3
    }),
    wheelRubber: new THREE.MeshStandardMaterial({
      color: 0x1a1a1c,
      roughness: 0.85,
      metalness: 0.05
    }),
    wheelRim: new THREE.MeshStandardMaterial({
      color: config.wheelRimColor || '#fcd800',
      roughness: 0.2,
      metalness: 0.8,
      name: 'mat_wheelRim'
    }),
    brakeCalipers: new THREE.MeshStandardMaterial({
      color: config.brakeColor || '#ea1d2d',
      roughness: 0.3,
      metalness: 0.5,
      name: 'mat_brake'
    }),
    cockpitInterior: new THREE.MeshStandardMaterial({
      color: 0x050507,
      roughness: 0.9,
      metalness: 0.1
    }),
    exhaust: new THREE.MeshStandardMaterial({
      color: 0x71717a,
      roughness: 0.3,
      metalness: 0.9
    }),
    rainLight: new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.8,
      roughness: 0.2
    })
  };

  // 1. Monocoque / Chassis Body
  const chassisGeom = new THREE.BoxGeometry(0.85, 0.42, 2.5);
  // Shape the nose taper with custom vertices or groups
  const chassisMesh = new THREE.Mesh(chassisGeom, materials.body);
  chassisMesh.position.set(0, 0.38, 0.1);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  root.add(chassisMesh);

  // 2. Nose Cone
  const noseGeom = new THREE.ConeGeometry(0.38, 1.6, 6);
  noseGeom.rotateX(-Math.PI / 2);
  const noseMesh = new THREE.Mesh(noseGeom, materials.nose);
  noseMesh.position.set(0, 0.30, 2.05);
  noseMesh.scale.set(1.1, 0.55, 1);
  noseMesh.castShadow = true;
  root.add(noseMesh);

  // 3. Front Wing Assembly
  const frontWingGroup = new THREE.Group();
  frontWingGroup.position.set(0, 0.16, 2.7);

  // Main plane
  const fwMainGeom = new THREE.BoxGeometry(2.3, 0.035, 0.45);
  const fwMain = new THREE.Mesh(fwMainGeom, materials.frontWing);
  fwMain.castShadow = true;
  frontWingGroup.add(fwMain);

  // Upper Flap (angle dependent)
  const flapAngle = config.aeroConfig?.wingAngle === 'high' ? 0.35 : config.aeroConfig?.wingAngle === 'low' ? 0.12 : 0.22;
  const fwFlapGeom = new THREE.BoxGeometry(2.2, 0.02, 0.25);
  const fwFlap = new THREE.Mesh(fwFlapGeom, materials.frontWing);
  fwFlap.position.set(0, 0.06, -0.06);
  fwFlap.rotation.x = -flapAngle;
  fwFlap.castShadow = true;
  frontWingGroup.add(fwFlap);

  // Endplates
  const fwEndplateGeom = new THREE.BoxGeometry(0.04, 0.22, 0.55);
  const fwEndplateL = new THREE.Mesh(fwEndplateGeom, materials.carbon);
  fwEndplateL.position.set(-1.14, 0.08, 0);
  fwEndplateL.castShadow = true;
  const fwEndplateR = fwEndplateL.clone();
  fwEndplateR.position.x = 1.14;
  frontWingGroup.add(fwEndplateL, fwEndplateR);

  root.add(frontWingGroup);

  // 4. Sidepods
  const sidepodWidth = config.aeroConfig?.sidepodStyle === 'slim' ? 0.38 : 0.48;
  const spGeom = new THREE.BoxGeometry(sidepodWidth, 0.38, 1.6);
  const sidepodL = new THREE.Mesh(spGeom, materials.sidepods);
  sidepodL.position.set(-0.72, 0.34, -0.15);
  sidepodL.rotation.y = 0.06;
  sidepodL.castShadow = true;

  const sidepodR = new THREE.Mesh(spGeom, materials.sidepods);
  sidepodR.position.set(0.72, 0.34, -0.15);
  sidepodR.rotation.y = -0.06;
  sidepodR.castShadow = true;
  root.add(sidepodL, sidepodR);

  // Radiator Intake Scoops
  const intakeGeom = new THREE.BoxGeometry(sidepodWidth * 0.85, 0.22, 0.1);
  const intakeMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const intakeL = new THREE.Mesh(intakeGeom, intakeMat);
  intakeL.position.set(-0.72, 0.36, 0.66);
  const intakeR = new THREE.Mesh(intakeGeom, intakeMat);
  intakeR.position.set(0.72, 0.36, 0.66);
  root.add(intakeL, intakeR);

  // 5. Engine Cover & Airbox Shark Fin
  const engineCoverGeom = new THREE.BoxGeometry(0.55, 0.52, 1.5);
  const engineCoverMesh = new THREE.Mesh(engineCoverGeom, materials.engineCover);
  engineCoverMesh.position.set(0, 0.56, -0.5);
  engineCoverMesh.castShadow = true;
  root.add(engineCoverMesh);

  // Shark Fin
  const sharkFinShape = new THREE.Shape();
  sharkFinShape.moveTo(0, 0);
  sharkFinShape.lineTo(0, 0.42);
  sharkFinShape.lineTo(-1.1, 0.05);
  sharkFinShape.lineTo(-1.1, 0);
  sharkFinShape.closePath();
  const finExtrudeGeom = new THREE.ExtrudeGeometry(sharkFinShape, { depth: 0.03, bevelEnabled: false });
  finExtrudeGeom.rotateY(Math.PI / 2);
  const sharkFinMesh = new THREE.Mesh(finExtrudeGeom, materials.engineCover);
  sharkFinMesh.position.set(0.015, 0.78, 0.1);
  sharkFinMesh.castShadow = true;
  root.add(sharkFinMesh);

  // Airbox Intake Scoop above cockpit
  const airboxGeom = new THREE.CylinderGeometry(0.12, 0.15, 0.25, 8);
  airboxGeom.rotateX(Math.PI / 2);
  const airboxMesh = new THREE.Mesh(airboxGeom, materials.carbon);
  airboxMesh.position.set(0, 0.86, 0.15);
  root.add(airboxMesh);

  // 6. Cockpit & Driver Halo
  const cockpitHoleGeom = new THREE.BoxGeometry(0.52, 0.25, 0.85);
  const cockpitInterior = new THREE.Mesh(cockpitHoleGeom, materials.cockpitInterior);
  cockpitInterior.position.set(0, 0.52, 0.5);
  root.add(cockpitInterior);

  // Steering Wheel
  const wheelBaseGeom = new THREE.BoxGeometry(0.24, 0.14, 0.03);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
  const steeringWheel = new THREE.Mesh(wheelBaseGeom, wheelMat);
  steeringWheel.position.set(0, 0.55, 0.78);
  steeringWheel.rotation.x = 0.35;
  root.add(steeringWheel);

  // Driver Helmet inside cockpit
  const helmetGeom = new THREE.SphereGeometry(0.16, 16, 14);
  const helmetMat = new THREE.MeshStandardMaterial({
    color: config.accentColor || '#fcd800',
    roughness: 0.2,
    metalness: 0.4
  });
  const driverHelmet = new THREE.Mesh(helmetGeom, helmetMat);
  driverHelmet.position.set(0, 0.65, 0.45);
  driverHelmet.scale.set(0.9, 1.1, 1.1);
  driverHelmet.castShadow = true;

  // Helmet Visor
  const visorGeom = new THREE.BoxGeometry(0.22, 0.07, 0.12);
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.9 });
  const visorMesh = new THREE.Mesh(visorGeom, visorMat);
  visorMesh.position.set(0, 0.67, 0.53);
  root.add(driverHelmet, visorMesh);

  // Halo Structure (Curved titanium hoop)
  const haloCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-0.28, 0.64, 0.2),
    new THREE.Vector3(-0.28, 0.84, 0.65),
    new THREE.Vector3(0.28, 0.84, 0.65),
    new THREE.Vector3(0.28, 0.64, 0.2)
  );
  const haloGeom = new THREE.TubeGeometry(haloCurve, 20, 0.035, 8, false);
  const haloMesh = new THREE.Mesh(haloGeom, materials.halo);
  haloMesh.castShadow = true;
  root.add(haloMesh);

  // Halo Centre Strut
  const haloStrutGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.32);
  const haloStrut = new THREE.Mesh(haloStrutGeom, materials.halo);
  haloStrut.position.set(0, 0.68, 0.66);
  haloStrut.rotation.x = -0.3;
  root.add(haloStrut);

  // 7. Floor & Venturi Diffuser
  const floorGeom = new THREE.BoxGeometry(1.95, 0.04, 3.2);
  const floorMesh = new THREE.Mesh(floorGeom, materials.floor);
  floorMesh.position.set(0, 0.14, 0.1);
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Rear Diffuser strakes
  const diffGeom = new THREE.BoxGeometry(1.2, 0.18, 0.45);
  const diffMesh = new THREE.Mesh(diffGeom, materials.carbon);
  diffMesh.position.set(0, 0.22, -1.55);
  diffMesh.rotation.x = -0.25;
  root.add(diffMesh);

  // Rain light at rear of floor
  const rainLightGeom = new THREE.BoxGeometry(0.12, 0.08, 0.03);
  const rainLight = new THREE.Mesh(rainLightGeom, materials.rainLight);
  rainLight.position.set(0, 0.25, -1.78);
  root.add(rainLight);

  // 8. Rear Wing Assembly
  const rearWingGroup = new THREE.Group();
  rearWingGroup.position.set(0, 0.88, -1.75);

  // Main rear plane
  const rwAngle = config.aeroConfig?.wingAngle === 'high' ? 0.32 : config.aeroConfig?.wingAngle === 'low' ? 0.08 : 0.18;
  const rwMainGeom = new THREE.BoxGeometry(1.5, 0.03, 0.38);
  const rwMain = new THREE.Mesh(rwMainGeom, materials.rearWing);
  rwMain.rotation.x = rwAngle;
  rwMain.castShadow = true;
  rearWingGroup.add(rwMain);

  // DRS Flap
  const drsGeom = new THREE.BoxGeometry(1.46, 0.02, 0.2);
  const drsMesh = new THREE.Mesh(drsGeom, materials.rearWing);
  drsMesh.position.set(0, 0.08, -0.06);
  drsMesh.rotation.x = rwAngle * 1.3;
  drsMesh.castShadow = true;
  rearWingGroup.add(drsMesh);

  // Rear endplates
  const rwEndplateGeom = new THREE.BoxGeometry(0.04, 0.65, 0.55);
  const rwEndplateL = new THREE.Mesh(rwEndplateGeom, materials.carbon);
  rwEndplateL.position.set(-0.76, -0.15, 0);
  rwEndplateL.castShadow = true;
  const rwEndplateR = rwEndplateL.clone();
  rwEndplateR.position.x = 0.76;
  rearWingGroup.add(rwEndplateL, rwEndplateR);

  // Rear wing central pylons
  const pylonGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.6);
  const pylonL = new THREE.Mesh(pylonGeom, materials.carbon);
  pylonL.position.set(-0.15, -0.35, 0.05);
  const pylonR = pylonL.clone();
  pylonR.position.x = 0.15;
  rearWingGroup.add(pylonL, pylonR);

  root.add(rearWingGroup);

  // 9. Exhaust
  const exhaustGeom = new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12);
  exhaustGeom.rotateX(Math.PI / 2);
  const exhaustMesh = new THREE.Mesh(exhaustGeom, materials.exhaust);
  exhaustMesh.position.set(0, 0.45, -1.6);
  root.add(exhaustMesh);

  // 10. Wheels & Suspension (Front L/R, Rear L/R)
  const wheelMeshes = [];

  function buildWheel(isFront, isLeft) {
    const wheelGroup = new THREE.Group();
    const tyreRadius = isFront ? 0.35 : 0.36;
    const tyreWidth = isFront ? 0.32 : 0.42;

    // Tyre rubber
    const tyreGeom = new THREE.CylinderGeometry(tyreRadius, tyreRadius, tyreWidth, 24);
    tyreGeom.rotateZ(Math.PI / 2);
    const tyre = new THREE.Mesh(tyreGeom, materials.wheelRubber);
    tyre.castShadow = true;
    wheelGroup.add(tyre);

    // Rim
    const rimGeom = new THREE.CylinderGeometry(tyreRadius * 0.62, tyreRadius * 0.62, tyreWidth * 1.01, 16);
    rimGeom.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeom, materials.wheelRim);
    wheelGroup.add(rim);

    // Brake Disc & Caliper
    const brakeGeom = new THREE.CylinderGeometry(tyreRadius * 0.48, tyreRadius * 0.48, 0.04, 16);
    brakeGeom.rotateZ(Math.PI / 2);
    const brake = new THREE.Mesh(brakeGeom, materials.carbon);
    wheelGroup.add(brake);

    const caliperGeom = new THREE.BoxGeometry(0.06, 0.12, 0.1);
    const caliper = new THREE.Mesh(caliperGeom, materials.brakeCalipers);
    caliper.position.set(isLeft ? 0.08 : -0.08, tyreRadius * 0.25, 0);
    wheelGroup.add(caliper);

    return { wheelGroup, tyre };
  }

  // Positions
  const fwZ = 1.8;
  const rwZ = -1.45;
  const fwX = 0.98;
  const rwX = 1.02;
  const wheelY = 0.35;

  const wheelsConfig = [
    { isFront: true, isLeft: true, x: -fwX, y: wheelY, z: fwZ },
    { isFront: true, isLeft: false, x: fwX, y: wheelY, z: fwZ },
    { isFront: false, isLeft: true, x: -rwX, y: wheelY, z: rwZ },
    { isFront: false, isLeft: false, x: rwX, y: wheelY, z: rwZ }
  ];

  wheelsConfig.forEach(w => {
    const { wheelGroup } = buildWheel(w.isFront, w.isLeft);
    wheelGroup.position.set(w.x, w.y, w.z);
    root.add(wheelGroup);
    wheelMeshes.push(wheelGroup);

    // Wishbone suspension arms to chassis
    const armGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.6);
    armGeom.rotateZ(Math.PI / 2);
    const armTop = new THREE.Mesh(armGeom, materials.carbon);
    armTop.position.set(w.x * 0.6, w.y + 0.08, w.z);
    root.add(armTop);

    const armBottom = new THREE.Mesh(armGeom, materials.carbon);
    armBottom.position.set(w.x * 0.6, w.y - 0.08, w.z);
    root.add(armBottom);
  });

  return {
    mesh: root,
    materials,
    wheels: wheelMeshes,
    updateConfig(newConfig) {
      if (newConfig.bodyColor && materials.body) materials.body.color.set(newConfig.bodyColor);
      if (newConfig.noseColor && materials.nose) materials.nose.color.set(newConfig.noseColor);
      if (newConfig.frontWingColor && materials.frontWing) materials.frontWing.color.set(newConfig.frontWingColor);
      if (newConfig.rearWingColor && materials.rearWing) materials.rearWing.color.set(newConfig.rearWingColor);
      if (newConfig.sidepodsColor && materials.sidepods) materials.sidepods.color.set(newConfig.sidepodsColor);
      if (newConfig.engineCoverColor && materials.engineCover) materials.engineCover.color.set(newConfig.engineCoverColor);
      if (newConfig.haloColor && materials.halo) materials.halo.color.set(newConfig.haloColor);
      if (newConfig.wheelRimColor && materials.wheelRim) materials.wheelRim.color.set(newConfig.wheelRimColor);
      if (newConfig.brakeColor && materials.brakeCalipers) materials.brakeCalipers.color.set(newConfig.brakeColor);

      if (newConfig.paintFinish) {
        const isMatte = newConfig.paintFinish === 'matte';
        const isMet = newConfig.paintFinish === 'metallic';
        materials.body.roughness = isMatte ? 0.8 : isMet ? 0.25 : 0.4;
        materials.body.metalness = isMet ? 0.85 : 0.15;
      }
    }
  };
}
