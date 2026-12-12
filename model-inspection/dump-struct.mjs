import fs from 'node:fs';
const r = JSON.parse(fs.readFileSync('C:\\F1\\model-inspection\\inspection-report.json', 'utf8'));
for (const n of r.nodes) {
  if (!n.mesh) continue;
  const isDecal = ['amg','iwc','INEOS','amd','petronas','teamviewer','44_lewis','sndg','pirelli','akkodis','Mercedes','stynium','crowdstrike'].some(k => n.name.toLowerCase().includes(k.toLowerCase()));
  if (isDecal) continue;
  const mats = n.mesh.primitives.map(p => `${p.materialName}(${p.tris}t)`).join(', ');
  console.log(`[${n.nodeIndex}] "${n.name}" (mesh="${n.mesh.meshName}") | tris=${n.mesh.totalTris} | min=${JSON.stringify(n.mesh.worldMin)} | max=${JSON.stringify(n.mesh.worldMax)} | size=${JSON.stringify(n.mesh.worldSize)} | mats=[${mats}]`);
}
