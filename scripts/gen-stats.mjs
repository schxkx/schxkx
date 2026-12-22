#!/usr/bin/env node
/**
 * Regenerates assets/stats.svg and assets/contrib.svg from the GitHub GraphQL API.
 * Usage:  GITHUB_TOKEN=xxx node scripts/gen-stats.mjs [login]
 * Local:  GITHUB_TOKEN=$(gh auth token) node scripts/gen-stats.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requestGraphQL } from './github-graphql.mjs';
import { parseProfileData } from './profile-data.mjs';
import { collectRepositoryNodes } from './repository-pages.mjs';
import { currentStreak } from './contribution-streak.mjs';
import { renderProfileAssets } from './render-profile.mjs';
import { writeAssetIfChanged } from './write-asset.mjs';

const LOGIN = process.argv[2] || process.env.GH_LOGIN || 'schxkx';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) { console.error('GITHUB_TOKEN is required'); process.exit(1); }

const query = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER, first: 100, orderBy: {field: NAME, direction: ASC}) {
      totalCount
      nodes { stargazerCount nameWithOwner }
      pageInfo { hasNextPage endCursor }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const data = await requestGraphQL({ token: TOKEN, query, variables: { login: LOGIN } });
const user = data.user;
if (!user) throw new Error('GitHub user not found');
const nodes = await collectRepositoryNodes(user.repositories, LOGIN, (request) => requestGraphQL({ ...request, token: TOKEN }));
if (nodes.length !== user.repositories.totalCount) throw new Error('Repository count changed during refresh; retry');
const { days, total, stars, repos, followers } = parseProfileData({ ...user, repositories: { ...user.repositories, nodes } });

const streak = currentStreak(days);

const { statsSvg, contribSvg } = renderProfileAssets({ days, total, stars, repos, followers, streak });
const fmt = (n) => n.toLocaleString('en-US');

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
writeAssetIfChanged(path.join(out, 'stats.svg'), statsSvg);
writeAssetIfChanged(path.join(out, 'contrib.svg'), contribSvg);
console.log(`stats.svg + contrib.svg written — ${fmt(total)} contributions, ${stars} stars, ${repos} repos, ${followers} followers, streak ${streak}d`);
