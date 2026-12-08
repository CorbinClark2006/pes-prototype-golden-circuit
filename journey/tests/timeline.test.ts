import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { journeyDuration, stages } from '../src/content.ts';
import { JourneyTimeline, sampleTimeline, stageStarts, loopDuration, loopStart, loopStartStage, playbackSpeed } from '../src/scene/timeline.ts';
import { ElectricalRoute, routeSections } from '../src/scene/route.ts';
import { CameraDirector } from '../src/scene/camera.ts';

test('every equipment is featured while the pulse advances without equipment holds', () => {
  stages.forEach((stage, index) => {
    assert.equal(sampleTimeline(stageStarts[index]).stage, index);
    const observed = new Set<string>();
    let previous = -1;
    for (let step = 0; step < 10000; step++) {
      const state = sampleTimeline(stageStarts[index] + stage.duration * step / 10000);
      assert.ok(state.routeLocal > previous);
      previous = state.routeLocal;
      assert.equal(state.holding, false);
      observed.add(state.equipmentId);
    }
    assert.deepEqual([...observed], routeSections[index].stops.map((stop) => stop.equipmentId));
  });
});

test('equipment internal paths connect, transformer windings have a non-conductive transfer, and panelboards are branches', () => {
  const route = new ElectricalRoute();
  for (let i = 1; i < route.runs.length; i++) {
    assert.deepEqual(route.runs[i - 1].points.at(-1), route.runs[i].points[0], `Disconnected terminal: ${route.runs[i].id}`);
  }
  const transfer = route.runs.filter((run) => run.kind === 'magnetic');
  assert.equal(transfer.length, 1);
  assert.equal(transfer[0].equipmentId, 'transformer');
  assert.ok(transfer[0].end > transfer[0].start);
  assert.ok(!route.runs.some((run) => run.equipmentId === 'panelboard' || run.equipmentId === 'rpp' || run.equipmentId?.startsWith('battery') || run.equipmentId === 'generator'));
  const position = (transfer[0].start + transfer[0].end) / 2;
  assert.ok(position > transfer[0].start && position < transfer[0].end, 'Transformer inspection must show magnetic coupling, not a through-wire.');
  assert.equal(route.runs.findIndex((run) => run.equipmentId === 'pdu') < route.runs.findIndex((run) => run.equipmentId === 'busway'), true);
  const interrupter = route.runs.find((run) => run.id === 'yard-breaker-interrupter');
  assert.equal(interrupter?.kind, 'internal');
  assert.ok(interrupter && Math.min(...interrupter.points.map((point) => point[1])) < 2, 'The feeder must enter the breaker tank instead of bypassing its terminals.');
  const protectedFeeder = route.runs.find((run) => run.id === 'critical-feeder-breaker');
  assert.ok(protectedFeeder?.points.some((point) => point[1] === 1.7), 'The LV feeder must pass through the breaker compartment, not just its top bus.');
});

test('automatic playback starts at the transformer, loops to the rack and wraps with overflow preserved', () => {
  const timeline = new JourneyTimeline(false);
  assert.equal(stages[loopStartStage].id, 'transformation');
  assert.equal(timeline.elapsed, loopStart);
  assert.equal(timeline.state.stage, loopStartStage);
  assert.equal(timeline.speed, playbackSpeed);
  assert.equal(playbackSpeed, 2.25);
  timeline.speed = 1;
  const visited = new Set<number>();
  for (let frame = 0; frame < loopDuration * 60 * 2 + 10; frame++) visited.add(timeline.update(1 / 60).stage);
  assert.deepEqual([...visited].sort(), stages.map((_, index) => index).slice(loopStartStage));
  assert.ok(Math.abs(timeline.elapsed - (loopStart + 1 / 6)) < 1e-8);
  assert.equal(timeline.playing, true);
  assert.equal(timeline.state.complete, false);
  timeline.seek(journeyDuration - 0.1);
  assert.ok(Math.abs(timeline.update(0.35).elapsed - (loopStart + 0.25)) < 1e-8);
});

test('pulse speed remains positive and matches across chapter joins through the final rack', () => {
  const route = new ElectricalRoute();
  const progress = (time: number): number => {
    const state = sampleTimeline(time);
    return route.progress(state.stage, state.routeLocal);
  };
  const dt = 0.001;
  for (const join of stageStarts.slice(1)) {
    const incoming = (progress(join) - progress(join - dt)) / dt;
    const outgoing = (progress(join + dt) - progress(join)) / dt;
    assert.ok(incoming > 0 && outgoing > 0);
    assert.ok(Math.abs(incoming - outgoing) / incoming < 0.002, `Pulse speed jumps at ${join}s`);
  }
  for (let time = 0; time < journeyDuration - dt; time += 0.01) {
    assert.ok(progress(time + dt) > progress(time), `Pulse stopped at ${time}s`);
  }
});

test('pause, speed, seek, restart and reduced motion preserve timing within the loop', () => {
  const timeline = new JourneyTimeline(true);
  assert.equal(timeline.update(1).elapsed, loopStart);
  timeline.playing = true;
  timeline.speed = 4;
  assert.equal(timeline.update(2).elapsed, loopStart + 8);
  timeline.playing = false;
  assert.equal(timeline.update(3).elapsed, loopStart + 8);
  timeline.seekStage(5);
  assert.equal(timeline.state.stage, 5);
  timeline.seekStage(0);
  assert.equal(timeline.state.stage, loopStartStage);
  timeline.seekStage(stages.length);
  assert.equal(timeline.elapsed, loopStart);
  timeline.seek(10000);
  assert.equal(timeline.state.complete, false);
  timeline.restart();
  assert.equal(timeline.elapsed, loopStart);
  assert.equal(timeline.playing, true);
});

test('electrical connections meet exactly and all route samples are finite', () => {
  const route = new ElectricalRoute();
  for (let i = 1; i < routeSections.length; i++) {
    assert.deepEqual(routeSections[i - 1].points.at(-1), routeSections[i].points[0]);
    assert.ok(route.boundaries[i] > route.boundaries[i - 1]);
  }
  let previous = route.curve.getPointAt(0);
  for (let i = 1; i <= 5000; i++) {
    const next = route.curve.getPointAt(i / 5000);
    assert.ok(next.toArray().every(Number.isFinite));
    assert.ok(previous.distanceTo(next) < 0.12, `Cable discontinuity at ${i / 5000}`);
    previous = next;
  }
  assert.ok(previous.distanceTo(new THREE.Vector3(...routeSections.at(-1)!.points.at(-1)!)) < 0.001);
});

test('camera travels continuously and keeps the core in view throughout the journey', () => {
  const route = new ElectricalRoute();
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.08, 400);
  const director = new CameraDirector();
  let previous: THREE.Vector3 | undefined;
  let outOfView = 0;
  for (let time = 0; time <= journeyDuration; time += 1 / 30) {
    const state = sampleTimeline(time);
    const core = route.curve.getPointAt(route.progress(state.stage, state.routeLocal));
    director.update(camera, state);
    camera.updateMatrixWorld();
    const projected = core.clone().project(camera);
    if (state.reveal === 0 && (Math.abs(projected.x) > 0.96 || Math.abs(projected.y) > 0.96 || projected.z > 1)) outOfView++;
    if (previous) assert.ok(camera.position.distanceTo(previous) < 1.8, `Camera jump at ${time}`);
    previous = camera.position.clone();
  }
  assert.equal(outOfView, 0, `${outOfView} frames placed the energy core outside the viewport`);
});

test('portrait framing keeps the pulse visible through the final rack without a site reveal', () => {
  const route = new ElectricalRoute();
  for (const aspect of [0.65, 16 / 9]) {
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.08, 400);
    const director = new CameraDirector();
    for (let time = 0; time <= journeyDuration; time += 0.1) {
      const state = sampleTimeline(time);
      const core = route.curve.getPointAt(route.progress(state.stage, state.routeLocal));
      director.update(camera, state);
      camera.updateMatrixWorld();
      const projected = core.clone().project(camera);
      if (state.reveal === 0) assert.ok(Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1, `Pulse outside ${aspect} view at ${time}`);
    }
    assert.equal(sampleTimeline(journeyDuration).stage, 7);
    assert.equal(sampleTimeline(journeyDuration).reveal, 0);
  }
});
