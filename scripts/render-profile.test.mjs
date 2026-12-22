import test from 'node:test';
import assert from 'node:assert/strict';
import { renderProfileAssets } from './render-profile.mjs';
const date = new Date('2026-12-22T13:00:00Z');
const fixture = { days: [{ date: '2026-12-21', contributionCount: 2 }, { date: '2026-12-22', contributionCount: 3 }],
  total: 5, streak: 2, stars: 7, repos: 3, followers: 1 };
test('renders deterministic SVGs with the original dimensions and UTC stamp', () => {
  const assets = renderProfileAssets(fixture, date);
  assert.deepEqual(assets, renderProfileAssets(fixture, date));
  assert.match(assets.statsSvg, /viewBox="0 0 920 168"/);
  assert.match(assets.contribSvg, /viewBox="0 0 920 260"/);
  assert.match(assets.statsSvg, /UPDATED 22 DEC 2026/);
  assert.match(assets.contribSvg, /5 IN THE LAST YEAR/);
  assert.match(assets.contribSvg, /DEC<\/text>/);
  assert.doesNotMatch(assets.statsSvg + assets.contribSvg, /NaN|Infinity|undefined/);
});
test('empty contribution arrays produce finite SVG paths', () => {
  const assets = renderProfileAssets({ ...fixture, days: [], total: 0, streak: 0 }, date);
  assert.match(assets.contribSvg, /0 IN THE LAST YEAR/);
  assert.doesNotMatch(assets.contribSvg, /NaN|Infinity/);
});

test('standalone SVGs provide accessible text descriptions of the displayed data', () => {
  const { statsSvg, contribSvg } = renderProfileAssets(fixture, date);
  assert.match(statsSvg, /aria-labelledby="stats-title stats-description"/);
  assert.match(statsSvg, /<desc id="stats-description">5 contributions; current streak 2 days; 3 public repositories; 7 stars; 1 followers\.<\/desc>/);
  assert.match(contribSvg, /aria-labelledby="graph-title graph-description"/);
  assert.match(contribSvg, /Current streak: 2 days\./);
});
