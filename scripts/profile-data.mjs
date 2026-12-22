import { isCalendarDate } from './calendar-date.mjs';

const count = (value, label) => {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid GitHub count: ${label}`);
  return value;
};
const list = (value, label) => {
  if (!Array.isArray(value)) throw new Error(`Invalid GitHub array: ${label}`);
  return value;
};

export function parseProfileData(user) {
  if (!user || typeof user !== 'object') throw new Error('GitHub user not found');
  const calendar = user.contributionsCollection?.contributionCalendar;
  const days = list(calendar?.weeks, 'contribution weeks').flatMap((week) =>
    list(week?.contributionDays, 'contribution days').map((day) => {
      if (!isCalendarDate(day?.date)) throw new Error('Invalid contribution date');
      return { date: day.date, contributionCount: count(day.contributionCount, 'day contributions') };
    }),
  );
  const nodes = list(user.repositories?.nodes, 'repository nodes');
  const stars = nodes.reduce((sum, repo) => sum + count(repo?.stargazerCount, 'repository stars'), 0);
  return {
    days,
    total: count(calendar?.totalContributions, 'total contributions'),
    stars: count(stars, 'total stars'),
    repos: count(user.repositories?.totalCount, 'repositories'),
    followers: count(user.followers?.totalCount, 'followers'),
  };
}
