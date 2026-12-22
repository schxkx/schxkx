import { isCalendarDate } from './calendar-date.mjs';

/**
 * Build SVG path geometry for a contribution series.
 * Empty and single-day responses are valid edge cases: both retain a finite x range.
 *
 * @param {{ date: string, contributionCount: number }[]} days
 * @param {{ padL: number, padT: number, plotW: number, plotH: number }} bounds
 */
export function buildContributionGeometry(days, { padL, padT, plotW, plotH }) {
  if (![padL, padT, plotW, plotH, padL + plotW, padT + plotH].every(Number.isFinite) || plotW <= 0 || plotH <= 0) {
    throw new RangeError('Contribution plot bounds must be finite and have positive dimensions');
  }
  const validDays = Array.isArray(days)
    ? days.filter(
        (day) =>
          day &&
          isCalendarDate(day.date) &&
          Number.isSafeInteger(day.contributionCount) &&
          day.contributionCount >= 0,
      )
    : [];
  const graphDays = validDays.length > 0 ? validDays : [{ date: "", contributionCount: 0 }];
  const max = Math.max(1, ...graphDays.map((day) => day.contributionCount));
  const denominator = Math.max(1, graphDays.length - 1);
  const x = (index) => padL + (index / denominator) * plotW;
  const y = (value) => padT + plotH - (value / max) * plotH;
  const line = graphDays
    .map((day, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(day.contributionCount).toFixed(1)}`)
    .join(" ");
  const area = `${line} L${x(graphDays.length - 1).toFixed(1)} ${padT + plotH} L${padL} ${padT + plotH} Z`;

  return { days: graphDays, max, x, y, line, area };
}

/** Return at most five integer grid values on the original data scale. */
export function contributionAxisTicks(max) {
  if (!Number.isSafeInteger(max) || max < 1) {
    throw new RangeError('Contribution axis maximum must be a positive safe integer');
  }
  return [...new Set([0, 1, 2, 3, 4].map((step) => Math.round(max * (step / 4))))];
}
