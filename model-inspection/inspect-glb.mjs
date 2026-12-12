import fs from 'node:fs';
import path from 'node:path';

const glbPath = 'C:\\F1\\model-inspection\\extracted\\source\\mercedesf1.glb';
const texDir = 'C:\\F1\\model-inspection\\extracted\\textures';
const outPath = 'C:\\F1\\model-inspection\\inspection-report.json';

const buf = fs.readFileSync(glbPath);
const magic = buf.toString('ascii', 0, 4);
const version = buf.readUInt32LE(4);
const totalLength = buf.readUInt32LE(8);

let offset = 12;
let gltf = null;
let binBuf = null;
while (offset < buf.length) {
  const chunkLength = buf.readUInt32LE(offset);
  const chunkType = buf.readUInt32LE(offset + 4);
  const chunkData = buf.subarray(offset + 8, offset + 8 + chunkLength);
  if (chunkType === 0x4e4f534a) {
    gltf = JSON.parse(chunkData.toString('utf8'));
  } else if (chunkType === 0x004e4942) {
    binBuf = chunkData;
  }
  offset += 8 + chunkLength;
}

function readImageDimensions(imgBuf) {
  if (!imgBuf || imgBuf.length < 24) return { format: 'unknown' };
  // PNG
  if (imgBuf[0] === 0x89 && imgBuf[1] === 0x50 && imgBuf[2] === 0x4e && imgBuf[3] === 0x47) {
    const width = imgBuf.readUInt32BE(16);
    const height = imgBuf.readUInt32BE(20);
    const bitDepth = imgBuf[24];
    const colorType = imgBuf[25];
    const colorMap = { 0: 'Grayscale', 2: 'RGB', 3: 'Indexed', 4: 'Grayscale+Alpha', 6: 'RGBA' };
    return { format: 'PNG', width, height, bitDepth, colorType: colorMap[colorType] || String(colorType) };
  }
  // JPEG
  if (imgBuf[0] === 0xff && imgBuf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < imgBuf.length) {
      if (imgBuf[i] !== 0xff) break;
      const marker = imgBuf[i + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const segLen = imgBuf.readUInt16BE(i + 2);
      if (
        marker === 0xc0 || marker === 0xc1 || marker === 0xc2 ||
        marker === 0xc3 || marker === 0xc5 || marker === 0xc6 || marker === 0xc7
      ) {
        const height = imgBuf.readUInt16BE(i + 5);
        const width = imgBuf.readUInt16BE(i + 7);
        const components = imgBuf[i + 9];
        return { format: 'JPEG', width, height, components };
      }
      i += 2 + segLen;
    }
    return { format: 'JPEG' };
  }
  return { format: 'other' };
}

function getAccessorView(accIdx) {
  const acc = gltf.accessors?.[accIdx];
  if (!acc) return null;
  const bv = gltf.bufferViews?.[acc.bufferView];
  if (!bv || !binBuf) return null;
  const byteOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const compSizes = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
  const typeCounts = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const stride = bv.byteStride || (compSizes[acc.componentType] * typeCounts[acc.type]);
  return { acc, byteOffset, stride, typeCount: typeCounts[acc.type] };
}

function readPositionBounds(accIdx) {
  const view = getAccessorView(accIdx);
  if (!view || !view.acc) return null;
  const { acc, byteOffset, stride } = view;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < acc.count; i++) {
    const off = byteOffset + i * stride;
    const x = binBuf.readFloatLE(off);
    const y = binBuf.readFloatLE(off + 4);
    const z = binBuf.readFloatLE(off + 8);
    if (x < min[0]) min[0] = x;
    if (y < min[1]) min[1] = y;
    if (z < min[2]) min[2] = z;
    if (x > max[0]) max[0] = x;
    if (y > max[1]) max[1] = y;
    if (z > max[2]) max[2] = z;
  }
  const center = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  return {
    count: acc.count,
    min: min.map(n => +n.toFixed(4)),
    max: max.map(n => +n.toFixed(4)),
    center: center.map(n => +n.toFixed(4)),
    size: size.map(n => +n.toFixed(4))
  };
}

// Matrix math for node world transforms
function mat4Identity() {
  return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
}
function mat4Mul(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[0 * 4 + r] * b[c * 4 + 0] +
        a[1 * 4 + r] * b[c * 4 + 1] +
        a[2 * 4 + r] * b[c * 4 + 2] +
        a[3 * 4 + r] * b[c * 4 + 3];
    }
  }
  return out;
}
function mat4FromTRS(t = [0,0,0], q = [0,0,0,1], s = [1,1,1]) {
  const [x, y, z, w] = q;
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  return [
    (1 - (yy + zz)) * s[0], (xy + wz) * s[0], (xz - wy) * s[0], 0,
    (xy - wz) * s[1], (1 - (xx + zz)) * s[1], (yz + wx) * s[1], 0,
    (xz + wy) * s[2], (yz - wx) * s[2], (1 - (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1
  ];
}
function transformPoint(m, p) {
  return [
    m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12],
    m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13],
    m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14]
  ].map(n => +n.toFixed(4));
}
function getLocalMatrix(node) {
  if (node.matrix) return node.matrix;
  return mat4FromTRS(node.translation, node.rotation, node.scale);
}

// Traverse scenes & build world transforms for every node
const nodeParents = {};
(gltf.nodes || []).forEach((n, idx) => {
  (n.children || []).forEach(c => { nodeParents[c] = idx; });
});

const nodeInfoList = [];
function walkNode(nodeIdx, parentWorld, depth, pathStr) {
  const node = gltf.nodes[nodeIdx];
  const localMat = getLocalMatrix(node);
  const worldMat = mat4Mul(parentWorld, localMat);
  const worldPos = [worldMat[12], worldMat[13], worldMat[14]].map(n => +n.toFixed(4));
  const nodeName = node.name || `node_${nodeIdx}`;
  const fullPath = pathStr ? `${pathStr} > ${nodeName}` : nodeName;

  let meshSummary = null;
  if (node.mesh !== undefined) {
    const mesh = gltf.meshes[node.mesh];
    let totalVerts = 0;
    let totalTris = 0;
    const wMin = [Infinity, Infinity, Infinity];
    const wMax = [-Infinity, -Infinity, -Infinity];
    const primDetails = mesh.primitives.map((p, pi) => {
      const posAccIdx = p.attributes?.POSITION;
      const idxAcc = p.indices !== undefined ? gltf.accessors[p.indices] : null;
      const verts = posAccIdx !== undefined ? gltf.accessors[posAccIdx].count : 0;
      const tris = idxAcc ? Math.floor(idxAcc.count / 3) : Math.floor(verts / 3);
      totalVerts += verts;
      totalTris += tris;
      const bounds = posAccIdx !== undefined ? readPositionBounds(posAccIdx) : null;
      if (bounds) {
        const corners = [
          [bounds.min[0], bounds.min[1], bounds.min[2]],
          [bounds.max[0], bounds.min[1], bounds.min[2]],
          [bounds.min[0], bounds.max[1], bounds.min[2]],
          [bounds.max[0], bounds.max[1], bounds.min[2]],
          [bounds.min[0], bounds.min[1], bounds.max[2]],
          [bounds.max[0], bounds.min[1], bounds.max[2]],
          [bounds.min[0], bounds.max[1], bounds.max[2]],
          [bounds.max[0], bounds.max[1], bounds.max[2]]
        ];
        for (const c of corners) {
          const wc = transformPoint(worldMat, c);
          for (let k = 0; k < 3; k++) {
            if (wc[k] < wMin[k]) wMin[k] = wc[k];
            if (wc[k] > wMax[k]) wMax[k] = wc[k];
          }
        }
      }
      const mat = p.material !== undefined ? gltf.materials[p.material] : null;
      return {
        primitiveIndex: pi,
        materialIndex: p.material ?? null,
        materialName: mat?.name || (p.material !== undefined ? `material_${p.material}` : 'none'),
        verts,
        tris,
        attributes: Object.keys(p.attributes || {}),
        localBounds: bounds
      };
    });
    const wCenter = wMin[0] < Infinity ? [(wMin[0]+wMax[0])/2, (wMin[1]+wMax[1])/2, (wMin[2]+wMax[2])/2].map(n => +n.toFixed(4)) : null;
    const wSize = wMin[0] < Infinity ? [(wMax[0]-wMin[0]), (wMax[1]-wMin[1]), (wMax[2]-wMin[2])].map(n => +n.toFixed(4)) : null;
    meshSummary = {
      meshIndex: node.mesh,
      meshName: mesh.name || `mesh_${node.mesh}`,
      totalVerts,
      totalTris,
      worldMin: wMin.map(n => +n.toFixed(4)),
      worldMax: wMax.map(n => +n.toFixed(4)),
      worldCenter: wCenter,
      worldSize: wSize,
      primitives: primDetails
    };
  }

  nodeInfoList.push({
    nodeIndex: nodeIdx,
    depth,
    name: nodeName,
    path: fullPath,
    parentIndex: nodeParents[nodeIdx] ?? null,
    childCount: (node.children || []).length,
    translation: node.translation || null,
    rotation: node.rotation || null,
    scale: node.scale || null,
    worldOrigin: worldPos,
    mesh: meshSummary
  });

  (node.children || []).forEach(c => walkNode(c, worldMat, depth + 1, fullPath));
}

const rootNodes = gltf.scenes?.[gltf.scene ?? 0]?.nodes || [];
rootNodes.forEach(rn => walkNode(rn, mat4Identity(), 0, ''));

// Images in GLB
const embeddedImages = (gltf.images || []).map((img, idx) => {
  let info = { index: idx, name: img.name || null, uri: img.uri || null, mimeType: img.mimeType || null };
  if (img.bufferView !== undefined && binBuf) {
    const bv = gltf.bufferViews[img.bufferView];
    const slice = binBuf.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    info.byteLength = bv.byteLength;
    info.dimensions = readImageDimensions(slice);
  }
  return info;
});

// External textures in extracted/textures
const externalTextures = fs.existsSync(texDir)
  ? fs.readdirSync(texDir).map(f => {
      const b = fs.readFileSync(path.join(texDir, f));
      return { filename: f, bytes: b.length, ...readImageDimensions(b) };
    })
  : [];

// Materials breakdown with mesh users
const materialInventory = (gltf.materials || []).map((mat, idx) => {
  const usedBy = [];
  let totalTrisForMat = 0;
  nodeInfoList.forEach(ni => {
    if (!ni.mesh) return;
    ni.mesh.primitives.forEach(pr => {
      if (pr.materialIndex === idx) {
        usedBy.push({ nodeName: ni.name, meshName: ni.mesh.meshName, prim: pr.primitiveIndex, tris: pr.tris });
        totalTrisForMat += pr.tris;
      }
    });
  });

  const texInfo = (texRef) => {
    if (!texRef) return null;
    const t = gltf.textures?.[texRef.index];
    const img = t && t.source !== undefined ? embeddedImages[t.source] : null;
    return { texIndex: texRef.index, imageName: img?.name || img?.uri || `img_${t?.source}`, dims: img?.dimensions || null };
  };

  const pbr = mat.pbrMetallicRoughness || {};
  return {
    index: idx,
    name: mat.name || `material_${idx}`,
    baseColorFactor: pbr.baseColorFactor || [1, 1, 1, 1],
    metallicFactor: pbr.metallicFactor ?? 1,
    roughnessFactor: pbr.roughnessFactor ?? 1,
    alphaMode: mat.alphaMode || 'OPAQUE',
    alphaCutoff: mat.alphaCutoff ?? null,
    doubleSided: mat.doubleSided ?? false,
    emissiveFactor: mat.emissiveFactor || [0, 0, 0],
    baseColorTexture: texInfo(pbr.baseColorTexture),
    metallicRoughnessTexture: texInfo(pbr.metallicRoughnessTexture),
    normalTexture: texInfo(mat.normalTexture),
    occlusionTexture: texInfo(mat.occlusionTexture),
    emissiveTexture: texInfo(mat.emissiveTexture),
    extensions: mat.extensions ? Object.keys(mat.extensions) : [],
    totalTris: totalTrisForMat,
    usedBy
  };
});

const totalMeshes = (gltf.meshes || []).length;
const totalPrimitives = (gltf.meshes || []).reduce((s, m) => s + m.primitives.length, 0);
const sumNodeTris = nodeInfoList.reduce((s, n) => s + (n.mesh?.totalTris || 0), 0);
const sumNodeVerts = nodeInfoList.reduce((s, n) => s + (n.mesh?.totalVerts || 0), 0);

const report = {
  file: {
    path: glbPath,
    bytes: buf.length,
    magic,
    version,
    declaredLength: totalLength,
    asset: gltf.asset,
    extensionsUsed: gltf.extensionsUsed || [],
    extensionsRequired: gltf.extensionsRequired || [],
    counts: {
      scenes: (gltf.scenes || []).length,
      nodes: (gltf.nodes || []).length,
      meshDefinitions: totalMeshes,
      meshInstancesInScene: nodeInfoList.filter(n => n.mesh).length,
      totalPrimitives,
      totalTris: sumNodeTris,
      totalVerts: sumNodeVerts,
      materials: (gltf.materials || []).length,
      textures: (gltf.textures || []).length,
      embeddedImages: (gltf.images || []).length,
      animations: (gltf.animations || []).length
    }
  },
  embeddedImages,
  externalTextures,
  materials: materialInventory,
  nodes: nodeInfoList
};

fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log('SUMMARY:', JSON.stringify(report.file, null, 2));
console.log('MESH NODES:', nodeInfoList.filter(n => n.mesh).map(n => `${n.nodeIndex}:${n.name} (${n.mesh.totalTris} tris, origin=${JSON.stringify(n.worldOrigin)}, center=${JSON.stringify(n.mesh.worldCenter)}, size=${JSON.stringify(n.mesh.worldSize)})`).join('\n'));
