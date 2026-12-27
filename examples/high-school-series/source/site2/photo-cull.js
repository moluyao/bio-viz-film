import * as THREE from 'three';
// Only static batches from EP09. Compact in original order, retaining all boundary spheres.
export function prepare(scene, tracers){
  const batches=[], fr=new THREE.Frustum(), vp=new THREE.Matrix4(), matrix=new THREE.Matrix4()
  scene.traverse(m=>{
    if (!m.isInstancedMesh || tracers.has(m) || m.count<2 || m.parent!==scene || m.instanceMatrix.isInterleavedBufferAttribute) return
    const geo=m.geometry
    geo.computeBoundingSphere()
    const spheres=[], n=m.count, all=m.instanceMatrix.array.slice(), colors=m.instanceColor?.array.slice()
    for(let i=0;i<n;i++){
      matrix.fromArray(all,i*16)
      let s=geo.boundingSphere.clone().applyMatrix4(matrix)
      s.radius+=0.05
      spheres.push(s)
    }
    const ids=new Int32Array(n)
    for(let i=0;i<n;i++)ids[i]=i
    batches.push({m,n,spheres,ids,all,colors})
  })
  return ()=>{
    const cam=window.__dbg?.cam
    if(!cam)return
    fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const active=window.photoCulling!==false && window.__camDist<6000
    let full=0,draw=0
    for(const {m,n,spheres,ids,all,colors} of batches){
      let k=0,dirty=false
      for(let i=0;i<n;i++){
        if(active&&!fr.intersectsSphere(spheres[i]))continue
        if(ids[k]!==i){
          ids[k]=i;dirty=true
          m.instanceMatrix.array.set(all.subarray(16*i,16*i+16),16*k)
          if(colors)m.instanceColor.array.set(colors.subarray(3*i,3*i+3),3*k)
        }
        k++
      }
      if(dirty){
        for(const a of [m.instanceMatrix,m.instanceColor])if(a){
          a.clearUpdateRanges();if(k)a.addUpdateRange(0,k*a.itemSize);a.needsUpdate=true
        }
      }
      m.count=k;full+=n;draw+=k
    }
    window.photoCounts=[draw,full]
  }
}
