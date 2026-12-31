import test from 'node:test';
import assert from 'node:assert/strict';
import { createSchema, mapRows, validateRows, coerceRows, calculate, applyCalculations } from '../src/lib/workflow.js';

test('mapping renames and excludes fields before coercion', () => {
  const source = [{ roll_no: '0012', total: 80, extra: 'x' }];
  const schema = createSchema(source).map(f => ({
    ...f, name: f.source === 'total' ? 'marks' : f.name, included: f.source !== 'extra',
  }));
  const rows = mapRows(source, schema);
  assert.deepEqual(validateRows(rows, schema), []);
  assert.deepEqual(coerceRows(rows, schema), [{ roll_no: '0012', marks: 80 }]);
});

test('validation finds invalid numbers and dates', () => {
  const schema = [{ name: 'marks', type: 'Number', included: true }, { name: 'date', type: 'Date', included: true }];
  assert.equal(validateRows([{ marks: 'ABS', date: '2026-02-30' }], schema).length, 2);
  assert.equal(validateRows([{ marks: null, date: '2026-02-28' }], schema).length, 0);
});

test('calculations respect precedence and reject invalid results', () => {
  assert.equal(calculate('({total} / {max}) * 100', { total: 75, max: 100 }), 75);
  assert.equal(calculate('2 + 3 * 4', {}), 14);
  assert.throws(() => calculate('1 / 0', {}));
  assert.throws(() => calculate('{missing} + 1', {}));
  assert.throws(() => calculate('1; 2', {}));
  assert.deepEqual(applyCalculations([{ x: 2 }], [{ name: 'y', expr: '{x} * 3' }]), [{ x: 2, y: 6 }]);
});
