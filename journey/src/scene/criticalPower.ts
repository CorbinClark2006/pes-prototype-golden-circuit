import * as THREE from 'three';
import type { Materials } from './materials';
import { box, cylinder, beam, v } from './primitives.ts';

export function createGenerator(m: Materials): THREE.Group {
  const group = new THREE.Group();
  box(group, m.dark, [4.1, 0.25, 1.65], [0, 0.13, 0]);
  box(group, m.shell, [3.9, 1.85, 1.5], [0, 1.18, 0]);
  for (const x of [-1.25, 0, 1.25]) {
    box(group, m.detail, [1.12, 1.5, 0.04], [x, 1.2, 0.77]);
    box(group, m.shell, [1.06, 1.44, 0.04], [x, 1.2, 0.8]);
    for (let y = 0.65; y < 1.9; y += 0.13) box(group, m.dark, [0.83, 0.035, 0.025], [x, y, 0.84]);
  }
  cylinder(group, m.detail, 0.085, 0.085, 0.65, [1.2, 2.4, -0.3]);
  const exhaust = cylinder(group, m.detail, 0.15, 0.15, 0.45, [1.2, 2.75, -0.3]);
  exhaust.rotation.z = Math.PI / 2;
  box(group, m.dark, [0.48, 0.32, 0.04], [-1.4, 1.6, 0.85]);
  box(group, m.shell, [0.6, 0.7, 0.45], [-1.3, 0.65, -0.85]);
  for (const x of [-1.7, 1.7]) for (const z of [-0.62, 0.62]) box(group, m.detail, [0.18, 0.12, 0.2], [x, 0.28, z]);
  for (const x of [-0.55, 0.55]) box(group, m.detail, [0.16, 0.08, 0.3], [x, 2.15, 0]);
  return group;
}

export function createBattery(m: Materials): THREE.Group {
  const group = new THREE.Group();
  for (const x of [-0.65, 0.65]) for (const z of [-0.5, 0.5]) box(group, m.detail, [0.06, 2.6, 0.06], [x, 1.3, z]);
  for (let y = 0.2; y < 2.5; y += 0.55) {
    box(group, m.detail, [1.35, 0.06, 1.05], [0, y, 0]);
    for (const x of [-0.4, 0, 0.4]) {
      box(group, m.shell, [0.34, 0.36, 0.85], [x, y + 0.22, 0]);
      for (const z of [-0.25, 0.25]) cylinder(group, m.detail, 0.025, 0.025, 0.05, [x, y + 0.43, z], 8);
      box(group, m.dark, [0.24, 0.16, 0.015], [x, y + 0.23, 0.435]);
    }
    for (const x of [-0.2, 0.2]) beam(group, m.detail, v(x - 0.15, y + 0.46, 0.25), v(x + 0.15, y + 0.46, 0.25), 0.014);
  }
  beam(group, m.detail, v(-0.65, 0.2, -0.5), v(0.65, 2.5, -0.5), 0.025);
  box(group, m.shell, [0.4, 0.45, 0.22], [0.48, 2.25, 0.6]);
  box(group, m.dark, [0.06, 0.18, 0.025], [0.48, 2.25, 0.73]);
  for (const x of [-0.65, 0.65]) box(group, m.dark, [0.3, 0.1, 1.2], [x, 0.05, 0]);
  return group;
}

export function createTransfer(m: Materials): THREE.Group {
  const group = new THREE.Group();
  box(group, m.shell, [1.3, 2.8, 1.25], [0, 1.5, 0]);
  box(group, m.dark, [1.38, 0.18, 1.35], [0, 0.09, 0]);
  box(group, m.detail, [1.15, 2.55, 0.04], [0, 1.5, 0.65]);
  box(group, m.shell, [1.08, 2.48, 0.04], [0, 1.5, 0.68]);
  box(group, m.dark, [0.65, 0.42, 0.04], [0, 2.23, 0.72]);
  for (const x of [-0.26, 0.26]) cylinder(group, m.detail, 0.08, 0.08, 0.05, [x, 1.68, 0.75]).rotation.x = Math.PI / 2;
  for (const x of [-0.26, 0.26]) beam(group, m.detail, v(x, 1.68, 0.75), v(x, 1.48, 0.75), 0.012);
  beam(group, m.detail, v(-0.26, 1.48, 0.75), v(0, 1.18, 0.75), 0.018);
  beam(group, m.detail, v(0.26, 1.48, 0.75), v(0.26, 1.37, 0.75), 0.012);
  beam(group, m.detail, v(0, 1.18, 0.75), v(0, 0.9, 0.75), 0.012);
  box(group, m.dark, [0.08, 0.3, 0.03], [0.42, 1.3, 0.75]);
  for (let y = 0.3; y < 0.6; y += 0.06) box(group, m.dark, [0.75, 0.02, 0.02], [0, y, 0.72]);
  for (const x of [-0.4, 0.4]) cylinder(group, m.dark, 0.065, 0.065, 0.35, [x, 0.28, -0.25], 10);
  return group;
}
