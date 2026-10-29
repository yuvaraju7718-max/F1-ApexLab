import * as THREE from 'three';

/**
 * 3D F1 Driver Character with Racing Suit and Articulated Helmet Removal
 */
export function createF1Driver(options = {}) {
  const root = new THREE.Group();
  root.name = 'F1_Driver_Root';

  // Materials
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x10223d, // Red Bull dark navy
    roughness: 0.6,
    metalness: 0.1
  });
  const suitAccentMat = new THREE.MeshStandardMaterial({
    color: 0xea1d2d, // Red Bull red
    roughness: 0.5,
    metalness: 0.2
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf5c39e,
    roughness: 0.8,
    metalness: 0.05
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3d2714,
    roughness: 0.9,
    metalness: 0.0
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e3a8a });
  const helmetMat = new THREE.MeshStandardMaterial({
    color: 0x10223d,
    roughness: 0.2,
    metalness: 0.6
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.05,
    metalness: 0.95
  });
  const bootsMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.5
  });

  // 1. Legs & Boots
  const legGeom = new THREE.CylinderGeometry(0.09, 0.07, 0.75, 12);
  const legL = new THREE.Mesh(legGeom, suitMat);
  legL.position.set(-0.13, 0.45, 0);
  legL.castShadow = true;

  const legR = new THREE.Mesh(legGeom, suitMat);
  legR.position.set(0.13, 0.45, 0);
  legR.castShadow = true;

  const bootGeom = new THREE.BoxGeometry(0.12, 0.12, 0.24);
  const bootL = new THREE.Mesh(bootGeom, bootsMat);
  bootL.position.set(-0.13, 0.06, 0.04);
  bootL.castShadow = true;

  const bootR = new THREE.Mesh(bootGeom, bootsMat);
  bootR.position.set(0.13, 0.06, 0.04);
  bootR.castShadow = true;

  root.add(legL, legR, bootL, bootR);

  // 2. Torso & Racing Suit Harness
  const torsoGeom = new THREE.BoxGeometry(0.38, 0.55, 0.22);
  const torso = new THREE.Mesh(torsoGeom, suitMat);
  torso.position.set(0, 1.05, 0);
  torso.castShadow = true;
  root.add(torso);

  // Suit Chest Stripes
  const stripeGeom = new THREE.BoxGeometry(0.4, 0.06, 0.23);
  const stripe = new THREE.Mesh(stripeGeom, suitAccentMat);
  stripe.position.set(0, 1.15, 0);
  root.add(stripe);

  // Belt / Hans device collar
  const beltGeom = new THREE.BoxGeometry(0.4, 0.05, 0.23);
  const beltMat = new THREE.MeshStandardMaterial({ color: 0xfcd800 });
  const belt = new THREE.Mesh(beltGeom, beltMat);
  belt.position.set(0, 0.82, 0);
  root.add(belt);

  // 3. Head & Face (Revealed when helmet removed)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.45, 0);

  // Head base
  const headGeom = new THREE.SphereGeometry(0.14, 16, 14);
  const headMesh = new THREE.Mesh(headGeom, skinMat);
  headMesh.scale.set(0.9, 1.1, 1.0);
  headGroup.add(headMesh);

  // Hair
  const hairGeom = new THREE.SphereGeometry(0.145, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const hair = new THREE.Mesh(hairGeom, hairMat);
  hair.position.set(0, 0.04, -0.01);
  headGroup.add(hair);

  // Eyes
  const eyeGeom = new THREE.SphereGeometry(0.02, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeom, eyeMat);
  eyeL.position.set(-0.045, 0.02, 0.12);
  const eyeR = new THREE.Mesh(eyeGeom, eyeMat);
  eyeR.position.set(0.045, 0.02, 0.12);
  headGroup.add(eyeL, eyeR);

  // Neck
  const neckGeom = new THREE.CylinderGeometry(0.07, 0.08, 0.14);
  const neck = new THREE.Mesh(neckGeom, skinMat);
  neck.position.set(0, -0.1, 0);
  headGroup.add(neck);

  root.add(headGroup);

  // 4. Removable Helmet Group (can animate position and rotation)
  const helmetGroup = new THREE.Group();
  helmetGroup.name = 'Driver_Helmet_Group';
  helmetGroup.position.set(0, 1.48, 0);

  const helmetSphereGeom = new THREE.SphereGeometry(0.175, 20, 18);
  const helmetMesh = new THREE.Mesh(helmetSphereGeom, helmetMat);
  helmetMesh.scale.set(0.95, 1.12, 1.15);
  helmetMesh.castShadow = true;
  helmetGroup.add(helmetMesh);

  // Helmet visor
  const visorGeom = new THREE.BoxGeometry(0.24, 0.08, 0.12);
  const visorMesh = new THREE.Mesh(visorGeom, visorMat);
  visorMesh.position.set(0, 0.03, 0.13);
  helmetGroup.add(visorMesh);

  // Helmet aero chin spoiler
  const chinGeom = new THREE.BoxGeometry(0.2, 0.05, 0.1);
  const chinMesh = new THREE.Mesh(chinGeom, suitAccentMat);
  chinMesh.position.set(0, -0.1, 0.13);
  helmetGroup.add(chinMesh);

  root.add(helmetGroup);

  // 5. Arms with Joints (Right arm lifts helmet, Left arm stays in confident race pose)
  const armLGroup = new THREE.Group();
  armLGroup.position.set(-0.25, 1.25, 0);
  const armLGeom = new THREE.CylinderGeometry(0.06, 0.05, 0.5, 8);
  const armL = new THREE.Mesh(armLGeom, suitMat);
  armL.position.set(0, -0.22, 0.04);
  armL.rotation.z = 0.15;
  armLGroup.add(armL);
  root.add(armLGroup);

  // Right Arm (Arm that lifts helmet)
  const armRGroup = new THREE.Group();
  armRGroup.position.set(0.25, 1.25, 0);
  const armRGeom = new THREE.CylinderGeometry(0.06, 0.05, 0.5, 8);
  const armR = new THREE.Mesh(armRGeom, suitMat);
  armR.position.set(0, -0.22, 0);
  armRGroup.add(armR);
  root.add(armRGroup);

  return {
    mesh: root,
    headGroup,
    helmetGroup,
    armRGroup,
    armLGroup,
    /**
     * Animate driver helmet removal:
     * progress 0: helmet on head, arms down
     * progress 0.5: arms reach up, grab helmet
     * progress 0.8: helmet lifted above head, reveal driver face
     * progress 1.0: helmet held at right hip, driver smiling toward camera
     */
    setHelmetRemovalProgress(p) {
      const clampP = Math.max(0, Math.min(1, p));

      if (clampP < 0.25) {
        // Driver turns slightly towards viewer
        const sub = clampP / 0.25;
        root.rotation.y = sub * -0.25;
        helmetGroup.position.set(0, 1.48, 0);
        helmetGroup.rotation.set(0, 0, 0);
        armRGroup.rotation.set(0, 0, 0);
      } else if (clampP < 0.6) {
        // Reach up to touch helmet
        const sub = (clampP - 0.25) / 0.35;
        armRGroup.rotation.x = -sub * 2.2;
        armRGroup.rotation.z = -sub * 0.4;
        helmetGroup.position.y = 1.48 + sub * 0.06;
      } else if (clampP < 0.85) {
        // Lift helmet off head
        const sub = (clampP - 0.6) / 0.25;
        armRGroup.rotation.x = -2.2 + sub * 1.5;
        armRGroup.rotation.z = -0.4 + sub * 0.6;
        helmetGroup.position.set(sub * 0.3, 1.54 + sub * 0.25, sub * 0.1);
        helmetGroup.rotation.set(sub * 0.4, sub * 0.5, sub * 0.3);
      } else {
        // Lower helmet to waist/hip
        const sub = (clampP - 0.85) / 0.15;
        armRGroup.rotation.x = -0.7 + sub * 0.4;
        armRGroup.rotation.z = 0.2 + sub * 0.1;
        helmetGroup.position.set(
          THREE.MathUtils.lerp(0.3, 0.38, sub),
          THREE.MathUtils.lerp(1.79, 0.95, sub),
          THREE.MathUtils.lerp(0.1, 0.15, sub)
        );
        helmetGroup.rotation.set(
          THREE.MathUtils.lerp(0.4, 0.8, sub),
          THREE.MathUtils.lerp(0.5, 0.2, sub),
          THREE.MathUtils.lerp(0.3, -0.4, sub)
        );
        // Face looks right at camera
        headGroup.rotation.y = -0.15;
        headGroup.rotation.x = 0.05;
      }
    }
  };
}
