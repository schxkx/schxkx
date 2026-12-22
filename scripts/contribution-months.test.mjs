import test from 'node:test';
import assert from 'node:assert/strict';
import { contributionMonthLabels } from './contribution-months.mjs';
test('labels month transitions, including a gap of one year', () => {
  assert.deepEqual(contributionMonthLabels([{ date: '2025-12-01' }, { date: '2025-12-02' },
    { date: '2026-12-01' }, { date: '2027-01-01' }]),
    [{ i: 0, label: 'DEC' }, { i: 2, label: 'DEC' }, { i: 3, label: 'JAN' }]);
});
test('skips invalid dates without changing label positions', () => {
  assert.deepEqual(contributionMonthLabels([{ date: '' }, { date: '2026-02-30' }, { date: '2026-03-01' }]),
    [{ i: 2, label: 'MAR' }]);
});
