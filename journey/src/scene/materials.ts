import * as THREE from 'three';

export interface Materials {
  shell: THREE.MeshStandardMaterial;
  light: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  detail: THREE.MeshStandardMaterial;
  gold: THREE.MeshBasicMaterial;
}

export function createMaterials(): Materials {
  return {
    shell: new THREE.MeshStandardMaterial({ color: 0xd6d6d6, roughness: 0.7, metalness: 0.22 }),
    light: new THREE.MeshStandardMaterial({ color: 0xe9e9e9, roughness: 0.64, metalness: 0.14 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x383838, roughness: 0.84, metalness: 0.22 }),
    detail: new THREE.MeshStandardMaterial({ color: 0x858585, roughness: 0.7, metalness: 0.35 }),
    gold: new THREE.MeshBasicMaterial({ color: 0xd2ae36 }),
  };
}
