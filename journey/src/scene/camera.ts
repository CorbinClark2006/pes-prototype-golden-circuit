import * as THREE from 'three';
import { journeyDuration } from '../content.ts';
import { sampleTimeline, stageStarts, type TimelineState } from './timeline.ts';
import { ElectricalRoute } from './route.ts';
import type { Point3 } from '../content.ts';
import { CameraSpace, type CameraObstacle } from './camera-space.ts';

interface RailAnchor {
  run: string;
  at: number;
  position: Point3;
}

// The rail follows the service aisles, not every bend inside an electrical enclosure.
const anchors: RailAnchor[] = [
  { run: 'generator-downlead', at: 0, position: [-50, 16, -2] },
  { run: 'generator-downlead', at: 1, position: [-49, 5, -8] },
  { run: 'feeder-switch', at: 0.5, position: [-40, 4.5, -10] },
  { run: 'riser-to-line', at: 0.8, position: [-36, 10, -9] },
  { run: 'overhead-span', at: 0.1, position: [-34, 11, -9] },
  { run: 'overhead-span', at: 1, position: [-25, 11, -9] },
  { run: 'line-to-gantry', at: 1, position: [-15, 8, -9] },
  { run: 'yard-breaker-interrupter', at: 0.5, position: [-12, 6, -10] },
  { run: 'gis-incoming', at: 0.5, position: [-4, 4.8, -11] },
  { run: 'gis-transformer-feeder', at: 0.5, position: [-2, 4.8, -11] },
  { run: 'transformer-primary-cable', at: 0.6, position: [-0.5, 5, -12.5] },
  { run: 'magnetic-coupling', at: 0.5, position: [0.7, 5.2, -11.5] },
  { run: 'secondary-busduct', at: 0.8, position: [1, 4.8, -9] },
  { run: 'switchboard-main-bus', at: 0.5, position: [1.5, 4.4, -7] },
  { run: 'switchgear-through-bus', at: 0.5, position: [3, 5.3, -8] },
  { run: 'critical-feeder-breaker', at: 0.5, position: [11, 6.2, -9] },
  { run: 'critical-room-feeder', at: 0.5, position: [12, 5.5, -4] },
  { run: 'ats-normal-source', at: 0.5, position: [6, 4.5, 0] },
  { run: 'ups-rectifier-link', at: 0.5, position: [2, 4.5, 0] },
  { run: 'ups-inverter-output', at: 0.5, position: [0, 4.5, 0] },
  { run: 'pdu-internal-distribution', at: 0.5, position: [-4, 4.8, 0] },
  { run: 'busbar-joint', at: 0.5, position: [-8, 5, 0] },
  { run: 'busway-to-hall', at: 0.6, position: [-20, 4.2, -4] },
  { run: 'busway-to-hall', at: 0.9, position: [-27, 2.3, -4] },
  { run: 'aisle-busway', at: 0, position: [-27, 2.2, -3] },
  { run: 'aisle-busway', at: 0.5, position: [-27, 2.2, 5.5] },
  { run: 'aisle-busway', at: 1, position: [-27, 2.2, 9.3] },
  { run: 'rack-tap-and-whip', at: 1, position: [-27.4, 2.2, 11] },
];

const sampleRate = 60;
const up = new THREE.Vector3(0, 1, 0);
export const cameraFieldOfView = (aspect: number): number => aspect < 1 ? 54 : 42;

export class CameraDirector {
  readonly target = new THREE.Vector3();
  readonly space: CameraSpace;
  readonly waypoints: THREE.Vector3[];
  private readonly positions: THREE.Vector3[] = [];
  private readonly targets: THREE.Vector3[] = [];
  private readonly position = new THREE.Vector3();
  private readonly look = new THREE.Vector3();

  constructor(route = new ElectricalRoute(), obstacles: readonly CameraObstacle[] = []) {
    this.space = new CameraSpace(obstacles);
    this.waypoints = anchors.map(({ position }) => new THREE.Vector3(...position));
    const rail = new THREE.CatmullRomCurve3(this.waypoints, false, 'centripetal');
    const progress = anchors.map(({ run, at }) => {
      const section = route.runs.find((item) => item.id === run);
      if (!section) throw new Error(`Camera rail references an unknown connection: ${run}`);
      return THREE.MathUtils.lerp(section.start, section.end, at);
    });
    const railPose = (time: number): { position: THREE.Vector3; target: THREE.Vector3 } => {
      const state = sampleTimeline(time);
      const t = route.progress(state.stage, state.routeLocal);
      let segment = progress.findIndex((value) => value > t) - 1;
      if (segment < 0) segment = t >= progress.at(-1)! ? progress.length - 2 : 0;
      const fraction = THREE.MathUtils.clamp((t - progress[segment]) / (progress[segment + 1] - progress[segment]), 0, 1);
      const position = rail.getPoint((segment + fraction) / (progress.length - 1));
      const target = route.curve.getPointAt(t);
      const height = position.y;
      position.lerp(target, 0.25);
      position.y = THREE.MathUtils.lerp(position.y, height, THREE.MathUtils.smoothstep(time, stageStarts[7] - 2, stageStarts[7] + 2));
      return { position, target };
    };
    const raw: THREE.Vector3[] = [];
    const targets: THREE.Vector3[] = [];
    const count = journeyDuration * sampleRate;
    for (let frame = 0; frame <= count; frame++) {
      const state = sampleTimeline(frame / sampleRate);
      const { position, target } = railPose(state.elapsed);
      raw.push(position);
      targets.push(target);
    }
    // Centered temporal filtering anticipates turns without the catch-up shove of a lagging camera.
    for (let frame = 0; frame <= count; frame++) {
      const position = new THREE.Vector3();
      const target = new THREE.Vector3();
      let total = 0, targetTotal = 0;
      for (let tap = -120; tap <= 120; tap += 3) {
        const index = THREE.MathUtils.clamp(frame + tap, 0, count);
        const weight = Math.exp(-0.5 * (tap / 45) ** 2);
        const targetWeight = Math.exp(-0.5 * (tap / 36) ** 2);
        position.addScaledVector(raw[index], weight);
        target.addScaledVector(targets[index], targetWeight);
        total += weight;
        targetTotal += targetWeight;
      }
      this.positions.push(position.divideScalar(total));
      this.targets.push(target.divideScalar(targetTotal));
    }
  }

  update(camera: THREE.PerspectiveCamera, state: TimelineState): void {
    const fov = cameraFieldOfView(camera.aspect);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const frame = Math.min(state.elapsed * sampleRate, this.positions.length - 1);
    const index = Math.floor(frame);
    const next = Math.min(index + 1, this.positions.length - 1);
    this.position.lerpVectors(this.positions[index], this.positions[next], frame - index);
    this.look.lerpVectors(this.targets[index], this.targets[next], frame - index);
    camera.position.copy(this.position);
    this.target.copy(this.look);
    camera.up.copy(up);
    camera.lookAt(this.target);
  }
}
