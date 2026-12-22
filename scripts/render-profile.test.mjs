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

test('renders integer contribution labels aligned with their graph positions', () => {
  const { contribSvg } = renderProfileAssets({ ...fixture, days: [
    { date: '2026-12-21', contributionCount: 0 },
    { date: '2026-12-22', contributionCount: 4 },
  ], total: 4 }, date);
  assert.match(contribSvg, /Peak daily contributions: 4/);
  assert.match(contribSvg, /x="34" y="69.0" text-anchor="end"[^>]*>4<\/text>/);
  assert.match(contribSvg, /x="34" y="223.0" text-anchor="end"[^>]*>0<\/text>/);
});
test('makes a single observed day visible, including zero contributions', () => {
  for (const contributionCount of [0, 4]) {
    const { contribSvg } = renderProfileAssets({ ...fixture, days: [
      { date: '2026-12-22', contributionCount },
    ], total: contributionCount }, date);
    assert.match(contribSvg, /<circle cx="40.0" cy="(?:66.0|220.0)" r="3"/);
    assert.doesNotMatch(contribSvg, /NO DAILY DATA AVAILABLE/);
  }
});
test('distinguishes no observed days from days with zero contributions', () => {
  const { contribSvg } = renderProfileAssets({ ...fixture, days: [], total: 0, streak: 0 }, date);
  assert.match(contribSvg, /NO DAILY DATA AVAILABLE/);
  assert.match(contribSvg, /No daily contribution data available/);
  assert.doesNotMatch(contribSvg, /<circle/);
});
