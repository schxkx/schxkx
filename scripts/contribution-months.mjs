import { isCalendarDate } from './calendar-date.mjs';

/** Label the first observed date of each distinct calendar month. */
export function contributionMonthLabels(days) {
  const months = [];
  let previous = null;
  days.forEach((day, i) => {
    if (!isCalendarDate(day?.date)) return;
    const month = day.date.slice(0, 7);
    if (month === previous) return;
    const date = new Date(day.date + 'T00:00:00Z');
    months.push({ i, label: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase() });
    previous = month;
  });
  return months;
}
