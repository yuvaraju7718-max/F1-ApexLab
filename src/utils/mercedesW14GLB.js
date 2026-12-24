import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { resolveW14ComponentId } from '../data/carComponents';

const W14_GLB_URL = '/models/car/mercedes-w14.glb';

const CARBON_MAT_NAMES = new Set([
  'Material.011',
  'Material.014',
  'Material.015',
  'Material.028',
  'Material.031',
  'Suspension_Front',
  'Material.006',
  'Material.155'
]);

/**
 * Creates a compact repeating 2x2 carbon-fibre twill texture for exposed carbon zones.
 */
function createCarbonWeaveTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5a5f68';
  ctx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const shift = ((x / cell) + (y / cell)) % 2 === 0;
      ctx.fillStyle = shift ? '#9ba3af' : '#32363e';
      ctx.fillRect(x, y, cell, cell);
      ctx.fillStyle = shift ? '#474c56' : '#7b828e';
      ctx.fillRect(x + 1, y + 1, cell - 2, cell / 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads the prepared Mercedes F1 W14 GLB asset and adapts its materials,
 * decals, and independent wheel nodes to F1 ApexLab's CarViewer contract.
 */
export function loadMercedesW14(initialConfig = {}, onProgress, modelUrl = W14_GLB_URL) {
  const targetUrl = modelUrl || W14_GLB_URL;
  return new Promise((resolve, reject) => {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      targetUrl,
      (gltf) => {
        try {
          const root = gltf.scene;
          root.name = 'Mercedes_W14_Root';

          // Normalize bounding size to ~5.2m length, centered on XZ, resting at y = 0
          const rawBox = new THREE.Box3().setFromObject(root);
          const rawSize = rawBox.getSize(new THREE.Vector3());
          const scaleFactor = 5.2 / Math.max(rawSize.x, rawSize.y, rawSize.z);
          root.scale.setScalar(scaleFactor);
          root.updateMatrixWorld(true);

          const scaledBox = new THREE.Box3().setFromObject(root);
          const center = scaledBox.getCenter(new THREE.Vector3());
          root.position.x -= center.x;
          root.position.z -= center.z;
          root.position.y -= scaledBox.min.y;
          root.updateMatrixWorld(true);

          const slots = {
            body: [],
            sidepods: [],
            engineCover: [],
            frontWing: [],
            rearWing: [],
            halo: [],
            accent: [],
            wheelRim: [],
            wheelRubber: []
          };
          const allMaterials = new Set();
          const decalNodes = [];
          const wheelNodes = [];
          const componentTargets = {};
          const carbonTex = createCarbonWeaveTexture();

          const resolveAncestorComponentId = (obj) => {
            let cur = obj;
            while (cur && cur !== root) {
              const cid = resolveW14ComponentId(cur.name);
              if (cid) return cid;
              cur = cur.parent;
            }
            return null;
          };

          const pushSlot = (slotArr, mat) => {
            if (!mat || slotArr.some((item) => item.mat === mat)) return;
            slotArr.push({
              mat,
              origColor: mat.color.clone(),
              origMetalness: mat.metalness ?? 0.5,
              origRoughness: mat.roughness ?? 0.5,
              origClearcoat: mat.clearcoat ?? 0
            });
          };

          const refineStaticMaterial = (m) => {
            if (!m) return;
            if (CARBON_MAT_NAMES.has(m.name)) {
              m.map = m.map || null;
              m.roughnessMap = carbonTex;
              m.bumpMap = carbonTex;
              m.bumpScale = 0.0035;
              m.roughness = 0.52;
              m.metalness = 0.25;
              m.envMapIntensity = 0.95;
              if ('clearcoat' in m) {
                m.clearcoat = 0.22;
                m.clearcoatRoughness = 0.35;
              }
            } else if (m.name === 'Material') {
              // Vulcanized F1 slick rubber
              m.roughness = 0.88;
              m.metalness = 0.04;
              m.envMapIntensity = 0.52;
            } else if (m.name === 'Material.001') {
              // Sidewall compound stripe
              m.roughness = 0.62;
              m.metalness = 0.08;
              m.envMapIntensity = 0.7;
            } else if (m.name === 'Material.002') {
              // Inner rim barrel
              m.roughness = 0.42;
              m.metalness = 0.72;
              m.envMapIntensity = 1.1;
            } else if (m.name === 'Material.003') {
              // Satin-anodized aero wheel cover
              m.roughness = 0.3;
              m.metalness = 0.84;
              m.envMapIntensity = 1.35;
              if ('clearcoat' in m) {
                m.clearcoat = 0.5;
                m.clearcoatRoughness = 0.2;
              }
            } else if (m.name === 'Material.004' || m.name === 'Material.065' || m.name === 'Material.166') {
              // Wheel lock nut, exhaust pipe, mirror glass
              m.roughness = 0.22;
              m.metalness = 0.92;
              m.envMapIntensity = 1.4;
            } else if (m.transparent) {
              // Preserve sponsor/number decals with realistic satin clear finish
              m.roughness = 0.32;
              m.metalness = 0.08;
              m.envMapIntensity = 0.85;
            }
            m.needsUpdate = true;
          };

          // Defensive runtime split if Material.006 is still shared on sidepods (Cube.009)
          let clonedSidepodMat = null;

          root.traverse((obj) => {
            const componentId = resolveAncestorComponentId(obj);
            if (componentId) {
              obj.userData.componentId = componentId;
            }
            if (obj.userData?.isSponsorDecal) {
              decalNodes.push(obj);
            }
            if (
              obj.name === 'FL' ||
              obj.name === 'FR' ||
              obj.name === 'rear left' ||
              obj.name === 'rear right'
            ) {
              wheelNodes.push(obj);
            }

            if (!obj.isMesh) return;
            if (componentId && !obj.userData?.isSponsorDecal) {
              if (!componentTargets[componentId]) componentTargets[componentId] = [];
              componentTargets[componentId].push(obj);
            }
            obj.castShadow = true;
            obj.receiveShadow = true;

            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m, idx) => {
              if (!m) return;

              // Safety guard: never allow sidepod paint edits to leak onto front suspension wishbones
              if (obj.name === 'Cube.009' && (m.name === 'Material.006' || m.name === 'Suspension_Front')) {
                if (!clonedSidepodMat) {
                  clonedSidepodMat = m.clone();
                  clonedSidepodMat.name = 'Sidepods_Body_Paint';
                }
                if (Array.isArray(obj.material)) {
                  obj.material[idx] = clonedSidepodMat;
                } else {
                  obj.material = clonedSidepodMat;
                }
                allMaterials.add(clonedSidepodMat);
                pushSlot(slots.sidepods, clonedSidepodMat);
                return;
              }

              allMaterials.add(m);
              refineStaticMaterial(m);

              if (m.name === 'Material.008') {
                pushSlot(slots.body, m);
              } else if (m.name === 'Sidepods_Body_Paint') {
                pushSlot(slots.sidepods, m);
              } else if (m.name === 'Material.012') {
                pushSlot(slots.engineCover, m);
              } else if (m.name === 'Material.009') {
                pushSlot(slots.frontWing, m);
              } else if (m.name === 'Material.030') {
                pushSlot(slots.rearWing, m);
              } else if (m.name === 'Material.007') {
                pushSlot(slots.halo, m);
              } else if (m.name === 'Material.034') {
                pushSlot(slots.accent, m);
              } else if (m.name === 'Material.003' || m.name === 'Material.002') {
                pushSlot(slots.wheelRim, m);
              } else if (m.name === 'Material') {
                pushSlot(slots.wheelRubber, m);
              }
            });
          });

          // Build wireframe map compatible with CarViewer
          const materialsMap = {};
          let matIndex = 0;
          allMaterials.forEach((m) => {
            materialsMap[m.name || `w14_mat_${matIndex++}`] = m;
          });

          const applyColorSlot = (slotArr, hex) => {
            slotArr.forEach(({ mat, origColor }) => {
              if (hex) mat.color.set(hex);
              else mat.color.copy(origColor);
            });
          };

          const updateConfig = (cfg = {}) => {
            applyColorSlot(slots.body, cfg.bodyColor);
            applyColorSlot(slots.sidepods, cfg.sidepodsColor || cfg.bodyColor);
            applyColorSlot(slots.engineCover, cfg.engineCoverColor || cfg.bodyColor);
            applyColorSlot(slots.frontWing, cfg.frontWingColor);
            applyColorSlot(slots.rearWing, cfg.rearWingColor);
            applyColorSlot(slots.halo, cfg.haloColor);
            applyColorSlot(slots.accent, cfg.accentColor);
            applyColorSlot(slots.wheelRim, cfg.wheelRimColor);
            applyColorSlot(slots.wheelRubber, cfg.tireColor);

            const finish = cfg.paintFinish || 'gloss';
            const finishSlots = [
              ...slots.body,
              ...slots.sidepods,
              ...slots.engineCover,
              ...slots.frontWing,
              ...slots.rearWing,
              ...slots.halo,
              ...slots.accent
            ];
            finishSlots.forEach(({ mat }) => {
              if (finish === 'matte') {
                mat.roughnessMap = null;
                mat.bumpMap = null;
                mat.roughness = 0.84;
                mat.metalness = 0.14;
                mat.envMapIntensity = 0.65;
                if ('clearcoat' in mat) {
                  mat.clearcoat = 0.04;
                  mat.clearcoatRoughness = 0.6;
                }
              } else if (finish === 'metallic') {
                mat.roughnessMap = null;
                mat.bumpMap = null;
                mat.roughness = 0.2;
                mat.metalness = 0.92;
                mat.envMapIntensity = 1.35;
                if ('clearcoat' in mat) {
                  mat.clearcoat = 0.78;
                  mat.clearcoatRoughness = 0.14;
                }
              } else if (finish === 'carbon') {
                mat.roughnessMap = carbonTex;
                mat.bumpMap = carbonTex;
                mat.bumpScale = 0.003;
                mat.roughness = 0.48;
                mat.metalness = 0.28;
                mat.envMapIntensity = 1.0;
                if ('clearcoat' in mat) {
                  mat.clearcoat = 0.25;
                  mat.clearcoatRoughness = 0.32;
                }
              } else {
                // Automotive Gloss
                mat.roughnessMap = null;
                mat.bumpMap = null;
                mat.roughness = 0.22;
                mat.metalness = 0.52;
                mat.envMapIntensity = 1.25;
                if ('clearcoat' in mat) {
                  mat.clearcoat = 1.0;
                  mat.clearcoatRoughness = 0.08;
                }
              }
              mat.needsUpdate = true;
            });

            const showDecals = cfg.showDecals !== false;
            decalNodes.forEach((node) => {
              node.visible = showDecals;
            });
          };

          updateConfig(initialConfig);

          const spinWheels = (speed = 0.1) => {
            wheelNodes.forEach((w) => {
              w.rotateY(speed);
            });
          };

          const highlightFillMat = new THREE.MeshBasicMaterial({
            color: 0x00d2be,
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -2,
            polygonOffsetUnits: -2
          });
          const highlightWireMat = new THREE.MeshBasicMaterial({
            color: 0x5efce8,
            wireframe: true,
            transparent: true,
            opacity: 0.16,
            depthWrite: false
          });
          let activeOverlays = [];
          let activeComponentId = null;

          const clearHighlights = () => {
            activeOverlays.forEach((overlay) => {
              if (overlay.parent) overlay.parent.remove(overlay);
            });
            activeOverlays = [];
          };

          const setSelectedComponent = (componentId) => {
            const nextId = componentId || null;
            if (activeComponentId === nextId) return;
            activeComponentId = nextId;
            clearHighlights();
            if (!nextId) return;

            const targets = componentTargets[nextId] || [];
            targets.forEach((targetMesh) => {
              if (!targetMesh.geometry) return;
              const fillOverlay = new THREE.Mesh(targetMesh.geometry, highlightFillMat);
              fillOverlay.userData.isExplorerOverlay = true;
              fillOverlay.renderOrder = 2;
              fillOverlay.raycast = () => {};

              const wireOverlay = new THREE.Mesh(targetMesh.geometry, highlightWireMat);
              wireOverlay.userData.isExplorerOverlay = true;
              wireOverlay.renderOrder = 3;
              wireOverlay.raycast = () => {};

              targetMesh.add(fillOverlay);
              targetMesh.add(wireOverlay);
              activeOverlays.push(fillOverlay, wireOverlay);
            });
          };

          const getComponentFocus = (componentId) => {
            const targets = componentTargets[componentId];
            if (!targets || targets.length === 0) return null;
            root.updateMatrixWorld(true);
            const box = new THREE.Box3();
            targets.forEach((mesh) => box.expandByObject(mesh));
            if (box.isEmpty()) return null;
            return {
              center: box.getCenter(new THREE.Vector3()),
              size: box.getSize(new THREE.Vector3())
            };
          };

          const dispose = () => {
            clearHighlights();
            const disposedGeoms = new Set();
            const disposedMats = new Set();
            const disposedTextures = new Set();

            root.traverse((obj) => {
              if (!obj.isMesh) return;
              if (obj.geometry && !disposedGeoms.has(obj.geometry)) {
                disposedGeoms.add(obj.geometry);
                obj.geometry.dispose();
              }
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if (!m || disposedMats.has(m)) return;
                disposedMats.add(m);
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'aoMap', 'emissiveMap'].forEach((prop) => {
                  if (m[prop] && !disposedTextures.has(m[prop])) {
                    disposedTextures.add(m[prop]);
                    m[prop].dispose();
                  }
                });
                m.dispose();
              });
            });
            highlightFillMat.dispose();
            highlightWireMat.dispose();
            carbonTex.dispose();
            dracoLoader.dispose();
          };

          resolve({
            mesh: root,
            materials: materialsMap,
            wheels: wheelNodes,
            decalCount: decalNodes.length,
            updateConfig,
            spinWheels,
            setSelectedComponent,
            getComponentFocus,
            dispose
          });
        } catch (err) {
          dracoLoader.dispose();
          reject(err);
        }
      },
      (xhr) => {
        if (onProgress && xhr.total) {
          onProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        dracoLoader.dispose();
        reject(err);
      }
    );
  });
}
