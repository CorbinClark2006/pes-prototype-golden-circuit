import { journeyDuration, stages } from '../content.ts';
import { routeSections } from './route.ts';
import type { EquipmentId } from './layout.ts';

export interface TimelineState {
  elapsed: number;
  progress: number;
  stage: number;
  local: number;
  routeLocal: number;
  reveal: number;
  playing: boolean;
  complete: boolean;
  equipmentId: EquipmentId;
  holding: boolean;
  holdProgress: number;
}

export const stageStarts = stages.map((_, index) => stages.slice(0, index).reduce((sum, stage) => sum + stage.duration, 0));
export const revealStart = stages.reduce((sum, stage) => sum + stage.duration, 0);
// The homepage loop runs from the transformer to the rack; earlier chapters remain in the world but are not replayed.
export const loopStartStage = stages.findIndex((stage) => stage.id === 'transformation');
export const loopStart = stageStarts[loopStartStage];
export const loopDuration = journeyDuration - loopStart;
export const playbackSpeed = 2.25;
const durations = stages.map((stage, index) => index === stages.length - 1 ? journeyDuration - stageStarts[index] : stage.duration);
const speeds = routeSections.map((section, index) => section.length / durations[index]);
const boundarySpeeds = [speeds[0], ...speeds.slice(1).map((speed, index) => 2 * speed * speeds[index] / (speed + speeds[index])), speeds.at(-1)!];
const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export const smooth = (value: number): number => value * value * (3 - 2 * value);

export function sampleTimeline(elapsed: number, playing = false): TimelineState {
  const time = clamp(elapsed, 0, journeyDuration);
  let stage = stages.length - 1;
  for (let i = 0; i < stages.length; i++) {
    if (time < stageStarts[i] + stages[i].duration) { stage = i; break; }
  }
  const local = clamp((time - stageStarts[stage]) / stages[stage].duration, 0, 1);
  // The final load continues receiving the pulse during the overview/return.
  const u = clamp((time - stageStarts[stage]) / durations[stage], 0, 1);
  const entry = boundarySpeeds[stage] / speeds[stage];
  const exit = boundarySpeeds[stage + 1] / speeds[stage];
  const routeLocal = (u ** 3 - 2 * u ** 2 + u) * entry + (-2 * u ** 3 + 3 * u ** 2) + (u ** 3 - u ** 2) * exit;
  const stops = routeSections[stage].stops;
  const equipmentId = stops.reduce((nearest, stop) =>
    Math.abs(stop.at - routeLocal) < Math.abs(nearest.at - routeLocal) ? stop : nearest).equipmentId;
  return {
    elapsed: time, progress: time / journeyDuration, stage, local, routeLocal,
    reveal: 0,
    playing, complete: false,
    equipmentId, holding: false, holdProgress: 0,
  };
}

export class JourneyTimeline {
  elapsed = loopStart;
  playing: boolean;
  speed = playbackSpeed;

  constructor(reducedMotion: boolean) { this.playing = !reducedMotion; }

  update(delta: number): TimelineState {
    if (this.playing) {
      this.elapsed += delta * this.speed;
      if (this.elapsed >= journeyDuration) this.elapsed = loopStart + (this.elapsed - journeyDuration) % loopDuration;
    }
    return this.state;
  }

  get state(): TimelineState { return sampleTimeline(this.elapsed, this.playing); }

  seek(time: number): void { this.elapsed = clamp(time, loopStart, journeyDuration); }
  seekStage(index: number): void { this.seek(index >= stages.length ? loopStart : stageStarts[clamp(index, loopStartStage, stages.length - 1)]); }
  restart(): void { this.elapsed = loopStart; this.playing = true; }
}
