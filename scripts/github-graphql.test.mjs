import test from 'node:test';
import assert from 'node:assert/strict';
import { requestGraphQL } from './github-graphql.mjs';

const options = { token: 'test-token', query: 'query { viewer { login } }', variables: {} };
const response = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });
test('passes query variables and a timeout to the transport', async () => {
  const data = await requestGraphQL({ ...options, variables: { login: 'test' },
    fetchImpl: async (url, init) => {
      assert.equal(url, 'https://api.github.com/graphql');
      assert.deepEqual(JSON.parse(init.body).variables, { login: 'test' });
      assert.ok(init.signal instanceof AbortSignal);
      return response({ data: { user: { login: 'test' } } });
    },
  });
  assert.equal(data.user.login, 'test');
});
test('refuses HTTP errors, partial GraphQL errors and absent data', async () => {
  for (const [payload, status, error] of [
    [{}, 403, /HTTP 403/],
    [{ data: { user: {} }, errors: [{ message: 'denied' }] }, 200, /GraphQL returned errors/],
    [{}, 200, /no data/],
  ]) {
    await assert.rejects(requestGraphQL({ ...options, fetchImpl: async () => response(payload, status) }), error);
  }
});
