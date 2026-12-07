import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createInfrastructure } from '../src/scene/infrastructure.ts';
import { createMaterials } from '../src/scene/materials.ts';
import { CameraDirector } from '../src/scene/camera.ts';
import { CameraSpace, CameraPathError } from '../src/scene/camera-space.ts';
import { equipmentPositions, equipmentYaw, terminal, type EquipmentId } from '../src/scene/layout.ts';
import { ElectricalRoute } from '../src/scene/route.ts';
import { sampleTimeline, revealStart } from '../src/scene/timeline.ts';
import { journeyDuration } from '../src/content.ts';
import { loopVisibility } from '../src/scene/focus-lighting.ts';

const materials = createMaterials();
const model = createInfrastructure(materials);
const route = new ElectricalRoute();
const director = new CameraDirector(route, model.cameraObstacles);
const radiansToDegrees = 180 / Math.PI;

after(() => {
  const geometries = new Set<THREE.BufferGeometry>();
  const usedMaterials = new Set<THREE.Material>(Object.values(materials));
  model.group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) usedMaterials.add(material);
  });
  geometries.forEach((geometry) => geometry.dispose());
  usedMaterials.forEach((material) => material.dispose());
});

test('rotated equipment ports agree with the rendered transforms and rooms form a folded site', () => {
  for (const equipment of model.equipment) {
    const id = equipment.id as EquipmentId;
    const local: [number, number, number] = [0.35, 1.7, -0.25];
    const rendered = equipment.group.localToWorld(new THREE.Vector3(...local));
    assert.ok(rendered.distanceTo(new THREE.Vector3(...terminal(id, local))) < 1e-7, id);
    assert.equal(equipment.group.rotation.y, equipmentYaw[id] ?? 0);
  }
  assert.ok(equipmentPositions.transformer[2] > equipmentPositions.substation[2]);
  assert.ok(equipmentPositions.ats[2] > equipmentPositions.transformer[2]);
  assert.ok(equipmentPositions['ups-1'][0] < equipmentPositions.ats[0]);
  assert.ok(equipmentPositions['data-hall'][0] < equipmentPositions.pdu[0]);
  assert.ok(equipmentPositions['battery-0'][2] - equipmentPositions['ups-0'][2] >= 6, 'The battery bay needs its own service aisle.');
  for (const id of ['panelboard', 'rpp', 'generator', 'battery-0', 'battery-1']) {
    assert.equal(model.equipment.find((item) => item.id === id)?.branch, true);
  }
});

test('no broad ground platforms remain and the data hall has a real passable enclosure', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  model.group.updateWorldMatrix(true, true);
  model.group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const positions = object.geometry.getAttribute('position');
    const indices = object.geometry.index;
    for (let i = 0; i < (indices?.count ?? positions.count); i += 3) {
      a.fromBufferAttribute(positions, indices ? indices.getX(i) : i).applyMatrix4(object.matrixWorld);
      b.fromBufferAttribute(positions, indices ? indices.getX(i + 1) : i + 1).applyMatrix4(object.matrixWorld);
      c.fromBufferAttribute(positions, indices ? indices.getX(i + 2) : i + 2).applyMatrix4(object.matrixWorld);
      const bounds = new THREE.Box3().setFromPoints([a, b, c]);
      const size = bounds.getSize(new THREE.Vector3());
      assert.ok(!(bounds.max.y < 0.21 && size.x > 2 && size.z > 2), 'A broad ground/platform face remains.');
    }
  });
  const hall = model.cameraObstacles.filter(({ id }) => id.startsWith('data-hall/'));
  const contains = (point: [number, number, number]): boolean => hall.some(({ bounds }) => bounds.containsPoint(new THREE.Vector3(...terminal('data-hall', point))));
  assert.equal(contains([-4.15, 2, -6]), true, 'Left wall missing.');
  assert.equal(contains([4.15, 2, -6]), true, 'Right wall missing.');
  assert.equal(contains([0, 5.36, -6]), true, 'Ceiling missing.');
  assert.equal(contains([0, 2, -14.5]), true, 'Rear wall missing.');
  assert.equal(contains([0, 2.2, 1.5]), false, 'Entrance must remain open.');
  assert.equal(contains([0, 3.65, 1.5]), false, 'Busway must pass through the entrance, not its header.');
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 400);
  director.update(camera, sampleTimeline(84));
  assert.ok(camera.position.z < terminal('data-hall', [0, 0, 1.5])[2]);
  director.update(camera, sampleTimeline(91));
  assert.ok(camera.position.z > terminal('data-hall', [0, 0, 1.5])[2]);
  assert.ok(camera.position.y < 5);
});

for (const aspect of [0.55, 0.65, 1, 16 / 9, 2.1]) {
  test(`cinematic camera clears actual equipment and supports at 60 Hz, aspect ${aspect}`, () => {
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.08, 400);
    let previous: THREE.Vector3 | undefined;
    let quaternion: THREE.Quaternion | undefined;
    const previousVelocity = new THREE.Vector3();
    const velocity = new THREE.Vector3();
    for (let frame = 0; frame <= journeyDuration * 60; frame++) {
      const state = sampleTimeline(frame / 60);
      const pulse = route.curve.getPointAt(route.progress(state.stage, state.routeLocal));
      director.update(camera, state);
      camera.updateMatrixWorld();
      const collision = previous ? director.space.blocked(previous, camera.position) : director.space.collision(camera.position);
      assert.equal(collision?.id, undefined, `Camera intersects ${collision?.id} at ${state.elapsed}s`);
      const projected = pulse.clone().project(camera);
      assert.ok(state.reveal > 0 || (Math.abs(projected.x) < 0.97 && Math.abs(projected.y) < 0.97 && projected.z < 1),
        `Pulse loses safe framing at ${state.elapsed}s: ${projected.toArray()}`);
      if (previous && quaternion) {
        const angularSpeed = camera.quaternion.angleTo(quaternion) * 60 * radiansToDegrees;
        assert.ok(angularSpeed < 50, `Camera whip: ${angularSpeed} deg/s at ${state.elapsed}s`);
        velocity.subVectors(camera.position, previous).multiplyScalar(60);
        assert.ok(velocity.length() > 0.1, `Camera nearly stopped at ${state.elapsed}s`);
        if (state.elapsed < revealStart) {
          assert.ok(velocity.length() < 9, `Camera rush at ${state.elapsed}s`);
          if (frame > 1) assert.ok(velocity.distanceTo(previousVelocity) * 60 < 25, `Abrupt camera acceleration at ${state.elapsed}s`);
        }
        previousVelocity.copy(velocity);
      }
      if (state.stage === 7 && state.elapsed >= 90 && state.elapsed < revealStart - 2) {
        assert.ok(Math.abs(camera.position.x - equipmentPositions['data-hall'][0]) < 1);
        assert.ok(camera.position.z < pulse.z, 'The aisle camera must trail the pulse, not fly through a rack.');
        assert.ok(camera.position.y < 2.5, 'The aisle camera must remain below the overhead distribution.');
      }
      previous = camera.position.clone();
      quaternion = camera.quaternion.clone();
    }
  });
}

test('unrelated equipment does not obstruct external feeder views', () => {
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 400);
  const sightlines = route.runs.map((run) => {
    const endpoints = [new THREE.Vector3(...run.points[0]), new THREE.Vector3(...run.points.at(-1)!)];
    return new CameraSpace(model.cameraObstacles.filter(({ id, bounds }) =>
      !id.startsWith('connections') && id !== run.equipmentId && !endpoints.some((point) => bounds.containsPoint(point))), 0);
  });
  for (let frame = 0; frame < revealStart * 10; frame++) {
    const state = sampleTimeline(frame / 10);
    const progress = route.progress(state.stage, state.routeLocal);
    const index = route.runs.findIndex((run) => progress >= run.start && progress <= run.end);
    const run = route.runs[index];
    if (run.kind === 'internal' || run.kind === 'magnetic') continue;
    const pulse = route.curve.getPointAt(progress);
    director.update(camera, state);
    const obstruction = sightlines[index].blocked(camera.position, pulse);
    assert.equal(obstruction?.id, undefined, `${obstruction?.id} hides ${run.id} at ${state.elapsed}s`);
  }
});

test('seeking produces the same pose without inheriting the previous camera position or needing settling frames', () => {
  const a = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 400);
  const b = a.clone();
  for (const time of [86.9, 0, 57, 110, 31, 94, 43]) {
    const state = sampleTimeline(time);
    director.update(a, sampleTimeline(112 - time));
    director.update(a, state);
    b.position.set(100, 100, -100);
    b.lookAt(50, -20, 0);
    director.update(b, state);
    assert.ok(a.position.distanceTo(b.position) < 1e-10);
    assert.ok(a.quaternion.angleTo(b.quaternion) < 1e-7);
  }
});

test('the rack-to-source reset happens under black, with no aerial return', () => {
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 400);
  director.update(camera, sampleTimeline(journeyDuration - 1 / 60));
  const position = camera.position.clone();
  const quaternion = camera.quaternion.clone();
  director.update(camera, sampleTimeline(journeyDuration));
  assert.ok(camera.position.distanceTo(position) * 60 < 9);
  assert.ok(camera.quaternion.angleTo(quaternion) * 60 * radiansToDegrees < 50);
  assert.ok(camera.position.y < 2.5);
  assert.equal(loopVisibility(journeyDuration, journeyDuration), 0);
  assert.equal(loopVisibility(0, journeyDuration), 0);
  assert.equal(loopVisibility(1, journeyDuration), 1);
  assert.equal(loopVisibility(journeyDuration - 1, journeyDuration), 1);
  const end = camera.position.clone();
  director.update(camera, sampleTimeline(0));
  assert.ok(camera.position.distanceTo(end) > 20);
  for (let t = 0; t < 0.8; t += 0.01) {
    assert.ok(Math.abs(loopVisibility(t, journeyDuration) - loopVisibility(journeyDuration - t, journeyDuration)) < 1e-10);
  }
});

test('inspection routing and manual movement cannot tunnel through a solid cabinet', () => {
  const space = new CameraSpace([{ id: 'cabinet', bounds: new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 3, 1)) }]);
  const from = new THREE.Vector3(-4, 1.5, 0), to = new THREE.Vector3(4, 1.5, 0);
  assert.equal(space.blocked(from, to)?.id, 'cabinet');
  const path = space.path(from, to, [new THREE.Vector3(-4, 5, 0), new THREE.Vector3(4, 5, 0)]);
  let previous = from;
  for (const waypoint of path) {
    assert.equal(space.blocked(previous, waypoint), undefined);
    previous = waypoint;
  }
  const attempted = to.clone();
  space.constrain(from, attempted);
  assert.ok(attempted.x < -1.45);
  assert.equal(space.blocked(from, attempted), undefined);
  assert.throws(() => space.path(from, new THREE.Vector3(0, 1, 0), []), /no clear destination/);
  const sealed = new CameraSpace([{ id: 'enclosed-start', bounds: new THREE.Box3(new THREE.Vector3(-2, 0, -2), new THREE.Vector3(2, 3, 2)) }]);
  assert.throws(() => sealed.path(new THREE.Vector3(0, 1, 0), to, []), CameraPathError);
});
