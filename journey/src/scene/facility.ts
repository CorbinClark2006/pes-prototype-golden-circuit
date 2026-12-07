import * as THREE from 'three';
import type { Materials } from './materials';
import { box, cylinder, beam, v } from './primitives.ts';
import { createCabinet } from './distribution.ts';

export function createPanel(m: Materials): THREE.Group {
  const group = new THREE.Group();
  box(group, m.shell, [1.1, 1.9, 0.4], [0, 1.65, 0.45]);
  box(group, m.dark, [0.9, 1.67, 0.04], [0, 1.65, 0.68]);
  for (let y = 1.05; y < 2.4; y += 0.19) for (const x of [-0.21, 0.21]) {
    box(group, m.detail, [0.32, 0.12, 0.04], [x, y, 0.72]);
    box(group, m.light, [0.06, 0.08, 0.03], [x, y, 0.75]);
  }
  for (const x of [-0.4, 0.4]) cylinder(group, m.detail, 0.025, 0.025, 2.9, [x, 1.45, 0.25], 8);
  box(group, m.dark, [1.4, 0.1, 0.9], [0, 0.05, 0.25]);
  box(group, m.shell, [1.12, 0.35, 0.07], [0, 2.35, 0.72]);
  box(group, m.dark, [0.2, 0.12, 0.04], [0.25, 2.35, 0.77]);
  for (const x of [-0.38, 0.38]) box(group, m.detail, [0.025, 1.7, 0.025], [x, 1.6, 0.77]);
  return group;
}

export function createRemotePanel(m: Materials): THREE.Group {
  const group = new THREE.Group();
  box(group, m.dark, [1.35, 0.15, 1.15], [0, 0.075, 0]);
  box(group, m.shell, [1.25, 2.7, 1.05], [0, 1.5, 0]);
  box(group, m.dark, [1.08, 2.45, 0.04], [0, 1.5, 0.55]);
  for (const x of [-0.27, 0.27]) {
    box(group, m.shell, [0.48, 2.1, 0.03], [x, 1.35, 0.59]);
    for (let y = 0.5; y < 2.35; y += 0.18) {
      box(group, m.dark, [0.34, 0.12, 0.025], [x, y, 0.62]);
      box(group, m.detail, [0.06, 0.08, 0.03], [x, y, 0.65]);
    }
  }
  box(group, m.shell, [1.1, 0.36, 0.04], [0, 2.55, 0.6]);
  box(group, m.dark, [0.4, 0.18, 0.03], [0, 2.55, 0.64]);
  for (const x of [-0.35, 0.35]) box(group, m.detail, [0.22, 0.1, 0.4], [x, 2.85, 0]);
  return group;
}

export function createBusway(m: Materials): THREE.Group {
  const group = new THREE.Group();
  box(group, m.detail, [6.3, 0.06, 0.64], [2.85, 3.46, 0.72]);
  box(group, m.shell, [6.3, 0.3, 0.06], [2.85, 3.63, 0.39]);
  for (const z of [0.52, 0.72, 0.92]) box(group, m.light, [6.3, 0.07, 0.1], [2.85, 3.65, z]);
  for (let x = 0; x <= 6; x += 2) {
    box(group, m.detail, [0.12, 0.38, 0.6], [x, 3.65, 0.72]);
    box(group, m.dark, [0.26, 0.05, 0.64], [x, 3.4, 0.72]);
    if (x === 2 || x === 4) {
      box(group, m.shell, [0.4, 0.5, 0.45], [x, 3.14, 0.72]);
      box(group, m.dark, [0.06, 0.18, 0.04], [x + 0.1, 3.14, 0.96]);
    }
  }
  for (const x of [0, 6]) {
    for (const z of [0.1, 1.3]) cylinder(group, m.detail, 0.035, 0.035, 3.36, [x, 1.68, z], 8);
    beam(group, m.detail, v(x, 3.36, 0.1), v(x, 3.36, 1.3), 0.035);
  }
  return group;
}

export function createBusbars(m: Materials): THREE.Group {
  const group = new THREE.Group();
  for (const z of [-0.24, 0, 0.24]) {
    box(group, m.shell, [2.4, 0.06, 0.13], [0, 3.65, z + 0.72]);
    for (const x of [-0.8, 0.8]) {
      cylinder(group, m.dark, 0.1, 0.1, 0.3, [x, 3.46, z + 0.72], 10);
      cylinder(group, m.detail, 0.055, 0.055, 0.06, [x, 3.71, z + 0.72], 6);
      box(group, m.detail, [0.4, 0.045, 0.15], [x, 3.69, z + 0.72]);
    }
  }
  for (const x of [-0.8, 0.8]) {
    box(group, m.detail, [0.12, 3.3, 0.8], [x, 1.65, 0.72]);
    box(group, m.dark, [0.5, 0.1, 1], [x, 0.05, 0.72]);
  }
  return group;
}

export function createDataHall(m: Materials, lowDetail = false): THREE.Group {
  const group = new THREE.Group();
  const enclosure = new THREE.Group();
  enclosure.name = 'data-center-envelope';
  for (const x of [-4.15, 4.15]) {
    box(enclosure, m.dark, [0.12, 5.3, 16], [x, 2.65, -6.5]);
    for (const z of [1, -3, -7, -11, -14]) {
      box(enclosure, m.detail, [0.18, 5.3, 0.12], [x, 2.65, z]);
    }
    box(enclosure, m.light, [0.05, 0.035, 15], [x - Math.sign(x) * 0.12, 4.85, -6.5]);
  }
  box(enclosure, m.dark, [8.4, 0.12, 16], [0, 5.36, -6.5]);
  box(enclosure, m.dark, [8.4, 5.3, 0.12], [0, 2.65, -14.5]);
  for (const x of [-3.65, 3.65]) {
    box(enclosure, m.shell, [1.05, 5.3, 0.18], [x, 2.65, 1.5]);
    box(enclosure, m.detail, [0.12, 4.65, 0.32], [Math.sign(x) * 3.08, 2.325, 1.5]);
  }
  box(enclosure, m.shell, [6.1, 0.65, 0.22], [0, 4.975, 1.5]);
  box(enclosure, m.light, [5.9, 0.045, 0.06], [0, 4.62, 1.64]);
  for (const z of [-1, -5, -9, -13]) {
    box(enclosure, m.detail, [7.9, 0.16, 0.16], [0, 5.08, z]);
    for (const x of [-1.15, 1.15]) box(enclosure, m.light, [0.1, 0.025, 1.8], [x, 4.97, z]);
  }
  group.add(enclosure);
  for (let z = -0.5; z > -13.6; z -= 1.3) {
    for (const x of [-2.4, 2.4]) {
      const rack = lowDetail ? new THREE.Group() : createCabinet(m, 'rack');
      if (lowDetail) {
        box(rack, m.shell, [1.1, 3.2, 1.1], [0, 1.6, 0]);
        box(rack, m.dark, [0.92, 2.98, 0.035], [0, 1.6, 0.57]);
        for (const y of [0.6, 1.2, 1.8, 2.4]) box(rack, m.detail, [0.8, 0.025, 0.04], [0, y, 0.6]);
      }
      rack.position.set(x, 0, z);
      rack.name = 'rack';
      rack.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(rack);
    }
  }
  for (const x of [-1.65, 1.65]) {
    box(group, m.shell, [0.22, 0.2, 14], [x, 3.85, -6.5]);
    for (let z = -1; z > -13; z -= 2.6) {
      box(group, m.detail, [0.34, 0.28, 0.1], [x, 3.85, z]);
      beam(group, m.detail, v(x, 3.8, z), v(Math.sign(x) * 2.35, 3.2, z), 0.035);
    }
  }
  box(group, m.shell, [0.2, 0.22, 9.5], [0, 3.65, -5.3]);
  for (const z of [-1, -5, -9]) {
    beam(group, m.detail, v(-1.65, 4.25, z), v(1.65, 4.25, z), 0.025);
    beam(group, m.detail, v(0, 4.25, z), v(0, 3.8, z), 0.018);
  }
  for (const z of [0.5, -6, -13.5]) {
    for (const x of [-3.6, 3.6]) box(group, m.detail, [0.1, 4.6, 0.1], [x, 2.3, z]);
    box(group, m.detail, [7.3, 0.12, 0.12], [0, 4.6, z]);
  }
  box(group, m.shell, [0.4, 0.32, 0.45], [0, 3.47, -10]);
  box(group, m.dark, [0.08, 0.15, 0.03], [0.1, 3.46, -9.76]);
  box(group, m.dark, [0.12, 0.17, 0.12], [1.66, 2.35, -10]);
  return group;
}
