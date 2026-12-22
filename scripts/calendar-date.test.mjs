import test from 'node:test';
import assert from 'node:assert/strict';
import { isCalendarDate } from './calendar-date.mjs';
import { buildContributionGeometry } from './contribution-graph.mjs';
test('validates actual calendar days including leap years', () => {
  assert.equal(isCalendarDate('2024-02-29'), true);
  for (const value of ['2025-02-29', '2026-04-31', '2026-13-01', '2026-2-01', '', null]) {
    assert.equal(isCalendarDate(value), false);
  }
});
test('graph rejects impossible dates and fractional contributions', () => {
  const valid = { date: '2026-12-22', contributionCount: 1 };
  const graph = buildContributionGeometry([valid, { date: '2026-02-30', contributionCount: 2 },
    { date: '2026-12-23', contributionCount: 1.5 }], { padL: 0, padT: 0, plotW: 100, plotH: 100 });
  assert.deepEqual(graph.days, [valid]);
});
