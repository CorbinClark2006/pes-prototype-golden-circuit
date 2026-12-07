import test from 'node:test';
import assert from 'node:assert/strict';
import { journeyDuration } from '../src/content.ts';
import { ElectricalRoute } from '../src/scene/route.ts';
import { JourneyTimeline, sampleTimeline, stageStarts } from '../src/scene/timeline.ts';
import { TitleCues } from '../src/scene/title-cues.ts';
import { terminal } from '../src/scene/layout.ts';

const route = new ElectricalRoute();
const titles = new TitleCues(route);
const progressAt = (time: number): number => {
  const state = sampleTimeline(time);
  return route.progress(state.stage, state.routeLocal);
};

test('title handoffs match actual electrical connections, not the old chapter clock', () => {
  const runs = ['overhead-span', 'yard-disconnector', 'transformer-primary-cable', 'secondary-busduct', 'critical-room-feeder', 'ups-output-feeder'];
  runs.forEach((id, index) => {
    const run = route.runs.find((item) => item.id === id);
    assert.ok(run);
    assert.ok(Math.abs(progressAt(titles.starts[index + 1]) - run.start) < 1e-10, id);
    assert.equal(titles.sample(titles.starts[index + 1] - 0.001).stage, index);
    assert.equal(titles.sample(titles.starts[index + 1] + 0.001).stage, index + 1);
  });
  const threshold = terminal('data-hall', [0, 0, 1.5])[2];
  const crossing = titles.starts[7];
  assert.ok(Math.abs(route.curve.getPointAt(progressAt(crossing)).z - threshold) < 1e-8);
  assert.ok(route.curve.getPointAt(progressAt(crossing - 0.01)).z < threshold);
  assert.ok(route.curve.getPointAt(progressAt(crossing + 0.01)).z > threshold);
  assert.equal(titles.sample(crossing - 0.001).stage, 6);
  assert.equal(titles.sample(crossing + 0.001).stage, 7);
});

test('every frame of a full cycle has the label owned by the pulse location', () => {
  for (let time = 0; time <= journeyDuration; time += 1 / 120) {
    const progress = progressAt(time);
    let expected = 0;
    for (let index = 1; index < titles.boundaries.length; index++) {
      if (progress >= titles.boundaries[index]) expected = index;
    }
    const cue = titles.sample(time);
    assert.equal(cue.stage, expected, `Wrong caption at ${time}s, route ${progress}`);
    assert.ok(cue.opacity >= 0 && cue.opacity <= 1);
  }
});

test('outgoing and incoming title/logo fade on opposite sides of each exact handoff', () => {
  for (const boundary of titles.starts.slice(1)) {
    const half = titles.fadeDuration / 2;
    assert.ok(Math.abs(titles.sample(boundary - half).opacity - 0.5) < 1e-10);
    assert.ok(titles.sample(boundary).opacity < 1e-10);
    assert.ok(Math.abs(titles.sample(boundary + half).opacity - 0.5) < 1e-10);
    assert.equal(titles.sample(boundary - titles.fadeDuration - 0.001).opacity, 1);
    assert.equal(titles.sample(boundary + titles.fadeDuration + 0.001).opacity, 1);
  }
  assert.equal(titles.sample(0).opacity, 0);
  assert.equal(titles.sample(journeyDuration).opacity, 0);
  assert.equal(titles.sample(0.8).opacity, 1);
  assert.equal(titles.sample(journeyDuration - 0.8).opacity, 1);
});

test('pausing and seeking cannot leave a delayed or stale caption and reduced motion skips fades', () => {
  const timeline = new JourneyTimeline(true);
  stageStarts.forEach((time, index) => {
    assert.equal(titles.sample(time, true).stage, index, `Exact chapter seek at ${time}s`);
  });
  for (const time of [62, 18, 88, 34, 0, journeyDuration, 13, 48]) {
    timeline.seek(time);
    const before = titles.sample(timeline.state.elapsed);
    timeline.update(10);
    assert.deepEqual(titles.sample(timeline.state.elapsed), before);
    assert.equal(titles.sample(time, true).opacity, 1);
    assert.equal(titles.sample(time, true).stage, titles.sample(time).stage);
  }
});
