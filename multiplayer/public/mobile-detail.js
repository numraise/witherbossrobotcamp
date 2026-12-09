// Preserve original geometry, texture and rig; use cheaper lighting on touch GPUs.
export function optimizeMobileDetail(THREE, root) {
  const materials = new Map();
  const convert = source => {
    if (materials.has(source)) return materials.get(source);
    if (!source.isMeshStandardMaterial && !source.isMeshPhysicalMaterial) return source;
    const material = new THREE.MeshLambertMaterial({
      color: source.color, map: source.map,
      emissive: source.emissive, emissiveMap: source.emissiveMap,
      emissiveIntensity: source.emissiveIntensity,
      transparent: source.transparent, opacity: source.opacity,
      alphaTest: source.alphaTest, side: source.side,
      depthWrite: source.depthWrite, depthTest: source.depthTest,
      vertexColors: source.vertexColors, flatShading: source.flatShading,
      name: source.name
    });
    // Preserve texture references in metadata for hurt/ghost restoration.
    material.userData = {...source.userData};
    materials.set(source, material);
    return material;
  };
  root.traverse(object => {
    if (!object.isMesh) return;
    object.material = Array.isArray(object.material)
      ? object.material.map(convert) : convert(object.material);
    object.castShadow = object.receiveShadow = false;
  });
}
