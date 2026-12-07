import * as THREE from 'three';
import type { Materials } from './materials';
import { beam, box, cylinder, v } from './primitives.ts';

function insulator(parent: THREE.Object3D, m: Materials, x: number, bottom: number, z: number, height: number, radius = 0.1): void {
  cylinder(parent, m.detail, radius * 0.6, radius * 0.7, height, [x, bottom + height / 2, z], 10);
  const count = Math.max(4, Math.ceil(height / 0.12));
  for (let i = 0; i < count; i++) cylinder(parent, m.light, radius, radius * 0.9, 0.04, [x, bottom + (i + 0.5) * height / count, z], 12);
  cylinder(parent, m.detail, radius * 0.65, radius * 0.65, 0.06, [x, bottom + height, z], 10);
}

function foot(parent: THREE.Object3D, m: Materials, x: number, z: number, height: number): void {
  box(parent, m.dark, [0.55, 0.14, 0.5], [x, 0.08, z]);
  box(parent, m.detail, [0.12, height, 0.12], [x, height / 2, z]);
  for (const dx of [-0.18, 0.18]) cylinder(parent, m.light, 0.025, 0.025, 0.08, [x + dx, 0.18, z], 6);
}

export function createSubstation(m: Materials): THREE.Group {
  const group = new THREE.Group();
  for (const z of [-1.75, 1.75]) {
    foot(group, m, -3.1, z, 5.3);
    for (let y = 0.5; y < 5; y += 0.8) {
      beam(group, m.detail, v(-3.24, y, z), v(-2.96, y + 0.7, z), 0.02);
      beam(group, m.detail, v(-2.96, y, z), v(-3.24, y + 0.7, z), 0.02);
    }
  }
  beam(group, m.shell, v(-3.1, 5.3, -1.95), v(-3.1, 5.3, 1.95), 0.07);
  for (const z of [-0.85, 0, 0.85]) {
    insulator(group, m, -3.1, 4.7, z, 0.55);
    beam(group, m.detail, v(-3.1, 4.7, z), v(-3.1, 3.3, z), 0.035);
    for (const x of [-2.2, -1.2]) {
      foot(group, m, x, z, 2.4);
      insulator(group, m, x, 2.4, z, 0.85, 0.13);
      box(group, m.detail, [0.17, 0.1, 0.17], [x, 3.3, z]);
    }
    // Closed disconnector blade, then breaker terminals and a CT around the outgoing conductor.
    beam(group, m.light, v(-2.2, 3.3, z), v(-1.2, 3.3, z), 0.045);
    beam(group, m.detail, v(-3.1, 3.3, z), v(-2.2, 3.3, z), 0.035);
    beam(group, m.detail, v(-1.2, 3.3, z), v(-0.3, 3.3, z), 0.035);
    foot(group, m, 0, z, 1.45);
    const tank = cylinder(group, m.shell, 0.22, 0.22, 1.05, [0, 1.9, z], 20);
    tank.rotation.z = Math.PI / 2;
    for (const x of [-0.3, 0.3]) insulator(group, m, x, 2.05, z, 1.25, 0.14);
    foot(group, m, 1.4, z, 2.6);
    const ct = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.085, 8, 16), m.shell);
    ct.position.set(1.4, 3.3, z); ct.rotation.y = Math.PI / 2; group.add(ct);
    box(group, m.detail, [0.32, 0.4, 0.26], [1.4, 2.9, z]);
    beam(group, m.detail, v(0.3, 3.3, z), v(2.8, 3.3, z), 0.035);
    foot(group, m, 2.8, z, 2.1);
    insulator(group, m, 2.8, 2.1, z, 1.2, 0.12);
    beam(group, m.dark, v(2.8, 2.1, z), v(2.8, 0.25, z), 0.045);
    insulator(group, m, -2.7, 0.25, z - 0.25, 1.9, 0.11);
    beam(group, m.detail, v(-2.7, 2.15, z - 0.25), v(-2.7, 3.3, z), 0.022);
  }
  beam(group, m.detail, v(-1.7, 1.2, -1.25), v(-1.7, 1.2, 1.25), 0.025);
  box(group, m.shell, [0.5, 0.8, 0.42], [-1.7, 1.15, 1.6]);
  box(group, m.dark, [0.32, 0.22, 0.02], [-1.7, 1.35, 1.82]);
  return group;
}

export function createTransformer(m: Materials): THREE.Group {
  const group = new THREE.Group();
  for (const x of [-0.85, 0.85]) box(group, m.detail, [0.18, 0.2, 1.8], [x, 0.1, 0]);
  box(group, m.shell, [2.4, 2.2, 1.9], [0, 1.32, 0]);
  box(group, m.light, [2.58, 0.14, 2.05], [0, 2.48, 0]);
  for (const z of [-0.35, 0, 0.35]) insulator(group, m, -0.75, 2.55, z, 0.65, 0.105);
  for (const z of [0.1, 0.45, 0.8]) insulator(group, m, 0.75, 2.55, z, 0.2, 0.09);
  for (const x of [-1.48, 1.48]) {
    for (let z = -0.85; z <= 0.86; z += 0.14) box(group, m.shell, [0.4, 1.7, 0.04], [x, 1.25, z]);
    for (const y of [0.45, 2.05]) beam(group, m.detail, v(x, y, -0.9), v(x, y, 0.9), 0.055);
    for (const z of [-0.65, 0.65]) beam(group, m.detail, v(Math.sign(x) * 1.1, 2, z), v(x, 2, z), 0.06);
  }
  const conservator = cylinder(group, m.shell, 0.23, 0.23, 1.6, [0, 2.9, -0.8], 20);
  conservator.rotation.z = Math.PI / 2;
  for (const x of [-0.5, 0.5]) box(group, m.detail, [0.09, 0.35, 0.1], [x, 2.7, -0.8]);
  beam(group, m.detail, v(0.5, 2.8, -0.8), v(0.5, 2.5, -0.6), 0.05);
  const gauge = cylinder(group, m.dark, 0.1, 0.1, 0.04, [-0.4, 1.9, 0.98], 16);
  gauge.rotation.x = Math.PI / 2;
  box(group, m.detail, [0.4, 0.28, 0.03], [0.35, 1.5, 0.98]);
  for (const x of [-0.85, 0.85]) {
    box(group, m.detail, [0.15, 0.25, 0.2], [x, 2.6, 0.85]);
    for (const z of [-0.7, 0.7]) cylinder(group, m.detail, 0.11, 0.11, 0.16, [x, 0.28, z], 12).rotation.z = Math.PI / 2;
  }
  beam(group, m.detail, v(0.8, 0.4, 0.9), v(1.25, 0.4, 0.9), 0.04);
  return group;
}

export function createCabinet(m: Materials, kind: 'gis' | 'switchgear' | 'ups' | 'rack' | 'pdu'): THREE.Group {
  const group = new THREE.Group();
  const rack = kind === 'rack';
  const width = rack ? 1.05 : 1.3;
  const height = rack ? 3.25 : 2.8;
  box(group, m.dark, [width + 0.04, 0.18, 1.35], [0, 0.09, 0]);
  box(group, m.shell, [width, height - 0.1, 1.25], [0, (height + 0.1) / 2, 0]);
  box(group, m.dark, [width - 0.1, height - 0.2, 0.04], [0, (height + 0.1) / 2, 0.64]);
  const door = (y: number, h: number, inset = 0.15) => {
    box(group, m.shell, [width - inset, h, 0.05], [0, y, 0.68]);
    box(group, m.dark, [0.045, 0.18, 0.04], [width / 2 - 0.18, y, 0.73]);
    for (const dy of [-h * 0.3, h * 0.3]) box(group, m.detail, [0.035, 0.1, 0.05], [-width / 2 + 0.11, y + dy, 0.73]);
  };
  const vents = (y: number, n: number, w = 0.85) => {
    for (let i = 0; i < n; i++) box(group, m.dark, [w, 0.025, 0.025], [0, y + i * 0.065, 0.72]);
  };
  if (rack) {
    box(group, m.dark, [width - 0.15, 3, 0.04], [0, 1.7, 0.69]);
    for (let y = 0.45; y < 3.15; y += 0.22) {
      box(group, m.detail, [0.79, 0.18, 0.035], [0, y, 0.72]);
      for (const x of [-0.33, 0.33]) box(group, m.light, [0.025, 0.11, 0.035], [x, y, 0.75]);
      for (let x = -0.23; x < 0.26; x += 0.085) box(group, m.dark, [0.045, 0.09, 0.015], [x, y, 0.75]);
    }
    for (const x of [-0.45, 0.45]) box(group, m.detail, [0.025, 2.9, 0.03], [x, 1.65, 0.74]);
    box(group, m.dark, [0.12, 2.7, 0.09], [0.38, 1.6, -0.65]);
  } else if (kind === 'gis') {
    door(0.7, 1);
    door(2, 1.45);
    box(group, m.dark, [0.76, 0.34, 0.025], [0, 2.45, 0.72]);
    for (const x of [-0.32, 0, 0.32]) {
      beam(group, m.detail, v(x, 1.4, 0.74), v(x, 2.1, 0.74), 0.012);
      box(group, m.dark, [0.1, 0.12, 0.025], [x, 1.77, 0.75]);
      for (const y of [1.43, 1.52, 1.61]) cylinder(group, m.detail, 0.018, 0.018, 0.02, [x, y, 0.76], 8).rotation.x = Math.PI / 2;
      cylinder(group, m.dark, 0.055, 0.055, 0.03, [x, 1.95, 0.77], 12).rotation.x = Math.PI / 2;
    }
    beam(group, m.detail, v(-0.43, 2.1, 0.74), v(0.43, 2.1, 0.74), 0.012);
    cylinder(group, m.detail, 0.065, 0.065, 0.025, [-0.4, 2.24, 0.75], 12).rotation.x = Math.PI / 2;
    for (const x of [-0.35, 0, 0.35]) cylinder(group, m.dark, 0.065, 0.065, 0.45, [x, 0.3, -0.2], 10);
    box(group, m.detail, [1.2, 0.08, 1], [0, 2.84, -0.1]);
  } else if (kind === 'switchgear') {
    door(2.4, 0.58);
    door(1.65, 0.87);
    door(0.62, 1.1);
    box(group, m.dark, [0.58, 0.36, 0.045], [0, 1.7, 0.74]);
    box(group, m.detail, [0.34, 0.15, 0.025], [0, 1.75, 0.77]);
    box(group, m.light, [0.06, 0.12, 0.03], [0.18, 1.55, 0.78]);
    box(group, m.dark, [0.4, 0.19, 0.03], [-0.18, 2.45, 0.74]);
    vents(0.2, 4); vents(2.68, 2);
  } else if (kind === 'ups') {
    door(1.48, 2.56);
    box(group, m.dark, [0.55, 0.32, 0.03], [0, 2.33, 0.74]);
    box(group, m.detail, [0.4, 0.2, 0.025], [0, 2.34, 0.76]);
    vents(0.25, 13);
    for (const y of [1.42, 1.66, 1.9]) {
      box(group, m.detail, [0.85, 0.19, 0.04], [0, y, 0.74]);
      for (const x of [-0.32, 0.32]) box(group, m.dark, [0.045, 0.12, 0.035], [x, y, 0.77]);
    }
  } else {
    door(0.68, 1);
    door(1.85, 1.2);
    box(group, m.dark, [0.4, 0.2, 0.035], [0, 2.55, 0.74]);
    vents(0.24, 4);
    for (const x of [-0.24, 0.24]) for (const y of [1.45, 1.72, 1.99, 2.26]) {
      box(group, m.dark, [0.3, 0.17, 0.025], [x, y, 0.74]);
      box(group, m.detail, [0.06, 0.1, 0.025], [x, y, 0.77]);
    }
  }
  return group;
}
