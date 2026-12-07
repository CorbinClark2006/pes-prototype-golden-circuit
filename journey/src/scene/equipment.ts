import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Materials } from './materials';
import type { ProductRecord } from '../products';

export interface Equipment {
  id: string;
  name: string;
  description: string;
  classification: string;
  product: ProductRecord;
  group: THREE.Group;
  center: THREE.Vector3;
  material: THREE.MeshStandardMaterial;
  stage: number;
  at: number;
  branch?: boolean;
}

export interface EquipmentDefinition {
  id: string;
  stage: number;
  at: number;
  branch?: boolean;
}

export function equipmentMaterials(base: Materials): Materials {
  const shell = base.shell.clone();
  shell.emissive.set(0xd2ae36);
  shell.emissiveIntensity = 0;
  return { ...base, shell };
}

// Keep equipment independently replaceable while batching its static surfaces by material.
export function batchEquipment(group: THREE.Group, excluded?: THREE.Object3D): void {
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert();
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const meshes: THREE.Mesh[] = [];
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) return;
    let ancestor: THREE.Object3D | null = object;
    while (ancestor) {
      if (ancestor === excluded || ancestor instanceof THREE.LOD) return;
      ancestor = ancestor.parent;
    }
    const geometry = (object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone())
      .applyMatrix4(inverse.clone().multiply(object.matrixWorld));
    const list = batches.get(object.material) ?? [];
    list.push(geometry);
    batches.set(object.material, list);
    meshes.push(object);
  });
  const originals = new Set(meshes.map((mesh) => mesh.geometry));
  meshes.forEach((mesh) => mesh.removeFromParent());
  originals.forEach((geometry) => geometry.dispose());
  batches.forEach((geometries, material) => {
    const geometry = mergeGeometries(geometries, false);
    if (!geometry) throw new Error('Equipment geometry could not be batched.');
    geometries.forEach((item) => item.dispose());
    const indexed = mergeVertices(geometry);
    geometry.dispose();
    group.add(new THREE.Mesh(indexed, material));
  });
}
