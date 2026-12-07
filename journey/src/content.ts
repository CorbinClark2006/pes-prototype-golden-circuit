export type Point3 = [number, number, number];

export interface Stage {
  id: StageId;
  name: string;
  title: string;
  description: string;
  duration: number;
  focus: Point3;
}

export const stages: Stage[] = [
  { id: 'generation', name: 'Wind generation', title: 'Where it begins.', description: 'Follow generation through the tower downlead and outgoing feeder.', duration: 13, focus: [-42, 13.8, -18] },
  { id: 'transmission', name: 'Transmission', title: 'Across the grid.', description: 'One illustrative phase follows the supported overhead circuit toward the receiving bay. Voltage classes and geographic distances are not specified.', duration: 13, focus: [-23, 8, -15.8] },
  { id: 'substation', name: 'Substation', title: 'Connected. Controlled.', description: 'A closed disconnector, breaker, instrument transformer and cable termination connect to the medium-voltage switching lineup.', duration: 12, focus: [-5, 2, -18] },
  { id: 'transformation', name: 'Transformation', title: 'Energy, not a through-wire.', description: 'Primary and secondary conductors are separate. Energy transfers magnetically between the windings.', duration: 10, focus: [8, 1.8, -10] },
  { id: 'low-voltage', name: 'Low-voltage distribution', title: 'Protection at every step.', description: 'The selected critical-load feeder leaves the main switchgear. The auxiliary panelboard is a separate branch, not a series load.', duration: 12, focus: [8, 1.5, -2.65] },
  { id: 'critical-power', name: 'Critical power', title: 'Continuity matters.', description: 'Normal supply passes through the transfer switch and one illustrative UPS system. Alternate supply and DC storage remain separate branches.', duration: 14, focus: [-4, 1.5, 6] },
  { id: 'power-distribution', name: 'Power distribution', title: 'Closer to the load.', description: 'The selected PDU feeder supplies the supported busway. A separate remote-panel branch illustrates another distribution option.', duration: 13, focus: [-16, 3.65, 5.28] },
  { id: 'data-center', name: 'Data center', title: 'Power becomes possibility.', description: 'An overhead tap-off and cable whip deliver the selected illustrative branch to the rack.', duration: 14, focus: [-27, 2.2, 12] },
];

export const revealDuration = 0;
export const journeyDuration = stages.reduce((total, stage) => total + stage.duration, 0) + revealDuration;
import type { StageId } from './products';
