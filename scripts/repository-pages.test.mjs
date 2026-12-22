import test from 'node:test';
import assert from 'node:assert/strict';
import { collectRepositoryNodes } from './repository-pages.mjs';
const repo = (nameWithOwner, stargazerCount) => ({ nameWithOwner, stargazerCount });
const page = (nodes, hasNextPage = false, endCursor = null) => ({ nodes, pageInfo: { hasNextPage, endCursor } });
test('combines all repository pages in order', async () => {
  const first = repo('user/a', 1), last = repo('user/b', 9);
  let calls = 0;
  const result = await collectRepositoryNodes(page([first], true, 'cursor'), 'user', async ({ variables }) => {
    calls++;
    assert.deepEqual(variables, { login: 'user', cursor: 'cursor' });
    return { user: { repositories: page([last]) } };
  });
  assert.equal(calls, 1);
  assert.deepEqual(result, [first, last]);
});
test('single page avoids extra calls', async () => {
  assert.deepEqual(await collectRepositoryNodes(page([]), 'user', () => { throw Error('unexpected request'); }), []);
});
test('repeat cursor or duplicate repositories cause the refresh to fail', async () => {
  await assert.rejects(collectRepositoryNodes(page([], true, 'a'), 'user',
    async () => ({ user: { repositories: page([], true, 'a') } })), /repeated repository cursor/);
  const a = repo('user/a', 1);
  await assert.rejects(collectRepositoryNodes(page([a], true, 'a'), 'user',
    async () => ({ user: { repositories: page([a]) } })), /Duplicate repository/);
});
