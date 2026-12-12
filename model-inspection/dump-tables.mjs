import fs from 'node:fs';

const r = JSON.parse(fs.readFileSync('C:\\F1\\model-inspection\\inspection-report.json', 'utf8'));

console.log('=== 1. SCENE HIERARCHY (ALL 78 NODES) ===');
r.nodes.forEach(n => {
  const indent = '  '.repeat(n.depth);
  const meshPart = n.mesh
    ? `${n.mesh.meshName} (${n.mesh.primitives.length} prim, ${n.mesh.totalTris} tris)`
    : 'GROUP/EMPTY';
  console.log(`${indent}[${n.nodeIndex}] "${n.name}" | ${meshPart} | origin=${JSON.stringify(n.worldOrigin)} | rot=${JSON.stringify(n.rotation)} | scale=${JSON.stringify(n.scale)}`);
});

console.log('\n=== 2. ALL 54 MATERIAL SLOTS ===');
r.materials.forEach(m => {
  const col = m.baseColorFactor.map(v => +v.toFixed(3));
  const users = m.usedBy.map(u => `${u.nodeName}[p${u.prim}:${u.tris}]`).join(', ');
  const tex = m.baseColorTexture ? `${m.baseColorTexture.imageName}(${m.baseColorTexture.dims?.width}x${m.baseColorTexture.dims?.height})` : 'none';
  console.log(`#${m.index} | "${m.name}" | RGBA=${JSON.stringify(col)} | M=${m.metallicFactor} R=${m.roughnessFactor} | alpha=${m.alphaMode}${m.alphaCutoff!=null?'('+m.alphaCutoff+')':''} | 2S=${m.doubleSided} | ext=${m.extensions.join(',')||'none'} | tex=${tex} | tris=${m.totalTris} | users=${users}`);
});

console.log('\n=== 3. WHEELS DEEP DIVE ===');
[4,5,6,16,17,18,72,73,74,75,76,77].forEach(id => {
  const n = r.nodes.find(x => x.nodeIndex === id);
  const prims = n.mesh.primitives.map(p => `p${p.primitiveIndex}:${p.materialName}(${p.tris}t, localCenter=${JSON.stringify(p.localBounds?.center)})`).join('; ');
  console.log(`[${n.nodeIndex}] "${n.name}" parent=${n.parentIndex} origin=${JSON.stringify(n.worldOrigin)} worldCenter=${JSON.stringify(n.mesh.worldCenter)} worldSize=${JSON.stringify(n.mesh.worldSize)} rot=${JSON.stringify(n.rotation)} scale=${JSON.stringify(n.scale)}\n   prims: ${prims}`);
});

console.log('\n=== 4. CAR BODYPARTS / PRIMITIVES BREAKDOWN ===');
r.nodes.filter(n => n.mesh && n.mesh.primitives.length > 1 && ![6,18,74,77].includes(n.nodeIndex)).forEach(n => {
  const prims = n.mesh.primitives.map(p => `p${p.primitiveIndex}:${p.materialName}(${p.tris}t)`).join(', ');
  console.log(`[${n.nodeIndex}] "${n.name}" (${n.mesh.meshName}, ${n.mesh.totalTris}t, center=${JSON.stringify(n.mesh.worldCenter)}, size=${JSON.stringify(n.mesh.worldSize)}): ${prims}`);
});
