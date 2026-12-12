import fs from 'node:fs';

const srcPath = 'C:\\F1\\model-inspection\\prepared\\mercedes-w14-copy.glb';
const outPath = 'C:\\F1\\model-inspection\\prepared\\mercedes-w14-prepared.glb';

const raw = fs.readFileSync(srcPath);
let offset = 12;
let gltf = null;
let bin = null;
while (offset < raw.length) {
  const len = raw.readUInt32LE(offset);
  const type = raw.readUInt32LE(offset + 4);
  const data = raw.subarray(offset + 8, offset + 8 + len);
  if (type === 0x4e4f534a) gltf = JSON.parse(data.toString('utf8'));
  else if (type === 0x004e4942) bin = data;
  offset += 8 + len;
}

// 1. Identify sponsor / driver-number decals cleanly without removing them
const DECAL_KEYWORDS = [
  'amg', 'iwc', 'ineos', 'amd', 'petronas', 'teamviewer',
  '44_lewis', 'sndg', 'akkodis', 'mercedes-logo', 'stynium', 'crowdstrike', 'pirelli'
];

const taggedDecals = [];
gltf.nodes.forEach((node) => {
  const lower = (node.name || '').toLowerCase();
  if (DECAL_KEYWORDS.some((kw) => lower.includes(kw))) {
    node.extras = { ...(node.extras || {}), isSponsorDecal: true };
    taggedDecals.push(node.name);
  }
});

// 2. Safely split shared Material.006 so Cube.009 (Sidepods) does not share a material with front suspension (Cube.001..004)
const mat006Idx = gltf.materials.findIndex((m) => m.name === 'Material.006');
let splitMatIdx = -1;
if (mat006Idx >= 0) {
  const cloned = JSON.parse(JSON.stringify(gltf.materials[mat006Idx]));
  cloned.name = 'Sidepods_Body_Paint';
  splitMatIdx = gltf.materials.length;
  gltf.materials.push(cloned);
  gltf.materials[mat006Idx].name = 'Suspension_Front';

  const sidepodNode = gltf.nodes.find((n) => n.name === 'Cube.009');
  if (sidepodNode && sidepodNode.mesh !== undefined) {
    const sidepodMesh = gltf.meshes[sidepodNode.mesh];
    sidepodMesh.primitives.forEach((p) => {
      if (p.material === mat006Idx) {
        p.material = splitMatIdx;
      }
    });
  }
}

// 3. Prune unused Empty* nodes from scene roots & compact node indices safely
const unusedEmptyIndices = new Set();
gltf.nodes.forEach((n, idx) => {
  const hasMesh = n.mesh !== undefined;
  const hasChildren = Array.isArray(n.children) && n.children.length > 0;
  if (!hasMesh && !hasChildren && /^Empty(\.\d+)?$/i.test(n.name || '')) {
    unusedEmptyIndices.add(idx);
  }
});

const oldToNew = new Map();
const compactedNodes = [];
gltf.nodes.forEach((n, oldIdx) => {
  if (!unusedEmptyIndices.has(oldIdx)) {
    oldToNew.set(oldIdx, compactedNodes.length);
    compactedNodes.push(n);
  }
});
compactedNodes.forEach((n) => {
  if (Array.isArray(n.children)) {
    n.children = n.children.filter((c) => oldToNew.has(c)).map((c) => oldToNew.get(c));
  }
});
(gltf.scenes || []).forEach((s) => {
  if (Array.isArray(s.nodes)) {
    s.nodes = s.nodes.filter((r) => oldToNew.has(r)).map((r) => oldToNew.get(r));
  }
});
gltf.nodes = compactedNodes;

// 4. Write prepared binary GLB with 4-byte chunk alignment
const jsonStr = JSON.stringify(gltf);
const jsonRaw = Buffer.from(jsonStr, 'utf8');
const jsonPad = (4 - (jsonRaw.length % 4)) % 4;
const jsonChunk = Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]);

const binPad = (4 - (bin.length % 4)) % 4;
const binChunk = Buffer.concat([bin, Buffer.alloc(binPad, 0x00)]);

const outTotal = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
const header = Buffer.alloc(12);
header.write('glTF', 0, 4, 'ascii');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(outTotal, 8);

const jsonHdr = Buffer.alloc(8);
jsonHdr.writeUInt32LE(jsonChunk.length, 0);
jsonHdr.writeUInt32LE(0x4e4f534a, 4);

const binHdr = Buffer.alloc(8);
binHdr.writeUInt32LE(binChunk.length, 0);
binHdr.writeUInt32LE(0x004e4942, 4);

const finalGlb = Buffer.concat([header, jsonHdr, jsonChunk, binHdr, binChunk]);
fs.writeFileSync(outPath, finalGlb);

const imageBytes = (gltf.images || []).reduce((acc, img) => {
  const bv = img.bufferView !== undefined ? gltf.bufferViews[img.bufferView] : null;
  return acc + (bv ? bv.byteLength : 0);
}, 0);

console.log(JSON.stringify({
  originalBytes: raw.length,
  preparedBytes: finalGlb.length,
  imagePayloadBytes: imageBytes,
  rawGeometryAndMetaBytes: finalGlb.length - imageBytes,
  prunedEmptyNodes: unusedEmptyIndices.size,
  remainingNodes: gltf.nodes.length,
  materialsCount: gltf.materials.length,
  splitSidepodMaterial: splitMatIdx >= 0 ? gltf.materials[splitMatIdx].name : null,
  taggedSponsorDecals: taggedDecals.length
}, null, 2));
