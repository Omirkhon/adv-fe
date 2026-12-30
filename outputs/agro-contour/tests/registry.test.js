import test from 'node:test';
import assert from 'node:assert/strict';
import { createDataset } from '../src/shared/api.js';
import { analyzeFields, filterFields, getWindow } from '../src/domain/registry.js';
test('dataset has 2400 unique isolated records and closed geographic rings', () => {
  const fields = createDataset(2400);
  assert.equal(fields.length, 2400);
  assert.equal(new Set(fields.map(f => f.id)).size, 2400);
  for (const field of fields) {
    const ring = field.coordinates[0];
    assert.deepEqual(ring[0], ring.at(-1));
    for (const [lng, lat] of ring) { assert.ok(lng >= -180 && lng <= 180); assert.ok(lat >= -90 && lat <= 90); }
  }
  fields[0].coordinates[0][0][0] = 0;
  assert.notEqual(createDataset()[0].coordinates[0][0][0], 0);
  assert.throws(() => createDataset(-1), RangeError);
});
test('search, risk filtering, empty results and protection are consistent', () => {
  const fields = analyzeFields(createDataset(), 0);
  assert.equal(fields.length, 6);
  assert.ok(fields.every(field => field.locality === 'Жалагаш'));
  assert.equal(filterFields(fields, '  СЕВЕРНОЕ  ', 'all').length, 1);
  assert.equal(filterFields(fields, 'missing', 'all').length, 0);
  assert.ok(filterFields(fields, '', 'high').every(f => f.risk.score >= 65));
  assert.equal(filterFields(analyzeFields(createDataset(), 80), '', 'high').length, 0);
});
test('virtual window remains bounded and preserves total row height', () => {
  for (const count of [0, 1, 2400]) for (const scroll of [0, 5600, 999999]) {
    const w = getWindow(count, scroll);
    assert.ok(w.start >= 0 && w.end <= count && w.end >= w.start);
    assert.ok(w.end - w.start <= 16);
    assert.equal(w.top + (w.end - w.start) * 56 + w.bottom, count * 56);
  }
});
