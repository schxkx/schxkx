const DAY = 86_400_000;
/** A streak counts consecutive active dates; a zero-count current day may be skipped. */
export function currentStreak(days, now = new Date()) {
  const today = Date.parse(now.toISOString().slice(0, 10) + 'T00:00:00Z');
  const counts = new Map(days.map((day) => [day.date, day.contributionCount]));
  const key = (time) => new Date(time).toISOString().slice(0, 10);
  let cursor = today;
  if (!(counts.get(key(cursor)) > 0)) cursor -= DAY;
  let streak = 0;
  while (counts.get(key(cursor)) > 0) { streak++; cursor -= DAY; }
  return streak;
}
