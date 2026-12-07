export type StageId = 'generation' | 'transmission' | 'substation' | 'transformation' | 'low-voltage' | 'critical-power' | 'power-distribution' | 'data-center';
export type OfferingStatus = 'confirmed-category' | 'contextual';

const lineSheet = '/pes-line-sheet/';
export const salesUrl = '/contact/';
export const categories = {
  gis: { name: 'Gas-insulated switchgear', url: '/rmu-line-card/' },
  rmu: { name: 'Ring main units', url: '/rmu-line-card/' },
  padTransformer: { name: 'Pad-mounted transformers', url: lineSheet },
  substationTransformer: { name: 'Substation transformers', url: lineSheet },
  dryTransformer: { name: 'Dry-type transformers', url: lineSheet },
  encapsulatedTransformer: { name: 'Encapsulated and ventilated transformers', url: lineSheet },
  driveTransformer: { name: 'Drive-isolation transformers', url: lineSheet },
  buckBoostTransformer: { name: 'Buck-boost transformers', url: lineSheet },
  controlTransformer: { name: 'Industrial-control transformers', url: lineSheet },
  pduTransformer: { name: 'Data-center PDU transformers', url: lineSheet },
  switchgear: { name: 'Low-voltage switchgear', url: lineSheet },
  switchboards: { name: 'Switchboards', url: lineSheet },
  panelboards: { name: 'Panelboards', url: lineSheet },
  breakers: { name: 'Circuit breakers', url: lineSheet },
  distribution: { name: 'Power-distribution equipment', url: lineSheet },
  ups: { name: 'UPS', url: lineSheet },
  ats: { name: 'Automatic transfer switches', url: lineSheet },
  docking: { name: 'Generator docking stations', url: lineSheet },
  busway: { name: 'Busway', url: lineSheet },
  cabling: { name: 'Cabling', url: lineSheet },
  cleats: { name: 'Cable cleats', url: lineSheet },
  plugs: { name: 'Low-voltage plugs and receptacles', url: lineSheet },
  pdu: { name: 'Power distribution units', url: lineSheet },
  rpp: { name: 'Remote power panels', url: lineSheet },
  trays: { name: 'Cable trays', url: lineSheet },
  busbars: { name: 'Custom bus bars', url: '/copper-bus-bar/' },
} as const;
export type CategoryId = keyof typeof categories;

export interface ProductRecord {
  stageId: StageId;
  equipmentName: string;
  shortDescription: string;
  technicalExplanation: string;
  categoryIds: readonly CategoryId[];
  offeringStatus: OfferingStatus;
  modelReferences: readonly string[];
  websiteUrl: string;
}

const transformers: CategoryId[] = ['padTransformer', 'substationTransformer', 'dryTransformer', 'encapsulatedTransformer', 'driveTransformer', 'buckBoostTransformer', 'controlTransformer', 'pduTransformer'];
const connectionProducts: CategoryId[] = ['busway', 'cabling', 'cleats', 'plugs', 'pdu', 'rpp', 'trays', 'busbars'];

// Confirmation applies to the supplied category list, never to the procedural model or a project configuration.
export const stageProducts: Record<StageId, ProductRecord> = {
  generation: {
    stageId: 'generation', equipmentName: 'Wind generation', offeringStatus: 'contextual',
    shortDescription: 'The source of the journey, not a confirmed PES product offering.',
    technicalExplanation: 'The generator converts rotor motion into electrical energy. The selected route descends inside the tower to the outgoing feeder. Generator conversion, any generation step-up equipment and utility interconnection are outside this compressed illustration.',
    categoryIds: [], modelReferences: ['procedural:generation/createTurbine'], websiteUrl: '/data-center/',
  },
  transmission: {
    stageId: 'transmission', equipmentName: 'Transmission network', offeringStatus: 'contextual',
    shortDescription: 'Conductors carry electricity toward the receiving substation.',
    technicalExplanation: 'The selected overhead circuit follows insulator attachment points and conductor sag before terminating at the receiving gantry. Voltage classes, geographic distances and upstream utility transformation are not specified; this is not a complete utility single-line or a tower offering.',
    categoryIds: [], modelReferences: ['procedural:generation/createTower'], websiteUrl: '/data-center/',
  },
  substation: {
    stageId: 'substation', equipmentName: 'GIS / medium-voltage switching', offeringStatus: 'confirmed-category',
    shortDescription: 'Control and isolate medium-voltage circuits before transformation.',
    technicalExplanation: 'The receiving bay distinguishes a closed disconnector, circuit-breaker poles, current transformers and cable terminations. The outgoing cable enters the bottom of the GIS lineup; a common bus supplies the selected transformer feeder. Internal dashed traces are schematic, not visible live conductors. Voltage interfaces and protection require project engineering.',
    categoryIds: ['gis', 'rmu'], modelReferences: ['procedural:distribution/createSubstation', 'procedural:distribution/createCabinet/gis'], websiteUrl: '/rmu-line-card/',
  },
  transformation: {
    stageId: 'transformation', equipmentName: 'Transformers', offeringStatus: 'confirmed-category',
    shortDescription: 'Match the incoming supply to downstream distribution needs.',
    technicalExplanation: 'The primary terminates at the taller bushing bank and the secondary leaves a separate lower bank. Magnetic coupling transfers energy between electrically isolated windings: there is no continuous wire through the tank. The field animation marks this change. Related transformer categories are alternatives, not interchangeable features of the displayed liquid-filled concept.',
    categoryIds: transformers, modelReferences: ['procedural:distribution/createTransformer'], websiteUrl: lineSheet,
  },
  'low-voltage': {
    stageId: 'low-voltage', equipmentName: 'Low-voltage distribution', offeringStatus: 'confirmed-category',
    shortDescription: 'Organize, switch and protect circuits feeding facility loads.',
    technicalExplanation: 'The lineup shares a main bus. The selected protected outgoing feeder turns into a separate service corridor toward the critical-power room. The auxiliary panelboard has its own branch and does not carry the full downstream facility load. Dashed internal traces summarize functionality, not a construction drawing.',
    categoryIds: ['switchgear', 'switchboards', 'panelboards', 'breakers', 'distribution'],
    modelReferences: ['procedural:distribution/createCabinet/switchgear', 'procedural:facility/createPanel'], websiteUrl: lineSheet,
  },
  'critical-power': {
    stageId: 'critical-power', equipmentName: 'Critical power', offeringStatus: 'confirmed-category',
    shortDescription: 'Support continuity and connections to alternate supplies.',
    technicalExplanation: 'The transfer-switch mimic shows normal supply selected and the alternate source open, not paralleled. Two adjacent cabinets represent input/rectifier and inverter/output sections of one illustrative double-conversion UPS, not two complete UPSs in series. Battery storage branches into the conceptual DC link. Generator docking stations are distinct connection interfaces; generators and batteries are contextual only.',
    categoryIds: ['ups', 'ats', 'docking'], modelReferences: ['procedural:criticalPower/createTransfer', 'procedural:distribution/createCabinet/ups'], websiteUrl: lineSheet,
  },
  'power-distribution': {
    stageId: 'power-distribution', equipmentName: 'Connection and distribution', offeringStatus: 'confirmed-category',
    shortDescription: 'Bring power closer to the load with supported conductors and distribution equipment.',
    technicalExplanation: 'The selected PDU output supplies a busway feeder, supported bus joints and tap-offs toward the rack. A separate branch feeds the remote power panel, illustrating an alternative final-distribution route rather than placing the RPP in series with the entire busway. Related trays, cleats and connectors are application categories, not all separate models.',
    categoryIds: connectionProducts, modelReferences: ['procedural:distribution/createCabinet/pdu', 'procedural:facility/createBusway', 'procedural:facility/createBusbars', 'procedural:facility/createRemotePanel'], websiteUrl: lineSheet,
  },
  'data-center': {
    stageId: 'data-center', equipmentName: 'Power delivery to the data hall', offeringStatus: 'contextual',
    shortDescription: 'The journey ends at the load. Discover PES power-delivery categories, not server hardware.',
    technicalExplanation: 'Overhead distribution and cable drops connect toward the rack. Server racks are contextual infrastructure. Related PES offerings here are PDUs, remote power panels, cabling, trays, busway and bus bars; server equipment is not confirmed by this catalog.',
    categoryIds: ['pdu', 'rpp', 'cabling', 'trays', 'busway', 'busbars'], modelReferences: ['procedural:facility/createDataHall'], websiteUrl: '/data-center/',
  },
};

function equipment(stageId: StageId, equipmentName: string, categoryIds: readonly CategoryId[], modelReference: string, overrides: Partial<ProductRecord> = {}): ProductRecord {
  return { ...stageProducts[stageId], equipmentName, categoryIds, modelReferences: [modelReference], offeringStatus: categoryIds.length ? 'confirmed-category' : 'contextual', ...overrides };
}

export const equipmentProducts: Record<string, ProductRecord> = {
  turbine: equipment('generation', 'Wind turbine generator', [], 'procedural:generation/createTurbine'),
  feeder: equipment('generation', 'Outgoing generation feeder', [], 'procedural:distribution/createCabinet/gis'),
  'tower-0': equipment('transmission', 'Transmission tower / west span', [], 'procedural:generation/createTower'),
  'tower-1': equipment('transmission', 'Transmission tower / east span', [], 'procedural:generation/createTower'),
  substation: equipment('substation', 'Three-phase receiving / switching bay', [], 'procedural:distribution/createSubstation', {
    offeringStatus: 'contextual',
    shortDescription: 'A receiving gantry, closed disconnectors, breaker poles, current transformers and cable terminations.',
  }),
  'rmu-0': equipment('substation', 'Gas-insulated switchgear', ['gis', 'rmu'], 'procedural:distribution/createCabinet/gis'),
  'rmu-1': equipment('substation', 'Ring main unit', ['rmu', 'gis'], 'procedural:distribution/createCabinet/gis'),
  transformer: equipment('transformation', 'Substation transformer / conceptual model', transformers, 'procedural:distribution/createTransformer'),
  'switchboard-0': equipment('low-voltage', 'Low-voltage switchboard', ['switchboards', 'breakers', 'distribution'], 'procedural:distribution/createCabinet/switchgear'),
  'switchboard-1': equipment('low-voltage', 'Low-voltage switchgear / section 1', ['switchgear', 'breakers'], 'procedural:distribution/createCabinet/switchgear'),
  'switchboard-2': equipment('low-voltage', 'Low-voltage switchgear / section 2', ['switchgear', 'breakers'], 'procedural:distribution/createCabinet/switchgear'),
  panelboard: equipment('low-voltage', 'Panelboard', ['panelboards', 'breakers'], 'procedural:facility/createPanel'),
  ats: equipment('critical-power', 'Automatic transfer switch', ['ats', 'docking'], 'procedural:criticalPower/createTransfer'),
  generator: equipment('critical-power', 'Standby generator / context only', [], 'procedural:criticalPower/createGenerator', {
    shortDescription: 'An alternate source on a separate branch. Generators are not confirmed PES offerings.',
    technicalExplanation: 'This generator illustrates the alternate-source connection to transfer equipment. A generator docking station is a distinct interface, not the generator shown here. No PES generator availability is implied.',
  }),
  'ups-0': equipment('critical-power', 'UPS input / rectifier cabinet', ['ups'], 'procedural:distribution/createCabinet/ups'),
  'ups-1': equipment('critical-power', 'UPS inverter / output cabinet', ['ups'], 'procedural:distribution/createCabinet/ups'),
  'battery-0': equipment('critical-power', 'UPS battery assembly / context only', [], 'procedural:criticalPower/createBattery', {
    shortDescription: 'A conceptual energy-storage branch, not a confirmed PES offering.',
    technicalExplanation: 'The batteries branch into the illustrative UPS DC link between rectifier and inverter, not the incoming AC circuit. Capacity, runtime, chemistry and PES battery availability are not specified or verified.',
  }),
  'battery-1': equipment('critical-power', 'UPS battery assembly / context only', [], 'procedural:criticalPower/createBattery', {
    shortDescription: 'A conceptual energy-storage branch, not a confirmed PES offering.',
    technicalExplanation: 'The batteries branch into the illustrative UPS DC link between rectifier and inverter, not the incoming AC circuit. Capacity, runtime, chemistry and PES battery availability are not specified or verified.',
  }),
  busway: equipment('power-distribution', 'Overhead busway', ['busway', 'cabling', 'cleats', 'trays', 'plugs'], 'procedural:facility/createBusway'),
  busbars: equipment('power-distribution', 'Custom bus bar assembly', ['busbars'], 'procedural:facility/createBusbars', { websiteUrl: '/copper-bus-bar/' }),
  pdu: equipment('power-distribution', 'Power distribution unit', ['pdu', 'pduTransformer'], 'procedural:distribution/createCabinet/pdu'),
  rpp: equipment('power-distribution', 'Remote power panel', ['rpp', 'breakers'], 'procedural:facility/createRemotePanel'),
  'data-hall': equipment('data-center', 'Data hall / contextual server racks', stageProducts['data-center'].categoryIds, 'procedural:facility/createDataHall', { offeringStatus: 'contextual' }),
};

export function getEquipmentProduct(id: string): ProductRecord {
  const record = equipmentProducts[id];
  if (!record) throw new Error(`Missing product discovery record for equipment: ${id}`);
  return record;
}
