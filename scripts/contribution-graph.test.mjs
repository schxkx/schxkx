import test from 'node:test';
import assert from 'node:assert/strict';
import { buildContributionGeometry, contributionAxisTicks } from './contribution-graph.mjs';

const bounds = { padL: 40, padT: 66, plotW: 856, plotH: 154 };

test('empty contribution data produces a finite placeholder path', () => {
  const graph = buildContributionGeometry([], bounds);
  assert.equal(graph.days.length, 1);
  assert.equal(graph.days[0].contributionCount, 0);
  assert.match(graph.line, /^M40\.0 220\.0$/);
  assert.doesNotMatch(`${graph.line} ${graph.area}`, /NaN|Infinity/);
});

test('a single contribution day does not divide by zero', () => {
  const graph = buildContributionGeometry([{ date: '2026-11-20', contributionCount: 4 }], bounds);
  assert.equal(graph.days.length, 1);
  assert.match(graph.line, /^M40\.0 /);
  assert.doesNotMatch(`${graph.line} ${graph.area}`, /NaN|Infinity/);
});

test('multiple days span the available plot width', () => {
  const graph = buildContributionGeometry(
    [
      { date: '2026-11-18', contributionCount: 0 },
      { date: '2026-11-19', contributionCount: 2 },
      { date: '2026-11-20', contributionCount: 4 },
    ],
    bounds,
  );
  assert.equal(graph.x(0), 40);
  assert.equal(graph.x(2), 896);
  assert.match(graph.line, /L896\.0 66\.0$/);
});

test('invalid input entries are ignored without changing the order of valid days', () => {
  const valid = [
    { date: '2026-11-18', contributionCount: 0 },
    { date: '2026-11-20', contributionCount: 3 },
  ];
  const graph = buildContributionGeometry(
    [null, valid[0], { date: '2026-11-19', contributionCount: -1 },
      { date: '2026-11-19', contributionCount: Infinity },
      { date: '2026-11-19', contributionCount: '2' },
      { contributionCount: 1 }, valid[1]],
    bounds,
  );
  assert.deepEqual(graph.days, valid);
  assert.equal(graph.max, 3);
  assert.equal(graph.line, 'M40.0 220.0 L896.0 66.0');
});

test('zero-only contributions stay on the baseline and produce a finite closed area', () => {
  const graph = buildContributionGeometry(
    [
      { date: '2026-11-18', contributionCount: 0 },
      { date: '2026-11-19', contributionCount: 0 },
    ],
    bounds,
  );
  assert.equal(graph.max, 1);
  assert.equal(graph.line, 'M40.0 220.0 L896.0 220.0');
  assert.equal(graph.area, 'M40.0 220.0 L896.0 220.0 L896.0 220 L40 220 Z');
});

test('non-array input produces an empty-data placeholder', () => {
  for (const input of [null, undefined, {}, 'invalid']) {
    const graph = buildContributionGeometry(input, bounds);
    assert.deepEqual(graph.days, [{ date: '', contributionCount: 0 }]);
    assert.doesNotMatch(graph.area, /NaN|Infinity/);
  }
});

test('invalid dimensions are rejected instead of emitting NaN or Infinity paths', () => {
  for (const invalid of [{ plotW: 0 }, { plotH: -1 }, { padL: NaN }, { padT: Infinity }]) {
    assert.throws(() => buildContributionGeometry([], { ...bounds, ...invalid }), /plot bounds must be finite/);
  }
});

test('contribution axis uses unique integer ticks across small and large ranges', () => {
  assert.deepEqual(contributionAxisTicks(1), [0, 1]);
  assert.deepEqual(contributionAxisTicks(3), [0, 1, 2, 3]);
  assert.deepEqual(contributionAxisTicks(10), [0, 3, 5, 8, 10]);
  assert.deepEqual(contributionAxisTicks(10000), [0, 2500, 5000, 7500, 10000]);
  assert.throws(() => contributionAxisTicks(0), RangeError);
});
