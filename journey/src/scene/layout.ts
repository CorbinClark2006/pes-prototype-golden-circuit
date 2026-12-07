import type { Point3 } from '../content.ts';

export const equipmentPositions = {
  turbine: [-42, 0, -18], feeder: [-34, 0, -18],
  'tower-0': [-28, 0, -18], 'tower-1': [-18, 0, -18],
  substation: [-6, 0, -18], 'rmu-0': [1.2, 0, -18], 'rmu-1': [2.55, 0, -18],
  transformer: [8, 0, -10],
  'switchboard-0': [8, 0, -4], 'switchboard-1': [8, 0, -2.65], 'switchboard-2': [8, 0, -1.3],
  panelboard: [11.5, 0, -2.65],
  ats: [1, 0, 6], generator: [3, 0, 14],
  'ups-0': [-4, 0, 6], 'ups-1': [-5.35, 0, 6],
  'battery-0': [-4, 0, 14], 'battery-1': [-6, 0, 14],
  pdu: [-10, 0, 6], rpp: [-12, 0, 14], busbars: [-14, 0, 6], busway: [-16, 0, 6],
  'data-hall': [-27, 0, 4.28],
} satisfies Record<string, Point3>;

export type EquipmentId = keyof typeof equipmentPositions;
export const equipmentYaw: Partial<Record<EquipmentId, number>> = {
  transformer: -Math.PI / 2,
  'switchboard-0': -Math.PI / 2, 'switchboard-1': -Math.PI / 2, 'switchboard-2': -Math.PI / 2,
  panelboard: -Math.PI / 2,
  ats: Math.PI, generator: Math.PI, 'ups-0': Math.PI, 'ups-1': Math.PI,
  'battery-0': Math.PI, 'battery-1': Math.PI, pdu: Math.PI, rpp: Math.PI,
  busbars: Math.PI, busway: Math.PI, 'data-hall': Math.PI,
};

export function terminal(id: EquipmentId, local: Point3): Point3 {
  const origin = equipmentPositions[id];
  const yaw = equipmentYaw[id] ?? 0;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const clean = (value: number) => Math.round(value * 1e8) / 1e8;
  return [clean(origin[0] + local[0] * c + local[2] * s), origin[1] + local[1], clean(origin[2] - local[0] * s + local[2] * c)];
}
