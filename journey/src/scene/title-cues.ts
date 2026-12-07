import { journeyDuration } from '../content.ts';
import { terminal } from './layout.ts';
import type { ElectricalRoute } from './route.ts';
import { sampleTimeline, smooth, stageStarts } from './timeline.ts';

export interface TitleCue {
  stage: number;
  opacity: number;
}

export class TitleCues {
  readonly starts: readonly number[];
  readonly boundaries: readonly number[];
  readonly fadeDuration = 0.65;

  constructor(route: ElectricalRoute) {
    const startOf = (id: string): number => {
      const run = route.runs.find((item) => item.id === id);
      if (!run) throw new Error(`Missing title-cue route: ${id}`);
      return run.start;
    };
    const hallFeed = route.runs.find((item) => item.id === 'busway-to-hall');
    if (!hallFeed) throw new Error('Missing data-center entrance feed.');
    const threshold = terminal('data-hall', [0, 0, 1.5])[2];
    // Locate the last portal crossing on the actual curve used by the pulse.
    let outside = hallFeed.start;
    let inside = hallFeed.end;
    for (let step = 0; step <= 200; step++) {
      const progress = hallFeed.start + (hallFeed.end - hallFeed.start) * step / 200;
      if (route.curve.getPointAt(progress).z < threshold) outside = progress;
    }
    if (outside === hallFeed.start || route.curve.getPointAt(inside).z <= threshold) {
      throw new Error('The data-center feed must cross the entrance threshold.');
    }
    for (let iteration = 0; iteration < 45; iteration++) {
      const middle = (outside + inside) / 2;
      if (route.curve.getPointAt(middle).z < threshold) outside = middle;
      else inside = middle;
    }
    this.boundaries = [
      0, startOf('overhead-span'), startOf('yard-disconnector'),
      startOf('transformer-primary-cable'), startOf('secondary-busduct'),
      startOf('critical-room-feeder'), startOf('ups-output-feeder'),
      (outside + inside) / 2,
    ];
    this.starts = this.boundaries.map((boundary) => {
      const chapter = route.boundaries.indexOf(boundary);
      if (chapter >= 0) return stageStarts[chapter];
      let before = 0;
      let after = journeyDuration;
      for (let iteration = 0; iteration < 45; iteration++) {
        const middle = (before + after) / 2;
        const state = sampleTimeline(middle);
        if (route.progress(state.stage, state.routeLocal) < boundary) before = middle;
        else after = middle;
      }
      return (before + after) / 2;
    });
  }

  sample(elapsed: number, reducedMotion = false): TitleCue {
    let stage = 0;
    for (let index = 1; index < this.starts.length; index++) {
      if (elapsed < this.starts[index]) break;
      stage = index;
    }
    const distance = Math.min(elapsed - this.starts[stage], (this.starts[stage + 1] ?? journeyDuration) - elapsed);
    return { stage, opacity: reducedMotion ? 1 : smooth(Math.max(0, Math.min(1, distance / this.fadeDuration))) };
  }
}
