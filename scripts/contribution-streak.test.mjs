import test from 'node:test';
import assert from 'node:assert/strict';
import { currentStreak } from './contribution-streak.mjs';
const date = new Date('2026-12-22T13:00:00Z');
const day = (date, contributionCount = 1) => ({ date, contributionCount });
test('counts today and consecutive prior active days', () => {
  assert.equal(currentStreak([day('2026-12-20'), day('2026-12-22'), day('2026-12-21')], date), 3);
});
test('allows an inactive current day, but not earlier gaps or stale calendars', () => {
  assert.equal(currentStreak([day('2026-12-21'), day('2026-12-22', 0), day('2026-12-19')], date), 1);
  assert.equal(currentStreak([day('2026-12-20')], date), 0);
  assert.equal(currentStreak([], date), 0);
});
test('crosses year boundaries without timezone-dependent arithmetic', () => {
  assert.equal(currentStreak([day('2026-12-31'), day('2027-01-01')], new Date('2027-01-01T10:00:00Z')), 2);
});
