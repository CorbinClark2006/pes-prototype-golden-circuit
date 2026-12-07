import * as THREE from 'three';
import type { Materials } from './materials';
import { createTurbine, createTower } from './generation.ts';
import { createCabinet, createSubstation, createTransformer } from './distribution.ts';
import { createGenerator, createBattery, createTransfer } from './criticalPower.ts';
import { createPanel, createRemotePanel, createBusbars, createBusway, createDataHall } from './facility.ts';
import { batchEquipment, equipmentMaterials, type Equipment, type EquipmentDefinition } from './equipment.ts';
import { box, beam, v } from './primitives.ts';
import { roundedCurve, routeSections } from './route.ts';
import type { Point3 } from '../content';
import { getEquipmentProduct } from '../products.ts';
import { equipmentPositions, equipmentYaw, terminal, type EquipmentId } from './layout.ts';
import { cameraBounds, type CameraObstacle } from './camera-space.ts';

export interface Infrastructure {
  group: THREE.Group;
  rotor: THREE.Group;
  equipment: Equipment[];
  cameraObstacles: CameraObstacle[];
}

export function createInfrastructure(base: Materials): Infrastructure {
  const group = new THREE.Group();
  const equipment: Equipment[] = [];
  const cameraObstacles: CameraObstacle[] = [];
  let rotor = new THREE.Group();
  const add = (id: EquipmentId, stage: number, build: (m: Materials) => THREE.Group, branch = false): void => {
    const m = equipmentMaterials(base);
    const asset = build(m);
    asset.position.set(...equipmentPositions[id]);
    asset.rotation.y = equipmentYaw[id] ?? 0;
    if (id !== 'data-hall') cameraObstacles.push(...cameraBounds(asset, id));
    batchEquipment(asset, id === 'turbine' ? rotor : undefined);
    asset.name = id;
    group.add(asset);
    const center = new THREE.Box3().setFromObject(asset).getCenter(new THREE.Vector3());
    const product = getEquipmentProduct(id);
    const stop = routeSections[stage].stops.find((stop) => stop.equipmentId === id);
    const definition: EquipmentDefinition = { id, stage, at: stop?.at ?? 0, branch };
    equipment.push({ ...definition, product, name: product.equipmentName, description: product.shortDescription, group: asset, center, material: m.shell, classification: product.offeringStatus === 'confirmed-category' ? 'PES CATEGORY / CONCEPTUAL MODEL' : 'CONTEXTUAL INFRASTRUCTURE / NOT A CONFIRMED OFFERING' });
  };
  add('turbine', 0, (m) => { const turbine = createTurbine(m); rotor = turbine.rotor; return turbine.group; });
  add('feeder', 0, (m) => createCabinet(m, 'gis'));
  for (const id of ['tower-0', 'tower-1'] as const) {
    add(id, 1, (m) => {
      const wrapper = new THREE.Group();
      const tower = createTower(m);
      tower.rotation.y = Math.PI / 2; wrapper.add(tower);
      return wrapper;
    });
  }
  add('substation', 2, createSubstation);
  for (const id of ['rmu-0', 'rmu-1'] as const) add(id, 2, (m) => createCabinet(m, 'gis'));
  add('transformer', 3, createTransformer);
  for (const id of ['switchboard-0', 'switchboard-1', 'switchboard-2'] as const) add(id, 4, (m) => createCabinet(m, 'switchgear'));
  add('panelboard', 4, createPanel, true);
  add('ats', 5, createTransfer);
  add('generator', 5, createGenerator, true);
  for (const id of ['ups-0', 'ups-1'] as const) add(id, 5, (m) => createCabinet(m, 'ups'));
  for (const id of ['battery-0', 'battery-1'] as const) add(id, 5, createBattery, true);
  add('pdu', 6, (m) => createCabinet(m, 'pdu'));
  add('rpp', 6, createRemotePanel, true);
  add('busbars', 6, createBusbars);
  add('busway', 6, createBusway);
  add('data-hall', 7, (m) => {
    const root = new THREE.Group();
    const lod = new THREE.LOD();
    for (const [lowDetail, distance] of [[false, 0], [true, 34]] as const) {
      const hall = createDataHall(m, lowDetail);
      if (!lowDetail) {
        hall.position.set(...equipmentPositions['data-hall']);
        hall.rotation.y = equipmentYaw['data-hall'] ?? 0;
        cameraObstacles.push(...cameraBounds(hall, 'data-hall', true));
        hall.position.set(0, 0, 0);
        hall.rotation.y = 0;
      }
      batchEquipment(hall);
      lod.addLevel(hall, distance, 0.1);
    }
    root.add(lod);
    return root;
  });

  const connections = new THREE.Group();
  const cable = (points: Point3[], radius = 0.035): void => {
    connections.add(new THREE.Mesh(new THREE.TubeGeometry(roundedCurve(points.map((point) => new THREE.Vector3(...point))), Math.max(12, points.length * 12), radius, 6, false), base.dark));
  };
  for (const [offset, phase] of [[-2.2,-0.85],[0,0]] as const) {
    const z = -18 + offset;
    cable([terminal('feeder', [0.5, 0.3, -0.1 + phase * 0.2]), [-30, 0.3, z], [-30, 8.65, z], [-28, 8.65, z]], 0.022);
    cable([[-28,8.65,z],[-25.5,8.04,z],[-23,7.79,z],[-20.5,8.04,z],[-18,8.65,z],[-14,6.8,-18+phase],terminal('substation',[-3.1,4.7,phase])], 0.022);
  }
  for (const offset of [-0.35, 0.35]) {
    cable([terminal('rmu-1', [0.35, 0.3, -0.2 + offset]), [5, 0.3, -18.2 + offset], [8.35 - offset, 0.3, -18.2 + offset], [8.35 - offset, 0.3, -14], [8.35 - offset, 3.2, -14], terminal('transformer', [-0.75, 3.2, -0.35 + offset])]);
    cable([terminal('transformer', [0.75, 2.75, 0.45 + offset]), [7.55 - offset, 2.75, -7], [8.3 - offset, 2.45, -7], terminal('switchboard-0', [-0.5, 2.45, -0.3 + offset])], 0.028);
  }
  // Parallel auxiliary circuits never become series loads on the critical-power feeder.
  cable([terminal('switchboard-2', [0, 0.3, -0.3]), [10, 0.3, -1.3], [10, 0.3, -2.65], terminal('panelboard', [0, 1.65, 0.25])], 0.045);
  cable([terminal('pdu', [0.4, 0.3, -0.25]), [-10.4, 0.3, 10], [-11, 0.3, 10], [-11, 0.3, 14], [-11, 2.8, 14], terminal('rpp', [-0.35, 2.8, 0])], 0.045);
  cable([terminal('generator', [-1.3, 0.7, -0.85]), [4.3, 0.3, 16], [5.5, 0.3, 16], [5.5, 0.3, 11], [0.6, 0.3, 11], terminal('ats', [0.4, 0.3, 0.35]), terminal('ats', [0.4, 1.75, 0.35])], 0.055);
  const dcLink = terminal('ups-0', [0.65, 1.6, -0.25]);
  for (const id of ['battery-0', 'battery-1'] as const) {
    cable([terminal(id, [0.48, 2.25, 0.6]), terminal(id, [0.48, 0.3, 0.6]), [-4.65, 0.3, 11], [-4.65, 0.3, 6.25], dcLink], 0.04);
  }
  for (const run of routeSections.flatMap((section) => section.runs)) {
    if (run.kind === 'internal' || run.kind === 'magnetic') continue;
    cable(run.points, run.kind === 'bus' ? 0.028 : 0.035);
    for (let i = 1; i < run.points.length; i++) {
      const a = new THREE.Vector3(...run.points[i - 1]);
      const b = new THREE.Vector3(...run.points[i]);
      if (Math.abs(a.y - b.y) > 0.05 || a.y > 4 || a.distanceTo(b) < 1.5) continue;
      const direction = b.clone().sub(a);
      const center = a.clone().add(b).multiplyScalar(0.5);
      if (a.y < 0.5) {
        const tray = box(connections, base.detail, [0.22, 0.05, direction.length()], [0, 0, 0]);
        tray.position.copy(center).add(v(0, -0.075, 0));
        tray.quaternion.setFromUnitVectors(v(0, 0, 1), direction.normalize());
      } else if (run.kind === 'bus' && (!run.equipmentId || run.id === 'busway-to-hall' && Math.max(a.x, b.x) <= -21.8)) {
        const duct = box(connections, base.detail, [0.22, 0.16, direction.length()], [0, 0, 0]);
        duct.position.copy(center).add(v(0, -0.12, 0));
        duct.quaternion.setFromUnitVectors(v(0, 0, 1), direction.normalize());
        const height = center.y - 0.2;
        const offset = run.id === 'busway-to-hall' ? v(direction.z, 0, -direction.x).normalize().multiplyScalar(1.3) : v(0, 0, 0);
        const foot = center.clone().add(offset);
        box(connections, base.detail, [0.07, height, 0.07], [foot.x, height / 2, foot.z]);
        if (offset.lengthSq() > 0) beam(connections, base.detail, v(foot.x, height - 0.025, foot.z), v(center.x, height - 0.025, center.z), 0.025);
      }
    }
  }
  // Cable risers need structural support; the selected phase is not a free-standing wire.
  for (const [x, z, height] of [[-30,-20.2,8.8],[-30,-18,8.8],[-30,-15.8,8.8],[8.35,-14,3.4],[8.3,2,2.7],[-11,14,3]] as const) {
    box(connections, base.detail, [0.14, height, 0.14], [x - 0.15, height / 2, z - 0.12]);
    for (let y = 0.5; y < height; y += 0.65) box(connections, base.light, [0.25, 0.05, 0.2], [x - 0.03, y, z - 0.03]);
  }
  cameraObstacles.push(...cameraBounds(connections, 'connections', true));
  batchEquipment(connections);
  group.add(connections);
  return { group, rotor, equipment, cameraObstacles };
}
