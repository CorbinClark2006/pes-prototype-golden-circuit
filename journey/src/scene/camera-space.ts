import * as THREE from 'three';

export interface CameraObstacle {
  id: string;
  bounds: THREE.Box3;
}

export class CameraPathError extends Error {}

export function cameraBounds(root: THREE.Object3D, id: string, detailed = false): CameraObstacle[] {
  root.updateWorldMatrix(true, true);
  if (!detailed) return [{ id, bounds: new THREE.Box3().setFromObject(root) }];
  const obstacles: CameraObstacle[] = [];
  root.traverse((object) => {
    if (object.name === 'rack') obstacles.push({ id: `${id}/rack`, bounds: new THREE.Box3().setFromObject(object) });
    if (!(object instanceof THREE.Mesh)) return;
    let parent = object.parent;
    while (parent && parent !== root) {
      if (parent.name === 'rack') return;
      parent = parent.parent;
    }
    if (object.geometry instanceof THREE.TubeGeometry) {
      const { path, radius } = object.geometry.parameters;
      const points = path.getSpacedPoints(Math.max(2, Math.ceil(path.getLength())));
      for (let i = 1; i < points.length; i++) {
        const bounds = new THREE.Box3().setFromPoints([points[i - 1], points[i]]).expandByScalar(radius).applyMatrix4(object.matrixWorld);
        if (bounds.max.y > 0.2) obstacles.push({ id: `${id}/conductor`, bounds });
      }
      return;
    }
    object.geometry.computeBoundingBox();
    const bounds = object.geometry.boundingBox!.clone().applyMatrix4(object.matrixWorld);
    if (bounds.max.y > 0.2) obstacles.push({ id: `${id}/structure`, bounds });
  });
  return obstacles;
}

export class CameraSpace {
  readonly obstacles: CameraObstacle[];
  readonly radius: number;
  private readonly ray = new THREE.Ray();
  private readonly direction = new THREE.Vector3();
  private readonly intersection = new THREE.Vector3();

  constructor(obstacles: readonly CameraObstacle[] = [], radius = 0.45) {
    this.radius = radius;
    this.obstacles = obstacles.map(({ id, bounds }) => ({ id, bounds: bounds.clone().expandByScalar(radius) }));
  }

  collision(point: THREE.Vector3): CameraObstacle | undefined {
    return this.obstacles.find(({ bounds }) => bounds.containsPoint(point));
  }

  blocked(from: THREE.Vector3, to: THREE.Vector3): CameraObstacle | undefined {
    const length = from.distanceTo(to);
    if (length < 1e-8) return this.collision(from);
    this.ray.set(from, this.direction.subVectors(to, from).normalize());
    return this.obstacles.find(({ bounds }) => bounds.containsPoint(from)
      || this.ray.intersectBox(bounds, this.intersection) !== null && from.distanceTo(this.intersection) <= length);
  }

  constrain(from: THREE.Vector3, to: THREE.Vector3): void {
    if (!this.blocked(from, to)) return;
    let low = 0, high = 1;
    const candidate = new THREE.Vector3();
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;
      candidate.lerpVectors(from, to, mid);
      if (this.blocked(from, candidate)) high = mid;
      else low = mid;
    }
    to.lerpVectors(from, to, Math.max(0, low - 0.002));
  }

  path(from: THREE.Vector3, to: THREE.Vector3, waypoints: readonly THREE.Vector3[]): THREE.Vector3[] {
    if (this.collision(to)) throw new Error('The equipment inspection camera has no clear destination.');
    if (!this.blocked(from, to)) return [to.clone()];
    const ceiling = Math.max(24, ...this.obstacles.map(({ bounds }) => bounds.max.y + 2));
    const nodes = [from, to, ...waypoints, new THREE.Vector3(from.x, ceiling, from.z), new THREE.Vector3(to.x, ceiling, to.z)];
    const distance = nodes.map(() => Infinity);
    const previous = nodes.map(() => -1);
    const visited = new Set<number>();
    distance[0] = 0;
    while (visited.size < nodes.length) {
      let next = -1;
      for (let i = 0; i < nodes.length; i++) if (!visited.has(i) && (next < 0 || distance[i] < distance[next])) next = i;
      if (next < 0 || !Number.isFinite(distance[next])) break;
      if (next === 1) {
        const path: THREE.Vector3[] = [];
        for (let at = 1; at !== 0; at = previous[at]) path.unshift(nodes[at].clone());
        return path;
      }
      visited.add(next);
      for (let i = 1; i < nodes.length; i++) {
        if (visited.has(i)) continue;
        const length = distance[next] + nodes[next].distanceTo(nodes[i]);
        if (length < distance[i] && !this.blocked(nodes[next], nodes[i])) {
          distance[i] = length;
          previous[i] = next;
        }
      }
    }
    throw new CameraPathError('No collision-free equipment inspection camera path is available.');
  }
}
