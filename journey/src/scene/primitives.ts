import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function box(parent: THREE.Object3D, material: THREE.Material, size: [number, number, number], position: [number, number, number]): THREE.Mesh {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 1, Math.min(...size) * 0.12), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

export function cylinder(parent: THREE.Object3D, material: THREE.Material, top: number, bottom: number, height: number, position: [number, number, number], segments = 12): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

export function beam(parent: THREE.Object3D, material: THREE.Material, from: THREE.Vector3, to: THREE.Vector3, radius = 0.04): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(to, from);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 6), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}

export const v = (x: number, y: number, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);
