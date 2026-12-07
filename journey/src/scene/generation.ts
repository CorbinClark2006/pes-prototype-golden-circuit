import * as THREE from 'three';
import type { Materials } from './materials';
import { beam, box, cylinder, v } from './primitives.ts';

export function createTurbine(m: Materials): { group: THREE.Group; rotor: THREE.Group } {
  const group = new THREE.Group();
  cylinder(group, m.shell, 0.24, 0.62, 13.6, [0, 6.8, 0], 28);
  cylinder(group, m.detail, 0.85, 0.85, 0.22, [0, 0.11, 0], 28);
  for (const y of [0.4, 4.5, 9, 13.4]) {
    cylinder(group, m.detail, 0.62 - y * 0.027, 0.62 - y * 0.027, 0.05, [0, y, 0], 24);
  }
  box(group, m.dark, [0.32, 0.75, 0.045], [0, 0.65, 0.6]);
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5;
    cylinder(group, m.light, 0.025, 0.025, 0.11, [Math.cos(angle) * 0.73, 0.25, Math.sin(angle) * 0.73], 6);
  }
  box(group, m.shell, [1.2, 0.9, 2.15], [0, 13.8, -0.3]);
  cylinder(group, m.detail, 0.4, 0.4, 0.25, [0, 13.35, -0.1], 20);
  for (let z = -1; z < -0.1; z += 0.18) box(group, m.dark, [0.8, 0.02, 0.055], [0, 14.27, z]);
  const rotor = new THREE.Group();
  rotor.position.set(0, 13.8, 0.85);
  group.add(rotor);
  const hub = cylinder(rotor, m.light, 0.27, 0.35, 0.5, [0, 0, 0], 16);
  hub.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Group();
    blade.rotation.z = (i * Math.PI * 2) / 3;
    const shape = new THREE.Shape();
    shape.moveTo(-0.12, 0.22); shape.bezierCurveTo(-0.45, 1.1, -0.3, 2.9, -0.04, 5.85);
    shape.quadraticCurveTo(0.02, 6.2, 0.1, 5.95); shape.bezierCurveTo(0.3, 3.1, 0.4, 1.1, 0.12, 0.22); shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.065, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 2, steps: 1, curveSegments: 8 }), m.light);
    blade.add(mesh); rotor.add(blade);
  }
  return { group, rotor };
}

export function createTower(m: Materials): THREE.Group {
  const group = new THREE.Group();
  for (const x of [-1, 1]) for (const z of [-0.75, 0.75]) {
    beam(group, m.detail, v(x * 1.1, 0, z * 1.1), v(x * 0.27, 8, z * 0.27), 0.065);
  }
  for (let y = 0.5; y < 8; y += 1.25) {
    const a = 1.1 - y * 0.1;
    for (const z of [-1, 1]) {
      beam(group, m.detail, v(-a, y, z * a * 0.75), v(a, y + 1.2, z * (a - 0.12) * 0.75), 0.03);
      beam(group, m.detail, v(a, y, z * a * 0.75), v(-a, y + 1.2, z * (a - 0.12) * 0.75), 0.03);
    }
    for (const x of [-1, 1]) {
      beam(group, m.detail, v(x * a, y, -a * 0.75), v(x * (a - 0.12), y + 1.2, (a - 0.12) * 0.75), 0.025);
      beam(group, m.detail, v(x * a, y, a * 0.75), v(x * (a - 0.12), y + 1.2, -(a - 0.12) * 0.75), 0.025);
    }
  }
  beam(group, m.shell, v(-2.5, 8), v(2.5, 8), 0.075);
  for (const x of [-2.2, 0, 2.2]) {
    cylinder(group, m.light, 0.09, 0.09, 0.6, [x, 8.33, 0], 10);
    for (let y = 8.09; y < 8.6; y += 0.075) cylinder(group, m.detail, 0.14, 0.14, 0.025, [x, y, 0], 12);
    box(group, m.detail, [0.18, 0.05, 0.12], [x, 8.65, 0]);
  }
  for (const x of [-2.5, 2.5]) beam(group, m.detail, v(0, 6.8), v(x, 8), 0.04);
  for (const x of [-1.1, 1.1]) for (const z of [-0.83, 0.83]) box(group, m.dark, [0.5, 0.2, 0.5], [x, 0.05, z]);
  return group;
}
