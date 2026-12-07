import * as THREE from 'three';
import type { Point3 } from '../content.ts';
import { terminal as port, type EquipmentId } from './layout.ts';

export type RunKind = 'cable' | 'bus' | 'internal' | 'magnetic';
export interface ElectricalRun {
  id: string;
  kind: RunKind;
  points: Point3[];
  equipmentId?: EquipmentId;
  stopAt?: number;
}
export interface RouteSection {
  length: number;
  runs: ElectricalRun[];
  points: Point3[];
  focusAt: number;
  stops: { at: number; equipmentId: EquipmentId }[];
}

const run = (id: string, kind: RunKind, points: Point3[], equipmentId?: EquipmentId): ElectricalRun => ({ id, kind, points, equipmentId });
const incoming = port('substation', [-3.1, 4.7, 0.85]);
const yardExit = port('substation', [2.8, 0.3, 0.85]);
const gisEntry = port('rmu-0', [-0.35, 0.3, -0.2]);
const gisExit = port('rmu-1', [0.35, 0.3, -0.2]);
const primary = port('transformer', [-0.75, 3.2, -0.35]);
const secondary = port('transformer', [0.75, 2.75, 0.45]);
const lvEntry = port('switchboard-0', [-0.5, 2.45, -0.3]);
const lvExit = port('switchboard-2', [0.5, 2.45, -0.3]);
const atsEntry = port('ats', [-0.4, 0.3, -0.25]);
const atsExit = port('ats', [0.4, 0.3, -0.25]);
const upsEntry = port('ups-0', [-0.35, 0.3, -0.25]);
const upsExit = port('ups-1', [0.35, 0.3, -0.25]);
const pduEntry = port('pdu', [-0.4, 0.3, -0.25]);
const pduExit = port('pdu', [0.4, 2.8, -0.25]);
const busbarEntry = port('busbars', [-1.2, 3.65, 0.72]);
const busbarExit = port('busbars', [1.2, 3.65, 0.72]);
const hallEntry = port('data-hall', [0, 3.65, -1]);

const chapterRuns: ElectricalRun[][] = [
  [
    { ...run('generator-downlead', 'internal', [port('turbine', [0, 13.8, -0.1]), port('turbine', [0, 13.2, -0.1]), port('turbine', [0, 0.3, -0.1])], 'turbine'), stopAt: 0.02 },
    run('generation-duct', 'cable', [port('turbine', [0, 0.3, -0.1]), port('feeder', [-0.5, 0.3, -0.1])]),
    run('feeder-switch', 'internal', [port('feeder', [-0.5, 0.3, -0.1]), port('feeder', [-0.5, 1.3, -0.1]), port('feeder', [0.5, 1.3, -0.1]), port('feeder', [0.5, 0.3, -0.1])], 'feeder'),
    run('riser-to-line', 'cable', [port('feeder', [0.5, 0.3, -0.1]), [-30, 0.3, -18.1], [-30, 0.3, -15.8], [-30, 8.65, -15.8], port('tower-0', [0, 8.65, 2.2])]),
  ],
  [
    run('overhead-span', 'cable', [port('tower-0', [0, 8.65, 2.2]), [-25.5, 8.04, -15.8], [-23, 7.79, -15.8], [-20.5, 8.04, -15.8], port('tower-1', [0, 8.65, 2.2])], 'tower-0'),
    run('line-to-gantry', 'cable', [port('tower-1', [0, 8.65, 2.2]), [-14, 6.8, -16.3], incoming], 'tower-1'),
  ],
  [
    run('yard-disconnector', 'bus', [incoming, port('substation', [-3.1, 3.3, 0.85]), port('substation', [-1.7, 3.3, 0.85]), port('substation', [-0.3, 3.3, 0.85])]),
    run('yard-breaker-interrupter', 'internal', [port('substation', [-0.3, 3.3, 0.85]), port('substation', [-0.3, 1.9, 0.85]), port('substation', [0.3, 1.9, 0.85]), port('substation', [0.3, 3.3, 0.85])], 'substation'),
    run('yard-metering-and-termination', 'bus', [port('substation', [0.3, 3.3, 0.85]), port('substation', [1.4, 3.3, 0.85]), port('substation', [2.8, 3.3, 0.85]), yardExit]),
    run('yard-to-gis', 'cable', [yardExit, [-0.5, 0.3, -17.15], [-0.5, 0.3, -18.2], gisEntry]),
    run('gis-incoming', 'internal', [gisEntry, port('rmu-0', [-0.35, 1.1, -0.2]), port('rmu-0', [-0.35, 2.15, -0.2]), port('rmu-0', [0.65, 2.15, -0.2])], 'rmu-0'),
    run('gis-transformer-feeder', 'internal', [port('rmu-0', [0.65, 2.15, -0.2]), port('rmu-1', [0, 2.15, -0.2]), port('rmu-1', [0.35, 1.1, -0.2]), gisExit], 'rmu-1'),
    run('transformer-primary-cable', 'cable', [gisExit, [5, 0.3, -18.2], [8.35, 0.3, -18.2], [8.35, 0.3, -14], [8.35, 3.2, -14], primary]),
  ],
  [
    run('primary-winding-lead', 'internal', [primary, port('transformer', [-0.75, 1.6, -0.35])]),
    run('magnetic-coupling', 'magnetic', [port('transformer', [-0.75, 1.6, -0.35]), port('transformer', [0.75, 1.6, 0.45])], 'transformer'),
    run('secondary-winding-lead', 'internal', [port('transformer', [0.75, 1.6, 0.45]), secondary]),
    run('secondary-busduct', 'bus', [secondary, [7.55, 2.75, -7], [8.3, 2.45, -7], lvEntry]),
  ],
  [
    run('switchboard-main-bus', 'internal', [lvEntry, port('switchboard-0', [0, 2.45, -0.3]), port('switchboard-0', [0.65, 2.45, -0.3])], 'switchboard-0'),
    run('switchgear-through-bus', 'internal', [port('switchboard-0', [0.65, 2.45, -0.3]), port('switchboard-1', [0, 2.45, -0.3]), port('switchboard-1', [0.65, 2.45, -0.3])], 'switchboard-1'),
    run('critical-feeder-breaker', 'internal', [port('switchboard-1', [0.65, 2.45, -0.3]), port('switchboard-2', [0, 2.45, -0.3]), port('switchboard-2', [0, 1.7, -0.3]), port('switchboard-2', [0.5, 1.7, -0.3]), lvExit], 'switchboard-2'),
    run('critical-room-feeder', 'cable', [lvExit, [8.3, 2.45, 2], [8.3, 0.3, 2], [1.4, 0.3, 2], atsEntry]),
  ],
  [
    run('ats-normal-source', 'internal', [atsEntry, port('ats', [-0.4, 1.75, -0.25]), port('ats', [0, 1.4, -0.25]), port('ats', [0.4, 1.4, -0.25]), atsExit], 'ats'),
    run('ups-input-feeder', 'cable', [atsExit, upsEntry]),
    run('ups-rectifier-link', 'internal', [upsEntry, port('ups-0', [-0.35, 1.6, -0.25]), port('ups-0', [0.65, 1.6, -0.25])], 'ups-0'),
    run('ups-inverter-output', 'internal', [port('ups-0', [0.65, 1.6, -0.25]), port('ups-1', [0.35, 1.6, -0.25]), upsExit], 'ups-1'),
    run('ups-output-feeder', 'cable', [upsExit, [-8, 0.3, 6.25], pduEntry]),
  ],
  [
    run('pdu-internal-distribution', 'internal', [pduEntry, port('pdu', [-0.4, 1.2, -0.25]), port('pdu', [0.4, 1.2, -0.25]), pduExit], 'pdu'),
    run('pdu-busway-feeder', 'bus', [pduExit, [-12, 2.8, 6.25], [-12, 3.65, 5.28], busbarEntry]),
    run('busbar-joint', 'bus', [busbarEntry, busbarExit], 'busbars'),
    run('busway-to-hall', 'bus', [busbarExit, [-21.8, 3.65, 5.28], [-21.8, 3.65, 0], [-27, 3.65, 0], hallEntry], 'busway'),
  ],
  [
    run('aisle-busway', 'internal', [hallEntry, port('data-hall', [0, 3.65, -4]), port('data-hall', [0, 3.65, -7]), port('data-hall', [0, 3.65, -10])], 'data-hall'),
    run('tap-off-interior', 'internal', [port('data-hall', [0, 3.65, -10]), port('data-hall', [0, 3.22, -10])]),
    run('rack-tap-and-whip', 'cable', [port('data-hall', [0, 3.22, -10]), port('data-hall', [1.45, 3.22, -10]), port('data-hall', [1.45, 2.35, -10]), port('data-hall', [1.66, 2.35, -10])]),
  ],
];

export function roundedCurve(points: THREE.Vector3[], radius = 0.12): THREE.CurvePath<THREE.Vector3> {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  let start = points[0].clone();
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i];
    const distance = Math.min(radius, corner.distanceTo(points[i - 1]) * 0.3, corner.distanceTo(points[i + 1]) * 0.3);
    const entry = corner.clone().add(points[i - 1].clone().sub(corner).normalize().multiplyScalar(distance));
    const exit = corner.clone().add(points[i + 1].clone().sub(corner).normalize().multiplyScalar(distance));
    curve.add(new THREE.LineCurve3(start, entry));
    curve.add(new THREE.QuadraticBezierCurve3(entry, corner, exit));
    start = exit;
  }
  curve.add(new THREE.LineCurve3(start, points[points.length - 1]));
  return curve;
}
const curveFor = (run: ElectricalRun) => roundedCurve(run.points.map((point) => new THREE.Vector3(...point)));

export const routeSections: RouteSection[] = chapterRuns.map((runs) => {
  const lengths = runs.map((item) => curveFor(item).getLength());
  const total = lengths.reduce((a, b) => a + b, 0);
  let distance = 0;
  const stops: RouteSection['stops'] = [];
  runs.forEach((item, index) => {
    if (item.equipmentId && !stops.some((stop) => stop.equipmentId === item.equipmentId)) {
      stops.push({ at: (distance + lengths[index] * (item.stopAt ?? 0.5)) / total, equipmentId: item.equipmentId });
    }
    distance += lengths[index];
  });
  return { length: total, runs, points: runs.flatMap((item, index) => index ? item.points.slice(1) : item.points), focusAt: stops[0].at, stops };
});

export class ElectricalRoute {
  readonly curve = new THREE.CurvePath<THREE.Vector3>();
  readonly boundaries: number[] = [0];
  readonly runs: (ElectricalRun & { start: number; end: number })[] = [];

  constructor() {
    const allRuns = chapterRuns.flat();
    const lengths = allRuns.map((item) => curveFor(item).getLength());
    const total = lengths.reduce((a, b) => a + b, 0);
    let distance = 0;
    let index = 0;
    for (const section of chapterRuns) {
      for (const item of section) {
        const curve = curveFor(item);
        curve.curves.forEach((part) => this.curve.add(part));
        const start = distance / total;
        distance += lengths[index++];
        this.runs.push({ ...item, start, end: distance / total });
      }
      this.boundaries.push(distance / total);
    }
    this.boundaries[this.boundaries.length - 1] = 1;
    this.curve.arcLengthDivisions = 6000;
    this.curve.updateArcLengths();
  }

  progress(stage: number, local: number): number {
    return THREE.MathUtils.lerp(this.boundaries[stage], this.boundaries[stage + 1], local);
  }
}
