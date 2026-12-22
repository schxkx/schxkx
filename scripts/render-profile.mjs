import { buildContributionGeometry } from './contribution-graph.mjs';
import { contributionMonthLabels } from './contribution-months.mjs';

const RED = '#C1121F', CREAM = '#E8E1D5', MUTED = '#8C8378', BG = '#0A0807', LINE = '#231A18';
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export function renderProfileAssets({ days, total, stars, repos, followers, streak }, now = new Date()) {
const fmt = (n) => n.toLocaleString('en-US');
const stamp = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).toUpperCase();

/* ------------------------------------------------------------ stats card */
const cells = [
  ['CONTRIBUTIONS', fmt(total)],
  ['DAY STREAK', fmt(streak)],
  ['REPOSITORIES', fmt(repos)],
  ['STARS', fmt(stars)],
  ['FOLLOWERS', fmt(followers)],
];

const SW = 920, SH = 168, cw = SW / cells.length;
const statsSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" role="img" aria-labelledby="stats-title stats-description">
  <title id="stats-title">GitHub statistics</title>
  <desc id="stats-description">${fmt(total)} contributions; current streak ${fmt(streak)} days; ${fmt(repos)} public repositories; ${fmt(stars)} stars; ${fmt(followers)} followers.</desc>
  <rect x="0.5" y="0.5" width="${SW - 1}" height="${SH - 1}" fill="${BG}" stroke="${LINE}"/>
  ${cells.map((c, i) => `
  <g>
    <text x="${cw * i + cw / 2}" y="46" text-anchor="middle" font-family="${MONO}" font-size="9.5" letter-spacing="3" fill="${RED}">${c[0]}</text>
    <text x="${cw * i + cw / 2}" y="108" text-anchor="middle" font-family="${SERIF}" font-size="46" fill="${CREAM}">${c[1]}</text>
    ${i ? `<line x1="${cw * i}" y1="34" x2="${cw * i}" y2="134" stroke="${LINE}"/>` : ''}
  </g>`).join('')}
  <text x="14" y="${SH - 12}" font-family="${MONO}" font-size="8" letter-spacing="1.6" fill="${MUTED}">UPDATED ${stamp}</text>
  <rect x="0" y="${SH - 3}" width="${SW}" height="3" fill="${RED}"/>
</svg>`;

/* ------------------------------------------------------- contribution graph */
const GW = 920, GH = 260;
const padL = 40, padR = 24, padT = 66, padB = 40;
const plotW = GW - padL - padR, plotH = GH - padT - padB;
const { days: graphDays, x, y, line, area } = buildContributionGeometry(days, {
  padL, padT, plotW, plotH,
});

const months = contributionMonthLabels(graphDays);

const contribSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${GW}" height="${GH}" viewBox="0 0 ${GW} ${GH}" role="img" aria-labelledby="graph-title graph-description">
  <title id="graph-title">Contribution activity — ${fmt(total)} in the last year</title>
  <desc id="graph-description">Daily contribution counts over the calendar year. Current streak: ${fmt(streak)} days.</desc>
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${RED}" stop-opacity="0.38"/>
      <stop offset="1" stop-color="${RED}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${GW - 1}" height="${GH - 1}" fill="${BG}" stroke="${LINE}"/>
  <text x="${padL}" y="32" font-family="${MONO}" font-size="10" letter-spacing="4" fill="${RED}">CONTRIBUTION ACTIVITY</text>
  <text x="${GW - padR}" y="32" text-anchor="end" font-family="${MONO}" font-size="10" letter-spacing="3" fill="${MUTED}">${fmt(total)} IN THE LAST YEAR</text>
  <text x="${GW - padR}" y="52" text-anchor="end" font-family="${MONO}" font-size="8.5" letter-spacing="2" fill="${MUTED}" fill-opacity="0.8">UPDATED ${stamp}</text>
  ${[0.25, 0.5, 0.75, 1].map(f => `<line x1="${padL}" y1="${(padT + plotH - f * plotH).toFixed(1)}" x2="${GW - padR}" y2="${(padT + plotH - f * plotH).toFixed(1)}" stroke="${CREAM}" stroke-opacity="0.07"/>`).join('')}
  <line x1="${padL}" y1="${padT + plotH}" x2="${GW - padR}" y2="${padT + plotH}" stroke="${CREAM}" stroke-opacity="0.2"/>
  <path d="${area}" fill="url(#fade)"/>
  <path d="${line}" fill="none" stroke="${RED}" stroke-width="1.4" stroke-linejoin="round"/>
  ${months.map(m => `<text x="${x(m.i).toFixed(1)}" y="${GH - 14}" font-family="${MONO}" font-size="9" letter-spacing="1.5" fill="${MUTED}">${m.label}</text>`).join('\n  ')}
  <rect x="0" y="${GH - 3}" width="${GW}" height="3" fill="${RED}"/>
</svg>`;


  return { statsSvg, contribSvg };
}
