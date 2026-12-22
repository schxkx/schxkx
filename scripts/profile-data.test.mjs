import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProfileData } from './profile-data.mjs';
const fixture = () => ({
  followers: { totalCount: 2 },
  repositories: { totalCount: 2, nodes: [{ stargazerCount: 3 }, { stargazerCount: 5 }] },
  contributionsCollection: { contributionCalendar: { totalContributions: 4, weeks: [
    { contributionDays: [{ date: '2026-12-01', contributionCount: 4 }] },
  ] } },
});
test('extracts valid counts from GitHub data', () => {
  assert.deepEqual(parseProfileData(fixture()), {
    days: [{ date: '2026-12-01', contributionCount: 4 }], total: 4, stars: 8, repos: 2, followers: 2,
  });
});
test('rejects missing and malformed data before rendering', () => {
  for (const mutate of [
    (x) => { delete x.repositories.nodes; },
    (x) => { x.followers.totalCount = '2'; },
    (x) => { x.repositories.nodes[0].stargazerCount = -1; },
    (x) => { x.contributionsCollection.contributionCalendar.weeks[0].contributionDays[0].date = 'oops'; },
    (x) => { x.contributionsCollection.contributionCalendar.totalContributions = NaN; },
  ]) {
    const data = fixture();
    mutate(data);
    assert.throws(() => parseProfileData(data), /Invalid GitHub|Invalid contribution/);
  }
  assert.throws(() => parseProfileData(null), /user not found/);
});
