import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { categories, equipmentProducts, getEquipmentProduct, salesUrl, stageProducts } from '../src/products.ts';
import { stages } from '../src/content.ts';
import { renderQuality } from '../src/scene/quality.ts';

test('all stages have complete product-discovery records and cover every confirmed category', () => {
  const covered = new Set<string>();
  assert.equal(Object.keys(stageProducts).length, stages.length);
  for (const stage of stages) {
    const record = stageProducts[stage.id];
    assert.equal(record.stageId, stage.id);
    for (const field of [record.equipmentName, record.shortDescription, record.technicalExplanation, record.websiteUrl]) assert.ok(field.trim());
    assert.ok(record.modelReferences.length > 0);
    record.categoryIds.forEach((id) => {
      assert.ok(categories[id]);
      covered.add(id);
    });
  }
  assert.deepEqual([...covered].sort(), Object.keys(categories).sort());
});

test('every equipment record has an explicit offering status and conceptual model references', () => {
  assert.equal(Object.keys(equipmentProducts).length, 23);
  for (const [id, record] of Object.entries(equipmentProducts)) {
    assert.equal(getEquipmentProduct(id), record);
    assert.ok(stageProducts[record.stageId]);
    assert.ok(record.modelReferences.every((ref) => ref.startsWith('procedural:')));
    if (record.offeringStatus === 'confirmed-category') assert.ok(record.categoryIds.length);
  }
  for (const id of ['turbine', 'tower-0', 'tower-1', 'generator', 'battery-0', 'battery-1']) {
    assert.equal(getEquipmentProduct(id).offeringStatus, 'contextual');
    assert.deepEqual(getEquipmentProduct(id).categoryIds, []);
  }
  assert.equal(getEquipmentProduct('data-hall').offeringStatus, 'contextual');
  assert.ok(!Object.values(categories).some(({ name }) => name === 'Generators' || name === 'Battery storage'));
  assert.throws(() => getEquipmentProduct('unregistered-equipment'), /Missing product discovery record/);
});

test('every product, stage, equipment and sales URL resolves to a preserved local page', () => {
  const urls = new Set([
    salesUrl,
    ...Object.values(categories).map((category) => category.url),
    ...Object.values(stageProducts).map((record) => record.websiteUrl),
    ...Object.values(equipmentProducts).map((record) => record.websiteUrl),
  ]);
  for (const url of urls) {
    assert.match(url, /^\/[a-z-]+\/$/);
    assert.ok(existsSync(new URL(`../..${url}index.html`, import.meta.url)), `Missing product page: ${url}`);
  }
});

test('mobile quality reduces particles, route tessellation and GPU pixel load', () => {
  const mobile = renderQuality(390, 3);
  const desktop = renderQuality(1440, 3);
  assert.equal(mobile.particleCount, 10);
  assert.ok(mobile.particleCount < desktop.particleCount);
  assert.ok(mobile.routeSegments < desktop.routeSegments);
  assert.ok(mobile.pixelRatio < desktop.pixelRatio);
  assert.equal(renderQuality(680, 1).mobile, true);
  assert.equal(renderQuality(681, 1).mobile, false);
  assert.equal(renderQuality(390, 1).pixelRatio, 1);
});
